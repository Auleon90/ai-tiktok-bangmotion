#!/usr/bin/env python3
"""Cartesia TTS (sonic-3, SSE) -> MP3 + per-word timestamps.

Usage: python3 tts.py "<text>" output.mp3 [voice_id]
Env:   CARTESIA_API_KEY, CARTESIA_VOICE_ID (optional)

Writes:
  output.mp3          audio, leading/trailing silence trimmed
  output.words.json   {"duration_ms": int, "words": [{"text", "start_ms", "end_ms"}]}

Note: sonic-2 rejects language "id"; sonic-3 supports Indonesian and timestamps.
"""
import sys, os, json, base64, subprocess, requests

API_KEY  = os.environ.get("CARTESIA_API_KEY", "")
API_KEY_2 = os.environ.get("CARTESIA_API_KEY_2", "")
ENDPOINT = "https://api.cartesia.ai/tts/sse"
VERSION  = os.environ.get("CARTESIA_VERSION", "2026-08-14")
MODEL    = os.environ.get("CARTESIA_MODEL", "sonic-3.6")
RATE     = 44100
BYTES_PER_SAMPLE = 2  # pcm_s16le mono
LEAD_PAD_S  = 0.12    # silence kept before first word
TRAIL_PAD_S = 0.25    # silence kept after last word

DEFAULT_VOICE   = os.environ.get("CARTESIA_VOICE_ID", "04b567df-2923-4b0c-896b-4b7df0a07e1a")  # Galang - Serene Communicator (id-ID)
DEFAULT_SPEED   = float(os.environ.get("CARTESIA_SPEED", "1.0"))
DEFAULT_VOLUME  = float(os.environ.get("CARTESIA_VOLUME", "1.0"))
DEFAULT_EMOTION = os.environ.get("CARTESIA_EMOTION", "excited")


def _api_keys():
    return [k for k in (API_KEY, API_KEY_2) if k]


def tts(text: str, out_file: str, voice_id: str = DEFAULT_VOICE):
    keys = _api_keys()
    if not keys:
        sys.exit("ERROR: CARTESIA_API_KEY not set.")

    payload = {
        "model_id": MODEL,
        "transcript": text,
        "voice": {"mode": "id", "id": voice_id or DEFAULT_VOICE},
        "language": "id",
        "add_timestamps": True,
        "output_format": {"container": "raw", "encoding": "pcm_s16le", "sample_rate": RATE},
        "generation_config": {
            "speed": DEFAULT_SPEED,
            "volume": DEFAULT_VOLUME,
            "emotion": DEFAULT_EMOTION,
        },
    }

    r = None
    for idx, key in enumerate(keys):
        r = requests.post(
            ENDPOINT,
            headers={
                "Authorization": f"Bearer {key}",
                "Cartesia-Version": VERSION,
                "Content-Type": "application/json",
            },
            json=payload, stream=True, timeout=120,
        )
        if r.status_code == 200:
            break
        if r.status_code in (401, 402) and idx + 1 < len(keys):
            continue
        sys.exit(f"ERROR Cartesia {r.status_code}: {r.text[:300]}")
    if r is None or r.status_code != 200:
        sys.exit("ERROR Cartesia: no working API key.")

    pcm = bytearray()
    words = []
    for raw in r.iter_lines(decode_unicode=True):
        if not raw or not raw.startswith("data:"):
            continue
        msg = json.loads(raw[5:].strip())
        if msg.get("type") == "error" or msg.get("error"):
            sys.exit(f"ERROR Cartesia stream: {msg}")
        if msg.get("type") == "chunk" and msg.get("data"):
            pcm += base64.b64decode(msg["data"])
        wt = msg.get("word_timestamps")
        if wt:
            for w, s, e in zip(wt["words"], wt["start"], wt["end"]):
                words.append({"text": w, "start": s, "end": e})

    if not pcm:
        sys.exit("ERROR: no audio received")

    total_s = len(pcm) / (RATE * BYTES_PER_SAMPLE)
    cut_start = max(0.0, words[0]["start"] - LEAD_PAD_S) if words else 0.0
    cut_end = min(total_s, words[-1]["end"] + TRAIL_PAD_S) if words else total_s
    a = int(cut_start * RATE) * BYTES_PER_SAMPLE
    b = int(cut_end * RATE) * BYTES_PER_SAMPLE
    pcm = pcm[a:b]

    proc = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1",
         "-i", "pipe:0", "-c:a", "libmp3lame", "-q:a", "2", out_file],
        input=bytes(pcm), capture_output=True,
    )
    if proc.returncode != 0:
        sys.exit(f"ffmpeg error: {proc.stderr.decode()[-400:]}")

    duration_ms = round(len(pcm) / (RATE * BYTES_PER_SAMPLE) * 1000)
    out_words = [
        {"text": w["text"],
         "start_ms": round((w["start"] - cut_start) * 1000),
         "end_ms": round((w["end"] - cut_start) * 1000)}
        for w in words
    ]
    side = os.path.splitext(out_file)[0] + ".words.json"
    with open(side, "w") as f:
        json.dump({"duration_ms": duration_ms, "words": out_words}, f, ensure_ascii=False, indent=1)

    print(f"OK  {out_file}  {duration_ms} ms  {len(out_words)} words")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("Usage: tts.py <text> <output.mp3> [voice_id]")
    tts(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else DEFAULT_VOICE)
