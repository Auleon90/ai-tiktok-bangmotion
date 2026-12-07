#!/usr/bin/env python3
"""Per-video driver: motion graphics over a SUPPLIED voice-over (e.g. the audio of a source video), no Cartesia TTS.
  python3 scripts/source_audio_produce.py output/storyboard.json output/final.mp4 --html=<page.hf.html> [--check-only] [--accept-qa] [--draft]

Storyboard fields used:
  "source_audio": path of the voice (wav/mp3/mp4)       "words": path of the STT json ({"words":[{"word","start","end"}]})
  "tail_ms": silent tail after the voice (CTA card)       scenes[].t0: scene start in seconds (scene order = time order)
  "caption_fixes": [[start_s, "misheard words", "correct words"], ...]  — rewrites STT words for the on-screen captions
  "caption_hide": [[t0, t1], ...]                          — no captions where the source is unclear (never guess words)
  "music"/"sfx"/scenes[].sfx as in produce.py (score.py makes the SFX stem; music stays off unless asked).
Reuses produce.py (build/render/watermark) and qa.py (thumbnail spec, hyperframes check, final-file QA)."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import produce as P, qa as Q

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = {a.split("=")[0] for a in sys.argv[1:] if a.startswith("--")}
opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
sb_path, out_mp4 = args
sb = json.load(open(sb_path))
OUT = os.path.join(ROOT, "output")
rel = lambda p: p if os.path.isabs(p) else os.path.join(ROOT, p)
probe = lambda p: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                       capture_output=True, text=True).stdout)

voice = rel(sb["source_audio"])
vo_s = probe(voice)
total_ms = int(vo_s * 1000) + int(sb.get("tail_ms", 900))
total_s = total_ms / 1000

# ---- words: STT timestamps, corrected for captions
stt = [{"text": w["word"].strip(), "start": float(w["start"]), "end": float(w["end"])} for w in json.load(open(rel(sb["words"])))["words"] if w["word"].strip()]
for t, bad, good in sb.get("caption_fixes", []):
    bw, gw = bad.split(), good.split()
    i = min((k for k in range(len(stt) - len(bw) + 1)
             if [P_.lower().strip(".,?!") for P_ in (x["text"] for x in stt[k:k + len(bw)])] == [b.lower().strip(".,?!") for b in bw]),
            key=lambda k: abs(stt[k]["start"] - t), default=None)
    if i is None or abs(stt[i]["start"] - t) > 3:
        sys.exit(f"caption_fixes: {bad!r} not found near {t}s")
    a, b = stt[i]["start"], stt[i + len(bw) - 1]["end"]
    step = (b - a) / len(gw)
    stt[i:i + len(bw)] = [{"text": g, "start": a + k * step, "end": a + (k + 1) * step} for k, g in enumerate(gw)]
hide = sb.get("caption_hide", [])
words = [w for w in stt if not any(h0 <= w["start"] < h1 for h0, h1 in hide)]
words_ms = [{"text": w["text"], "startFrame": P.ms2f(w["start"] * 1000), "endFrame": P.ms2f(w["end"] * 1000)} for w in words]

# ---- scenes from t0
scenes = []
for i, s in enumerate(sb["scenes"]):
    t1 = sb["scenes"][i + 1]["t0"] if i + 1 < len(sb["scenes"]) else total_s
    vis = {k: v for k, v in s.items() if k not in ("vo",)}
    scenes.append({**vis, "startFrame": P.ms2f(s["t0"] * 1000), "durationFrames": P.ms2f(t1 * 1000) - P.ms2f(s["t0"] * 1000),
                   "vo_ms": int((t1 - s["t0"]) * 1000)})
    print(f"  scene {s['id']:>2} {s.get('motif',''):<9} {s['t0']:6.2f}s +{t1 - s['t0']:5.2f}s")
print(f"STEP  timing {total_s:.2f}s, {len(scenes)} scenes, {len(words)} caption words (voice {vo_s:.2f}s)")

# ---- SFX stem (score.py), voice + sfx mix, master -14 LUFS
stems = os.path.join(OUT, "stems")
mood, want_sfx = sb.get("music", "none"), sb.get("sfx", True)
audio_py = os.path.join(ROOT, ".venv-audio", "bin", "python")
if (mood != "none" or want_sfx) and os.path.exists(audio_py):
    ms = lambda fr: round(fr / P.FPS * 1000)
    tprops = os.path.join(OUT, "timing_tmp.json")
    json.dump({"totalMs": total_ms, "title": sb.get("title", ""), "scenes": [{**x, "startMs": ms(x["startFrame"]), "durationMs": ms(x["durationFrames"])} for x in scenes]}, open(tprops, "w"))
    subprocess.run([audio_py, os.path.join(ROOT, "scripts", "score.py"), tprops, stems, mood, "sfx:on" if want_sfx else "sfx:off"], check=True)
audio = os.path.join(OUT, "source_mix.mp3")
ins = ["-i", voice]
chain = [f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={total_s}[vo]"]
parts = ["[vo]"]
for name, gain in (("music.wav", 0.35), ("sfx.wav", float(sb.get("sfx_level", 0.55)))):
    p = os.path.join(stems, name)
    if os.path.exists(p) and (name != "music.wav" or mood != "none"):
        ins += ["-i", p]; n = len(parts)
        chain.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={gain}[x{n}]"); parts.append(f"[x{n}]")
chain.append("".join(parts) + f"amix=inputs={len(parts)}:normalize=0,atrim=0:{total_s},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
P.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(chain), "-map", "[out]", "-ar", "44100", "-c:a", "libmp3lame", "-q:a", "1", audio])
print(f"STEP  audio: source voice + {'SFX' if len(parts) > 1 else 'no SFX'} -> {audio}")

# ---- build + pre-render QA
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
props = {"fps": P.FPS, "totalFrames": P.ms2f(total_ms), "theme": sb.get("theme", {}), "scenes": scenes, "words": words_ms}
json.dump(props, open(os.path.join(OUT, "props.json"), "w"), ensure_ascii=False, indent=1)
proj = P.build_hyperframes(opts["html"], props, audio, total_ms)
if sb.get("aroll_track"):   # A-roll footage track (scripts/aroll_produce.py) -> assets/aroll.mp4 for the page's <video>
    import shutil
    shutil.copy(rel(sb["aroll_track"]), os.path.join(proj, "assets", "aroll.mp4"))
print("STEP  pre-render QA -> output/qa_precheck.md")
block = Q.qa_thumbnail_sb(sb_path)
txt, vblock = Q.qa_visual_full(proj, tuple(sb.get("qa_allow", [])))
block += vblock
rep = "## Pre-render QA (source audio)\n" + txt + ("\n### ❌ BLOCKING\n" + "\n".join("- " + b for b in block) if block else "\n### ✅ no blocking issues")
open(os.path.join(OUT, "qa_precheck.md"), "w").write(rep)
print(rep[-3000:])
if block and "--accept-qa" not in flags:
    sys.exit("STOPPED before render")
if "--check-only" in flags:
    sys.exit(0)

P.render_hyperframes(proj, out_mp4, total_ms, "--draft" in flags)
page = open(opts["html"], encoding="utf-8").read()
P.add_watermark(out_mp4, sb.get("watermark", P.WATERMARK), "data-watermark" in page, sb.get("style", ""))
print("STEP  final QA -> output/qa_report.md")
fin = Q.qa_final(out_mp4)
t_txt, t_block = Q.qa_thumbnail(out_mp4)
open(os.path.join(OUT, "qa_report.md"), "w").write(fin + "\n" + t_txt)
print(fin + "\n" + t_txt)
if t_block:
    sys.exit(3)
