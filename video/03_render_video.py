import json
import math
import os
import subprocess
import textwrap
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import imageio_ffmpeg

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\video")
PUBLIC_ASSETS = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie\public\assets")
TIMELINE_PATH = BASE / "timeline.json"
ENVELOPE_PATH = BASE / "voice_envelope.json"
MASTER_WAV = BASE / "master_audio.wav"
HERO_IMG_PATH = PUBLIC_ASSETS / "hero-shield.jpg"
OUT_MP4 = BASE / "resume-cryptographie-1min.mp4"
PUBLIC_MP4 = PUBLIC_ASSETS / "resume-cryptographie-1min.mp4"

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H = 1920, 1080
FPS = 24

# Native Windows Segoe UI fonts for ultra-clean typography
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SEMI = r"C:\Windows\Fonts\seguisb.ttf"
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"


def get_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


F_KICKER = get_font(FONT_BOLD, 24)
F_HERO = get_font(FONT_BOLD, 78)
F_TITLE = get_font(FONT_BOLD, 66)
F_ED_BIG = get_font(FONT_BOLD, 118)
F_ED_STRIKE = get_font(FONT_BOLD, 92)
F_ED_SUB = get_font(FONT_BOLD, 44)
F_CARD_H = get_font(FONT_BOLD, 42)
F_CARD_B = get_font(FONT_SEMI, 28)
F_STAT = get_font(FONT_BOLD, 54)
F_SUB = get_font(FONT_SEMI, 32)
F_PILL = get_font(FONT_BOLD, 22)
F_SMALL = get_font(FONT_SEMI, 24)


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def make_ambient_frame(t: float, scene_id: int, grain_rgb: np.ndarray) -> Image.Image:
    """Fast vectorized 480x270 -> 1920x1080 frosted iridescent prism backdrop matching moodboard."""
    sw, sh = 320, 180
    yy, xx = np.mgrid[0:sh, 0:sw].astype(np.float32)
    nx = xx / sw
    ny = yy / sh

    # Deep obsidian base (#050A10)
    r = np.full((sh, sw), 5.0, dtype=np.float32)
    g = np.full((sh, sw), 10.0, dtype=np.float32)
    b = np.full((sh, sw), 16.0, dtype=np.float32)

    shift = scene_id * 0.9
    orbs = [
        (0.70 + 0.14 * math.cos(t * 0.45 + shift), 0.42 + 0.12 * math.sin(t * 0.35 + shift), 0.38, (92, 165, 255), 0.58),
        (0.32 + 0.14 * math.sin(t * 0.38 + shift * 0.7), 0.65 + 0.11 * math.cos(t * 0.30), 0.36, (195, 140, 255), 0.48),
        (0.74 + 0.11 * math.cos(t * 0.32 + 2.2 + shift), 0.70 + 0.10 * math.sin(t * 0.42 + 1.0), 0.32, (255, 174, 134), 0.46),
        (0.24 + 0.10 * math.cos(t * 0.25 + 4.1), 0.25 + 0.08 * math.sin(t * 0.28 + 1.5), 0.28, (74, 136, 250), 0.36),
    ]

    for cx, cy, rad, col, strength in orbs:
        d2 = ((nx - cx) * 1.45) ** 2 + (ny - cy) ** 2
        falloff = np.exp(-d2 / (2.0 * (rad * 0.62) ** 2)) * strength
        r += col[0] * falloff
        g += col[1] * falloff
        b += col[2] * falloff

    rgb = np.stack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)], axis=2).astype(np.uint8)
    img = Image.fromarray(rgb, mode="RGB").resize((W, H), Image.Resampling.BILINEAR)

    # Subtle tactile film grain overlay
    arr = np.asarray(img, dtype=np.int16) + grain_rgb
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")


def draw_liquid_glass_box(
    base: Image.Image,
    box: tuple[int, int, int, int],
    radius: int = 34,
    tint: tuple[int, int, int, int] = (255, 255, 255, 26),
    glow_color: tuple[int, int, int] = (125, 185, 255),
    blur_radius: int = 22,
):
    """Draws a crisp Liquid Glass card with blurred optical backdrop, specular rim & bottom caustic."""
    x0, y0, x1, y1 = [int(v) for v in box]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x1), min(H, y1)
    bw, bh = x1 - x0, y1 - y0
    if bw <= 4 or bh <= 4:
        return

    # Fast 1/4-scale blur + smooth upscale: visually identical to full-res GaussianBlur, 16x faster!
    sw_b, sh_b = max(8, bw // 4), max(8, bh // 4)
    crop = (
        base.crop((x0, y0, x1, y1))
        .resize((sw_b, sh_b), Image.Resampling.BILINEAR)
        .filter(ImageFilter.GaussianBlur(max(2, blur_radius // 4)))
        .resize((bw, bh), Image.Resampling.BILINEAR)
    )

    # Rounded mask
    mask = Image.new("L", (bw, bh), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((0, 0, bw - 1, bh - 1), radius=radius, fill=255)

    # Glass tint + bottom iridescent caustic glow (computed at 1/4 scale for speed)
    overlay = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rounded_rectangle((0, 0, bw - 1, bh - 1), radius=radius, fill=tint)

    caustic_sm = Image.new("RGBA", (sw_b, sh_b), (0, 0, 0, 0))
    cd = ImageDraw.Draw(caustic_sm)
    cd.ellipse((int(sw_b * 0.12), int(sh_b * 0.62), int(sw_b * 0.88), int(sh_b * 1.25)), fill=(*glow_color, 76))
    caustic = caustic_sm.filter(ImageFilter.GaussianBlur(9)).resize((bw, bh), Image.Resampling.BILINEAR)
    overlay = Image.alpha_composite(overlay, caustic)

    # Top specular highlight gleam
    od2 = ImageDraw.Draw(overlay)
    od2.rounded_rectangle((1, 1, bw - 2, bh - 2), radius=radius, outline=(255, 255, 255, 92), width=2)
    od2.line((radius, 2, bw - radius, 2), fill=(255, 255, 255, 175), width=2)

    glass_patch = Image.alpha_composite(crop.convert("RGBA"), overlay)
    base.paste(glass_patch.convert("RGB"), (x0, y0), mask)


def draw_centered_text(draw: ImageDraw.ImageDraw, text: str, cx: int, y: int, font, fill=(255, 255, 255)):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text((cx - tw // 2, y), text, font=font, fill=fill)


def draw_scene_content(img: Image.Image, sc: dict, local_t: float, progress: float, hero_base: Image.Image):
    sid = sc["id"]
    enter = ease_out_cubic(min(1.0, local_t / 0.55))
    y_off = int((1.0 - enter) * 32)

    # Scene 1 & Scene 8 blend the Nano Banana hero artwork with gentle Ken Burns zoom
    if sid in (1, 8):
        zoom = 1.0 + 0.06 * progress
        zw, zh = int(W * zoom), int(H * zoom)
        h_scaled = hero_base.resize((zw, zh), Image.Resampling.BILINEAR)
        cx, cy = (zw - W) // 2, (zh - H) // 2
        h_crop = h_scaled.crop((cx, cy, cx + W, cy + H))
        img.paste(Image.blend(img, h_crop, 0.84))

    draw = ImageDraw.Draw(img)

    # Top-left Kicker Pill
    kicker = sc["kicker"]
    kb = draw.textbbox((0, 0), kicker, font=F_KICKER)
    kw = kb[2] - kb[0] + 54
    draw_liquid_glass_box(img, (90, 74, 90 + kw, 128), radius=27, tint=(255, 255, 255, 22), glow_color=(115, 180, 255), blur_radius=16)
    draw = ImageDraw.Draw(img)
    draw.text((117, 84), kicker, font=F_KICKER, fill=(175, 215, 255))

    if sid == 1:
        # Hero Title + 3 floating Liquid Glass badges
        draw.text((90, 200 + y_off), "Se préparer à l’avenir", font=F_HERO, fill=(255, 255, 255))
        draw.text((90, 290 + y_off), "de la cryptographie", font=F_HERO, fill=(165, 205, 255))

        badges = [("Certificats X.509", (111, 178, 255)), ("HTTPS / TLS", (197, 155, 255)), ("RSA & ECC", (255, 182, 143))]
        for i, (label, gc) in enumerate(badges):
            b_ent = ease_out_cubic(min(1.0, max(0.0, (local_t - 0.35 - i * 0.16) / 0.45)))
            bx0 = 90 + i * 310
            by0 = 450 + int((1.0 - b_ent) * 28)
            draw_liquid_glass_box(img, (bx0, by0, bx0 + 286, by0 + 108), radius=28, tint=(255, 255, 255, 28), glow_color=gc)
            draw = ImageDraw.Draw(img)
            draw.text((bx0 + 28, by0 + 34), label, font=F_CARD_B, fill=(255, 255, 255))

    elif sid == 2:
        draw.text((90, 155 + y_off), "Le choc quantique : Shor vs Grover", font=F_TITLE, fill=(255, 255, 255))
        # Left Card: Shor (Danger)
        draw_liquid_glass_box(img, (90, 275 + y_off, 930, 745 + y_off), radius=36, tint=(255, 130, 120, 26), glow_color=(255, 145, 115))
        # Right Card: Grover (Managed)
        draw_liquid_glass_box(img, (990, 275 + y_off, 1830, 745 + y_off), radius=36, tint=(110, 180, 255, 24), glow_color=(110, 195, 255))
        draw = ImageDraw.Draw(img)

        draw.text((135, 315 + y_off), "MENACE CRITIQUE", font=F_KICKER, fill=(255, 180, 175))
        draw.text((135, 365 + y_off), "Algorithme de Shor", font=F_STAT, fill=(255, 255, 255))
        draw.text((135, 455 + y_off), "• Casse RSA, ECDSA & Diffie-Hellman", font=F_CARD_B, fill=(240, 244, 255))
        draw.text((135, 515 + y_off), "• Certificats X.509 falsifiables", font=F_CARD_B, fill=(240, 244, 255))
        draw.text((135, 575 + y_off), "• Sessions TLS classiques exposées", font=F_CARD_B, fill=(240, 244, 255))

        draw.text((1035, 315 + y_off), "IMPACT MAÎTRISÉ", font=F_KICKER, fill=(165, 243, 208))
        draw.text((1035, 365 + y_off), "Algorithme de Grover", font=F_STAT, fill=(255, 255, 255))
        draw.text((1035, 455 + y_off), "• Divise la force symétrique par 2", font=F_CARD_B, fill=(240, 244, 255))
        draw.text((1035, 515 + y_off), "• Parade : passer à AES-256", font=F_CARD_B, fill=(175, 225, 255))
        draw.text((1035, 575 + y_off), "• Hachage : SHA-384 / SHA-512", font=F_CARD_B, fill=(175, 225, 255))

    elif sid == 3:
        # Iconic moodboard-inspired editorial slide: COLLECTER ~~PLUS TARD~~ MAINTENANT / DÉCHIFFRER DEMAIN
        draw_centered_text(draw, "COLLECTER", W // 2, 185 + y_off, F_ED_BIG, (255, 255, 255))
        draw_centered_text(draw, "PLUS TARD", W // 2, 325 + y_off, F_ED_STRIKE, (140, 155, 178))

        # Animated luminous strike-through bar
        bar_p = ease_out_cubic(min(1.0, max(0.0, (local_t - 0.35) / 0.5)))
        bar_w = int(640 * bar_p)
        if bar_w > 10:
            draw.rounded_rectangle(
                (W // 2 - bar_w // 2, 376 + y_off, W // 2 + bar_w // 2, 392 + y_off),
                radius=8,
                fill=(255, 210, 185),
            )

        draw_centered_text(draw, "MAINTENANT", W // 2, 435 + y_off, F_ED_BIG, (255, 190, 156))
        draw_centered_text(draw, "DÉCHIFFRER DEMAIN  ·  HNDL", W // 2, 600 + y_off, F_ED_SUB, (195, 218, 255))

        draw_liquid_glass_box(img, (340, 690 + y_off, 1580, 795 + y_off), radius=30, tint=(255, 255, 255, 24), glow_color=(255, 180, 145))
        draw = ImageDraw.Draw(img)
        draw_centered_text(draw, "1. Interception aujourd’hui   →   2. Stockage   →   3. Déchiffrement au Jour Q", W // 2, 722 + y_off, F_CARD_B, (255, 255, 255))

    elif sid == 4:
        draw.text((90, 155 + y_off), "La solution : Post-Quantique (PQC)", font=F_TITLE, fill=(255, 255, 255))
        # Animated 3D-like Lattice Glass Card on right + clear definition on left
        draw_liquid_glass_box(img, (90, 280 + y_off, 1020, 740 + y_off), radius=36, tint=(255, 255, 255, 24), glow_color=(125, 185, 255))
        draw_liquid_glass_box(img, (1070, 280 + y_off, 1830, 740 + y_off), radius=36, tint=(255, 255, 255, 22), glow_color=(195, 145, 255))
        draw = ImageDraw.Draw(img)

        draw.text((140, 330 + y_off), "PAS BESOIN D’ORDINATEUR QUANTIQUE", font=F_KICKER, fill=(165, 215, 255))
        draw.text((140, 390 + y_off), "De nouveaux algorithmes", font=F_STAT, fill=(255, 255, 255))
        draw.text((140, 460 + y_off), "sur nos PC & serveurs actuels.", font=F_STAT, fill=(210, 185, 255))
        draw.text((140, 565 + y_off), "• Basés sur les réseaux euclidiens (lattices)", font=F_CARD_B, fill=(235, 242, 255))
        draw.text((140, 625 + y_off), "• Déployables sur tout Internet (PQC ≠ QKD)", font=F_CARD_B, fill=(235, 242, 255))

        # Animated mathematical lattice nodes inside right card
        cx0, cy0 = 1450, 510 + y_off
        pts = []
        for gx in range(-2, 3):
            for gy in range(-1, 2):
                px = cx0 + gx * 125 + int(math.sin(local_t * 1.4 + gy) * 18)
                py = cy0 + gy * 120 + int(math.cos(local_t * 1.2 + gx) * 16)
                pts.append((px, py))
        for i in range(len(pts)):
            for j in range(i + 1, len(pts)):
                dist = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
                if dist < 185:
                    draw.line((pts[i], pts[j]), fill=(155, 195, 255), width=3)
        for idx, (px, py) in enumerate(pts):
            col = (140, 200, 255) if idx % 3 == 0 else ((215, 165, 255) if idx % 3 == 1 else (255, 190, 155))
            draw.ellipse((px - 14, py - 14, px + 14, py + 14), fill=col, outline=(255, 255, 255), width=2)

    elif sid == 5:
        draw.text((90, 155 + y_off), "Les standards officiels du NIST", font=F_TITLE, fill=(255, 255, 255))
        cards = [
            ("FIPS 203", "ML-KEM", "ex-Kyber", "Échange de clés\n(TLS, VPN)", (111, 178, 255)),
            ("FIPS 204", "ML-DSA", "ex-Dilithium", "Signatures &\nCertificats X.509", (197, 155, 255)),
            ("FIPS 205", "SLH-DSA", "ex-SPHINCS+", "Signatures par\nhachage (Secours)", (255, 182, 143)),
            ("2025", "HQC", "Code-based", "Alternative KEM\nà ML-KEM", (145, 225, 255)),
        ]
        for i, (fips, name, old, role, gc) in enumerate(cards):
            c_ent = ease_out_cubic(min(1.0, max(0.0, (local_t - i * 0.14) / 0.45)))
            cy = 285 + int((1.0 - c_ent) * 35)
            x0 = 90 + i * 442
            draw_liquid_glass_box(img, (x0, cy, x0 + 412, cy + 440), radius=34, tint=(255, 255, 255, 26), glow_color=gc)
            draw = ImageDraw.Draw(img)
            draw.text((x0 + 34, cy + 36), fips, font=F_KICKER, fill=gc)
            draw.text((x0 + 34, cy + 88), name, font=F_STAT, fill=(255, 255, 255))
            draw.text((x0 + 34, cy + 165), old, font=F_SMALL, fill=(185, 200, 225))
            draw.multiline_text((x0 + 34, cy + 235), role, font=F_CARD_B, fill=(242, 246, 255), spacing=10)

    elif sid == 6:
        draw.text((90, 155 + y_off), "Certificats X.509 : le mode hybride", font=F_TITLE, fill=(255, 255, 255))
        draw_liquid_glass_box(img, (90, 275 + y_off, 1080, 755 + y_off), radius=36, tint=(255, 255, 255, 24), glow_color=(165, 180, 255))
        draw_liquid_glass_box(img, (1130, 275 + y_off, 1830, 755 + y_off), radius=36, tint=(255, 255, 255, 24), glow_color=(255, 182, 143))
        draw = ImageDraw.Draw(img)

        # Interlocking hybrid rings
        pulse = int(math.sin(local_t * 2.5) * 6)
        draw.ellipse((230 - pulse, 345 - pulse, 570 + pulse, 685 + pulse), outline=(111, 188, 255), width=26)
        draw.ellipse((460 - pulse, 345 - pulse, 800 + pulse, 685 + pulse), outline=(255, 186, 148), width=26)
        draw.ellipse((230 - pulse, 345 - pulse, 570 + pulse, 685 + pulse), outline=(255, 255, 255), width=3)
        draw.ellipse((460 - pulse, 345 - pulse, 800 + pulse, 685 + pulse), outline=(255, 255, 255), width=3)
        draw_centered_text(draw, "CLASSIQUE", 400, 500, F_CARD_B, (185, 225, 255))
        draw_centered_text(draw, "PQC", 630, 500, F_CARD_B, (255, 215, 190))

        draw.text((1175, 325 + y_off), "ANSSI & BSI", font=F_KICKER, fill=(255, 200, 170))
        draw.text((1175, 380 + y_off), "Double sécurité", font=F_STAT, fill=(255, 255, 255))
        draw.text((1175, 468 + y_off), "• Classique + Post-Quantique", font=F_CARD_B, fill=(240, 245, 255))
        draw.text((1175, 526 + y_off), "• X25519MLKEM768 déjà en TLS 1.3", font=F_CARD_B, fill=(240, 245, 255))
        draw.text((1175, 584 + y_off), "• Attention : signatures plus lourdes", font=F_CARD_B, fill=(255, 205, 180))
        draw.text((1175, 642 + y_off), "  (64 o ECDSA → 2 420 o ML-DSA)", font=F_SMALL, fill=(215, 225, 242))

    elif sid == 7:
        draw.text((90, 155 + y_off), "Crypto-Agilité & Feuille de route", font=F_TITLE, fill=(255, 255, 255))
        steps = [
            ("2024 – 2026", "Standardisation", "FIPS 203–205 · CBOM\nTLS hybride & ACME", (111, 178, 255)),
            ("2030", "Dépréciation", "NIST IR 8547 :\nfin des nouveaux RSA/ECC", (197, 155, 255)),
            ("2035", "Interdiction", "Arrêt total de RSA/ECC\n100 % post-quantique", (255, 182, 143)),
        ]
        for i, (yr, head, desc, gc) in enumerate(steps):
            x0 = 90 + i * 595
            draw_liquid_glass_box(img, (x0, 285 + y_off, x0 + 555, 650 + y_off), radius=34, tint=(255, 255, 255, 26), glow_color=gc)
            draw = ImageDraw.Draw(img)
            draw.text((x0 + 38, 325 + y_off), yr, font=F_STAT, fill=gc)
            draw.text((x0 + 38, 408 + y_off), head, font=F_CARD_H, fill=(255, 255, 255))
            draw.multiline_text((x0 + 38, 480 + y_off), desc, font=F_CARD_B, fill=(232, 240, 255), spacing=12)

        # Animated progress bar below timeline
        bar_x0, bar_x1, bar_y = 90, 1830, 715 + y_off
        draw.rounded_rectangle((bar_x0, bar_y, bar_x1, bar_y + 18), radius=9, fill=(32, 46, 68))
        fill_w = int((bar_x1 - bar_x0) * ease_out_cubic(min(1.0, progress * 1.15)))
        if fill_w > 12:
            draw.rounded_rectangle((bar_x0, bar_y, bar_x0 + fill_w, bar_y + 18), radius=9, fill=(165, 195, 255))

    elif sid == 8:
        draw.text((90, 210 + y_off), "L’avenir de la cryptographie", font=F_HERO, fill=(255, 255, 255))
        draw.text((90, 305 + y_off), "se prépare dès maintenant.", font=F_HERO, fill=(255, 195, 160))

        draw_liquid_glass_box(img, (90, 455 + y_off, 820, 620 + y_off), radius=34, tint=(255, 255, 255, 28), glow_color=(165, 185, 255))
        draw = ImageDraw.Draw(img)
        draw.text((134, 492 + y_off), "Arthur & Ruben", font=F_STAT, fill=(255, 255, 255))
        draw.text((134, 560 + y_off), "CPNV · Module A-32 · TP02 Certificats", font=F_CARD_B, fill=(195, 220, 255))


def draw_hud_and_subtitles(img: Image.Image, sc: dict, t: float, total: float, voice_level: float):
    # Top-right Liquid Glass Voice Recorder Pill (inspired directly by user moodboard image #3/#7!)
    pill_box = (1460, 66, 1830, 134)
    sp_is_f = sc["speaker"] == "F"
    glow_c = (210, 155, 255) if sp_is_f else (111, 182, 255)
    draw_liquid_glass_box(img, pill_box, radius=34, tint=(255, 255, 255, 28), glow_color=glow_c, blur_radius=18)

    draw = ImageDraw.Draw(img)
    # Animated mini waveform bars reacting to voice audio!
    wx = 1498
    for b in range(7):
        phase = abs(math.sin(t * 14.0 + b * 0.9))
        bh = int(8 + voice_level * 26 * (0.45 + 0.55 * phase))
        col = (240, 195, 255) if sp_is_f else (145, 208, 255)
        draw.rounded_rectangle((wx + b * 11, 100 - bh // 2, wx + b * 11 + 6, 100 + bh // 2), radius=3, fill=col)

    label = "Voix FR · Duo (F)" if sp_is_f else "Voix FR · Duo (H)"
    draw.text((1592, 85), label, font=F_PILL, fill=(255, 255, 255))

    # Bottom Liquid Glass Subtitle Bar (ultra-readable!)
    sub_box = (110, 868, 1810, 1008)
    draw_liquid_glass_box(img, sub_box, radius=30, tint=(8, 14, 24, 150), glow_color=glow_c, blur_radius=20)
    draw = ImageDraw.Draw(img)
    lines = textwrap.wrap(sc["subtitle"], width=68)
    line_h = 42
    start_y = 938 - (len(lines) * line_h) // 2
    for idx, line in enumerate(lines[:2]):
        draw_centered_text(draw, line, W // 2, start_y + idx * line_h, F_SUB, (255, 255, 255))

    # Ultra-clean thin timeline progress bar at very bottom edge
    p_w = int(W * min(1.0, t / total))
    draw.rectangle((0, H - 6, W, H), fill=(20, 30, 46))
    if p_w > 0:
        draw.rectangle((0, H - 6, p_w, H), fill=(155, 200, 255))


_WORKER_HERO = None
_WORKER_GRAIN = None
_WORKER_SCENES = None
_WORKER_ENV = None
_WORKER_TOTAL = 60.0


def _init_worker(scenes, env_list, total):
    global _WORKER_HERO, _WORKER_GRAIN, _WORKER_SCENES, _WORKER_ENV, _WORKER_TOTAL
    _WORKER_HERO = Image.open(HERO_IMG_PATH).convert("RGB")
    rng = np.random.default_rng(42)
    _WORKER_GRAIN = rng.integers(-6, 7, size=(H, W, 1), dtype=np.int16)
    _WORKER_SCENES = scenes
    _WORKER_ENV = env_list
    _WORKER_TOTAL = total


def _render_single_frame(f: int) -> bytes:
    t = f / FPS
    active = _WORKER_SCENES[-1]
    for sc in _WORKER_SCENES:
        if t < sc["end"]:
            active = sc
            break

    sc_start = 0.0 if active["id"] == 1 else active["start"] - 0.12
    local_t = max(0.0, t - sc_start)
    sc_dur = max(0.1, active["end"] - sc_start)
    progress = min(1.0, local_t / sc_dur)
    env_idx = min(len(_WORKER_ENV) - 1, int(t * 30)) if _WORKER_ENV else 0
    voice_lvl = _WORKER_ENV[env_idx] if _WORKER_ENV else 0.0

    frame = make_ambient_frame(t, active["id"], _WORKER_GRAIN)
    draw_scene_content(frame, active, local_t, progress, _WORKER_HERO)
    draw_hud_and_subtitles(frame, active, t, _WORKER_TOTAL, voice_lvl)

    if t < 0.45:
        alpha = t / 0.45
        frame = Image.blend(Image.new("RGB", (W, H), (5, 10, 16)), frame, alpha)
    elif t > _WORKER_TOTAL - 0.65:
        alpha = max(0.0, (_WORKER_TOTAL - t) / 0.65)
        frame = Image.blend(Image.new("RGB", (W, H), (5, 10, 16)), frame, alpha)

    return frame.tobytes()


def main():
    meta = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    env_list = json.loads(ENVELOPE_PATH.read_text(encoding="utf-8"))
    total = float(meta["total_duration"])
    scenes = meta["scenes"]
    total_frames = int(math.ceil(total * FPS))

    cmd = [
        FFMPEG, "-y", "-v", "warning",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "pipe:0",
        "-i", str(MASTER_WAV),
        "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart",
        "-shortest",
        str(OUT_MP4),
    ]

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    workers = max(2, min(8, (os.cpu_count() or 4)))
    batch_size = workers * 6
    print(f"Rendering {total_frames} frames using {workers} CPU workers...", flush=True)

    with ProcessPoolExecutor(
        max_workers=workers,
        initializer=_init_worker,
        initargs=(scenes, env_list, total),
    ) as pool:
        for b0 in range(0, total_frames, batch_size):
            b1 = min(total_frames, b0 + batch_size)
            for raw in pool.map(_render_single_frame, range(b0, b1)):
                proc.stdin.write(raw)
            if b0 % (batch_size * 4) == 0 or b1 == total_frames:
                print(f"Rendered {b1}/{total_frames} frames ({b1 / FPS:.1f}s / {total:.1f}s)", flush=True)

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg exited with code {ret}")

    PUBLIC_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"VIDEO READY: {OUT_MP4} ({OUT_MP4.stat().st_size / (1024 * 1024):.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
