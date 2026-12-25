#!/usr/bin/env python3
"""Render project.json -> mp4 (1080x1920, with optional 3D Sculta scenes/elements). Usage: render.py project.json out.mp4"""
import json, os, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "..", ".."))
if os.path.join(REPO_ROOT, "scripts") not in sys.path:
    sys.path.insert(0, os.path.join(REPO_ROOT, "scripts"))
import sculta_helper  # noqa: E402

W, H = 1080, 1920
IMG = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
FONTS = ["/usr/share/fonts/truetype/google-fonts/ofl/nunito/Nunito[wght].ttf",
         "C:/Windows/Fonts/Nunito-ExtraBold.ttf", "C:/Windows/Fonts/arialbd.ttf",
         "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
         "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
# (tengah, tepi, grid)
THEMES = {"home": ("#fdeccb", "#f7dcae", False), "anatomy": ("#1c3a66", "#0e2040", True),
          "cells": ("#2b2350", "#161030", False), "alert": ("#1e5a52", "#10322f", False),
          "clinic": ("#e2f1f2", "#bcd6da", False), "vessel": ("#7a1c2e", "#47101f", False),
          "night": ("#2b3d60", "#1c2844", False)}
COL = {"yellow": ("#ffd43b", "#141a26"), "white": ("#ffffff", "#141a26"), "red": ("#e8604c", "#ffffff"),
       "green": ("#2e9e5b", "#ffffff"), "blue": ("#5ec4ff", "#0d2038"), "dark": ("#162033", "#ffffff")}
YELLOW = "#ffd43b"
FONT_PATH = None
_fonts = {}

def font(size):
    size = max(int(size), 8)
    if size not in _fonts:
        for p in ([FONT_PATH] if FONT_PATH else FONTS):
            if os.path.isfile(p):
                f = ImageFont.truetype(p, size)
                try: f.set_variation_by_name("ExtraBold")
                except Exception: pass
                _fonts[size] = f
                break
        else: sys.exit("Font tidak ditemukan; isi 'font' di project.json")
    return _fonts[size]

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


def color(name, i=0):
    return COL[name][i] if name in COL else name

def background(theme):
    a, b, grid = THEMES[theme]
    rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    y, x = np.mgrid[0:H, 0:W]
    d = np.clip(np.hypot((x - W / 2) / W, (y - H * .42) / H) * 1.7, 0, 1)[..., None]
    im = Image.fromarray((rgb(a) * (1 - d) + rgb(b) * d).astype(np.uint8)).convert("RGBA")
    if grid:
        g = Image.new("RGBA", (W, H))
        dr = ImageDraw.Draw(g)
        for p in range(0, H, 72):
            dr.line([(0, p), (W, p)], fill=(255, 255, 255, 12), width=2)
            dr.line([(p, 0), (p, H)], fill=(255, 255, 255, 12), width=2)
        im.alpha_composite(g)
    return im

def wrap(text, f, width):
    lines = []
    for para in text.split("\n"):
        line = ""
        for w in para.split():
            t = (line + " " + w).strip()
            if line and f.getlength(t) > width:
                lines.append(line); line = w
            else: line = t
        lines.append(line)
    return lines

def draw_element(e, age, base):
    """Kembalikan gambar RGBA untuk satu elemen."""
    kind = e["type"]
    if kind == "image":
        path = os.path.join(base, e["src"])
        if not os.path.isfile(path): sys.exit("File tidak ada: " + path)
        im = Image.open(path).convert("RGBA")
        w = e.get("w", im.width)
        return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(im)
    if kind == "pill":
        f = font(e.get("size", 38))
        lines = wrap(e["text"], f, 820)
        lh = f.size * 1.3
        w = max(f.getlength(s) for s in lines) + 52
        h = lh * len(lines) + 24
        bg, fg = COL[e.get("color", "yellow")]
        d.rounded_rectangle([0, 0, w, h], 24, fill=bg)
        for i, s in enumerate(lines):
            d.text((w / 2, 12 + lh * (i + .5)), s, font=f, fill=fg, anchor="mm")
    elif kind == "title":
        f = font(e.get("size", 96))
        lines = wrap(e["text"], f, 960)
        lh = f.size * 1.18
        for i, s in enumerate(lines):
            d.text((W / 2, lh * (i + .5) + 8), s, font=f, anchor="mm",
                   fill=YELLOW if i in e.get("highlight", []) else "white",
                   stroke_width=4, stroke_fill=(10, 16, 30, 220))
    elif kind == "number":
        v = e["value"]
        k = ease(age / e["count"]) if e.get("count") else 1
        d.text((W / 2, 120), str(round(v * k)), font=font(220), fill=color(e.get("color", "red")), anchor="mm")
        for i, s in enumerate(wrap(e.get("label", ""), font(52), 900)):
            d.text((W / 2, 280 + i * 68), s, font=font(52), fill="white", anchor="mm",
                   stroke_width=3, stroke_fill="#141a26")
    elif kind == "card":
        w, f = e.get("w", 900), font(44)
        lines = wrap(e["text"], f, w - 70)
        h = len(lines) * 56 + 56
        d.rounded_rectangle([4, 4, w, h], 30, fill="#f4f8f7",
                            outline=YELLOW if e.get("active") else None, width=8)
        for i, s in enumerate(lines):
            d.text((36, 58 + i * 56), s, font=f, fill="#14302e", anchor="lm")
        if e.get("dim"):
            im.putalpha(im.getchannel("A").point(lambda a: int(a * .35)))
    elif kind == "dots":
        n = round(e["filled"] * ease(age / 1.0))
        for i in range(100):
            x, y = (i % 10) * 36, (i // 10) * 46
            c = color(e.get("color", "green")) if i < n else (150, 170, 200, 90)
            d.ellipse([x + 7, y, x + 23, y + 16], fill=c)
            d.rounded_rectangle([x + 4, y + 18, x + 26, y + 40], 8, fill=c)
        d.text((180, 540), str(n), font=font(90), fill=color(e.get("color", "green")), anchor="mm")
        d.text((180, 620), e.get("label", ""), font=font(34), fill="white", anchor="mm")
    else:
        sys.exit("Elemen tidak dikenal: " + kind)
    if kind in ("title", "number"):
        box = im.getbbox()
        return im.crop((0, 0, W, box[3] + 6)) if box else im
    box = im.getbbox()
    return im.crop(box) if box else im

def paste(canvas, layer, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0: return
    if abs(scale - 1) > .002:
        layer = layer.resize((max(1, round(layer.width * scale)), max(1, round(layer.height * scale))), Image.BILINEAR)
    if alpha < .999:
        layer = layer.copy()
        layer.putalpha(layer.getchannel("A").point(lambda a: int(a * alpha)))
    x, y = round(cx - layer.width / 2), round(cy - layer.height / 2)
    full = Image.new("RGBA", canvas.size)
    full.paste(layer, (x, y))
    canvas.alpha_composite(full)

class Scene:
    def __init__(s, c, base, tmp_dir=None, idx=0):
        s.c, s.base, s.dur, s.tmp_dir, s.idx = c, base, c["dur"], tmp_dir, idx
        s.keys = c.get("keys") or [[0, .5, .5, 1.0], [s.dur, .5, .5, 1.04]]
        s.bg = background(c.get("theme", "anatomy"))
        s.cap, s.img, s.i, s.cache = None, None, -1, {}
        s.sculta_bg_frames, s.sculta_bg_cfg, s.sculta_elem_frames = None, None, {}
        if sculta_helper.is_sculta_scene(c, src_keys=("bg",)):
            pngs, scfg = sculta_helper.render_sculta_pngs(
                c, base, tmp_dir, idx=idx, src_keys=("bg",), label="scene"
            )
            s.sculta_bg_cfg = scfg
            dark_bg = bool(scfg.get("dark_bg", True))
            scale = float(scfg.get("scale", 0.88))
            target = int(W * scale)
            if dark_bg:
                s.sculta_bg_frames = [
                    np.asarray(sculta_helper.keyed_sculta_rgba(p, target_w=target, crop=False), dtype=np.uint8)
                    for p in pngs
                ]
            else:
                s.sculta_bg_frames = [
                    np.asarray(Image.open(p).convert("RGBA").resize((target, target), Image.LANCZOS), dtype=np.uint8)
                    for p in pngs
                ]
        elif c.get("bg"):
            path = os.path.join(base, c["bg"])
            if not os.path.isfile(path): sys.exit("File tidak ada: " + path)
            if os.path.splitext(path)[1].lower() in IMG: s.img = s.cover(Image.open(path))
            else:
                s.cap = cv2.VideoCapture(path)
                s.fps = s.cap.get(cv2.CAP_PROP_FPS) or 30
        for n, e in enumerate(c.get("elements", [])):
            if e.get("type") == "sculta":
                pngs, ecfg = sculta_helper.render_sculta_pngs(
                    e, base, tmp_dir, idx=idx * 100 + n, src_keys=("src", "file"), label="element"
                )
                tw = e.get("w") or round(W * float(ecfg.get("scale", 0.65)))
                s.sculta_elem_frames[n] = [
                    np.asarray(sculta_helper.keyed_sculta_rgba(p, target_w=tw, crop=True), dtype=np.uint8)
                    for p in pngs
                ]

    def cover(s, im):
        im = im.convert("RGBA")
        k = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        return im.crop((x, y, x + W, y + H))

    def elements(s, canvas, t, world):
        for n, e in enumerate(s.c.get("elements", [])):
            if bool(e.get("world")) != world: continue
            age = t - e.get("t", 0)
            end_t = e.get("end", 1e9)
            if age < 0 or t >= end_t: continue
            if e["type"] == "sculta":
                span = max(min(s.dur, end_t) - e.get("t", 0), 1e-6)
                arr = sculta_helper.sample_frame(s.sculta_elem_frames[n], age / span)
                layer = Image.fromarray(arr, mode="RGBA")
            else:
                animated = e.get("count") or e["type"] == "dots"
                if animated: layer = draw_element(e, age, s.base)
                else:
                    if n not in s.cache: s.cache[n] = draw_element(e, age, s.base)
                    layer = s.cache[n]
            k = ease(age / .3)
            paste(canvas, layer, e.get("x", W / 2), e.get("y", H / 2), k, .9 + .1 * k)

    def frame(s, t):
        canvas = s.bg.copy()
        if s.sculta_bg_frames is not None:
            arr = sculta_helper.sample_frame(s.sculta_bg_frames, t / max(s.dur, 1e-6))
            fg = Image.fromarray(arr, mode="RGBA")
            y_off = float(s.sculta_bg_cfg.get("y_offset", 0.45))
            paste(canvas, fg, W / 2, H * y_off)
        elif s.cap is not None:
            want = int(t * s.fps)
            while s.i < want:
                ok, f = s.cap.read()
                if not ok: break
                s.last, s.i = f, s.i + 1
            canvas = s.cover(Image.fromarray(cv2.cvtColor(s.last, cv2.COLOR_BGR2RGB)))
        elif s.img is not None:
            canvas.alpha_composite(s.img)
        s.elements(canvas, t, True)
        cx, cy, z = camera(s.keys, t)
        z = max(z, 1.0)
        x = min(max(cx * W, W / z / 2), W - W / z / 2)
        y = min(max(cy * H, H / z / 2), H - H / z / 2)
        M = np.float32([[z, 0, W / 2 - z * x], [0, z, H / 2 - z * y]])
        out = Image.fromarray(cv2.warpAffine(np.array(canvas), M, (W, H), flags=cv2.INTER_LINEAR,
                                             borderMode=cv2.BORDER_REPLICATE))
        s.elements(out, t, False)
        return out

def minutes(s):
    h, m = s.replace(":", ".").split(".")
    return int(h) * 60 + int(m)

def draw_hud(canvas, hud, t):
    if not hud or not (hud.get("start", 0) <= t < hud.get("end", 1e9)): return
    keys = [[k[0], minutes(k[1]), k[2]] for k in hud["keys"]]
    a, b = keys[0], keys[0]
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]: break
    p = min(max((t - a[0]) / max(b[0] - a[0], 1e-6), 0), 1)  # linear: hitungan berjalan
    clock, val = (a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p)
    im = Image.new("RGBA", (788, 168))
    d = ImageDraw.Draw(im)
    done = t >= hud.get("resolved", 1e9)
    d.rounded_rectangle([3, 3, 784, 164], 42, fill=(20, 28, 46, 225),
                        outline="#5ee6a8" if done else None, width=5)
    d.text((170, 84), f"{int(clock) // 60 % 24:02d}.{int(clock) % 60:02d}", font=font(84), fill="white", anchor="mm")
    d.line([(342, 30), (342, 138)], fill="#4a5a78", width=4)
    num = f"{val:.1f}".replace(".", ",") if val < 100 else str(int(val))
    if val == 0: num = "0"
    d.text((372, 44), hud.get("label", ""), font=font(30), fill="white", anchor="lm")
    d.text((372, 90), f"{num} {hud.get('unit', '')}".strip(), font=font(56),
           fill="#ff7b6b" if val else "#9ff0b8", anchor="lm")
    d.text((372, 137), hud.get("note", ""), font=font(23), fill="#b8c2d6", anchor="lm")
    paste(canvas, im, W / 2, 180, ease((t - hud.get("start", 0)) / .3))

def phrases(words):
    out, cur = [], []
    for w in words:
        if cur and (len(cur) >= 6 or len(" ".join(x["word"] for x in cur + [w])) > 34
                    or cur[-1]["word"].rstrip('"')[-1:] in ".?!,:;" and len(cur) >= 2
                    or w["start"] - cur[-1]["end"] > .5):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    res = [{"words": p, "start": p[0]["start"], "end": p[-1]["end"]} for p in out]
    for a, b in zip(res, res[1:]):
        if b["start"] - a["end"] < .5: a["end"] = b["start"]
    return res

def draw_caption(canvas, ph, t):
    words = [w["word"].strip() for w in ph["words"]]
    active = 0
    for i, w in enumerate(ph["words"]):
        if t >= w["start"]: active = i
    size = 46
    while font(size).getlength(" ".join(words)) > 940 and size > 26: size -= 2
    f = font(size)
    total = f.getlength(" ".join(words))
    im = Image.new("RGBA", (int(total) + 56, 86))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, 85], 20, fill=(18, 20, 32, 225))
    x = 28
    for i, w in enumerate(words):
        d.text((x, 43), w, font=f, fill=YELLOW if i == active else "white", anchor="lm")
        x += f.getlength(w + " ")
    paste(canvas, im, W / 2, 1480, ease((t - ph["start"] + .03) / .12))

def transition(a, b, p, kind):
    if kind == "dissolve": return Image.blend(a, b, ease(p))
    if kind == "blink":  # kelopak mata menutup lalu membuka
        img = (a if p < .5 else b).copy()
        h = int(H / 2 * (1 - abs(p * 2 - 1)))
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, W, h], fill="black")
        d.rectangle([0, H - h, W, H], fill="black")
        return img
    sys.exit("Transisi tidak dikenal: " + kind)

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
                    f"loudnorm=I={c.get('lufs', -14)}:TP=-1.5:LRA=5,aresample=44100[a]")
        cmd += ["-filter_complex", ";".join(filt), "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "copy", "-t", f"{total:.3f}", out]
    subprocess.run(cmd, check=True)

def main(spec, out):
    global FONT_PATH
    c = json.load(open(spec, encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(spec))
    FONT_PATH = os.path.join(base, c["font"]) if c.get("font") else None
    fps = c.get("fps", 30)
    with tempfile.TemporaryDirectory() as sculta_tmp:
        scenes = [Scene(s, base, tmp_dir=sculta_tmp, idx=idx) for idx, s in enumerate(c["scenes"])]
    starts = np.cumsum([0] + [s.dur for s in scenes])
    total = float(starts[-1])
    caps = phrases(c.get("words", []))
    tmp = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False).name
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba",
                            "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                            "-crf", "19", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for n in range(round(total * fps)):
        t = n / fps
        i = min(int(np.searchsorted(starts, t + 1e-9, "right")) - 1, len(scenes) - 1)
        local = t - starts[i]
        frame = scenes[i].frame(local)
        tr = scenes[i].c.get("transition", {"type": "dissolve"})
        td = tr.get("dur", .25)
        if i and tr["type"] != "cut" and local < td:
            prev = scenes[i - 1].frame(scenes[i - 1].dur + local)
            frame = transition(prev, frame, local / td, tr["type"])
        draw_hud(frame, c.get("hud"), t)
        for ph in caps:
            if ph["start"] <= t < ph["end"]:
                draw_caption(frame, ph, t); break
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    if enc.wait(): sys.exit("Encode gagal")
    mix_audio(c, base, tmp, out, total)
    os.remove(tmp)
    print(f"OK {out} ({total:.2f} dtk)")

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
