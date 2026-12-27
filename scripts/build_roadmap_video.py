#!/usr/bin/env python3
"""
Builds a lightweight, silent, English-language HD Research & Publication
Roadmap video clip (2011-2026) for Dr. Vinh Thinh Le (FIT-HCMUTE).
No audio track -> tiny file size (< 1 MB) for instant web loading.

Outputs:
  - assets/media/research-roadmap.mp4
  - assets/media/roadmap-poster.jpg
  - assets/media/roadmap-chapters.json
"""
import json
import math
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
MEDIA_DIR = ROOT / "assets" / "media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

AVATAR_PATH = ROOT / "assets" / "images" / "avatar.png"
LOGO_PATH = ROOT / "assets" / "images" / "hcmute-fit.png"

WIDTH, HEIGHT = 1280, 720
FPS = 20

SCENES = [
    {
        "id": "m1",
        "short": "2011–2014",
        "years": "2011 – 2014",
        "title": "Foundations in Mobile Cloud Security",
        "subtitle": "Stage 1 · Early Research & Trusted Platforms",
        "badge": "MILESTONE 01",
        "duration": 5.5,
        "highlights": [
            "2011 · Information Systems Management — Journal of Technical Education Science",
            "2014 · Trusted Platforms to Secure Mobile Cloud Computing — IEEE HPCC, Paris (20 citations)",
            "Established core research focus on Trusted Computing for mobile architectures"
        ],
        "milestone_idx": 0
    },
    {
        "id": "m2",
        "short": "2015–2017",
        "years": "2015 – 2017",
        "title": "Ph.D. Research at CNAM, Paris",
        "subtitle": "Stage 2 · Doctoral Contributions & International Venues",
        "badge": "MILESTONE 02",
        "duration": 5.5,
        "highlights": [
            "2015 · Middleware to Integrate Mobile Devices, Sensors & Cloud — Elsevier (55 citations)",
            "2016 · Energy Efficiency in MCC (IEEE FiCloudW, 14 citations) & IFIP/IEEE PEMWN",
            "2017 · Ph.D. Dissertation at CNAM, Paris: Security and Trust in Mobile Cloud Computing"
        ],
        "milestone_idx": 1
    },
    {
        "id": "m3",
        "short": "2019–2021",
        "years": "2019 – 2021",
        "title": "IoT, Cloud Theory & Fog Computing",
        "subtitle": "Stage 3 · Expanding Research at FIT-HCMUTE",
        "badge": "MILESTONE 03",
        "duration": 5.5,
        "highlights": [
            "2020 · Property-Based Token Attestation in Mobile Computing — Wiley CCPE (First Author, 10 citations)",
            "2020 · Computational Intelligence for Trusted Cloudlet Fog Computing — IEEE GTSD & Springer MSPN",
            "2021 · Wi-Fi QoS Control via Cloud Theory & IMU Gait Classification — Springer LNME"
        ],
        "milestone_idx": 2
    },
    {
        "id": "m4",
        "short": "2022–2024",
        "years": "2022 – 2024",
        "title": "Smart Cities & Formal Protocol Verification",
        "subtitle": "Stage 4 · Principal Investigator & High-Impact Publications",
        "badge": "MILESTONE 04",
        "duration": 6.0,
        "highlights": [
            "Principal Investigator of 3 Institutional Projects: Fog Trust, Smart Evacuation & iTEVAC (Taylor & Francis)",
            "2024 · Dynamic Traffic Optimization in Smart Cities (DTOS) — SN Computer Science (16 citations)",
            "2023–2024 · Secure Federated Learning (Future Internet, 191 citations) & Scyther / Tamarin Verification"
        ],
        "milestone_idx": 3
    },
    {
        "id": "m5",
        "short": "2025–2026",
        "years": "2025 – 2026",
        "title": "Zero-Trust Federated Learning & Research Impact",
        "subtitle": "Stage 5 · Privacy-Preserving AI, Fuzzy Trust & Homomorphic Encryption",
        "badge": "MILESTONE 05 · PRESENT",
        "duration": 6.5,
        "highlights": [
            "2025 · IEEE Access: Federated Learning Trust with Fuzzy Logic (17 citations) & PTA-HE Attestation",
            "2026 · Neurocomputing: V-TrustFL Zero-Trust Auth & IET ITS: TrafTrust-Fed Federated Traffic",
            "Published Monograph: Information Security in MCC (ISBN 978-632-608-401-4)"
        ],
        "milestone_idx": 4
    }
]

MILESTONE_LABELS = ["2011–14", "2015–17", "2019–21", "2022–24", "2025–26"]


def load_font(name: str, size: int):
    win_fonts = Path(r"C:\Windows\Fonts")
    candidates = {
        "regular": ["segoeui.ttf", "arial.ttf"],
        "semibold": ["segoeuisb.ttf", "segoeuib.ttf", "arialbd.ttf"],
        "bold": ["segoeuib.ttf", "arialbd.ttf"],
        "mono": ["consolab.ttf", "consola.ttf", "segoeui.ttf"],
    }
    for fname in candidates.get(name, ["segoeui.ttf"]):
        p = win_fonts / fname
        if p.exists():
            return ImageFont.truetype(str(p), size=size)
    return ImageFont.load_default()


FONT_BADGE = load_font("mono", 17)
FONT_TITLE = load_font("bold", 40)
FONT_SUB = load_font("semibold", 22)
FONT_ITEM = load_font("regular", 21)
FONT_NODE = load_font("mono", 16)
FONT_STAT_VAL = load_font("mono", 30)
FONT_STAT_LBL = load_font("regular", 15)


def wrap_text(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        test = (cur + " " + w).strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def prepare_circular_avatar(size: int) -> Image.Image:
    im = Image.open(AVATAR_PATH).convert("RGBA")
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    im = im.crop((left, 0, left + side, side)).resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def prepare_logo(size: int) -> Image.Image:
    im = Image.open(LOGO_PATH).convert("RGBA")
    im.thumbnail((size, size), Image.LANCZOS)
    return im


def create_base_background() -> Image.Image:
    y = np.linspace(0, 1, HEIGHT, dtype=np.float32)[:, None]
    x = np.linspace(0, 1, WIDTH, dtype=np.float32)[None, :]
    r = 10 + 14 * (1 - y) + 12 * np.exp(-((x - 0.18) ** 2 + (y - 0.22) ** 2) / 0.14)
    g = 20 + 24 * (1 - y) + 38 * np.exp(-((x - 0.82) ** 2 + (y - 0.24) ** 2) / 0.16)
    b = 38 + 38 * (1 - y) + 52 * np.exp(-((x - 0.5) ** 2 + (y - 0.3) ** 2) / 0.25)
    arr = np.stack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)], axis=-1).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB").convert("RGBA")


def ease_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def render_frame(base_bg, avatar_sm, logo_im, scene, local_t, scene_dur, global_t, particles) -> bytes:
    img = base_bg.copy()
    draw = ImageDraw.Draw(img, "RGBA")

    # Subtle animated ambient particles
    for px, py, pz, spd in particles:
        x = (px + global_t * spd * 18) % WIDTH
        y = (py + math.sin(global_t * 0.7 + px) * 8) % HEIGHT
        rad = max(1, int(pz * 2.3))
        alpha = int(35 + 55 * pz)
        draw.ellipse((x - rad, y - rad, x + rad, y + rad), fill=(96, 165, 250, alpha))

    # Top branding bar
    draw.rounded_rectangle((46, 28, 430, 80), radius=26, fill=(20, 35, 58, 195), outline=(45, 212, 191, 100), width=1)
    logo_bg = Image.new("RGBA", (36, 36), (255, 255, 255, 240))
    img.paste(logo_bg, (58, 36), logo_bg)
    img.paste(logo_im, (60, 38), logo_im)
    draw.text((106, 44), "Dr. Vinh Thinh Le  ·  FIT-HCMUTE", font=FONT_NODE, fill=(226, 232, 240, 245))

    # Right domain pill
    domain_txt = "vinhthinhle.fit.hcmute.edu.vn"
    dw = draw.textbbox((0, 0), domain_txt, font=FONT_NODE)[2]
    draw.rounded_rectangle((WIDTH - dw - 86, 32, WIDTH - 46, 76), radius=22, fill=(20, 35, 58, 180), outline=(96, 165, 250, 95), width=1)
    draw.text((WIDTH - dw - 66, 44), domain_txt, font=FONT_NODE, fill=(147, 197, 253, 245))

    enter = ease_out(local_t / 0.65)
    fade_out = 1.0 - ease_out((local_t - (scene_dur - 0.45)) / 0.45) if local_t > scene_dur - 0.45 else 1.0
    alpha_scale = max(0.0, min(1.0, enter * fade_out))
    a255 = int(255 * alpha_scale)

    m_idx = scene["milestone_idx"]

    # Glowing 5-node Roadmap Timeline (y=162)
    line_y = 162
    xs = [150, 395, 640, 885, 1130]
    draw.line((xs[0], line_y, xs[-1], line_y), fill=(51, 65, 85, 195), width=5)

    prev_x = xs[max(0, m_idx - 1)] if m_idx > 0 else xs[0]
    cur_x = prev_x + (xs[m_idx] - prev_x) * ease_out(local_t / 0.85)
    if m_idx > 0:
        draw.line((xs[0], line_y, cur_x, line_y), fill=(45, 212, 191, 240), width=6)
        draw.ellipse((cur_x - 13, line_y - 13, cur_x + 13, line_y + 13), fill=(45, 212, 191, 75))

    for i, nx in enumerate(xs):
        reached = i <= m_idx
        is_cur = i == m_idx
        if is_cur:
            pulse = 22 + int(5 * math.sin(global_t * 5.0))
            draw.ellipse((nx - pulse, line_y - pulse, nx + pulse, line_y + pulse), fill=(45, 212, 191, 55))
            draw.ellipse((nx - 16, line_y - 16, nx + 16, line_y + 16), fill=(45, 212, 191, 255), outline=(255, 255, 255, 245), width=3)
        elif reached:
            draw.ellipse((nx - 11, line_y - 11, nx + 11, line_y + 11), fill=(27, 86, 152, 255), outline=(45, 212, 191, 235), width=2)
        else:
            draw.ellipse((nx - 9, line_y - 9, nx + 9, line_y + 9), fill=(30, 41, 59, 240), outline=(100, 116, 139, 180), width=2)

        lbl = MILESTONE_LABELS[i]
        lw = draw.textbbox((0, 0), lbl, font=FONT_NODE)[2]
        col = (94, 234, 212, 255) if is_cur else ((203, 213, 225, 225) if reached else (100, 116, 139, 190))
        draw.text((nx - lw // 2, line_y - 42), lbl, font=FONT_NODE, fill=col)

    # Main Milestone Card (generous height since no subtitle bar needed)
    slide_y = int((1 - enter) * 18)
    card_top = 224 + slide_y
    card_bot = 660 + slide_y
    draw.rounded_rectangle(
        (70, card_top, WIDTH - 70, card_bot),
        radius=24,
        fill=(18, 31, 52, int(232 * alpha_scale)),
        outline=(45, 212, 191, int(135 * alpha_scale)),
        width=2
    )
    draw.rounded_rectangle((70, card_top + 28, 78, card_bot - 28), radius=4, fill=(45, 212, 191, a255))

    # Avatar badge top-right of card
    draw.ellipse((WIDTH - 182, card_top + 26, WIDTH - 94, card_top + 114), fill=(45, 212, 191, int(200 * alpha_scale)))
    img.paste(avatar_sm, (WIDTH - 178, card_top + 30), avatar_sm)

    badge_txt = f"{scene['badge']}  ·  {scene['years']}"
    draw.text((110, card_top + 30), badge_txt, font=FONT_BADGE, fill=(45, 212, 191, a255))
    draw.text((110, card_top + 62), scene["title"], font=FONT_TITLE, fill=(248, 250, 252, a255))
    draw.text((110, card_top + 118), scene["subtitle"], font=FONT_SUB, fill=(147, 197, 253, a255))

    # Staggered English highlights
    hy = card_top + 174
    for idx, htxt in enumerate(scene["highlights"]):
        item_enter = ease_out((local_t - (0.25 + idx * 0.35)) / 0.55)
        ia = int(245 * item_enter * fade_out)
        if ia <= 2:
            continue
        ix_off = int((1 - item_enter) * 16)
        draw.ellipse((112 + ix_off, hy + 10, 122 + ix_off, hy + 20), fill=(45, 212, 191, ia))
        lines = wrap_text(draw, htxt, FONT_ITEM, WIDTH - 260)
        for ln in lines[:2]:
            draw.text((136 + ix_off, hy), ln, font=FONT_ITEM, fill=(226, 232, 240, ia))
            hy += 31
        hy += 16

    # Always show clean Impact KPI bar on the final milestone (or subtle progress bar on earlier stages)
    if m_idx == 4:
        kpis = [("42", "Publications"), ("27", "Main Author"), ("407", "Citations"), ("8 / 8", "h-index / i10")]
        kx = 110
        ky = card_bot - 90
        for val, lbl in kpis:
            draw.rounded_rectangle((kx, ky, kx + 245, ky + 66), radius=12, fill=(11, 20, 36, int(225 * alpha_scale)), outline=(96, 165, 250, int(120 * alpha_scale)))
            draw.text((kx + 18, ky + 10), val, font=FONT_STAT_VAL, fill=(45, 212, 191, a255))
            draw.text((kx + 118, ky + 23), lbl, font=FONT_STAT_LBL, fill=(203, 213, 225, a255))
            kx += 268
    else:
        # Subtle stage progress line at card bottom
        prog_w = int((WIDTH - 220) * min(1.0, local_t / scene_dur))
        draw.rounded_rectangle((110, card_bot - 30, WIDTH - 110, card_bot - 24), radius=3, fill=(30, 41, 59, 180))
        if prog_w > 4:
            draw.rounded_rectangle((110, card_bot - 30, 110 + prog_w, card_bot - 24), radius=3, fill=(45, 212, 191, 220))

    return img.convert("RGB").tobytes()


def main():
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    base_bg = create_base_background()
    avatar_sm = prepare_circular_avatar(80)
    logo_im = prepare_logo(32)

    rng = np.random.default_rng(42)
    particles = [
        (float(rng.uniform(0, WIDTH)), float(rng.uniform(0, HEIGHT)), float(rng.uniform(0.3, 1.0)), float(rng.uniform(0.3, 1.1)))
        for _ in range(38)
    ]

    chapters = []
    cursor = 0.0
    for sc in SCENES:
        chapters.append({
            "id": sc["id"],
            "short": sc["short"],
            "years": sc["years"],
            "title": sc["title"],
            "start": round(cursor, 2),
            "duration": sc["duration"]
        })
        cursor += sc["duration"]
    total_duration = cursor

    out_mp4 = MEDIA_DIR / "research-roadmap.mp4"
    poster_jpg = MEDIA_DIR / "roadmap-poster.jpg"
    chapters_json = MEDIA_DIR / "roadmap-chapters.json"

    # Poster shows Milestone 5 (full completed roadmap + KPIs) at peak crispness
    poster_bytes = render_frame(base_bg, avatar_sm, logo_im, SCENES[-1], 3.0, SCENES[-1]["duration"], 3.0, particles)
    Image.frombytes("RGB", (WIDTH, HEIGHT), poster_bytes).save(poster_jpg, quality=88)

    cmd = [
        ffmpeg_exe, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}", "-r", str(FPS),
        "-i", "-",
        "-an",
        "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(out_mp4)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    total_frames = int(math.ceil(total_duration * FPS))
    print(f"Rendering silent English roadmap ({total_frames} frames, {total_duration:.1f}s)...")
    for f_idx in range(total_frames):
        gt = f_idx / FPS
        active_i = len(chapters) - 1
        for i, ch in enumerate(chapters):
            if gt < ch["start"] + ch["duration"]:
                active_i = i
                break
        ch = chapters[active_i]
        lt = max(0.0, gt - ch["start"])
        proc.stdin.write(render_frame(base_bg, avatar_sm, logo_im, SCENES[active_i], lt, ch["duration"], gt, particles))

    proc.stdin.close()
    stderr_out = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg failed ({ret}): {stderr_out[-600:]}")

    chapters_json.write_text(json.dumps({"duration": round(total_duration, 2), "chapters": chapters}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    size_kb = out_mp4.stat().st_size / 1024
    print(f"DONE! Lightweight English video: {out_mp4} ({size_kb:.0f} KB, {total_duration:.1f}s)")


if __name__ == "__main__":
    main()
