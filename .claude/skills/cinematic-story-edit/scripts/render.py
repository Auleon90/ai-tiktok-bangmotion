#!/usr/bin/env python3
"""Render a vertical 9:16 video in the cinematic-story-edit style (Style #27)
with built-in headless 3D Sculta rendering support.

Usage:
  python3 render.py project.json -o out.mp4

Needs: python3, numpy, Pillow, ffmpeg/ffprobe.
Optional (for 3D scenes): sculta binary or `npx -y sculta-3d`.
Paths in project.json are relative to project.json.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS, WHIP, BLINK = 1080, 1920, 30, 12, 8
CREAM, GOLD, DIM = (241, 227, 212), (232, 197, 142), (184, 145, 95)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SKILL_DIR = os.path.dirname(SCRIPT_DIR)
REPO_ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))

FONT_DIRS = [
    os.path.join(SKILL_DIR, "resources", "fonts"),
    os.path.join(REPO_ROOT, "assets", "fonts"),
    "C:/Windows/Fonts",
    "/System/Library/Fonts/Supplemental",
    os.path.expanduser("~/Library/Fonts"),
    "/usr/share/fonts",
]
FONTS = {
    "xbold": [
        "PlusJakartaSans-ExtraBold.ttf",
        "jakarta-800.woff2",
        "inter-latin-800-normal.woff2",
        "Poppins-ExtraBold.ttf",
        "Poppins-Bold.ttf",
        "arialbd.ttf",
        "Arial Bold.ttf",
        "DejaVuSans-Bold.ttf",
    ],
    "bi": [
        "PlusJakartaSans-BoldItalic.ttf",
        "Poppins-BoldItalic.ttf",
        "arialbi.ttf",
        "Arial Bold Italic.ttf",
        "FreeSansBoldOblique.ttf",
        "DejaVuSans-BoldOblique.ttf",
        "LiberationSans-BoldItalic.ttf",
        "playfair-display-latin-400-italic.woff2",
    ],
    "serif": [
        "DMSerifDisplay-Regular.ttf",
        "playfair-display-latin-800-normal.woff2",
        "playfair-900.woff2",
        "playfair-display-latin-700-normal.woff2",
        "georgiab.ttf",
        "Georgia Bold.ttf",
        "DejaVuSerif-Bold.ttf",
        "LiberationSerif-Bold.ttf",
    ],
}
_index, _cache = None, {}


def font(kind, size):
    global _index
    if _index is None:
        _index = {}
        for d in FONT_DIRS:
            if not os.path.isdir(d):
                continue
            for root, _, files in os.walk(d):
                for f in files:
                    _index.setdefault(f.lower(), os.path.join(root, f))
    if (kind, size) not in _cache:
        path = next((_index[n.lower()] for n in FONTS[kind] if n.lower() in _index), None)
        if not path:
            raise SystemExit(f"No font for '{kind}'. Put .ttf/.woff2 files in resources/fonts/.")
        _cache[kind, size] = ImageFont.truetype(path, size)
    return _cache[kind, size]


def fit(text_s, kind, size, maxw, space=0):
    while size > 14 and font(kind, size).getlength(text_s) + space * len(text_s) > maxw:
        size -= 2
    return font(kind, size)


def draw_text(d, xy, s, f, fill, a=1.0, space=0, center=True, stroke=0):
    x, y = xy
    w = f.getlength(s) + space * max(len(s) - 1, 0)
    if center:
        x -= w / 2
    kw = dict(
        font=f,
        fill=fill + (int(255 * a),),
        anchor="lm",
        stroke_width=stroke,
        stroke_fill=(24, 8, 2, int(255 * a)),
    )
    if not space:
        d.text((x, y), s, **kw)
    else:
        for ch in s:
            d.text((x, y), ch, **kw)
            x += f.getlength(ch) + space


def pill(d, cy, s, f, bg, fg, a=1.0, x=None, pad=(30, 16), r=10, outline=None):
    w = f.getlength(s)
    left = W / 2 - w / 2 - pad[0] if x is None else x
    h = f.size / 2 + pad[1]
    d.rounded_rectangle(
        [left, cy - h, left + w + 2 * pad[0], cy + h],
        r,
        fill=bg + (int(255 * a),) if bg else None,
        outline=outline + (int(255 * a),) if outline else None,
        width=2,
    )
    draw_text(d, (left + pad[0], cy), s, f, fg, a, center=False)


def ramp(t, start, length=0.2):
    return float(np.clip((t - start) / length, 0, 1))


def layer():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def overlays(sc, t, dur, handle):
    im = layer()
    d = ImageDraw.Draw(im)
    if handle:
        draw_text(d, (75, 167), handle, font("xbold", 28), CREAM, 0.30, space=4, center=False)
    fade = min(ramp(t, 0.15), ramp(dur - t, 0.15))
    if sc.get("tag"):
        bg = (72, 6, 1) if sc["tag"].get("variant") == "red" else (12, 4, 0)
        s = sc["tag"]["text"].upper()
        tag_a = 1.0 if sc.get("hook") and t < 0.2 else fade
        pill(d, 317, s, fit(s, "xbold", 40, 900), bg, (233, 203, 179), tag_a)
    if sc.get("time_tag"):
        s = sc["time_tag"].upper()
        pill(d, 250, s, fit(s, "xbold", 26, 900), (12, 4, 0), (223, 206, 185), fade * 0.85, x=40, pad=(16, 10), r=6)
    if sc.get("badge"):
        s = sc["badge"].upper()
        pill(d, 1152, s, fit(s, "xbold", 36, 900), (144, 28, 25), (251, 225, 205), pad=(26, 13))
    hook = sc.get("hook") or []
    for i, line in enumerate(hook):
        if i == 0:
            line = "\u201c" + line
        if i == len(hook) - 1:
            line += "\u201d"
        draw_text(
            d,
            (W / 2, 1275 + i * 96),
            line,
            fit(line, "xbold", 84, 980),
            GOLD if i == len(hook) - 1 else CREAM,
            stroke=5,
        )
    for c in sc.get("captions", []):
        start, end = c["start"], c["end"]
        if not start <= t < c.get("hold", end + 0.8):
            continue
        words = c["text"].split()
        a = ramp(t, start, 0.15)
        times = c.get("word_times")
        if not times:
            n = np.cumsum([0] + [len(w) + 1 for w in words])
            times = start + (end - start) * n[:-1] / n[-1]
        words[0] = "\u201c" + words[0]
        words[-1] += "\u201d"
        size = 44
        while True:
            f, lines = font("bi", size), [[]]
            for i, w in enumerate(words):
                if lines[-1] and f.getlength(" ".join([words[j] for j in lines[-1]] + [w])) > 860:
                    lines.append([])
                lines[-1].append(i)
            if len(lines) <= 2 or size <= 28:
                break
            size -= 2
        top = 1504 - (len(lines) - 1) * 30
        if c.get("speaker"):
            draw_text(d, (W / 2, top - 62), c["speaker"].upper(), font("xbold", 28), GOLD, a, space=3, stroke=1)
        widths = [f.getlength(" ".join(words[i] for i in ln)) for ln in lines]
        bw = max(widths) / 2 + 28
        d.rounded_rectangle(
            [W / 2 - bw, top - 34, W / 2 + bw, top + 34 + (len(lines) - 1) * 60],
            10,
            fill=(8, 4, 2, int(165 * a)),
        )
        for k, ln in enumerate(lines):
            x = W / 2 - widths[k] / 2
            for i in ln:
                if t >= times[i]:
                    draw_text(d, (x, top + k * 60), words[i], f, (246, 217, 176), a, center=False)
                x += f.getlength(words[i] + " ")
    ti = sc.get("title")
    if ti:
        start = ti.get("start", 0.35)
        out = ramp(start + ti.get("hold", 2.6) - t, 0, 0.4)
        tl = layer()
        td = ImageDraw.Draw(tl)
        if ti.get("eyebrow"):
            ey = ti["eyebrow"].upper()
            draw_text(td, (69, 268), ey, fit(ey, "xbold", 30, 800, 5), DIM, out, space=5, center=False)
        draw_text(
            td,
            (69, 355),
            ti["text"],
            fit(ti["text"], "serif", 96, 940),
            (239, 224, 204),
            out,
            center=False,
            stroke=1,
        )
        edge = ramp(t, start, 0.55) * (W + 200) - 200
        mask = np.clip((edge + 200 - np.arange(W)) / 200, 0, 1)
        alpha = np.asarray(tl.getchannel("A"), np.float32) * mask
        tl.putalpha(Image.fromarray(alpha.astype(np.uint8)))
        im.alpha_composite(tl)
        d = ImageDraw.Draw(im)
        if ti.get("sub"):
            draw_text(
                d,
                (69, 425),
                ti["sub"].upper(),
                font("xbold", 24),
                CREAM,
                min(ramp(t, start + 0.55, 0.3), out) * 0.75,
                space=4,
                center=False,
            )
    return im


def end_card(e, handle, t):
    im = Image.new("RGBA", (W, H), (4, 1, 0, 255))
    tl = layer()
    d = ImageDraw.Draw(tl)
    if handle:
        # Keep watermark visible across the entire end card (repo rule)
        wd = ImageDraw.Draw(im)
        draw_text(wd, (75, 167), handle, font("xbold", 28), CREAM, 0.30, space=4, center=False)
    s = e.get("eyebrow", "").upper()
    draw_text(d, (W / 2, 579), s, fit(s, "xbold", 30, 900, 6), DIM, space=6)
    for i, s in enumerate(e.get("headline", [])[:2]):
        draw_text(d, (W / 2, 677 + i * 99), s, fit(s, "serif", 90, 960), (246, 223, 195))
    for i, s in enumerate(e.get("note", [])[:2]):
        draw_text(d, (W / 2, 916 + i * 54), s, fit(s, "xbold", 34, 920), (172, 151, 130))
    if e.get("button"):
        pill(d, 1093, e["button"], fit(e["button"], "xbold", 42, 800), None, CREAM, pad=(46, 24), r=48, outline=DIM)
    if e.get("cta"):
        draw_text(d, (W / 2, 1180), e["cta"], fit(e["cta"], "xbold", 32, 920), DIM)
    a = ramp(t, 0.15, 0.3)
    tl.putalpha(tl.getchannel("A").point(lambda v: int(v * a)))
    im.alpha_composite(tl)
    return im.convert("RGB")


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - 0.5 * np.clip((((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.65)) ** 2) - 0.15, 0, 1)
VIG *= np.interp(yy, [0, H * 0.22, H * 0.72, H], [0.6, 1, 1, 0.65])
VIG = VIG[..., None].astype(np.float32)
GRADES = {
    "cold": (0.62, (0.93, 0.96, 1.04)),
    "neutral": (0.88, (1.03, 0.98, 0.92)),
    "warm": (1.00, (1.14, 0.99, 0.78)),
}
SCULTA_BG = {
    "cold": ((10, 16, 28), (34, 54, 78)),
    "neutral": ((13, 12, 11), (46, 38, 30)),
    "warm": ((18, 10, 5), (66, 40, 18)),
}


def grade(a, name):
    sat, tint = GRADES.get(name, GRADES["neutral"])
    a = a.astype(np.float32)
    g = a @ np.array([0.299, 0.587, 0.114], np.float32)
    a = g[..., None] + (a - g[..., None]) * sat
    a = (a - 110) * 1.06 + 106
    return np.clip(a * np.array(tint, np.float32) * VIG, 0, 255).astype(np.uint8)


def hblur(a, k):
    """Horizontal box blur, kernel k pixels."""
    if k < 2:
        return a
    p = np.pad(a.astype(np.uint32), ((0, 0), (k // 2 + 1, k - k // 2 - 1), (0, 0)), mode="edge")
    c = np.cumsum(p, axis=1, dtype=np.uint32)
    return ((c[:, k:] - c[:, :-k]) // k).astype(np.uint8)


# ---- 3D Sculta support ----------------------------------------------------

_SCULTA_CMD = None


def find_sculta_cmd():
    global _SCULTA_CMD
    if _SCULTA_CMD is not None:
        return _SCULTA_CMD
    if shutil.which("sculta"):
        _SCULTA_CMD = ["sculta"]
        return _SCULTA_CMD
    npx_matches = sorted(glob.glob(os.path.expanduser("~/.npm/_npx/*/node_modules/sculta-3d/bin/sculta.mjs")))
    if npx_matches and shutil.which("node"):
        _SCULTA_CMD = ["node", npx_matches[-1]]
        return _SCULTA_CMD
    _SCULTA_CMD = ["npx", "-y", "sculta-3d"]
    return _SCULTA_CMD


def _studio_backdrop(grade_name):
    outer, inner = SCULTA_BG.get(grade_name, SCULTA_BG["neutral"])
    outer = np.array(outer, np.float32)
    inner = np.array(inner, np.float32)
    dist = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.43) / (H * 0.34)) ** 2)
    mix = np.clip(1.0 - dist, 0.0, 1.0) ** 1.45
    bg = outer + (inner - outer) * mix[..., None]
    return bg.astype(np.uint8)


def _key_sculta_bg(rgb_arr, tol=28):
    """Remove Sculta's flat light studio backdrop (including inside hollow rings)
    and suppress its tiny top-left corner axis/scale gizmo."""
    h, w, _ = rgb_arr.shape
    arr = rgb_arr.astype(np.float32)
    corners = np.stack([arr[0, 0], arr[0, -1], arr[-1, 0], arr[-1, -1]])
    bg_col = np.median(corners, axis=0)
    dist = np.linalg.norm(arr - bg_col, axis=2)

    # Low-saturation pixels near the studio backdrop color (clears interior ring holes too)
    max_c = arr.max(axis=2)
    min_c = arr.min(axis=2)
    sat = max_c - min_c
    bg_mask = (dist <= tol) | ((dist <= tol * 1.45) & (sat <= 16) & (max_c >= 218))

    # Suppress Sculta's small corner gizmo/text in top-left corner
    gy, gx = int(h * 0.08), int(w * 0.14)
    bg_mask[:gy, :gx] = True

    alpha = np.where(bg_mask, 0, 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha, mode="L").filter(ImageFilter.GaussianBlur(radius=1.0))

    # Remove residual bright halo on anti-aliased silhouettes
    a_f = np.asarray(alpha_img, np.float32) / 255.0
    fg_rgb = arr.copy()
    fringe = (a_f > 0.02) & (a_f < 0.96) & (dist < tol * 2.5)
    fg_rgb[fringe] *= a_f[fringe, None] * 0.78 + 0.22
    return np.clip(fg_rgb, 0, 255).astype(np.uint8), alpha_img


def _composite_sculta(png_path, grade_name, dark_bg=True, scale=0.92, y_offset=0.43):
    im = Image.open(png_path).convert("RGB")
    if dark_bg:
        canvas = Image.fromarray(_studio_backdrop(grade_name), mode="RGB").convert("RGBA")
        rgb, alpha = _key_sculta_bg(np.asarray(im))
        fg = Image.fromarray(rgb, mode="RGB").convert("RGBA")
        fg.putalpha(alpha)
        target = int(W * scale)
        fg = fg.resize((target, target), Image.LANCZOS)
        px = (W - target) // 2
        py = int(H * y_offset - target / 2)
        # Soft contact glow beneath the 3D subject
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gc = (210, 165, 95, 34) if grade_name == "warm" else ((125, 165, 220, 28) if grade_name == "cold" else (195, 175, 145, 26))
        gd.ellipse([W * 0.18, py + target * 0.72, W * 0.82, py + target * 0.98], fill=gc)
        glow = glow.filter(ImageFilter.GaussianBlur(radius=42))
        canvas.alpha_composite(glow)
        canvas.alpha_composite(fg, (px, py))
        return np.asarray(canvas.convert("RGB"), dtype=np.uint8)
    else:
        bg = Image.new("RGB", (W, H), (246, 248, 252))
        target = int(W * scale)
        fg = im.resize((target, target), Image.LANCZOS)
        bg.paste(fg, ((W - target) // 2, int(H * y_offset - target / 2)))
        return np.asarray(bg, dtype=np.uint8)


def _inject_orbit(code, angle_deg):
    if abs(angle_deg) < 1e-6:
        return code
    names = []
    for line in code.splitlines():
        m = re.match(r"^\s*([A-Za-z][A-Za-z0-9_]*)\s*=", line)
        if m:
            name = m.group(1)
            if name not in names and name not in ("units", "def"):
                # Heuristic: skip simple numeric/tuple/string assignments
                rhs = line.split("=", 1)[1].strip()
                if re.match(r"^-?[\d.]+$", rhs) or rhs.startswith(('"', "'", "[", "(")):
                    continue
                names.append(name)
    if not names:
        return code
    lines = [code, "", f"# auto-orbit {angle_deg:.3f} deg"]
    for nm in names:
        lines.append(f"{nm} = {nm} | rot(0, 0, {angle_deg:.3f})")
    return "\n".join(lines) + "\n"


def sculta_frames(sc, base, tmp, n_video, idx):
    cfg = sc.get("sculta") or {}
    if isinstance(cfg, str):
        cfg = {"file": cfg}
    src_path = cfg.get("file") or (sc.get("src") if str(sc.get("src", "")).lower().endswith(".sculta") else None)
    if cfg.get("code"):
        template = cfg["code"]
    elif src_path:
        template = open(os.path.join(base, src_path), encoding="utf-8").read()
    else:
        raise SystemExit(f"Scene {idx + 1}: sculta requires 'file' or 'code'")

    size = int(cfg.get("size", 768))
    view = cfg.get("view", "iso")
    n_sculta = max(1, int(cfg.get("frames", 1)))
    orbit = cfg.get("orbit") or [0.0, 0.0]
    a0, a1 = float(orbit[0]), float(orbit[1])
    dark_bg = bool(cfg.get("dark_bg", True))
    scale = float(cfg.get("scale", 0.92))
    y_offset = float(cfg.get("y_offset", 0.43))
    strict = bool(cfg.get("strict", True))
    export_glb = cfg.get("export_glb")
    cmd_base = find_sculta_cmd()
    grade_name = sc.get("grade", "neutral")

    rendered = []
    for k in range(n_sculta):
        u = 0.0 if n_sculta == 1 else k / (n_sculta - 1)
        angle = a0 + (a1 - a0) * u
        has_angle_tpl = "{ANGLE}" in template
        code = (
            template.replace("{T}", f"{u:.4f}")
            .replace("{ANGLE}", f"{angle:.3f}")
            .replace("{FRAME}", str(k))
            .replace("{FRAMES}", str(n_sculta))
        )
        if not has_angle_tpl and abs(a1 - a0) > 1e-6:
            code = _inject_orbit(code, angle)

        png_out = os.path.join(tmp, f"sculta_{idx}_{k:04d}.png")
        cmd = [*cmd_base, "eval", "--strict" if strict else "--no-strict", "--scene", "--view", view, "--size", str(size), "--render", png_out]
        if export_glb and k == 0:
            glb_abs = os.path.join(base, export_glb)
            os.makedirs(os.path.dirname(glb_abs), exist_ok=True)
            cmd += ["--out", glb_abs]
        cmd.append("-")
        res = subprocess.run(cmd, input=code, text=True, capture_output=True)
        if res.returncode != 0 or not os.path.exists(png_out):
            raise SystemExit(f"Sculta render failed on scene {idx + 1} frame {k}:\n{res.stderr}\n{res.stdout}")
        rendered.append(_composite_sculta(png_out, grade_name, dark_bg=dark_bg, scale=scale, y_offset=y_offset))
        if n_sculta > 1 and (k == 0 or k == n_sculta - 1 or (k + 1) % 6 == 0):
            print(f"  sculta scene {idx + 1}: {k + 1}/{n_sculta}", flush=True)

    # Smoothly map n_sculta frames to n_video output frames
    for j in range(n_video):
        if len(rendered) == 1:
            yield rendered[0]
        else:
            pos = (j / max(n_video - 1, 1)) * (len(rendered) - 1)
            lo = int(pos)
            hi = min(lo + 1, len(rendered) - 1)
            frac = pos - lo
            if frac < 1e-3 or lo == hi:
                yield rendered[lo]
            else:
                blend = rendered[lo].astype(np.float32) * (1.0 - frac) + rendered[hi].astype(np.float32) * frac
                yield np.clip(blend, 0, 255).astype(np.uint8)


# ---- Standard image/video support -----------------------------------------

IMG = (".jpg", ".jpeg", ".png", ".webp", ".bmp")


def media_frames(path, start, n):
    vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}"
    pre = ["-loop", "1"] if path.lower().endswith(IMG) else ["-ss", str(start)]
    p = subprocess.Popen(
        ["ffmpeg", "-v", "error", *pre, "-i", path, "-vf", vf, "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
    )
    last = None
    for _ in range(n):
        b = p.stdout.read(W * H * 3)
        if len(b) == W * H * 3:
            last = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        if last is None:
            raise SystemExit(f"Cannot read frames from {path}")
        yield last
    p.stdout.close()
    p.wait()


def has_audio(path):
    if not path or path.lower().endswith(IMG) or path.lower().endswith(".sculta"):
        return False
    return bool(
        subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path],
            capture_output=True,
            text=True,
        ).stdout.strip()
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("-o", "--out", default="output.mp4")
    args = ap.parse_args()
    cfg = json.load(open(args.project, encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(args.project))
    rel = lambda p: os.path.join(base, p)
    scenes = cfg["scenes"]
    handle = cfg.get("handle", "@valsyz7")
    end = cfg.get("end_card")
    out_path = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        silent = os.path.join(tmp, "v.mp4")
        enc = subprocess.Popen(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "-s",
                f"{W}x{H}",
                "-r",
                str(FPS),
                "-i",
                "-",
                "-c:v",
                "libx264",
                "-crf",
                "18",
                "-pix_fmt",
                "yuv420p",
                silent,
            ],
            stdin=subprocess.PIPE,
        )
        wavs = []
        for i, sc in enumerate(scenes):
            n = round(sc["duration"] * FPS)
            start = sc.get("start", 0)
            nxt = scenes[i + 1].get("transition", "cut") if i + 1 < len(scenes) else None
            cur = sc.get("transition", "cut") if i else "cut"
            is_sculta = bool(sc.get("sculta")) or str(sc.get("src", "")).lower().endswith(".sculta")
            src = None if is_sculta else rel(sc["src"])
            fgen = sculta_frames(sc, base, tmp, n, i) if is_sculta else media_frames(src, start, n)

            for j, raw in enumerate(fgen):
                t = j / FPS
                z = 1 + sc.get("push_in", 0) * t
                if z > 1:
                    cw, ch = W / z, H / z
                    raw = np.asarray(
                        Image.fromarray(raw).resize(
                            (W, H),
                            Image.BILINEAR,
                            box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2),
                        )
                    )
                a = grade(raw, sc.get("grade", "neutral"))
                half, amt, sign = WHIP // 2, 0, 0
                if cur == "whip" and j < half:
                    amt, sign = 1 - j / half, 1
                if nxt == "whip" and j >= n - half:
                    amt, sign = (j - (n - half) + 1) / half, -1
                if amt:
                    a = hblur(np.roll(a, int(sign * amt * 120), axis=1), int(amt * 260))
                closed = 0.0
                half = BLINK // 2
                if cur == "blink" and j < half:
                    closed = 1 - j / half
                if nxt == "blink" and j >= n - half:
                    closed = (j - (n - half) + 1) / half
                if closed:
                    lid = H / 2 * (1 - closed) * 1.35
                    curve = lid * (0.75 + 0.25 * ((xx - W / 2) / (W / 2)) ** 2)
                    a = np.where((np.abs(yy - H / 2) < curve)[..., None], a, np.uint8(3))
                if i == len(scenes) - 1 and end:
                    a = (a * min((n - j) / (FPS * 0.4), 1)).astype(np.uint8)
                im = Image.fromarray(a).convert("RGBA")
                im.alpha_composite(overlays(sc, t, n / FPS, handle))
                enc.stdin.write(im.convert("RGB").tobytes())

            wav = os.path.join(tmp, f"a{i}.wav")
            source = (
                ["-ss", str(start), "-i", src]
                if (src and has_audio(src))
                else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            )
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", *source, "-vn", "-af", "apad", "-t", str(n / FPS), "-ar", "48000", "-ac", "2", wav],
                check=True,
            )
            wavs.append(wav)
            print(f"scene {i + 1}/{len(scenes)} done", flush=True)

        if end:
            n = round(end.get("duration", 2.8) * FPS)
            for j in range(n):
                enc.stdin.write(end_card(end, handle, j / FPS).tobytes())
            wav = os.path.join(tmp, "end.wav")
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(n / FPS), wav],
                check=True,
            )
            wavs.append(wav)

        enc.stdin.close()
        if enc.wait():
            raise SystemExit("video encode failed")

        lst = os.path.join(tmp, "a.txt")
        with open(lst, "w") as f:
            f.write("".join(f"file '{os.path.basename(w)}'\n" for w in wavs))

        cmd = ["ffmpeg", "-v", "error", "-y", "-i", silent, "-f", "concat", "-safe", "0", "-i", lst]
        inputs = ["[1:a]"]
        filters = []
        next_idx = 2
        if cfg.get("vo"):
            cmd += ["-i", rel(cfg["vo"])]
            filters.append(f"[{next_idx}:a]apad[vo]")
            inputs.append("[vo]")
            next_idx += 1
        if cfg.get("music"):
            cmd += ["-stream_loop", "-1", "-i", rel(cfg["music"])]
            filters.append(f"[{next_idx}:a]volume=0.25[m]")
            inputs.append("[m]")
            next_idx += 1
        if len(inputs) == 1:
            fc = f"{inputs[0]}anull,loudnorm=I=-14:TP=-1:LRA=7[a]"
        else:
            mix = "".join(inputs) + f"amix=inputs={len(inputs)}:duration=first:normalize=0"
            fc = ";".join(filters + [mix + ",loudnorm=I=-14:TP=-1:LRA=7[a]"])

        cmd += [
            "-filter_complex",
            fc,
            "-map",
            "0:v",
            "-map",
            "[a]",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-ar",
            "48000",
            "-shortest",
            out_path,
        ]
        subprocess.run(cmd, check=True)
    print("saved", out_path)


if __name__ == "__main__":
    main()
