#!/usr/bin/env python3
"""Use the voice of a SOURCE video instead of Cartesia TTS ("gunakan VO dari video sumber").

  python3 scripts/vo_source.py transcribe <video|audio> <outdir>
      -> <outdir>/vo.wav (mono 44.1 kHz) + <outdir>/stt.json (Cartesia ink-whisper STT, per-word timestamps)
         + prints the transcript with word times, to split into scenes.
  python3 scripts/vo_source.py slice <storyboard.json>
      -> fills the VO cache (output/vo/<hash>.mp3 + .words.json) for every scene with "vo_range",
         so produce.py / qa.py use the source voice unchanged (same cache key as tts_cached).

Storyboard:
  "vo_source": {"audio": "output/src/vo.wav", "words": "output/src/stt.json"},
  scenes: "vo_range": [start_s, end_s]  (cut at word boundaries; give "gap_after_ms": 0 so the
  original pacing is kept), "vo" = the words spoken in that range (captions + QA word count).
produce.py calls `slice` automatically when the storyboard has "vo_source".
STT uses Cartesia (already connected); never the Cloudflare quota (images only).
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "output")


def cache_key(text, voice=""):
    voice = voice or os.environ.get("CARTESIA_VOICE_ID", "")
    cfg = "|".join(os.environ.get(k, "") for k in ("CARTESIA_MODEL", "CARTESIA_EMOTION", "CARTESIA_SPEED", "CARTESIA_VOLUME"))
    return hashlib.sha1(f"{voice}|{text}{('|' + cfg) if cfg.strip('|') else ''}".encode()).hexdigest()[:16]


def stt_words(path):
    """Cartesia STT words -> [{text, start, end}] with '-ibu' style pieces merged into the previous word."""
    out = []
    for w in json.load(open(path))["words"]:
        t = w["word"].strip()
        if not t:
            continue
        if t.startswith("-") and out:
            out[-1]["text"] += t
            out[-1]["end"] = w["end"]
        else:
            out.append({"text": t, "start": w["start"], "end": w["end"]})
    return out


def transcribe(src, outdir):
    import urllib.request, uuid
    os.makedirs(outdir, exist_ok=True)
    wav, wav16 = os.path.join(outdir, "vo.wav"), os.path.join(outdir, "vo16.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "44100", wav], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav16], check=True)
    b = uuid.uuid4().hex
    fields = [("model", "ink-whisper"), ("language", os.environ.get("VO_SOURCE_LANG", "id")), ("timestamp_granularities[]", "word")]
    body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields)
    body += (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="vo.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode()
             + open(wav16, "rb").read() + f"\r\n--{b}--\r\n".encode())
    key = os.environ.get("CARTESIA_API_KEY", "proxy")   # the agent proxy injects the real key
    req = urllib.request.Request("https://api.cartesia.ai/stt", data=body, method="POST", headers={
        "Content-Type": f"multipart/form-data; boundary={b}", "X-API-Key": key, "Authorization": f"Bearer {key}",
        "Cartesia-Version": os.environ.get("CARTESIA_VERSION", "2025-04-16")})
    d = json.load(urllib.request.urlopen(req, timeout=300))
    json.dump(d, open(os.path.join(outdir, "stt.json"), "w"), ensure_ascii=False, indent=1)
    print(d.get("text", ""))
    print(" ".join(f"{w['text']}[{w['start']:.2f}]" for w in stt_words(os.path.join(outdir, "stt.json"))))


def slice_sb(sb_path):
    sb = json.load(open(sb_path))
    src = sb.get("vo_source")
    if not src:
        return
    audio = os.path.join(ROOT, src["audio"]) if not os.path.isabs(src["audio"]) else src["audio"]
    words = stt_words(os.path.join(ROOT, src["words"]) if not os.path.isabs(src["words"]) else src["words"])
    os.makedirs(os.path.join(OUT, "vo"), exist_ok=True)
    for s in sb["scenes"]:
        if "vo_range" not in s:
            continue
        a, b = s["vo_range"]
        h = cache_key(s["vo"], sb.get("voice", ""))
        mp3, side = os.path.join(OUT, "vo", f"{h}.mp3"), os.path.join(OUT, "vo", f"{h}.words.json")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", audio,
                        "-af", "afade=t=in:d=0.015,areverse,afade=t=in:d=0.03,areverse",
                        "-ar", "44100", "-c:a", "libmp3lame", "-q:a", "1", mp3], check=True)
        ws = [w for w in words if a - 0.02 <= w["start"] < b]
        dur_ms = round((b - a) * 1000)
        out = [{"text": w["text"], "start_ms": max(0, round((w["start"] - a) * 1000)),
                "end_ms": min(dur_ms, round((min(w["end"], w["start"] + 0.6) - a) * 1000))} for w in ws]
        json.dump({"duration_ms": dur_ms, "words": out, "source": [a, b]}, open(side, "w"), ensure_ascii=False, indent=1)
        n_vo = len([t for t in re.split(r"\s+", s["vo"].strip()) if re.search(r"\w", t)])
        flag = "" if n_vo == len(out) else f"   ⚠ vo has {n_vo} words, range has {len(out)}: {' '.join(w['text'] for w in out)}"
        print(f"  VO   (source {a:.2f}-{b:.2f}s) scene {s['id']}: {len(out)} words{flag}")


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "transcribe":
        transcribe(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] == "slice":
        slice_sb(sys.argv[2])
    else:
        sys.exit(__doc__)
