#!/usr/bin/env python3
"""Per-video driver: a video WITHOUT voice-over, timed to a supplied backsound (Lemo-native kit + custom scenes).
  python3 scripts/silent_produce.py output/storyboard.json output/final.mp4 [--check-only] [--accept-qa]
Scene lengths come from each scene's "dur" (seconds); the last scene ends with the backsound.
Reuses produce.py (build/render/watermark) and qa.py (thumbnail spec, Lemo layout check, final-file QA)."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "lemo")]
import produce as P, qa as Q
from build import build as build_lemo

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = {a for a in sys.argv[1:] if a.startswith("--")}
sb_path, out_mp4 = args
sb = json.load(open(sb_path))
music = os.path.join(ROOT, sb["music"].split(":", 1)[1])
OUT = os.path.join(ROOT, "output")

dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", music],
                           capture_output=True, text=True).stdout)
total_ms = int(dur * 1000)
scenes, cur = [], 0
for s in sb["scenes"]:
    d = int(s["dur"] * 1000)
    vis = {k: v for k, v in s.items() if k not in ("vo", "image")}
    if s.get("image"):   # AI picture only when the owner asked for it (Cloudflare FLUX, cached in output/img/)
        vis["imageSrc"] = P.image_cached(s["image"], sb.get("image_style", P.DEFAULT_IMAGE_STYLE))
    scenes.append({**vis, "startMs": cur, "durationMs": d, "vo_ms": d})
    cur += d
scenes[-1]["durationMs"] = total_ms - scenes[-1]["startMs"]
data = {"totalMs": total_ms, "title": sb["title"], "theme": sb.get("theme", {}), "scenes": scenes, "words": []}
print(f"STEP  timing {total_ms/1000:.2f}s, {len(scenes)} scenes (no VO)")

print("STEP  audio: backsound mastered to -14 LUFS")
audio = os.path.join(OUT, "backsound_master.m4a")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", music, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
                "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}", audio], check=True)

proj = build_lemo(sb["style"], data, os.path.join(OUT, "lemo"))
print("STEP  pre-render QA -> output/qa_precheck.md")
block = Q.qa_thumbnail_sb(sb_path)
txt, vblock = Q.qa_lemo_full(proj, tuple(sb.get("qa_allow", [])))
block += vblock
rep = "## Pre-render QA (no VO)\n" + txt + ("\n### ❌ BLOCKING\n" + "\n".join("- " + b for b in block) if block else "\n### ✅ no blocking issues")
open(os.path.join(OUT, "qa_precheck.md"), "w").write(rep)
print(rep[-2500:])
if block and "--accept-qa" not in flags:
    sys.exit("STOPPED before render")
if "--check-only" in flags:
    sys.exit(0)

P.render_lemo(proj, audio, out_mp4, total_ms, "4")
P.add_watermark(out_mp4, sb.get("watermark", P.WATERMARK), False, sb.get("style", ""))
print("STEP  final QA -> output/qa_report.md")
fin = Q.qa_final(out_mp4)
t_txt, t_block = Q.qa_thumbnail(out_mp4)
open(os.path.join(OUT, "qa_report.md"), "w").write(fin + "\n" + t_txt)
print(fin + "\n" + t_txt)
if t_block:
    sys.exit(3)
