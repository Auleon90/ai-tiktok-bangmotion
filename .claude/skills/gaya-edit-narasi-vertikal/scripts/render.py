#!/usr/bin/env python3
"""Render video vertikal sesuai SKILL.md (dengan dukungan 3D Sculta).  Pakai: python3 render.py project.json
Path di project.json relatif terhadap lokasi project.json."""
import json, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "..", ".."))
if os.path.join(REPO_ROOT, "scripts") not in sys.path:
    sys.path.insert(0, os.path.join(REPO_ROOT, "scripts"))
import sculta_helper  # noqa: E402

W, H, FPS, XF = 1080, 1920, 30, 0.4
YELLOW, WHITE, NAVY = "#F9C461", "#FFFFFF", "#17162F"
IMAGES = {".png", ".jpg", ".jpeg", ".webp"}

def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)

def motion_filter(motion, frames):
    p = f"min(on/{max(frames-1,1)},1)"
    e = f"({p}*{p}*(3-2*{p}))"
    cx, cy = "(iw-iw/zoom)/2", "(ih-ih/zoom)/2"
    table = {
        "push_in":   (f"1+0.12*{e}", cx, cy),
        "pull_out":  (f"1.12-0.12*{e}", cx, cy),
        "tilt_up":   ("1.12", cx, f"(ih-ih/zoom)*(1-{e})"),
        "tilt_down": ("1.12", cx, f"(ih-ih/zoom)*{e}"),
        "pan_right": ("1.12", f"(iw-iw/zoom)*{e}", cy),
        "pan_left":  ("1.12", f"(iw-iw/zoom)*(1-{e})", cy),
    }
    z, x, y = table[motion]
    # diperbesar 2x dulu supaya zoompan tidak bergetar
    return (f"fps={FPS},scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
            f"zoompan=z='{z}':x='{x}':y='{y}':d=1:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p")

def font_for(path, cap_px=47):
    if not path or not Path(path).exists():
        for alt in ("/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
                    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                    "C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"):
            if Path(alt).exists():
                print(f"PERINGATAN: font '{path}' tidak ada, memakai {alt}"); path = alt; break
        else:
            sys.exit("Font tidak ditemukan; isi 'font' di project.json")
    def load(size):
        f = ImageFont.truetype(str(path), size)
        try: f.set_variation_by_name("ExtraBold")
        except Exception: pass
        return f
    box = load(100).getbbox("H")
    return load(round(100 * cap_px / (box[3] - box[1])))

def draw_line(d, words, colors, y, font):
    space = d.textlength(" ", font=font)
    widths = [d.textlength(w, font=font) for w in words]
    total = sum(widths) + space * (len(words) - 1)
    if total > W * 0.9:
        print("PERINGATAN: frasa terlalu lebar, pecah jadi lebih pendek:", " ".join(words))
    x = (W - total) / 2
    for w, c, wd in zip(words, colors, widths):
        d.text((x, y), w, font=font, fill=c, anchor="lm", stroke_width=7, stroke_fill=NAVY)
        x += wd + space

def shot_at(shots, t):
    acc = 0
    for s in shots:
        acc += s["duration"]
        if t < acc: return s
    return shots[-1]

def text_track(cfg, total, font, tmp):
    """Satu PNG transparan per perubahan teks, dirangkai dengan concat demuxer."""
    hook, phrases = cfg.get("hook"), cfg.get("captions", [])
    marks = {0.0, total}
    for ph in phrases:
        marks.update(w[1] for w in ph); marks.add(ph[-1][2] + 0.25)
    if hook: marks.add(hook.get("end", 2.8))
    q = sorted({round(min(max(m, 0), total) * FPS) for m in marks})
    lines = []
    for n, (a, b) in enumerate(zip(q, q[1:])):
        t = (a + b) / 2 / FPS  # titik tengah segmen, aman dari pembulatan
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
        in_hook = bool(hook) and t < hook.get("end", 2.8)
        if in_hook:
            for key, col, y in (("line1", WHITE, .156), ("line2", YELLOW, .218)):
                words = hook[key].split()
                draw_line(d, words, [col] * len(words), H * y, font)
        current = None
        for ph in phrases:  # frasa terbaru menang
            if ph[0][1] - 0.02 <= t < ph[-1][2] + 0.25: current = ph
        if current:
            active = max([i for i, w in enumerate(current) if w[1] - 0.02 <= t], default=0)
            y = 0.45 if in_hook else shot_at(cfg["shots"], current[0][1]).get("caption_y", 0.77)
            draw_line(d, [w[0] for w in current],
                      [YELLOW if i == active else WHITE for i in range(len(current))], H * y, font)
        png = tmp / f"t{n:04d}.png"; img.save(png)
        lines += [f"file '{png.as_posix()}'", f"option framerate {FPS}", f"duration {(b-a)/FPS:.6f}"]
    lines += lines[-3:-1]
    lst = tmp / "text.txt"; lst.write_text("\n".join(["ffconcat version 1.0", *lines]), encoding="utf-8")
    return lst

def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    pj = Path(sys.argv[1]).resolve(); root = pj.parent
    cfg = json.loads(pj.read_text(encoding="utf-8"))
    P = lambda p: str(root / p)
    shots = cfg["shots"]; total = sum(s["duration"] for s in shots)
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td); clips = []
        for i, s in enumerate(shots):
            nxt = shots[i+1] if i+1 < len(shots) else {}
            dur = s["duration"] + (XF if nxt.get("transition") == "dissolve" else 0)
            n = round(dur * FPS); out = tmp / f"c{i:03d}.mp4"
            if sculta_helper.is_sculta_scene(s, src_keys=("file",)):
                sculta_mp4 = tmp / f"sculta_{i:03d}.mp4"
                sculta_helper.write_sculta_mp4(
                    s,
                    str(root),
                    str(tmp),
                    sculta_mp4,
                    dur=dur,
                    fps=FPS,
                    idx=i,
                    W=W,
                    H=H,
                    grade_name=s.get("grade", "night"),
                    src_keys=("file",),
                )
                src, pre = str(sculta_mp4), []
            else:
                src = P(s["file"])
                pre = ["-loop", "1", "-framerate", FPS] if Path(src).suffix.lower() in IMAGES else []
            vf = motion_filter(s.get("motion", "push_in"), n)
            if not pre: vf = f"tpad=stop_mode=clone:stop_duration={dur}," + vf
            ff(*pre, "-i", src, "-vf", vf, "-frames:v", n, "-an", "-c:v", "libx264", "-crf", 16, "-preset", "fast", out)
            clips.append(out)
        inputs, fc, cur, at = [], [], "[0:v]", 0.0
        for c in clips: inputs += ["-i", c]
        fc.append(f"[0:v]settb=1/{FPS},setpts=PTS-STARTPTS[v0]"); cur = "[v0]"
        for i in range(1, len(clips)):
            at += shots[i-1]["duration"]
            fc.append(f"[{i}:v]settb=1/{FPS},setpts=PTS-STARTPTS[n{i}]")
            if shots[i].get("transition") == "dissolve":
                fc.append(f"{cur}[n{i}]xfade=transition=fade:duration={XF}:offset={at:.4f}[v{i}]")
            else:
                fc.append(f"{cur}[n{i}]concat=n=2:v=1:a=0,settb=1/{FPS}[v{i}]")
            cur = f"[v{i}]"
        base = tmp / "base.mp4"
        ff(*inputs, "-filter_complex", ";".join(fc), "-map", cur, "-r", FPS, "-c:v", "libx264", "-crf", 16, base)

        lst = text_track(cfg, total, font_for(P(cfg["font"]) if cfg.get("font") else None), tmp)
        inputs = ["-i", base, "-f", "concat", "-safe", "0", "-i", lst]
        fc = [f"[1:v]fps={FPS},format=rgba[txt]", "[0:v][txt]overlay=0:0:eof_action=repeat[v]"]
        cur, idx = "[v]", 2
        if cfg.get("watermark"):
            inputs += ["-loop", "1", "-i", P(cfg["watermark"])]
            fc += [f"[{idx}:v]scale=60:-1,format=rgba,colorchannelmixer=aa=0.5[wm]",
                   f"{cur}[wm]overlay=W*0.095-w/2:H*0.776-h/2:shortest=1[vw]"]
            cur, idx = "[vw]", idx + 1
        if cfg.get("logo"):
            st = total - cfg["logo"].get("duration", 2.2)
            inputs += ["-loop", "1", "-framerate", FPS, "-i", P(cfg["logo"]["file"])]
            fc += [f"[{idx}:v]scale={int(W*0.54)}:-1,format=rgba,fade=t=in:st={st}:d=0.4:alpha=1[lg]",
                   f"{cur}[lg]overlay=(W-w)/2:H*0.41-h/2:enable='gte(t,{st})':shortest=1[vl]"]
            cur, idx = "[vl]", idx + 1

        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{total}[sil]")
        mix = ["[sil]"]; fmt = "aresample=48000,aformat=channel_layouts=stereo"
        music = cfg.get("music")
        if cfg.get("voiceover"):
            inputs += ["-i", P(cfg["voiceover"])]
            fc.append(f"[{idx}:a]{fmt},apad,atrim=0:{total}" + (",asplit[vo][key]" if music else "[vo]"))
            mix.append("[vo]"); idx += 1
        if music:
            inputs += ["-stream_loop", "-1", "-i", P(music["file"])]
            fc.append(f"[{idx}:a]{fmt},atrim=0:{total},volume={music.get('volume',0.18)},"
                      f"afade=t=out:st={max(total-1.5,0)}:d=1.5[mu]")
            if cfg.get("voiceover"):
                fc.append("[mu][key]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=400[duck]")
                mix.append("[duck]")
            else: mix.append("[mu]")
            idx += 1
        for k, a in enumerate(cfg.get("ambience", [])):
            d = a["end"] - a["start"]; ms = int(a["start"] * 1000)
            inputs += ["-stream_loop", "-1", "-i", P(a["file"])]
            fc.append(f"[{idx}:a]{fmt},atrim=0:{d},volume={a.get('volume',0.12)},afade=t=in:d=0.3,"
                      f"afade=t=out:st={max(d-0.3,0)}:d=0.3,adelay={ms}:all=1[am{k}]")
            mix.append(f"[am{k}]"); idx += 1
        for k, s in enumerate(cfg.get("sfx", [])):
            inputs += ["-i", P(s["file"])]
            fc.append(f"[{idx}:a]{fmt},volume={s.get('volume',0.5)},adelay={int(s['at']*1000)}:all=1[fx{k}]")
            mix.append(f"[fx{k}]"); idx += 1
        has_audio = len(mix) > 1
        post = "loudnorm=I=-14:TP=-1.5:LRA=7," if has_audio else ""
        fc.append("".join(mix) + f"amix=inputs={len(mix)}:duration=first:normalize=0,{post}aresample=48000[a]")
        ff(*inputs, "-filter_complex", ";".join(fc), "-map", cur, "-map", "[a]", "-t", total,
           "-c:v", "libx264", "-crf", 18, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
           "-movflags", "+faststart", P(cfg.get("output", "hasil.mp4")))
    print("Selesai:", P(cfg.get("output", "hasil.mp4")))

if __name__ == "__main__":
    main()
