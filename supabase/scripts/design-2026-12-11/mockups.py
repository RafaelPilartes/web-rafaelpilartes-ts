"""Mockup library for the design cases (2026-12-11).

Everything is composed from the brand's own logo, colours and real pieces:
phones that look like real apps (status bar, navigation, real layouts),
an Instagram profile that follows the real Instagram layout, and print /
packaging / facades in perspective with soft, believable shadows.
Used by client_cases.py. Pillow + numpy.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = '/System/Library/Fonts/Helvetica.ttc'
W, H = 1200, 900  # every mockup canvas (shown at most ~520 px wide)
SCREEN = (402, 874)


# ---------- basics ----------
def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, size, index=1 if bold else 0)


def rgb(hex_value: str, alpha: int = 255):
    hex_value = hex_value.lstrip('#')
    return tuple(int(hex_value[i:i + 2], 16) for i in (0, 2, 4)) + (alpha,)


def mix(a, b, t: float):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)


def luminance(colour) -> float:
    r, g, b = (c / 255 for c in colour[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def on(colour):
    """Readable text colour on a background."""
    return (255, 255, 255, 255) if luminance(colour) < 0.6 else (17, 17, 17, 255)


def rounded(size, radius, fill) -> Image.Image:
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=fill)
    return layer


def contain(image: Image.Image, box) -> Image.Image:
    image = image.copy()
    image.thumbnail(box, Image.LANCZOS)
    return image


def cover_fit(image: Image.Image, size) -> Image.Image:
    w, h = size
    scale = max(w / image.width, h / image.height)
    resized = image.resize((max(1, round(image.width * scale)), max(1, round(image.height * scale))), Image.LANCZOS)
    left, top = (resized.width - w) // 2, (resized.height - h) // 2
    return resized.crop((left, top, left + w, top + h))


def paste_center(canvas: Image.Image, item: Image.Image, box):
    x0, y0, x1, y1 = box
    canvas.alpha_composite(item.convert('RGBA'), (x0 + (x1 - x0 - item.width) // 2, y0 + (y1 - y0 - item.height) // 2))


def mask_round(image: Image.Image, radius: int) -> Image.Image:
    image = image.convert('RGBA')
    mask = Image.new('L', image.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, image.width - 1, image.height - 1), radius, fill=255)
    alpha = Image.composite(image.split()[3], Image.new('L', image.size, 0), mask)
    image.putalpha(alpha)
    return image


def circle(image: Image.Image, size: int) -> Image.Image:
    return mask_round(cover_fit(image.convert('RGBA'), (size, size)), size // 2)


def surface(top, bottom, size=(W, H)) -> Image.Image:
    """Soft vertical gradient used as a table/wall behind objects."""
    canvas = Image.new('RGBA', size)
    draw = ImageDraw.Draw(canvas)
    for y in range(size[1]):
        draw.line([(0, y), (size[0], y)], fill=mix(top, bottom, y / size[1]))
    return canvas


def shadow(canvas: Image.Image, item: Image.Image, xy, blur=26, offset=(0, 24), alpha=95):
    """Soft drop shadow plus a tight contact shadow, then the item."""
    mask = item.split()[3]
    for b, o, a in ((blur, offset, alpha), (6, (0, 4), 55)):
        shade = Image.new('RGBA', item.size, (0, 0, 0, 0))
        shade.putalpha(mask.point(lambda v, a=a: a if v > 0 else 0))
        pad = b * 3 + 4
        big = Image.new('RGBA', (item.width + pad * 2, item.height + pad * 2), (0, 0, 0, 0))
        big.alpha_composite(shade, (pad, pad))
        big = big.filter(ImageFilter.GaussianBlur(b))
        canvas.alpha_composite(big, (xy[0] - pad + o[0], xy[1] - pad + o[1]))
    canvas.alpha_composite(item, xy)


def warp(image: Image.Image, quad, size=(W, H)) -> Image.Image:
    """Places `image` onto the quad (tl, tr, br, bl) of a transparent canvas."""
    image = image.convert('RGBA')
    w, h = image.size
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    rows = []
    for (x, y), (u, v) in zip(quad, src):
        rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        rows.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    coeffs = np.linalg.solve(np.array(rows, dtype=float), np.array(src, dtype=float).reshape(8)).tolist()
    return image.transform(size, Image.PERSPECTIVE, coeffs, Image.BICUBIC)


def shadow_layer(canvas: Image.Image, layer: Image.Image, blur=26, offset=(0, 26), alpha=90):
    """Shadow for a full-canvas layer (after warp), then the layer."""
    shade = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    shade.putalpha(layer.split()[3].point(lambda v: alpha if v > 0 else 0))
    shade = shade.filter(ImageFilter.GaussianBlur(blur))
    moved = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    moved.alpha_composite(shade.crop((0, 0, layer.width - offset[0], layer.height - offset[1])), (offset[0], offset[1]))
    canvas.alpha_composite(moved)
    canvas.alpha_composite(layer)


# ---------- phone ----------
def status_bar(draw: ImageDraw.ImageDraw, width: int, dark_text=True, y=18):
    ink = (17, 17, 17, 255) if dark_text else (255, 255, 255, 255)
    draw.text((34, y), '9:41', font=font(17, True), fill=ink)
    x = width - 96
    for i, h in enumerate((5, 8, 11, 14)):  # signal
        draw.rounded_rectangle((x + i * 6, y + 16 - h, x + i * 6 + 3, y + 16), 1, fill=ink)
    wx = width - 64  # wifi
    draw.pieslice((wx, y + 2, wx + 18, y + 20), 225, 315, fill=ink)
    draw.pieslice((wx + 4, y + 6, wx + 14, y + 16), 225, 315, fill=(255, 255, 255, 255) if dark_text else (0, 0, 0, 0))
    draw.pieslice((wx + 6, y + 8, wx + 12, y + 14), 225, 315, fill=ink)
    bx = width - 40  # battery
    draw.rounded_rectangle((bx, y + 3, bx + 24, y + 15), 3, outline=ink, width=1)
    draw.rounded_rectangle((bx + 2, y + 5, bx + 19, y + 13), 2, fill=ink)
    draw.rectangle((bx + 25, y + 7, bx + 26, y + 11), fill=ink)


def phone(screen: Image.Image) -> Image.Image:
    """iPhone-like frame around a 402x874 screen (metal edge, dynamic island)."""
    sw, sh = SCREEN
    body = rounded((sw + 28, sh + 28), 66, (24, 24, 26, 255))
    ImageDraw.Draw(body).rounded_rectangle((1, 1, sw + 26, sh + 26), 65, outline=(96, 96, 102, 255), width=2)
    body.alpha_composite(mask_round(screen.resize(SCREEN), 52), (14, 14))
    ImageDraw.Draw(body).rounded_rectangle((14 + sw // 2 - 62, 26, 14 + sw // 2 + 62, 60), 17, fill=(0, 0, 0, 255))
    return body


def phone_scene(screen: Image.Image, background=('#E9ECEF', '#D5DADF')) -> Image.Image:
    canvas = surface(rgb(background[0]), rgb(background[1]))
    device = phone(screen).resize((376, 806), Image.LANCZOS)
    shadow(canvas, device, ((W - device.width) // 2, (H - device.height) // 2), blur=30, offset=(0, 30), alpha=110)
    return canvas


def two_phones(left: Image.Image, right: Image.Image, background=('#E9ECEF', '#D5DADF')) -> Image.Image:
    canvas = surface(rgb(background[0]), rgb(background[1]))
    for screen, x, y in ((left, 250, 70), (right, 600, 30)):
        device = phone(screen).resize((350, 750), Image.LANCZOS)
        shadow(canvas, device, (x, y), blur=28, offset=(0, 28), alpha=105)
    return canvas


def home_indicator(draw, width, height, dark=True):
    draw.rounded_rectangle((width // 2 - 68, height - 14, width // 2 + 68, height - 9), 3, fill=(17, 17, 17, 255) if dark else (255, 255, 255, 230))


def glyph(draw, kind: str, box, colour, width=2):
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    s = (x1 - x0) / 2
    if kind == 'home':
        draw.line([(x0, cy), (cx, y0), (x1, cy)], fill=colour, width=width)
        draw.line([(x0 + s * 0.25, cy - 2), (x0 + s * 0.25, y1), (x1 - s * 0.25, y1), (x1 - s * 0.25, cy - 2)], fill=colour, width=width)
    elif kind == 'search':
        draw.ellipse((x0, y0, x1 - s * 0.55, y1 - s * 0.55), outline=colour, width=width)
        draw.line((x1 - s * 0.75, y1 - s * 0.75, x1, y1), fill=colour, width=width + 1)
    elif kind == 'plus':
        draw.rounded_rectangle(box, 6, outline=colour, width=width)
        draw.line((cx, y0 + s * 0.5, cx, y1 - s * 0.5), fill=colour, width=width)
        draw.line((x0 + s * 0.5, cy, x1 - s * 0.5, cy), fill=colour, width=width)
    elif kind == 'reels':
        draw.rounded_rectangle(box, 6, outline=colour, width=width)
        draw.line((x0, y0 + s * 0.6, x1, y0 + s * 0.6), fill=colour, width=width)
        draw.polygon([(cx - s * 0.2, cy - s * 0.05), (cx + s * 0.35, cy + s * 0.25), (cx - s * 0.2, cy + s * 0.55)], fill=colour)
    elif kind == 'heart':
        draw.ellipse((x0, y0 + 2, cx + 1, cy + 2), outline=colour, width=width)
        draw.ellipse((cx - 1, y0 + 2, x1, cy + 2), outline=colour, width=width)
        draw.line((x0 + 1, cy - 1, cx, y1), fill=colour, width=width)
        draw.line((x1 - 1, cy - 1, cx, y1), fill=colour, width=width)
    elif kind == 'cart':
        draw.line([(x0, y0 + 3), (x0 + s * 0.35, y0 + 3), (x0 + s * 0.6, y1 - s * 0.55), (x1 - 2, y1 - s * 0.55), (x1, y0 + s * 0.55), (x0 + s * 0.45, y0 + s * 0.55)], fill=colour, width=width)
        draw.ellipse((x0 + s * 0.6, y1 - s * 0.35, x0 + s * 0.95, y1), fill=colour)
        draw.ellipse((x1 - s * 0.5, y1 - s * 0.35, x1 - s * 0.15, y1), fill=colour)
    elif kind == 'user':
        draw.ellipse((cx - s * 0.42, y0, cx + s * 0.42, y0 + s * 0.84), outline=colour, width=width)
        draw.arc((x0, cy + 2, x1, y1 + s), 180, 360, fill=colour, width=width)
    elif kind == 'grid':
        for i in range(3):
            for j in range(3):
                gx, gy = x0 + i * s * 0.7, y0 + j * s * 0.7
                draw.rectangle((gx, gy, gx + s * 0.5, gy + s * 0.5), outline=colour, width=1)
    elif kind == 'bell':
        draw.chord((x0 + s * 0.2, y0, x1 - s * 0.2, y1 + s * 0.3), 180, 360, outline=colour, width=width)
        draw.line((x0 + s * 0.2, cy + s * 0.15, x0 + s * 0.2, y1 - s * 0.35), fill=colour, width=width)
        draw.line((x1 - s * 0.2, cy + s * 0.15, x1 - s * 0.2, y1 - s * 0.35), fill=colour, width=width)
        draw.line((x0, y1 - s * 0.35, x1, y1 - s * 0.35), fill=colour, width=width)
        draw.ellipse((cx - 3, y1 - 6, cx + 3, y1), fill=colour)
    elif kind == 'menu':
        for i in range(3):
            draw.line((x0, y0 + i * s * 0.8 + 2, x1, y0 + i * s * 0.8 + 2), fill=colour, width=width)
    elif kind == 'list':
        for i in range(3):
            draw.ellipse((x0, y0 + i * s * 0.75, x0 + 5, y0 + i * s * 0.75 + 5), fill=colour)
            draw.line((x0 + 10, y0 + i * s * 0.75 + 2, x1, y0 + i * s * 0.75 + 2), fill=colour, width=width)
    elif kind == 'calendar':
        draw.rounded_rectangle((x0, y0 + 3, x1, y1), 4, outline=colour, width=width)
        draw.line((x0, y0 + s * 0.7, x1, y0 + s * 0.7), fill=colour, width=width)
    elif kind == 'play':
        draw.ellipse(box, outline=colour, width=width)
        draw.polygon([(cx - s * 0.25, cy - s * 0.4), (cx + s * 0.45, cy), (cx - s * 0.25, cy + s * 0.4)], fill=colour)
    elif kind == 'chat':
        draw.rounded_rectangle((x0, y0, x1, y1 - s * 0.4), 6, outline=colour, width=width)
        draw.polygon([(x0 + s * 0.4, y1 - s * 0.45), (x0 + s * 0.4, y1), (x0 + s * 0.9, y1 - s * 0.45)], fill=colour)
    elif kind == 'pin':
        draw.ellipse((x0 + s * 0.2, y0, x1 - s * 0.2, y1 - s * 0.6), outline=colour, width=width)
        draw.line((cx, y1 - s * 0.6, cx, y1), fill=colour, width=width)


def tab_bar(screen: Image.Image, tabs, active: int, accent, labels=True):
    w, h = screen.size
    draw = ImageDraw.Draw(screen)
    top = h - 88
    draw.rectangle((0, top, w, h), fill=(255, 255, 255, 255))
    draw.line((0, top, w, top), fill=(229, 229, 234, 255), width=1)
    step = w / len(tabs)
    for i, (kind, label) in enumerate(tabs):
        colour = accent if i == active else (142, 142, 147, 255)
        cx = step * i + step / 2
        glyph(draw, kind, (cx - 12, top + 12, cx + 12, top + 36), colour)
        if labels and label:
            tw = draw.textlength(label, font=font(11, i == active))
            draw.text((cx - tw / 2, top + 42), label, font=font(11, i == active), fill=colour)
    home_indicator(draw, w, h)


def wrap(draw, text, fnt, width):
    words, lines, line = text.split(), [], ''
    for word in words:
        test = f'{line} {word}'.strip()
        if draw.textlength(test, font=fnt) <= width:
            line = test
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


# ---------- Instagram profile (real layout) ----------
def instagram_profile(avatar: Image.Image, handle: str, name: str, category: str, bio: list[str], posts: list[Image.Image],
                      highlights: list[tuple[Image.Image, str]] | None = None, link: str | None = None) -> Image.Image:
    sw, sh = SCREEN
    screen = Image.new('RGBA', SCREEN, (255, 255, 255, 255))
    draw = ImageDraw.Draw(screen)
    status_bar(draw, sw)
    ink, grey = (17, 17, 17, 255), (115, 115, 115, 255)
    draw.text((18, 62), handle, font=font(21, True), fill=ink)
    hx = 18 + draw.textlength(handle, font=font(21, True)) + 8
    draw.line([(hx, 72), (hx + 5, 78), (hx + 10, 72)], fill=ink, width=2)
    glyph(draw, 'plus', (sw - 90, 62, sw - 66, 86), ink)
    glyph(draw, 'menu', (sw - 44, 66, sw - 20, 84), ink)
    ring = Image.new('RGBA', (96, 96), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((0, 0, 95, 95), outline=(214, 41, 118, 255), width=3)
    ring.alpha_composite(circle(avatar, 84), (6, 6))
    screen.alpha_composite(ring, (16, 104))
    draw.text((128, 124), name, font=font(17, True), fill=ink)
    draw.text((128, 148), category, font=font(14), fill=grey)
    y = 214
    for line in bio[:3]:
        draw.text((18, y), line, font=font(14), fill=ink)
        y += 20
    if link:
        draw.text((18, y), link, font=font(14, True), fill=(0, 55, 107, 255))
        y += 20
    y += 12
    bw = (sw - 36 - 8 - 42) // 2
    draw.rounded_rectangle((18, y, 18 + bw, y + 34), 8, fill=(0, 149, 246, 255))
    tw = draw.textlength('Seguir', font=font(14, True))
    draw.text((18 + (bw - tw) / 2, y + 9), 'Seguir', font=font(14, True), fill=(255, 255, 255, 255))
    x2 = 18 + bw + 8
    draw.rounded_rectangle((x2, y, x2 + bw, y + 34), 8, fill=(239, 239, 239, 255))
    tw = draw.textlength('Mensagem', font=font(14, True))
    draw.text((x2 + (bw - tw) / 2, y + 9), 'Mensagem', font=font(14, True), fill=ink)
    draw.rounded_rectangle((sw - 18 - 34, y, sw - 18, y + 34), 8, fill=(239, 239, 239, 255))
    glyph(draw, 'user', (sw - 44, y + 8, sw - 28, y + 26), ink)
    y += 52
    if highlights:
        for i, (image, label) in enumerate(highlights[:5]):
            x = 16 + i * 76
            draw.ellipse((x, y, x + 66, y + 66), outline=(219, 219, 219, 255), width=1)
            screen.alpha_composite(circle(image, 60), (x + 3, y + 3))
            tw = draw.textlength(label, font=font(12))
            draw.text((x + 33 - tw / 2, y + 72), label, font=font(12), fill=ink)
        y += 100
    draw.line((0, y, sw, y), fill=(219, 219, 219, 255))
    for i, kind in enumerate(('grid', 'reels', 'user')):
        cx = sw / 6 + i * sw / 3
        glyph(draw, kind, (cx - 11, y + 10, cx + 11, y + 32), ink if i == 0 else grey)
    draw.line((0, y + 42, sw / 3, y + 42), fill=ink, width=2)
    y += 44
    size = (sw - 2) // 3
    for i, post in enumerate(posts):
        gx, gy = (i % 3) * (size + 1), y + (i // 3) * (size + 1)
        if gy > sh - 88:
            break
        screen.alpha_composite(cover_fit(post.convert('RGBA'), (size, size)), (gx, gy))
    tab_bar(screen, [('home', ''), ('search', ''), ('plus', ''), ('reels', ''), ('user', '')], 4, ink, labels=False)
    return screen


# ---------- shop / list apps ----------
def shop_app(accent_hex: str, logo: Image.Image, products: list[tuple[Image.Image | None, str, str]], categories: list[str],
             banner_title: str, banner_sub: str, section: str = 'Mais vendidos', search: str = 'Pesquisar produtos') -> Image.Image:
    accent = rgb(accent_hex)
    sw, sh = SCREEN
    screen = Image.new('RGBA', SCREEN, (247, 247, 249, 255))
    draw = ImageDraw.Draw(screen)
    draw.rectangle((0, 0, sw, 152), fill=(255, 255, 255, 255))
    status_bar(draw, sw)
    mark = contain(logo, (150, 42))
    screen.alpha_composite(mark, (18, 58 + (42 - mark.height) // 2))
    glyph(draw, 'bell', (sw - 88, 66, sw - 66, 90), (17, 17, 17, 255))
    glyph(draw, 'cart', (sw - 46, 66, sw - 20, 92), (17, 17, 17, 255))
    draw.ellipse((sw - 26, 58, sw - 12, 72), fill=accent)
    draw.rounded_rectangle((18, 108, sw - 18, 144), 18, fill=(241, 242, 245, 255))
    glyph(draw, 'search', (32, 117, 48, 133), (142, 142, 147, 255))
    draw.text((58, 117), search, font=font(14), fill=(142, 142, 147, 255))
    x = 18
    for i, label in enumerate(categories):
        tw = draw.textlength(label, font=font(13, i == 0))
        if x + tw + 28 > sw:
            break
        if i == 0:
            draw.rounded_rectangle((x, 166, x + tw + 28, 198), 16, fill=accent)
        else:
            draw.rounded_rectangle((x, 166, x + tw + 28, 198), 16, fill=(255, 255, 255, 255), outline=(228, 228, 232, 255))
        draw.text((x + 14, 174), label, font=font(13, i == 0), fill=on(accent) if i == 0 else (60, 60, 67, 255))
        x += tw + 36
    banner = rounded((sw - 36, 132), 18, accent)
    bd = ImageDraw.Draw(banner)
    for i in range(4):
        bd.ellipse((sw - 170 + i * 26, -50 + i * 20, sw - 30 + i * 26, 90 + i * 20), outline=on(accent)[:3] + (40,), width=2)
    for i, line in enumerate(wrap(bd, banner_title, font(20, True), 220)[:2]):
        bd.text((18, 18 + i * 25), line, font=font(20, True), fill=on(accent))
    bd.text((18, 72), banner_sub, font=font(13), fill=on(accent)[:3] + (225,))
    bd.rounded_rectangle((18, 96, 114, 120), 12, fill=on(accent))
    bd.text((31, 100), 'Ver agora', font=font(12, True), fill=accent)
    screen.alpha_composite(banner, (18, 214))
    draw.text((18, 366), section, font=font(17, True), fill=(17, 17, 17, 255))
    draw.text((sw - 74, 368), 'Ver tudo', font=font(13, True), fill=accent)
    cw = (sw - 36 - 12) // 2
    for i, (image, name, price) in enumerate(products[:4]):
        cx, cy = 18 + (i % 2) * (cw + 12), 398 + (i // 2) * 194
        card = rounded((cw, 182), 16, (255, 255, 255, 255))
        cd = ImageDraw.Draw(card)
        if image is not None:
            card.alpha_composite(mask_round(cover_fit(image.convert('RGBA'), (cw - 16, 96)), 12), (8, 8))
        else:
            tint = rounded((cw - 16, 96), 12, mix(accent, (255, 255, 255, 255), 0.84))
            paste_center(tint, contain(logo, (86, 48)), (0, 0, cw - 16, 96))
            card.alpha_composite(tint, (8, 8))
        for j, line in enumerate(wrap(cd, name, font(13), cw - 20)[:2]):
            cd.text((10, 112 + j * 17), line, font=font(13), fill=(28, 28, 30, 255))
        cd.text((10, 150), price, font=font(15, True), fill=(17, 17, 17, 255))
        cd.ellipse((cw - 40, 144, cw - 10, 174), fill=accent)
        cd.line((cw - 25, 151, cw - 25, 167), fill=on(accent), width=2)
        cd.line((cw - 33, 159, cw - 17, 159), fill=on(accent), width=2)
        screen.alpha_composite(card, (cx, cy))
    tab_bar(screen, [('home', 'Início'), ('grid', 'Categorias'), ('heart', 'Favoritos'), ('cart', 'Carrinho'), ('user', 'Perfil')], 0, accent)
    return screen


def list_app(accent_hex: str, logo: Image.Image, greeting: str, title: str, items: list[tuple[str, str, str]],
             cta: str, tabs, header_brand=False, thumbs: list[Image.Image] | None = None) -> Image.Image:
    """A real-looking app screen: header with the logo, a title, cards (title/subtitle/badge) and a CTA."""
    accent = rgb(accent_hex)
    sw, sh = SCREEN
    screen = Image.new('RGBA', SCREEN, (246, 247, 249, 255))
    draw = ImageDraw.Draw(screen)
    head = accent if header_brand else (255, 255, 255, 255)
    draw.rectangle((0, 0, sw, 212), fill=head)
    status_bar(draw, sw, dark_text=on(head)[0] < 128)
    mark = contain(logo, (150, 40))
    screen.alpha_composite(mark, (18, 58 + (40 - mark.height) // 2))
    ink = on(head)
    glyph(draw, 'bell', (sw - 46, 64, sw - 22, 88), ink)
    draw.text((18, 118), greeting, font=font(14), fill=ink[:3] + (205,))
    for i, line in enumerate(wrap(draw, title, font(24, True), sw - 36)[:2]):
        draw.text((18, 140 + i * 30), line, font=font(24, True), fill=ink)
    y = 232
    for i, (t, sub, badge) in enumerate(items[:4]):
        card = rounded((sw - 36, 108), 18, (255, 255, 255, 255))
        cd = ImageDraw.Draw(card)
        if thumbs and i < len(thumbs) and thumbs[i] is not None:
            card.alpha_composite(mask_round(cover_fit(thumbs[i].convert('RGBA'), (76, 76)), 14), (16, 16))
        else:
            tile = rounded((76, 76), 14, mix(accent, (255, 255, 255, 255), 0.82))
            paste_center(tile, contain(logo, (52, 40)), (0, 0, 76, 76))
            card.alpha_composite(tile, (16, 16))
        badge_w = (cd.textlength(badge, font=font(11, True)) + 18) if badge else 0
        cd.text((106, 20), wrap(cd, t, font(15, True), sw - 36 - 130 - badge_w)[0], font=font(15, True), fill=(17, 17, 17, 255))
        for j, line in enumerate(wrap(cd, sub, font(13), sw - 36 - 126)[:2]):
            cd.text((106, 46 + j * 18), line, font=font(13), fill=(110, 110, 115, 255))
        if badge:
            cd.rounded_rectangle((sw - 36 - badge_w - 14, 16, sw - 36 - 14, 38), 11, fill=mix(accent, (255, 255, 255, 255), 0.86))
            cd.text((sw - 36 - badge_w - 5, 21), badge, font=font(11, True), fill=accent if luminance(accent) < 0.75 else (17, 17, 17, 255))
        screen.alpha_composite(card, (18, y))
        y += 120
    draw.rounded_rectangle((18, sh - 156, sw - 18, sh - 104), 14, fill=accent)
    tw = draw.textlength(cta, font=font(16, True))
    draw.text(((sw - tw) / 2, sh - 140), cta, font=font(16, True), fill=on(accent))
    tab_bar(screen, tabs, 0, accent)
    return screen


def splash(logo: Image.Image, background_hex: str) -> Image.Image:
    screen = Image.new('RGBA', SCREEN, rgb(background_hex))
    draw = ImageDraw.Draw(screen)
    status_bar(draw, SCREEN[0], dark_text=on(rgb(background_hex))[0] < 128)
    paste_center(screen, contain(logo, (220, 220)), (0, 0) + SCREEN)
    home_indicator(draw, *SCREEN, dark=on(rgb(background_hex))[0] < 128)
    return screen


# ---------- home screen with the app icon ----------
def home_screen(icon: Image.Image, label: str, wallpaper=('#1d2b3a', '#3b5068')) -> Image.Image:
    sw, sh = SCREEN
    screen = surface(rgb(wallpaper[0]), rgb(wallpaper[1]), SCREEN)
    draw = ImageDraw.Draw(screen)
    status_bar(draw, sw, dark_text=False)
    names = ['Fotos', 'Câmara', 'Mapas', 'Tempo', 'Notas', label, 'Relógio', 'Música', 'Mail', 'Agenda', 'Definições', 'Lembretes']
    tile, gap_x = 64, (sw - 4 * 64) // 5
    for i, name in enumerate(names):
        x, y = gap_x + (i % 4) * (tile + gap_x), 96 + (i // 4) * (tile + 48)
        if name == label:
            shadow(screen, mask_round(cover_fit(icon.convert('RGBA'), (tile, tile)), 15), (x, y), blur=8, offset=(0, 6), alpha=80)
        else:
            screen.alpha_composite(rounded((tile, tile), 15, (255, 255, 255, 46)), (x, y))
        tw = draw.textlength(name, font=font(11, name == label))
        draw.text((x + (tile - tw) / 2, y + tile + 6), name, font=font(11, name == label), fill=(255, 255, 255, 255))
    screen.alpha_composite(rounded((sw - 24, 92), 30, (255, 255, 255, 56)), (12, sh - 122))
    for i in range(4):
        screen.alpha_composite(rounded((tile, tile), 15, (255, 255, 255, 70)), (12 + 22 + i * (tile + 22), sh - 108))
    home_indicator(draw, sw, sh, dark=False)
    return screen


def app_icon(logo: Image.Image, background_hex: str, size=512, scale=0.62) -> Image.Image:
    icon = Image.new('RGBA', (size, size), rgb(background_hex))
    paste_center(icon, contain(logo, (int(size * scale), int(size * scale))), (0, 0, size, size))
    return icon


# ---------- print, packaging, places ----------
def card_face(logo: Image.Image, background_hex: str, scale=0.55, line: str | None = None) -> Image.Image:
    face = Image.new('RGBA', (1050, 600), rgb(background_hex))
    if line:
        mark = contain(logo, (int(1050 * 0.45), 260))
        face.alpha_composite(mark.convert('RGBA'), (90, 170 - mark.height // 2 + 60))
        ImageDraw.Draw(face).text((90, 470), line, font=font(30), fill=on(rgb(background_hex)))
    else:
        paste_center(face, contain(logo, (int(1050 * scale), int(600 * scale))), (0, 0, 1050, 600))
    return face


def business_cards(front: Image.Image, back: Image.Image, table=('#E8E6E1', '#D2CFC8')) -> Image.Image:
    """Two cards lying on a table in perspective, one overlapping the other."""
    canvas = surface(rgb(table[0]), rgb(table[1]))
    back_layer = warp(back.resize((1050, 600)), [(560, 150), (1060, 210), (990, 500), (470, 430)])
    front_layer = warp(front.resize((1050, 600)), [(150, 370), (680, 300), (760, 610), (220, 700)])
    shadow_layer(canvas, back_layer, blur=16, offset=(6, 16), alpha=85)
    shadow_layer(canvas, front_layer, blur=16, offset=(6, 16), alpha=95)
    return canvas


def box(logo: Image.Image, colour_hex: str, lid_hex: str | None = None, table=('#ECEAE6', '#D6D2CB')) -> Image.Image:
    """A closed product box in three-quarter view."""
    canvas = surface(rgb(table[0]), rgb(table[1]))
    colour = rgb(colour_hex)
    front_face = Image.new('RGBA', (800, 560), colour)
    paste_center(front_face, contain(logo, (440, 290)), (0, 0, 800, 560))
    top_face = Image.new('RGBA', (800, 600), mix(rgb(lid_hex or colour_hex), (255, 255, 255, 255), 0.14))
    side_face = Image.new('RGBA', (600, 560), mix(colour, (0, 0, 0, 255), 0.3))
    shape = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shape.alpha_composite(warp(top_face, [(250, 360), (470, 280), (960, 330), (760, 420)]))
    shape.alpha_composite(warp(side_face, [(760, 420), (960, 330), (960, 660), (760, 760)]))
    shape.alpha_composite(warp(front_face, [(250, 360), (760, 420), (760, 760), (250, 690)]))
    shadow_layer(canvas, shape, blur=30, offset=(26, 28), alpha=105)
    return canvas


def paper_bag(logo: Image.Image, colour_hex: str, handle_hex: str, table=('#ECEDEF', '#D5D8DD')) -> Image.Image:
    canvas = surface(rgb(table[0]), rgb(table[1]))
    colour = rgb(colour_hex)
    front_face = Image.new('RGBA', (700, 820), colour)
    paste_center(front_face, contain(logo, (420, 340)), (0, 180, 700, 700))
    shape = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shape.alpha_composite(warp(Image.new('RGBA', (200, 820), mix(colour, (0, 0, 0, 255), 0.18)), [(750, 290), (860, 250), (850, 760), (740, 800)]))
    shape.alpha_composite(warp(front_face, [(330, 260), (750, 290), (740, 800), (320, 790)]))
    ImageDraw.Draw(shape).arc((440, 140, 640, 360), 200, 340, fill=rgb(handle_hex), width=10)
    shadow_layer(canvas, shape, blur=30, offset=(30, 24), alpha=95)
    return canvas


def storefront(logo: Image.Image, colour_hex: str, wall_hex='#F2F0EC', sign_hex: str | None = None) -> Image.Image:
    """A shopfront: fascia with the logo, striped awning in the brand colour, windows and door, in perspective."""
    colour = rgb(colour_hex)
    front = Image.new('RGBA', (1000, 760), rgb(wall_hex))
    d = ImageDraw.Draw(front)
    sign = rgb(sign_hex) if sign_hex else colour
    d.rectangle((0, 60, 1000, 230), fill=sign)
    paste_center(front, contain(logo, (620, 130)), (0, 60, 1000, 230))
    for i in range(10):
        d.polygon([(i * 100, 230), (i * 100 + 100, 230), (i * 100 + 112, 300), (i * 100 - 12, 300)],
                  fill=colour if i % 2 == 0 else mix(colour, (255, 255, 255, 255), 0.85))
    for x0, x1 in ((60, 400), (600, 940)):
        d.rectangle((x0, 340, x1, 690), fill=(122, 150, 168, 255))
        for k in range(6):
            d.line((x0 + 40 + k * 60, 340, x0 + k * 60 - 40, 690), fill=(255, 255, 255, 42), width=18)
        d.rectangle((x0, 340, x1, 690), outline=(58, 58, 62, 255), width=8)
    d.rectangle((440, 330, 560, 700), fill=(52, 52, 56, 255))
    d.rectangle((452, 342, 548, 700), fill=(98, 128, 148, 255))
    d.rectangle((0, 700, 1000, 760), fill=(190, 188, 184, 255))
    canvas = surface(rgb('#DCE3EA'), rgb('#B7C0CA'))
    shadow_layer(canvas, warp(front, [(150, 110), (1080, 60), (1080, 860), (150, 800)]), blur=24, offset=(18, 18), alpha=70)
    return canvas


def print_on_table(page: Image.Image, table=('#E6E2DC', '#CEC8BF')) -> Image.Image:
    """A printed piece lying on a table in perspective."""
    canvas = surface(rgb(table[0]), rgb(table[1]))
    page = page.convert('RGBA')
    ratio = page.height / page.width
    if ratio >= 1:
        h = 720
        w = h / ratio
        x0 = (W - w) / 2
        quad = [(x0 + 40, 100), (x0 + w + 60, 130), (x0 + w + 20, 820), (x0 - 20, 790)]
    else:
        w = 920
        h = w * ratio
        y0 = (H - h) / 2
        quad = [(160, y0 + 10), (1070, y0 - 30), (1100, y0 + h + 30), (120, y0 + h + 20)]
    shadow_layer(canvas, warp(page, quad), blur=22, offset=(14, 20), alpha=95)
    return canvas


def laptop(screen_image: Image.Image, background=('#E9ECEF', '#D3D8DD')) -> Image.Image:
    canvas = surface(rgb(background[0]), rgb(background[1]))
    lid = rounded((860, 540), 26, (28, 28, 30, 255))
    shot = screen_image.convert('RGBA')
    shot = shot.crop((0, 0, shot.width, min(shot.height, int(shot.width * 500 / 820))))
    lid.alpha_composite(cover_fit(shot, (820, 500)), (20, 20))
    shape = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shape.alpha_composite(lid, (170, 160))
    d = ImageDraw.Draw(shape)
    d.polygon([(130, 700), (1070, 700), (1150, 760), (50, 760)], fill=(198, 200, 204, 255))
    d.rounded_rectangle((50, 756, 1150, 772), 8, fill=(162, 164, 168, 255))
    d.rounded_rectangle((520, 702, 680, 714), 6, fill=(172, 174, 178, 255))
    shadow_layer(canvas, shape, blur=28, offset=(0, 26), alpha=90)
    return canvas


def save(image: Image.Image, path) -> None:
    image = image.convert('RGB')
    image.thumbnail((1040, 1040))
    image.save(path, 'WEBP', quality=84, method=6)
