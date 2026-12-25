#!/usr/bin/env python3
"""Shared headless 3D Sculta helper for the 4 vertical 9:16 edit/storytelling modes:
  - camera-story-edit       (#24)
  - hud-explainer-edit      (#25)
  - gaya-edit-narasi-vertikal (#26)
  - cinematic-story-edit    (#27)

Needs: sculta binary OR `npx -y sculta-3d` (zero GPU).
Image compositing needs numpy + Pillow; MP4 clip export also needs ffmpeg.
"""
import glob
import os
import re
import shutil
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DEFAULT_BACKDROPS = {
    "cold": ((10, 16, 28), (34, 54, 78)),
    "night": ((10, 15, 32), (28, 44, 74)),
    "neutral": ((13, 12, 11), (46, 38, 30)),
    "warm": ((18, 10, 5), (66, 40, 18)),
    "dark": ((12, 14, 24), (34, 42, 64)),
}

DEFAULT_GLOWS = {
    "cold": (125, 165, 220, 28),
    "night": (125, 165, 225, 30),
    "neutral": (195, 175, 145, 26),
    "warm": (210, 165, 95, 34),
    "dark": (160, 180, 220, 26),
}

_SCULTA_CMD = None
_GRID_CACHE = {}


def find_sculta_cmd():
    """Return the CLI command list for Sculta (cached)."""
    global _SCULTA_CMD
    if _SCULTA_CMD is not None:
        return _SCULTA_CMD
    if shutil.which("sculta"):
        _SCULTA_CMD = ["sculta"]
        return _SCULTA_CMD
    npx_matches = sorted(
        glob.glob(os.path.expanduser("~/.npm/_npx/*/node_modules/sculta-3d/bin/sculta.mjs"))
    )
    if npx_matches and shutil.which("node"):
        _SCULTA_CMD = ["node", npx_matches[-1]]
        return _SCULTA_CMD
    _SCULTA_CMD = ["npx", "-y", "sculta-3d"]
    return _SCULTA_CMD


def is_sculta_scene(sc, src_keys=("src", "bg", "file")):
    """Return True if a scene/shot/element dict specifies a Sculta 3D source."""
    if not isinstance(sc, dict):
        return False
    if sc.get("sculta"):
        return True
    if sc.get("type") == "sculta":
        return True
    for k in src_keys:
        val = sc.get(k)
        if isinstance(val, str) and val.lower().endswith(".sculta"):
            return True
    return False


def normalize_sculta_cfg(sc, src_keys=("src", "bg", "file")):
    """Normalize a scene/shot/element's sculta config into a dict."""
    raw = sc.get("sculta")
    if isinstance(raw, str):
        cfg = {"file": raw}
    elif isinstance(raw, dict):
        cfg = dict(raw)
    else:
        cfg = {}

    if not cfg.get("code") and not cfg.get("file"):
        for k in src_keys:
            val = sc.get(k)
            if isinstance(val, str) and val.lower().endswith(".sculta"):
                cfg["file"] = val
                break

    # Allow element-level shorthand (for hud-explainer-edit type="sculta")
    if sc.get("type") == "sculta":
        for k in ("code", "size", "view", "frames", "orbit", "scale", "y_offset", "export_glb", "strict"):
            if k in sc and k not in cfg:
                cfg[k] = sc[k]
    return cfg


def inject_orbit(code, angle_deg):
    """Append Z-axis rotation to every inferred top-level part assignment."""
    if abs(angle_deg) < 1e-6:
        return code
    names = []
    for line in code.splitlines():
        m = re.match(r"^\s*([A-Za-z][A-Za-z0-9_]*)\s*=", line)
        if m:
            name = m.group(1)
            if name not in names and name not in ("units", "def"):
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


def _get_grid(W, H):
    key = (W, H)
    if key not in _GRID_CACHE:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        _GRID_CACHE[key] = (yy, xx)
    return _GRID_CACHE[key]


def studio_backdrop(W, H, grade_name="neutral", y_offset=0.43, backdrop=None):
    """Generate a radial studio backdrop RGB uint8 array."""
    if backdrop is not None:
        outer, inner = backdrop
    else:
        outer, inner = DEFAULT_BACKDROPS.get(grade_name, DEFAULT_BACKDROPS["neutral"])
    outer = np.array(outer, np.float32)
    inner = np.array(inner, np.float32)
    yy, xx = _get_grid(W, H)
    dist = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * y_offset) / (H * 0.34)) ** 2)
    mix = np.clip(1.0 - dist, 0.0, 1.0) ** 1.45
    bg = outer + (inner - outer) * mix[..., None]
    return np.clip(bg, 0, 255).astype(np.uint8)


def key_sculta_bg(rgb_arr, tol=28):
    """Remove Sculta's flat light studio backdrop (including inside hollow rings)
    and suppress its tiny top-left corner axis/scale gizmo."""
    h, w, _ = rgb_arr.shape
    arr = rgb_arr.astype(np.float32)
    corners = np.stack([arr[0, 0], arr[0, -1], arr[-1, 0], arr[-1, -1]])
    bg_col = np.median(corners, axis=0)
    dist = np.linalg.norm(arr - bg_col, axis=2)

    max_c = arr.max(axis=2)
    min_c = arr.min(axis=2)
    sat = max_c - min_c
    bg_mask = (dist <= tol) | ((dist <= tol * 1.45) & (sat <= 16) & (max_c >= 218))

    # Suppress Sculta's small corner gizmo/text in top-left corner
    gy, gx = int(h * 0.08), int(w * 0.14)
    bg_mask[:gy, :gx] = True

    alpha = np.where(bg_mask, 0, 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha, mode="L").filter(ImageFilter.GaussianBlur(radius=1.0))

    a_f = np.asarray(alpha_img, np.float32) / 255.0
    fg_rgb = arr.copy()
    fringe = (a_f > 0.02) & (a_f < 0.96) & (dist < tol * 2.5)
    fg_rgb[fringe] *= a_f[fringe, None] * 0.78 + 0.22
    return np.clip(fg_rgb, 0, 255).astype(np.uint8), alpha_img


def keyed_sculta_rgba(png_path, target_w=None, crop=True):
    """Load a Sculta studio PNG, key out its background, and return an RGBA PIL Image."""
    im = Image.open(png_path).convert("RGB")
    rgb, alpha = key_sculta_bg(np.asarray(im))
    fg = Image.fromarray(rgb, mode="RGB").convert("RGBA")
    fg.putalpha(alpha)
    if crop:
        box = fg.getbbox()
        if box:
            fg = fg.crop(box)
    if target_w:
        tw = max(1, int(target_w))
        th = max(1, round(fg.height * tw / max(fg.width, 1)))
        fg = fg.resize((tw, th), Image.LANCZOS)
    return fg


def composite_sculta_rgb(
    png_path,
    W=1080,
    H=1920,
    grade_name="neutral",
    dark_bg=True,
    scale=0.92,
    y_offset=0.43,
    backdrop=None,
    glow_color=None,
):
    """Composite a Sculta studio PNG onto a WxH RGB numpy uint8 frame."""
    im = Image.open(png_path).convert("RGB")
    target = int(W * scale)
    px = (W - target) // 2
    py = int(H * y_offset - target / 2)
    if dark_bg:
        canvas = Image.fromarray(
            studio_backdrop(W, H, grade_name=grade_name, y_offset=y_offset, backdrop=backdrop),
            mode="RGB",
        ).convert("RGBA")
        rgb, alpha = key_sculta_bg(np.asarray(im))
        fg = Image.fromarray(rgb, mode="RGB").convert("RGBA")
        fg.putalpha(alpha)
        fg = fg.resize((target, target), Image.LANCZOS)

        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gc = glow_color if glow_color is not None else DEFAULT_GLOWS.get(grade_name, DEFAULT_GLOWS["neutral"])
        gd.ellipse([W * 0.18, py + target * 0.72, W * 0.82, py + target * 0.98], fill=gc)
        glow = glow.filter(ImageFilter.GaussianBlur(radius=42))
        canvas.alpha_composite(glow)
        canvas.alpha_composite(fg, (px, py))
        return np.asarray(canvas.convert("RGB"), dtype=np.uint8)
    else:
        bg = Image.new("RGB", (W, H), (246, 248, 252))
        fg = im.resize((target, target), Image.LANCZOS)
        bg.paste(fg, (px, py))
        return np.asarray(bg, dtype=np.uint8)


def render_sculta_pngs(sc, base, tmp, idx=0, src_keys=("src", "bg", "file"), default_size=768, label="scene"):
    """Render one or more Sculta PNG frames for a scene/shot/element.

    Returns (png_paths, normalized_cfg).
    """
    cfg = normalize_sculta_cfg(sc, src_keys=src_keys)
    if cfg.get("code"):
        template = cfg["code"]
    elif cfg.get("file"):
        path = os.path.join(base, cfg["file"])
        if not os.path.isfile(path):
            raise SystemExit(f"Sculta file not found ({label} {idx + 1}): {path}")
        with open(path, encoding="utf-8") as f:
            template = f.read()
    else:
        raise SystemExit(f"{label.capitalize()} {idx + 1}: sculta requires 'file' or 'code'")

    size = int(cfg.get("size", default_size))
    view = cfg.get("view", "iso")
    n_sculta = max(1, int(cfg.get("frames", 1)))
    orbit = cfg.get("orbit") or [0.0, 0.0]
    a0, a1 = float(orbit[0]), float(orbit[1])
    strict = bool(cfg.get("strict", True))
    export_glb = cfg.get("export_glb")
    cmd_base = find_sculta_cmd()

    png_paths = []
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
            code = inject_orbit(code, angle)

        png_out = os.path.join(tmp, f"sculta_{idx}_{k:04d}.png")
        cmd = [
            *cmd_base,
            "eval",
            "--strict" if strict else "--no-strict",
            "--scene",
            "--view",
            view,
            "--size",
            str(size),
            "--render",
            png_out,
        ]
        if export_glb and k == 0:
            glb_abs = os.path.join(base, export_glb)
            os.makedirs(os.path.dirname(glb_abs), exist_ok=True)
            cmd += ["--out", glb_abs]
        cmd.append("-")
        res = subprocess.run(cmd, input=code, text=True, capture_output=True)
        if res.returncode != 0 or not os.path.exists(png_out):
            raise SystemExit(
                f"Sculta render failed on {label} {idx + 1} frame {k}:\n{res.stderr}\n{res.stdout}"
            )
        png_paths.append(png_out)
        if n_sculta > 1 and (k == 0 or k == n_sculta - 1 or (k + 1) % 6 == 0):
            print(f"  sculta {label} {idx + 1}: {k + 1}/{n_sculta}", flush=True)

    return png_paths, cfg


def sample_frame(rendered, frac):
    """Return a single blended uint8 frame at normalized progress frac in [0, 1]."""
    if len(rendered) == 1:
        return rendered[0]
    frac = min(max(float(frac), 0.0), 1.0)
    pos = frac * (len(rendered) - 1)
    lo = int(pos)
    hi = min(lo + 1, len(rendered) - 1)
    w = pos - lo
    if w < 1e-3 or lo == hi:
        return rendered[lo]
    blend = rendered[lo].astype(np.float32) * (1.0 - w) + rendered[hi].astype(np.float32) * w
    return np.clip(blend, 0, 255).astype(np.uint8)


def interpolate_frames(rendered, n_video):
    """Yield n_video frames smoothly interpolated across rendered keyframes."""
    for j in range(n_video):
        yield sample_frame(rendered, j / max(n_video - 1, 1))


def sculta_video_frames(
    sc,
    base,
    tmp,
    n_video,
    idx=0,
    W=1080,
    H=1920,
    grade_name=None,
    backdrop=None,
    glow_color=None,
    src_keys=("src", "bg", "file"),
):
    """Render and yield n_video composited RGB frames for a Sculta scene."""
    png_paths, cfg = render_sculta_pngs(sc, base, tmp, idx=idx, src_keys=src_keys)
    g = grade_name if grade_name is not None else sc.get("grade", "neutral")
    dark_bg = bool(cfg.get("dark_bg", True))
    scale = float(cfg.get("scale", 0.92))
    y_offset = float(cfg.get("y_offset", 0.43))
    rendered = [
        composite_sculta_rgb(
            p,
            W=W,
            H=H,
            grade_name=g,
            dark_bg=dark_bg,
            scale=scale,
            y_offset=y_offset,
            backdrop=backdrop,
            glow_color=glow_color,
        )
        for p in png_paths
    ]
    yield from interpolate_frames(rendered, n_video)


def write_sculta_mp4(
    sc,
    base,
    tmp,
    out_mp4,
    dur,
    fps=30,
    idx=0,
    W=1080,
    H=1920,
    grade_name="neutral",
    backdrop=None,
    glow_color=None,
    src_keys=("file", "src", "bg"),
):
    """Render a Sculta shot directly into an intermediate MP4 clip via ffmpeg."""
    n_video = max(1, round(dur * fps))
    frames = sculta_video_frames(
        sc,
        base,
        tmp,
        n_video,
        idx=idx,
        W=W,
        H=H,
        grade_name=grade_name,
        backdrop=backdrop,
        glow_color=glow_color,
        src_keys=src_keys,
    )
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
            str(fps),
            "-i",
            "-",
            "-c:v",
            "libx264",
            "-crf",
            "16",
            "-pix_fmt",
            "yuv420p",
            str(out_mp4),
        ],
        stdin=subprocess.PIPE,
    )
    for frame in frames:
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    if enc.wait():
        raise SystemExit(f"Sculta MP4 encode failed for shot {idx + 1}")
    return str(out_mp4)
