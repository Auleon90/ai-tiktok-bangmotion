#!/usr/bin/env python3
"""Render project.json -> mp4 (with optional 3D Sculta scenes). Usage: render.py project.json out.mp4"""
import json, os, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "..", ".."))
if os.path.join(REPO_ROOT, "scripts") not in sys.path:
    sys.path.insert(0, os.path.join(REPO_ROOT, "scripts"))
import sculta_helper  # noqa: E402

IMG = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
FONTS = ["C:/Windows/Fonts/frahv.ttf", "C:/Windows/Fonts/ariblk.ttf",
         "/System/Library/Fonts/Supplemental/Arial Black.ttf",
         "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf",
         "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]

def ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)

def camera(keys, t):
    if t <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            k = ease((t - a[0]) / max(b[0] - a[0], 1e-6))
            return [p + (q - p) * k for p, q in zip(a[1:], b[1:])]
    return keys[-1][1:]

class Scene:
    def __init__(s, c, base, W, H, tmp_dir=None, idx=0):
        s.c, s.W, s.H = c, W, H
        s.dur = c["dur"]
        s.keys = c.get("keys") or [[0, .5, .5, 1.0], [s.dur, .5, .5, 1.06]]
        s.sculta_frames = None
        if sculta_helper.is_sculta_scene(c, src_keys=("src",)):
            s.still = True
            pngs, scfg = sculta_helper.render_sculta_pngs(c, base, tmp_dir, idx=idx, src_keys=("src",))
            grade_name = c.get("grade") or "neutral"
            dark_bg = bool(scfg.get("dark_bg", True))
            scale = float(scfg.get("scale", 0.92))
            y_offset = float(scfg.get("y_offset", 0.43))
            s.sculta_frames = [
                sculta_helper.composite_sculta_rgb(
                    p, W=W, H=H, grade_name=grade_name, dark_bg=dark_bg, scale=scale, y_offset=y_offset
                )[:, :, ::-1].copy()
                for p in pngs
            ]
            s.img = s.sculta_frames[0]
            return
        path = os.path.join(base, c["src"])
        if not os.path.isfile(path): sys.exit("File tidak ada: " + path)
        s.still = os.path.splitext(path)[1].lower() in IMG
        if s.still:
            s.img = np.array(Image.open(path).convert("RGB"))[:, :, ::-1].copy()
        else:
            s.cap = cv2.VideoCapture(path)
            s.fps = s.cap.get(cv2.CAP_PROP_FPS) or 30
            s.i, s.img = -1, None
    def frame(s, t):
        if s.sculta_frames is not None:
            s.img = sculta_helper.sample_frame(s.sculta_frames, t / max(s.dur, 1e-6))
        elif not s.still:
            want = int(t * s.fps)
            while s.i < want:
                ok, f = s.cap.read()
                if not ok: break
                s.img, s.i = f, s.i + 1
            if s.img is None: sys.exit("Video tidak terbaca: " + s.c["src"])
        h, w = s.img.shape[:2]
        cx, cy, z = camera(s.keys, t)
        k = max(s.W / w, s.H / h) * max(z, 1.0)
        x = min(max(cx * w, s.W / k / 2), w - s.W / k / 2)
        y = min(max(cy * h, s.H / k / 2), h - s.H / k / 2)
        M = np.float32([[k, 0, s.W / 2 - k * x], [0, k, s.H / 2 - k * y]])
        out = cv2.warpAffine(s.img, M, (s.W, s.H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        g = s.c.get("grade")
        if g in ("warm", "night"):
            mul = (0.82, 0.97, 1.08) if g == "warm" else (1.05, 0.72, 0.68)  # BGR
            out = np.clip(out * np.float32(mul), 0, 255).astype(np.uint8)
        return out

def transition(a, b, p, kind):
    H, W = a.shape[:2]
    k = ease(p)
    mix = lambda u, v, q: cv2.addWeighted(u, 1 - q, v, q, 0)
    if kind == "dissolve": return mix(a, b, p)
    if kind == "zoom":
        M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1 + 1.5 * k)
        return mix(cv2.warpAffine(a, M, (W, H), borderMode=cv2.BORDER_REPLICATE), b, k)
    if kind == "whip":
        x = int(W * k)
        out = np.hstack([a, b])[:, x:x + W]
        blur = int(W * .12 * np.sin(np.pi * p)) | 1
        return cv2.blur(out, (blur, 1))
    if kind == "split":
        out, x, half = b.copy(), int(W / 2 * k), W // 2
        if half - x > 0:
            out[:, :half - x] = a[:, x:half]
            out[:, half + x:] = a[:, half:W - x]
        return out
    sys.exit("Transisi tidak dikenal: " + kind)

def group(words):
    out = []
    for w in words:
        t = w["word"].strip()
        p = out[-1] if out else None
        if (p and p["n"] < 2 and len(p["text"]) + len(t) + 1 <= 9
                and p["text"][-1] not in ".,?!;:" and w["start"] - p["end"] < .15):
            p.update(text=p["text"] + " " + t, end=w["end"], n=2)
        else:
            out.append({"text": t, "start": w["start"], "end": w["end"], "n": 1})
    for a, b in zip(out, out[1:]):  # tahan sampai caption berikutnya jika jeda kecil
        if b["start"] - a["end"] < .4: a["end"] = b["start"]
    return out

def load_font(path, size):
    for p in ([path] if path else FONTS):
        if os.path.isfile(p):
            f = ImageFont.truetype(p, size)
            try: f.set_variation_by_name("Black")
            except Exception: pass
            return f
    sys.exit("Font tidak ditemukan; isi 'font' di project.json")

def caption_layer(text, W, H, font_path):
    size = round(W * .063)
    stroke = max(2, round(W * .006))
    f = load_font(font_path, size)
    while f.getlength(text) > W * .85 and size > 20:
        size -= 2
        f = load_font(font_path, size)
    pos = (W / 2, H * .705)
    sh = Image.new("RGBA", (W, H))
    ImageDraw.Draw(sh).text((pos[0], pos[1] + stroke), text, font=f, anchor="mm",
                            fill=(0, 0, 0, 170), stroke_width=stroke + 2, stroke_fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(stroke))
    ImageDraw.Draw(sh).text(pos, text, font=f, anchor="mm", fill="white", stroke_width=stroke, stroke_fill="black")
    box = sh.getbbox()
    if not box: return None
    arr = np.array(sh.crop(box)).astype(np.float32)
    return box, arr[:, :, 2::-1], arr[:, :, 3:] / 255

def mix_audio(c, base, video, out, total):
    inputs, filt, labels = [], [], []
    def add(src, extra=()):
        inputs.extend([*extra, "-i", os.path.join(base, src)])
        return inputs.count("-i")  # input 0 = video
    if c.get("voice"):
        i = add(c["voice"])
        filt.append(f"[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,apad[v]")
        labels.append("[v]")
    if c.get("music"):
        i = add(c["music"], ("-stream_loop", "-1"))
        filt.append(f"[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.12[m]")
        labels.append("[m]")
    for n, s in enumerate(c.get("sfx", [])):
        i = add(s["src"])
        ms = int(s["t"] * 1000)
        filt.append(f"[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={ms}:all=1,volume={s.get('gain', .5)}[s{n}]")
        labels.append(f"[s{n}]")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", video, *inputs]
    if labels:
        filt.append("".join(labels) + f"amix=inputs={len(labels)}:duration=longest:normalize=0,"
                    f"loudnorm=I={c.get('lufs', -18)}:TP=-6:LRA=5,aresample=44100[a]")
        cmd += ["-filter_complex", ";".join(filt), "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "copy", "-t", f"{total:.3f}", out]
    subprocess.run(cmd, check=True)

def main(spec, out):
    c = json.load(open(spec, encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(spec))
    W, H = c.get("size", [1080, 1920])
    fps = c.get("fps", 30)
    with tempfile.TemporaryDirectory() as sculta_tmp:
        scenes = [Scene(s, base, W, H, tmp_dir=sculta_tmp, idx=idx) for idx, s in enumerate(c["scenes"])]
    starts = np.cumsum([0] + [s.dur for s in scenes])
    total = float(starts[-1])
    caps = c.get("captions") or group(c.get("words", []))
    cache = {}
    tmp = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False).name
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
                            "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                            "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for n in range(round(total * fps)):
        t = n / fps
        i = min(int(np.searchsorted(starts, t + 1e-9, "right")) - 1, len(scenes) - 1)
        local = t - starts[i]
        frame = scenes[i].frame(local)
        tr = scenes[i].c.get("transition", {"type": "cut"})
        td = tr.get("dur", .2)
        if i and tr["type"] != "cut" and local < td:
            prev = scenes[i - 1].frame(scenes[i - 1].dur + local)
            frame = transition(prev, frame, local / td, tr["type"])
        for cap in caps:
            if cap["start"] <= t < cap["end"]:
                if cap["text"] not in cache:
                    cache[cap["text"]] = caption_layer(cap["text"], W, H, c.get("font"))
                if cache[cap["text"]]:
                    (x0, y0, x1, y1), rgb, al = cache[cap["text"]]
                    roi = frame[y0:y1, x0:x1]
                    frame[y0:y1, x0:x1] = (roi * (1 - al) + rgb * al).astype(np.uint8)
                break
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    if enc.wait(): sys.exit("Encode gagal")
    mix_audio(c, base, tmp, out, total)
    os.remove(tmp)
    print(f"OK {out} ({total:.2f} dtk)")

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
