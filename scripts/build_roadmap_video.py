#!/usr/bin/env python3
"""
Builds Dr. Vinh Thinh Le's Research & Publication Journey Roadmap video clip
with a warm, gentle, low-pitched Vietnamese female voice (vi-VN-HoaiMyNeural)
and smooth 30fps editorial roadmap motion graphics.

Outputs:
  - assets/media/research-roadmap.mp4
  - assets/media/roadmap-poster.jpg
  - assets/media/roadmap-chapters.json
"""
import json
import math
import os
import subprocess
import tempfile
import wave
from pathlib import Path

from gtts import gTTS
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
SAMPLE_RATE = 24000
VOICE = "vi-VN-HoaiMyNeural"
PITCH = "-8Hz"
RATE = "-9%"

SCENES = [
    {
        "id": "intro",
        "short": "Giới thiệu",
        "years": "2011 – 2026",
        "title": "Hành trình Nghiên cứu & Công bố Khoa học",
        "subtitle": "TS. Lê Vĩnh Thịnh · FIT - HCMUTE",
        "badge": "ACADEMIC RESEARCH ROADMAP",
        "highlights": [
            "Khoa Công nghệ Thông tin · Đại học Sư phạm Kỹ thuật TP.HCM",
            "An toàn thông tin · Hệ thống Tin cậy · Học liên kết · Fog & Smart City IoT",
            "fit.hcmute.edu.vn  |  thinhle269.github.io"
        ],
        "narration": "Chào mừng quý vị đến với hành trình nghiên cứu và công bố khoa học của Tiến sĩ Lê Vĩnh Thịnh, giảng viên Khoa Công nghệ Thông tin, Trường Đại học Sư phạm Kỹ thuật Thành phố Hồ Chí Minh.",
        "milestone_idx": -1
    },
    {
        "id": "m1",
        "short": "2011–2014",
        "years": "2011 – 2014",
        "title": "Khởi đầu & Nền tảng Bảo mật Đám mây",
        "subtitle": "Giai đoạn 1 · Đặt nền móng nghiên cứu",
        "badge": "MILESTONE 01",
        "highlights": [
            "2011 · Quản lý hệ thống thông tin — Tạp chí KH Giáo dục Kỹ thuật",
            "2014 · Trusted Platforms to Secure Mobile Cloud Computing — IEEE HPCC, Paris (20 trích dẫn)",
            "Định hình hướng nghiên cứu Trusted Computing cho thiết bị di động"
        ],
        "narration": "Từ những công trình đầu tiên về hệ thống thông tin và nền tảng tin cậy cho điện toán đám mây di động, công bố tại hội nghị quốc tế IEEE HPCC ở Paris năm 2014, hành trình nghiên cứu bảo mật và độ tin cậy đã chính thức định hình.",
        "milestone_idx": 0
    },
    {
        "id": "m2",
        "short": "2015–2017",
        "years": "2015 – 2017",
        "title": "Dấu ấn Tiến sĩ tại CNAM, Paris",
        "subtitle": "Giai đoạn 2 · Nghiên cứu chuyên sâu tại Pháp",
        "badge": "MILESTONE 02",
        "highlights": [
            "2015 · Middleware to Integrate Mobile Devices, Sensors & Cloud — Elsevier (55 trích dẫn)",
            "2016 · IEEE FiCloudW (14 trích dẫn) & IFIP/IEEE PEMWN",
            "2017 · Luận án Tiến sĩ tại CNAM, Paris: Security and Trust in Mobile Cloud Computing"
        ],
        "narration": "Giai đoạn 2015 đến 2017 đánh dấu cột mốc nghiên cứu sinh tại CNAM, Paris, với các công bố nổi bật trên Procedia Computer Science đạt 55 trích dẫn, các hội nghị IEEE quốc tế, và luận án Tiến sĩ về An toàn và Tin cậy trong Điện toán Đám mây Di động.",
        "milestone_idx": 1
    },
    {
        "id": "m3",
        "short": "2019–2021",
        "years": "2019 – 2021",
        "title": "Mở rộng IoT, Cloud Theory & Fog Computing",
        "subtitle": "Giai đoạn 3 · Gắn kết giảng dạy & nghiên cứu tại FIT-HCMUTE",
        "badge": "MILESTONE 03",
        "highlights": [
            "2020 · Property-based Token Attestation — Wiley CCPE (Tác giả chính, 10 trích dẫn)",
            "2020 · Trusted Cloudlet Based Fog Computing — IEEE GTSD & Blockchain MSPN",
            "2021 · Wi-Fi QoS với Lý thuyết Đám mây & Phân loại dáng đi cảm biến IMU — Springer"
        ],
        "narration": "Trở về giảng dạy tại Khoa Công nghệ Thông tin, hướng nghiên cứu tiếp tục mở rộng sang chứng thực token trên tạp chí Wiley, lý thuyết đám mây đánh giá chất lượng dịch vụ Wi-Fi, và trí tuệ tính toán cho điện toán sương mù.",
        "milestone_idx": 2
    },
    {
        "id": "m4",
        "short": "2022–2024",
        "years": "2022 – 2024",
        "title": "Đô thị Thông minh & Kiểm chứng Giao thức",
        "subtitle": "Giai đoạn 4 · Bứt phá công bố quốc tế & Chủ nhiệm đề tài",
        "badge": "MILESTONE 04",
        "highlights": [
            "Chủ nhiệm 3 đề tài cấp Trường: Đánh giá tin cậy Fog, Sơ tán thông minh iTEVAC (T&F)",
            "2024 · Dynamic Traffic Optimization in Smart Cities (DTOS) — SN Computer Science (16 trích dẫn)",
            "2023 · Secure Federated Learning (HE & DP) — Future Internet (191 trích dẫn) & Scyther/Tamarin"
        ],
        "narration": "Từ năm 2022 đến 2024 là giai đoạn bứt phá mạnh mẽ với vai trò chủ nhiệm các đề tài nghiên cứu cấp trường, xây dựng hệ thống sơ tán tin cậy i-TEVAC, tối ưu giao thông đô thị thông minh DTOS trên SN Computer Science, cùng công trình học liên kết bảo mật đạt hơn 190 trích dẫn.",
        "milestone_idx": 3
    },
    {
        "id": "m5",
        "short": "2025–2026",
        "years": "2025 – 2026",
        "title": "Học liên kết Zero-Trust & Tầm ảnh hưởng",
        "subtitle": "Giai đoạn 5 · 42 công trình · 27 tác giả chính · 407 trích dẫn",
        "badge": "MILESTONE 05 · HIỆN TẠI",
        "highlights": [
            "2025 · IEEE Access: Fuzzy-FL Trust Evaluation (17 trích dẫn) & PTA-HE Homomorphic Encryption",
            "2026 · Neurocomputing: V-TrustFL Zero-Trust Authentication & IET ITS: TrafTrust-Fed",
            "Tổng thành tựu: 42 công trình · 27 Tác giả chính · 407 Trích dẫn · h-index 8 · i10-index 8"
        ],
        "narration": "Bước sang giai đoạn 2025, 2026, nghiên cứu tập trung sâu vào học liên kết tích hợp logic mờ, mã hóa đồng cấu và xác thực Zero-Trust trên các tạp chí uy tín như IEEE Access, IET và Neurocomputing, nâng tổng số lên 42 công trình, 27 bài tác giả chính, với 407 trích dẫn và chỉ số h-index bằng 8. Cảm ơn quý vị đã theo dõi.",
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
        "serif": ["georgiab.ttf", "georgia.ttf", "segoeuib.ttf"],
        "mono": ["consolab.ttf", "consola.ttf", "segoeui.ttf"],
    }
    for fname in candidates.get(name, ["segoeui.ttf"]):
        p = win_fonts / fname
        if p.exists():
            return ImageFont.truetype(str(p), size=size)
    return ImageFont.load_default()


FONT_BADGE = load_font("mono", 17)
FONT_TITLE = load_font("serif", 42)
FONT_SUB = load_font("semibold", 23)
FONT_ITEM = load_font("regular", 21)
FONT_NODE = load_font("mono", 16)
FONT_CAP = load_font("regular", 20)
FONT_STAT_VAL = load_font("mono", 32)
FONT_STAT_LBL = load_font("regular", 15)


def synth_scene_audio(scene, out_mp3: Path):
    tts = gTTS(text=scene["narration"], lang="vi", slow=False)
    tts.save(str(out_mp3))


def mp3_to_pcm(ffmpeg_exe: str, mp3_path: Path) -> np.ndarray:
    # Warm, gentle, low-pitched female voice tuning:
    # Lower pitch gently (-1.8 semitones via asetrate 0.90), calm cadence (atempo 1.01),
    # warm low-mid resonance (+3.5dB @ 220Hz), softened high sibilance (-2.5dB @ 3.2kHz).
    af = (
        f"aresample={SAMPLE_RATE},"
        f"asetrate={int(SAMPLE_RATE * 0.90)},"
        f"aresample={SAMPLE_RATE},"
        f"atempo=1.01,"
        f"highpass=f=85,lowpass=f=5400,"
        f"equalizer=f=220:width_type=o:width=1.4:g=3.5,"
        f"equalizer=f=3200:width_type=o:width=1.2:g=-2.5,"
        f"dynaudnorm=f=150:g=11"
    )
    cmd = [
        ffmpeg_exe, "-y", "-i", str(mp3_path),
        "-af", af,
        "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "s16le", "-"
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def build_ambient_pad(total_samples: int) -> np.ndarray:
    """Gentle, warm, soothing low-passed ambient chord progression."""
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    duration = total_samples / SAMPLE_RATE
    # Slow warm chord cycle: Cmaj7 -> Am9 -> Fmaj7 -> G6
    chords = [
        [130.81, 196.00, 246.94, 329.63],
        [110.00, 164.81, 220.00, 293.66],
        [87.31,  174.61, 220.00, 261.63],
        [98.00,  196.00, 246.94, 329.63],
    ]
    pad = np.zeros(total_samples, dtype=np.float32)
    chord_len = max(6.0, duration / 8.0)
    for idx in range(int(math.ceil(duration / chord_len))):
        c = chords[idx % len(chords)]
        start_s = int(idx * chord_len * SAMPLE_RATE)
        end_s = min(total_samples, int((idx + 1) * chord_len * SAMPLE_RATE))
        if start_s >= end_s:
            continue
        seg_t = t[start_s:end_s] - (idx * chord_len)
        seg_len = len(seg_t)
        env = np.maximum(0.0, np.sin(np.pi * np.linspace(0, 1, seg_len, dtype=np.float32))) ** 0.55
        chord_sig = np.zeros(seg_len, dtype=np.float32)
        for fi, freq in enumerate(c):
            detune = 1.0 + (fi - 1.5) * 0.0012
            chord_sig += np.sin(2.0 * np.pi * freq * detune * seg_t) * (0.28 / (1 + fi * 0.2))
        pad[start_s:end_s] += chord_sig * env

    # Subtle gentle shimmer breath
    breath = 0.78 + 0.22 * np.sin(2.0 * np.pi * 0.11 * t)
    pad *= breath * 0.11

    # Smooth fade-in (2.2s) and fade-out (3.0s)
    fi_n = min(int(2.2 * SAMPLE_RATE), total_samples // 4)
    fo_n = min(int(3.0 * SAMPLE_RATE), total_samples // 4)
    pad[:fi_n] *= np.linspace(0, 1, fi_n, dtype=np.float32)
    pad[-fo_n:] *= np.linspace(1, 0, fo_n, dtype=np.float32)
    return pad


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
    # Deep Oxford Navy to Midnight Teal atmospheric gradient
    r = 10 + 14 * (1 - y) + 12 * np.exp(-((x - 0.18) ** 2 + (y - 0.22) ** 2) / 0.14)
    g = 20 + 24 * (1 - y) + 38 * np.exp(-((x - 0.82) ** 2 + (y - 0.24) ** 2) / 0.16)
    b = 38 + 38 * (1 - y) + 52 * np.exp(-((x - 0.5) ** 2 + (y - 0.3) ** 2) / 0.25)
    arr = np.stack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)], axis=-1).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB").convert("RGBA")


def ease_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def render_frame(base_bg, avatar_lg, avatar_sm, logo_im, scene, local_t, scene_dur, global_t, particles) -> bytes:
    img = base_bg.copy()
    draw = ImageDraw.Draw(img, "RGBA")

    # Floating subtle 3D-like depth particles
    for px, py, pz, spd in particles:
        x = (px + global_t * spd * 14) % WIDTH
        y = (py + math.sin(global_t * 0.6 + px) * 8) % HEIGHT
        rad = max(1, int(pz * 2.4))
        alpha = int(35 + 55 * pz)
        draw.ellipse((x - rad, y - rad, x + rad, y + rad), fill=(96, 165, 250, alpha))

    # Top header bar (branding + FIT-HCMUTE)
    draw.rounded_rectangle((46, 30, 412, 82), radius=26, fill=(20, 35, 58, 190), outline=(45, 212, 191, 95), width=1)
    logo_bg = Image.new("RGBA", (38, 38), (255, 255, 255, 240))
    draw_lb = ImageDraw.Draw(logo_bg)
    img.paste(logo_bg, (58, 37), logo_bg)
    img.paste(logo_im, (60, 39), logo_im)
    draw.text((108, 45), "Dr. Vinh Thinh Le  ·  FIT-HCMUTE", font=FONT_NODE, fill=(226, 232, 240, 240))

    # Right top pill
    draw.rounded_rectangle((WIDTH - 290, 34, WIDTH - 46, 78), radius=22, fill=(20, 35, 58, 175), outline=(96, 165, 250, 90), width=1)
    draw.text((WIDTH - 268, 46), "fit.hcmute.edu.vn", font=FONT_NODE, fill=(147, 197, 253, 240))

    enter = ease_out(local_t / 0.85)
    fade_out = 1.0 - ease_out((local_t - (scene_dur - 0.55)) / 0.55) if local_t > scene_dur - 0.55 else 1.0
    alpha_scale = max(0.0, min(1.0, enter * fade_out))

    m_idx = scene["milestone_idx"]

    if m_idx == -1:
        # INTRO SCENE: Centered portrait + title + orbital rings
        cx, cy = WIDTH // 2, 240
        for r_off, col in [(106, (45, 212, 191, 70)), (134, (96, 165, 250, 45))]:
            draw.ellipse((cx - r_off, cy - r_off, cx + r_off, cy + r_off), outline=col, width=2)
            ang = global_t * (0.9 if r_off == 106 else -0.6)
            ox = cx + math.cos(ang) * r_off
            oy = cy + math.sin(ang) * r_off
            draw.ellipse((ox - 5, oy - 5, ox + 5, oy + 5), fill=(45, 212, 191, 220))

        draw.ellipse((cx - 88, cy - 88, cx + 88, cy + 88), fill=(45, 212, 191, 210))
        img.paste(avatar_lg, (cx - 82, cy - 82), avatar_lg)

        y_off = int((1 - enter) * 24)
        a255 = int(255 * alpha_scale)

        # Badge
        bw = draw.textbbox((0, 0), scene["badge"], font=FONT_BADGE)[2]
        draw.rounded_rectangle((cx - bw // 2 - 18, 355 + y_off, cx + bw // 2 + 18, 387 + y_off), radius=16, fill=(13, 122, 111, int(90 * alpha_scale)), outline=(45, 212, 191, int(180 * alpha_scale)))
        draw.text((cx - bw // 2, 362 + y_off), scene["badge"], font=FONT_BADGE, fill=(94, 234, 212, a255))

        tw = draw.textbbox((0, 0), scene["title"], font=FONT_TITLE)[2]
        draw.text((cx - tw // 2, 405 + y_off), scene["title"], font=FONT_TITLE, fill=(248, 250, 252, a255))

        sw = draw.textbbox((0, 0), scene["subtitle"], font=FONT_SUB)[2]
        draw.text((cx - sw // 2, 466 + y_off), scene["subtitle"], font=FONT_SUB, fill=(147, 197, 253, a255))

        # Subtle tagline
        tag = scene["highlights"][1]
        tgw = draw.textbbox((0, 0), tag, font=FONT_ITEM)[2]
        draw.text((cx - tgw // 2, 515 + y_off), tag, font=FONT_ITEM, fill=(203, 213, 225, int(220 * alpha_scale)))
    else:
        # ROADMAP MILESTONE SCENES (1..5)
        # Draw glowing 5-node Roadmap Timeline across upper-middle band (y=158)
        line_y = 158
        xs = [150, 395, 640, 885, 1130]
        # Background track
        draw.line((xs[0], line_y, xs[-1], line_y), fill=(51, 65, 85, 190), width=5)

        # Animated active glowing track
        prev_x = xs[max(0, m_idx - 1)] if m_idx > 0 else xs[0]
        cur_x = prev_x + (xs[m_idx] - prev_x) * ease_out(local_t / 1.0)
        if m_idx > 0:
            draw.line((xs[0], line_y, cur_x, line_y), fill=(45, 212, 191, 235), width=6)
            # Glowing head pulse
            draw.ellipse((cur_x - 12, line_y - 12, cur_x + 12, line_y + 12), fill=(45, 212, 191, 75))

        for i, nx in enumerate(xs):
            reached = i <= m_idx
            is_cur = i == m_idx
            if is_cur:
                pulse = 22 + int(5 * math.sin(global_t * 4.5))
                draw.ellipse((nx - pulse, line_y - pulse, nx + pulse, line_y + pulse), fill=(45, 212, 191, 55))
                draw.ellipse((nx - 16, line_y - 16, nx + 16, line_y + 16), fill=(45, 212, 191, 255), outline=(255, 255, 255, 240), width=3)
            elif reached:
                draw.ellipse((nx - 11, line_y - 11, nx + 11, line_y + 11), fill=(27, 86, 152, 255), outline=(45, 212, 191, 230), width=2)
            else:
                draw.ellipse((nx - 9, line_y - 9, nx + 9, line_y + 9), fill=(30, 41, 59, 240), outline=(100, 116, 139, 180), width=2)

            lbl = MILESTONE_LABELS[i]
            lw = draw.textbbox((0, 0), lbl, font=FONT_NODE)[2]
            col = (94, 234, 212, 255) if is_cur else ((203, 213, 225, 220) if reached else (100, 116, 139, 190))
            draw.text((nx - lw // 2, line_y - 42), lbl, font=FONT_NODE, fill=col)

        # Main Glass Card for Milestone Details
        slide_y = int((1 - enter) * 20)
        a255 = int(255 * alpha_scale)
        card_top = 216 + slide_y
        card_bot = 576 + slide_y
        draw.rounded_rectangle((70, card_top, WIDTH - 70, card_bot), radius=22, fill=(18, 31, 52, int(225 * alpha_scale)), outline=(45, 212, 191, int(130 * alpha_scale)), width=2)

        # Left accent bar
        draw.rounded_rectangle((70, card_top + 24, 77, card_bot - 24), radius=4, fill=(45, 212, 191, a255))

        # Badge & Years
        badge_txt = f"{scene['badge']}  ·  {scene['years']}"
        draw.text((108, card_top + 28), badge_txt, font=FONT_BADGE, fill=(45, 212, 191, a255))
        draw.text((108, card_top + 58), scene["title"], font=FONT_TITLE, fill=(248, 250, 252, a255))
        draw.text((108, card_top + 114), scene["subtitle"], font=FONT_SUB, fill=(147, 197, 253, a255))

        # Staggered milestone highlights
        hy = card_top + 164
        for idx, htxt in enumerate(scene["highlights"]):
            item_enter = ease_out((local_t - (0.35 + idx * 0.45)) / 0.65)
            ia = int(240 * item_enter * fade_out)
            if ia <= 2:
                continue
            ix_off = int((1 - item_enter) * 18)
            draw.ellipse((110 + ix_off, hy + 9, 120 + ix_off, hy + 19), fill=(45, 212, 191, ia))
            lines = wrap_text(draw, htxt, FONT_ITEM, WIDTH - 260)
            for ln in lines[:2]:
                draw.text((134 + ix_off, hy), ln, font=FONT_ITEM, fill=(226, 232, 240, ia))
                hy += 30
            hy += 14

        # On final scene (m5), add glowing KPI summary strip at bottom of card
        if m_idx == 4:
            kpis = [("42", "Công trình"), ("27", "Tác giả chính"), ("407", "Trích dẫn"), ("8 / 8", "h-index / i10")]
            kx = 108
            ky = card_bot - 84
            for val, lbl in kpis:
                draw.rounded_rectangle((kx, ky, kx + 240, ky + 66), radius=12, fill=(11, 20, 36, int(220 * alpha_scale)), outline=(96, 165, 250, int(110 * alpha_scale)))
                draw.text((kx + 18, ky + 8), val, font=FONT_STAT_VAL, fill=(45, 212, 191, a255))
                draw.text((kx + 120, ky + 22), lbl, font=FONT_STAT_LBL, fill=(203, 213, 225, a255))
                kx += 268
        else:
            # Small avatar badge bottom-right of card
            img.paste(avatar_sm, (WIDTH - 170, card_top + 28), avatar_sm)

    # Bottom clean subtitle bar
    sub_lines = wrap_text(draw, scene["narration"], FONT_CAP, WIDTH - 180)
    shown = sub_lines[:2]
    if shown:
        draw.rounded_rectangle((68, HEIGHT - 96, WIDTH - 68, HEIGHT - 24), radius=14, fill=(8, 15, 28, 205), outline=(51, 65, 85, 130))
        sy = HEIGHT - 84 if len(shown) == 2 else HEIGHT - 70
        for ln in shown:
            lw = draw.textbbox((0, 0), ln, font=FONT_CAP)[2]
            draw.text((WIDTH // 2 - lw // 2, sy), ln, font=FONT_CAP, fill=(241, 245, 249, int(235 * alpha_scale)))
            sy += 28

    return img.convert("RGB").tobytes()


def main():
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    tmp = Path(tempfile.mkdtemp(prefix="roadmap_vid_"))
    print("Temp dir:", tmp)

    # 1. Generate warm low-pitched female Vietnamese narration for every scene
    pcm_chunks = []
    chapters = []
    cursor_sec = 0.0
    pause_samples = int(0.95 * SAMPLE_RATE)

    for i, sc in enumerate(SCENES):
        mp3_file = tmp / f"scene_{i}.mp3"
        print(f"Synthesizing warm low-pitched female voice for scene {i}: {sc['short']}...")
        synth_scene_audio(sc, mp3_file)
        pcm = mp3_to_pcm(ffmpeg_exe, mp3_file)
        # Add 0.35s lead-in and 0.95s calm pause after each scene
        lead = np.zeros(int(0.35 * SAMPLE_RATE), dtype=np.float32)
        tail = np.zeros(pause_samples + (int(1.2 * SAMPLE_RATE) if i == len(SCENES) - 1 else 0), dtype=np.float32)
        full_seg = np.concatenate([lead, pcm, tail])
        dur_sec = len(full_seg) / SAMPLE_RATE
        pcm_chunks.append(full_seg)
        chapters.append({
            "id": sc["id"],
            "short": sc["short"],
            "years": sc["years"],
            "title": sc["title"],
            "start": round(cursor_sec, 2),
            "duration": round(dur_sec, 2)
        })
        cursor_sec += dur_sec

    voice_track = np.concatenate(pcm_chunks)
    total_samples = len(voice_track)
    total_duration = total_samples / SAMPLE_RATE
    print(f"Total audio duration: {total_duration:.2f}s")

    # 2. Mix warm soothing ambient pad gently under the narration
    pad = build_ambient_pad(total_samples)
    mixed = np.clip(voice_track * 0.94 + pad, -0.98, 0.98)
    wav_path = tmp / "narration_mixed.wav"
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes((mixed * 32767.0).astype(np.int16).tobytes())

    # 3. Render frames and pipe directly into ffmpeg -> H.264 MP4 (web faststart!)
    base_bg = create_base_background()
    avatar_lg = prepare_circular_avatar(164)
    avatar_sm = prepare_circular_avatar(74)
    logo_im = prepare_logo(34)

    rng = np.random.default_rng(42)
    particles = [
        (float(rng.uniform(0, WIDTH)), float(rng.uniform(0, HEIGHT)), float(rng.uniform(0.3, 1.0)), float(rng.uniform(0.3, 1.1)))
        for _ in range(44)
    ]

    out_mp4 = MEDIA_DIR / "research-roadmap.mp4"
    poster_jpg = MEDIA_DIR / "roadmap-poster.jpg"
    chapters_json = MEDIA_DIR / "roadmap-chapters.json"

    # Save crisp poster thumbnail (Intro frame at t=1.5s)
    poster_bytes = render_frame(base_bg, avatar_lg, avatar_sm, logo_im, SCENES[0], 1.5, chapters[0]["duration"], 1.5, particles)
    Image.frombytes("RGB", (WIDTH, HEIGHT), poster_bytes).save(poster_jpg, quality=90)
    print("Saved poster:", poster_jpg)

    cmd = [
        ffmpeg_exe, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}", "-r", str(FPS),
        "-i", "-",
        "-i", str(wav_path),
        "-c:v", "libx264", "-preset", "fast", "-crf", "24", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        "-shortest",
        str(out_mp4)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    total_frames = int(math.ceil(total_duration * FPS))
    print(f"Rendering {total_frames} frames at {WIDTH}x{HEIGHT} @ {FPS}fps...")
    for f_idx in range(total_frames):
        gt = f_idx / FPS
        # Find active scene
        active_i = len(chapters) - 1
        for i, ch in enumerate(chapters):
            if gt < ch["start"] + ch["duration"]:
                active_i = i
                break
        ch = chapters[active_i]
        lt = max(0.0, gt - ch["start"])
        frame_bytes = render_frame(base_bg, avatar_lg, avatar_sm, logo_im, SCENES[active_i], lt, ch["duration"], gt, particles)
        proc.stdin.write(frame_bytes)
        if f_idx % 200 == 0:
            print(f"  rendered {f_idx}/{total_frames} frames ({100*f_idx/total_frames:.0f}%)")

    proc.stdin.close()
    stderr_out = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg failed ({ret}): {stderr_out[-600:]}")

    chapters_json.write_text(json.dumps({"duration": round(total_duration, 2), "chapters": chapters}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"DONE! Video: {out_mp4} ({size_mb:.2f} MB, {total_duration:.1f}s)")


if __name__ == "__main__":
    main()
