#!/usr/bin/env python3
"""Voice-over taken from a source recording instead of Cartesia TTS ("gunakan VO dari video sumber").

Storyboard, top level:
  "vo_source": {"audio": "output/source/vo_source.wav",     # any ffmpeg-readable file (path relative to the repo root)
                "words": "output/source/vo_words.json"}     # [{"text", "s", "e"}] in seconds on that file (e.g. faster-whisper,
                                                            #  corrected by hand: spelling, punctuation, merged hyphen words)
Scene:
  "vo_clip": [start_s, end_s]   # the slice of the source this scene plays; scenes may reorder slices (cold open)
  "vo": "..."                   # MUST be exactly the transcript words inside the slice (they become the captions);
                                # the word count is checked, so a mismatch stops the build
Clip scenes default to pad_before_ms 0 and gap_after_ms 0 (the recording already has its own breaths/pauses).
The clip is cut into output/vo/<hash>.mp3 + .words.json in the same format as scripts/tts.py, so the rest of the
pipeline (mix, captions, QA) does not know the difference.
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _abs(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)


def clip_hash(sb, s):
    src = sb["vo_source"]
    t0, t1 = s["vo_clip"]
    return hashlib.sha1(f"clip|{_abs(src['audio'])}|{float(t0):.3f}|{float(t1):.3f}|{s['vo']}".encode()).hexdigest()[:16]


def tokens(text):
    return [t for t in re.split(r"\s+", text.strip()) if re.search(r"\w", t)]


def clip_cached(sb, s, vo_dir):
    """-> (mp3 path, {"duration_ms", "words": [{text, start_ms, end_ms}]})"""
    src = sb["vo_source"]
    t0, t1 = (float(x) for x in s["vo_clip"])
    h = clip_hash(sb, s)
    mp3 = os.path.join(vo_dir, f"{h}.mp3")
    side = os.path.join(vo_dir, f"{h}.words.json")
    if os.path.exists(mp3) and os.path.exists(side):
        print(f"  CLIP (cache) {t0:6.2f}-{t1:6.2f}s {s['vo'][:40]}...")
        return mp3, json.load(open(side))
    allw = json.load(open(_abs(src["words"])))
    inside = [w for w in allw if t0 <= (w["s"] + w["e"]) / 2 < t1]
    script = tokens(s["vo"])
    if len(script) != len(inside):
        sys.exit(f"scene {s.get('id')}: vo has {len(script)} words but the source clip {t0}-{t1}s has {len(inside)}:\n"
                 f"  clip: {' '.join(w['text'] for w in inside)}\n  vo:   {s['vo']}")
    fade = 0.04
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", _abs(src["audio"]),
                        "-af", f"afade=t=in:d={fade},afade=t=out:st={max(0, t1 - t0 - fade):.3f}:d={fade}",
                        "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", mp3], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"cutting the source clip failed: {r.stderr[-800:]}")
    dur = round((t1 - t0) * 1000)
    words = [{"text": txt, "start_ms": max(0, round((w["s"] - t0) * 1000)), "end_ms": min(dur, round((w["e"] - t0) * 1000))}
             for txt, w in zip(script, inside)]
    meta = {"duration_ms": dur, "words": words, "source": {"audio": src["audio"], "clip": [t0, t1]}}
    json.dump(meta, open(side, "w"), ensure_ascii=False, indent=1)
    print(f"  CLIP {t0:6.2f}-{t1:6.2f}s  {len(words)} words")
    return mp3, meta
