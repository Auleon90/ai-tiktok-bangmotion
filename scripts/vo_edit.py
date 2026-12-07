#!/usr/bin/env python3
"""Cut a voice-over from one or more source videos/audios by an edit list (for source-audio videos).
  python3 scripts/vo_edit.py output/storyboard.json            -> output/src/vo.wav + output/src/vo_edit.json

Storyboard field:
  "vo_sources": {"A": "<path video/audio>", "B": "..."}
  "vo_edit": [["A", in_s, out_s, gap_after_s], ...]   # gap_after optional (default 0.12 s of silence)
Each piece gets 25 ms fades so cuts never click. vo_edit.json maps every piece to its place on the new timeline
({"pieces":[{"src","in","out","t0","t1"}], "duration"}) so source word/phrase times can be moved with to_timeline()."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rel = lambda p: (lambda q: q if os.path.isabs(q) else os.path.join(ROOT, q))(p.split("  ")[0])   # "path  (note)" allowed


def to_timeline(m, src, t):
    """Source time t of source src -> time on the edited timeline (None if that moment was cut)."""
    for p in m["pieces"]:
        if p["src"] == src and p["in"] - 1e-3 <= t <= p["out"] + 1e-3:
            return round(p["t0"] + (t - p["in"]), 3)
    return None


def build(sb_path):
    sb = json.load(open(sb_path))
    out = os.path.join(ROOT, "output", "src")
    os.makedirs(out, exist_ok=True)
    tmp = os.path.join(out, "pieces")
    os.makedirs(tmp, exist_ok=True)
    files, pieces, t = [], [], 0.0
    for i, e in enumerate(sb["vo_edit"]):
        src, a, b = e[0], float(e[1]), float(e[2])
        gap = float(e[3]) if len(e) > 3 else 0.12
        d = b - a
        f = os.path.join(tmp, f"{i:02d}.wav")
        af = f"afade=t=in:d=0.025,afade=t=out:st={d - 0.025:.3f}:d=0.025,apad=pad_dur={gap}"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{a}", "-t", f"{d}", "-i", rel(sb["vo_sources"][src]),
                        "-vn", "-ac", "2", "-ar", "48000", "-af", af, f], check=True)
        files.append(f)
        pieces.append({"src": src, "in": a, "out": b, "t0": round(t, 3), "t1": round(t + d, 3)})
        t += d + gap
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{f}'\n" for f in files))
    vo = os.path.join(out, "vo.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", vo], check=True)
    m = {"pieces": pieces, "duration": round(t, 3)}
    json.dump(m, open(os.path.join(out, "vo_edit.json"), "w"), indent=1)
    print(f"vo.wav {t:.2f}s from {len(pieces)} pieces")
    return m


if __name__ == "__main__":
    build(sys.argv[1])
