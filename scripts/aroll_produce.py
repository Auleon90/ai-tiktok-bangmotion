#!/usr/bin/env python3
"""A-roll videos: footage from a source video (full-screen 9:16, one clip at a time) + voice cut from source videos
+ motion-graphic overlay page (HyperFrames). Owner request 2026-12-07.
  python3 scripts/aroll_produce.py output/storyboard.json output/final.mp4 --html=<page.hf.html> [--check-only] [--draft] [--track-only]

Storyboard fields (besides the source-audio ones, see source_audio_produce.py):
  "vo_sources" + "vo_edit"       -> scripts/vo_edit.py cuts output/src/vo.wav (timeline map output/src/vo_edit.json)
  "aroll": source footage path    "aroll_grade": ffmpeg filter for the look (optional)
  "shots": [[at_s, src_in_s, focus_x(0..1), speed?], ...]  on the edited timeline; a shot lasts until the next one. When the source
           shot (between two detected cuts) is shorter than that, it is slowed down (never below 0.3x) instead of running
           into the next source shot.
  "subs_src": [[src, start_s, end_s, "Indonesian phrase, *KEYWORD* in gold"], ...]  in SOURCE time, mapped to the timeline
  scenes[].cues_src: {"name": [src, source_s]}  -> scenes[].cues {"name": seconds from scene start} for the page
Writes output/src/aroll_track.mp4 (1080x1920, 30 fps, muted), output/src/subs.json and output/storyboard.timeline.json,
then runs source_audio_produce.py on the latter with the track copied into the HyperFrames project."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import vo_edit as V

args = [a for a in sys.argv[1:] if not a.startswith("--")]
sb_path, out_mp4 = args
flags = [a for a in sys.argv[1:] if a.startswith("--")]
sb = json.load(open(sb_path))
OUT = os.path.join(ROOT, "output")
SRC = os.path.join(OUT, "src")
rel = lambda p: p if os.path.isabs(p) else os.path.join(ROOT, p.split("  ")[0])
W, H, FPS = 1080, 1920, 30

# ---- 1. voice
m = V.build(sb_path)
total = m["duration"] + sb.get("tail_ms", 900) / 1000


def tl(src, t):
    """source time -> timeline; a moment inside a cut snaps to the start of the next kept piece"""
    v = V.to_timeline(m, src, t)
    if v is not None:
        return v
    nxt = [p for p in m["pieces"] if p["src"] == src and p["in"] > t]
    return min(nxt, key=lambda p: p["in"])["t0"] if nxt else None


# ---- 2. phrase subtitles (words file format: one "word" per phrase)
subs = []
for src, a, b, text in sb.get("subs_src", []):
    ta, tb = tl(src, a), tl(src, b - 0.001)
    if ta is None or tb is None or tb <= ta:
        sys.exit(f"subs_src: {text!r} ({src} {a}-{b}) is not inside a kept piece")
    subs.append({"word": text, "start": ta, "end": tb})
json.dump({"words": subs}, open(os.path.join(SRC, "subs.json"), "w"), ensure_ascii=False, indent=1)
print(f"STEP  {len(subs)} subtitle phrases")

# ---- 3. timeline storyboard for source_audio_produce.py
sb2 = dict(sb, source_audio="output/src/vo.wav", words="output/src/subs.json",
           theme={**sb.get("theme", {}), "shots": sb["shots"]})   # the page reads cut times (push-in, flashes) from PROPS.theme.shots
sb2.pop("caption_fixes", None)
for s in sb2["scenes"]:
    if "cues_src" in s:
        s["cues"] = {k: round(tl(src, t) - s["t0"], 3) for k, (src, t) in s["cues_src"].items()}
sb2["tail_ms"] = int(round((total - m["duration"]) * 1000))
tl_path = os.path.join(OUT, "storyboard.timeline.json")
json.dump(sb2, open(tl_path, "w"), ensure_ascii=False, indent=1)

# ---- 4. A-roll track
src_v = rel(sb["aroll"])
cuts_f = os.path.join(SRC, "aroll_cuts.txt")
if not os.path.exists(cuts_f):
    p = subprocess.run(["ffmpeg", "-i", src_v, "-vf", "select='gt(scene,0.3)',showinfo", "-f", "null", "-"], capture_output=True, text=True)
    cuts = [float(x.split(":")[1]) for x in p.stderr.split() if x.startswith("pts_time:")]
    open(cuts_f, "w").write("\n".join(f"{c:.3f}" for c in cuts))
cuts = [float(x) for x in open(cuts_f).read().split()]
dur_src = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src_v], capture_output=True, text=True).stdout)
vw, vh = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src_v],
                                 capture_output=True, text=True).stdout.strip().split(","))
sw = max(W, int(round(vw * H / vh / 2)) * 2)   # width after scaling the source to 1920 tall
grade = sb.get("aroll_grade", "eq=contrast=1.06:saturation=1.06:gamma=0.98,colorbalance=rs=0.03:bs=-0.03:rh=0.02:bh=-0.02")
segdir = os.path.join(SRC, "track")
os.makedirs(segdir, exist_ok=True)
shots = sb["shots"]
lst = []
for i, sh in enumerate(shots):
    at, sin, fx = sh[0], sh[1], sh[2]
    nat = shots[i + 1][0] if i + 1 < len(shots) else total
    d = nat - at
    end = min([c for c in cuts if c > sin + 0.05] + [dur_src])
    avail = end - sin - 0.04
    speed = sh[3] if len(sh) > 3 else max(0.3, min(1.0, avail / d))   # optional 4th value forces the speed
    take = d * speed
    # scale to fill 1920 tall, crop 1080 wide around focus_x
    x = int(max(0, min(sw - W, fx * sw - W / 2)))
    # slow motion: blend neighbouring frames (framerate filter) so it does not stutter
    retime = f"setpts=(PTS-STARTPTS)/{speed:.4f}," + (f"framerate=fps={FPS}:interp_start=0:interp_end=255:scene=100" if speed < 0.85 else f"fps={FPS}")
    vf = f"{retime},scale={sw}:{H}:flags=lanczos,crop={W}:{H}:{x}:0,{grade},trim=duration={d:.4f},setsar=1"
    f = os.path.join(segdir, f"{i:03d}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{sin:.3f}", "-t", f"{take + 0.1:.3f}", "-i", src_v, "-an", "-vf", vf,
                    "-frames:v", str(int(round(nat * FPS)) - int(round(at * FPS))), "-c:v", "libx264", "-preset", "veryfast", "-crf", "14",
                    "-pix_fmt", "yuv420p", f], check=True)
    lst.append(f)
    print(f"  shot {i:2d} at {at:6.2f} +{d:4.2f}s  src {sin:6.2f}  speed {speed:.2f}{'  SLOW' if speed < 0.6 else ''}")
open(os.path.join(segdir, "list.txt"), "w").write("".join(f"file '{f}'\n" for f in lst))
track = os.path.join(SRC, "aroll_track.mp4")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(segdir, "list.txt"), "-c", "copy", track], check=True)
print(f"STEP  A-roll track -> {track}  ({total:.2f}s)")
if "--track-only" in flags:
    sys.exit(0)

# ---- 5. overlay page + render (source_audio_produce copies the track into the project via "aroll_track")
sb2["aroll_track"] = track
json.dump(sb2, open(tl_path, "w"), ensure_ascii=False, indent=1)
sys.exit(subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "source_audio_produce.py"), tl_path, out_mp4, *flags]).returncode)
