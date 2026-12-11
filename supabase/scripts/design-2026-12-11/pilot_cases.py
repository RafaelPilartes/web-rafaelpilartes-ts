"""Pilot design cases rebuilt to the level of the Rafael identity case (2026-12-11).

Deals Days (identity from scratch) and Dunamis (social media and print).

- Covers are compositions: the logo centred with a safe margin on the brand
  colour and its graphic element (the Deals Days logo is a real vector traced
  from the client PNG, so it draws itself on open).
- Mockups are composed here from the logo, colours and real pieces (business
  card, app icon, shop screen, bag; Instagram profile, flyer, sticker,
  certificate). No project covers, no generic photos.
- Only before/after when a real "before" exists (none here); the identity
  uses the logo construction instead of an invented sketch.

    python3 pilot_cases.py > /tmp/pilot_cases.sql
"""
import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC = Path.home() / 'Pictures/Designs-UI-UX'
ROOT = Path(__file__).resolve().parents[3]
PUBLIC = ROOT / 'public/images/design'
WORK = Path(os.environ.get('DESIGN_CACHE', '/tmp/design-cache')) / 'pilot'
WORK.mkdir(parents=True, exist_ok=True)
FONT = '/System/Library/Fonts/Helvetica.ttc'


# ---------- helpers ----------
def src(rel: str) -> Path:
    path = SRC / rel
    if path.exists():
        return path

    def loose(name: str) -> str:
        return unicodedata.normalize('NFC', name).replace('\xa0', ' ')

    for candidate in path.parent.iterdir():
        if loose(candidate.name) == loose(path.name):
            return candidate
    return path


def out(slug: str, name: str) -> Path:
    (PUBLIC / slug).mkdir(parents=True, exist_ok=True)
    return PUBLIC / slug / name


def url(path: Path) -> str:
    return '/' + str(path.relative_to(ROOT / 'public'))


def save_webp(image: Image.Image, slug: str, name: str, max_w: int) -> str:
    image = image.copy()
    image.thumbnail((max_w, max_w * 3))
    target = out(slug, f'{name}.webp')
    image.save(target, 'WEBP', quality=84, method=6)
    return url(target)


def raster(svg_path: Path, width: int) -> Image.Image:
    png = WORK / f'{svg_path.stem}-{width}.png'
    subprocess.run(['rsvg-convert', '-w', str(width), str(svg_path), '-o', str(png)], check=True)
    return Image.open(png).convert('RGBA')


def rounded(size, radius, fill) -> Image.Image:
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=fill)
    return layer


def shadow_paste(canvas: Image.Image, item: Image.Image, xy, blur=28, offset=(0, 22), alpha=110):
    mask = item.split()[3]
    shade = Image.new('RGBA', item.size, (0, 0, 0, 0))
    shade.putalpha(mask.point(lambda a: alpha if a > 0 else 0))
    pad = blur * 3
    big = Image.new('RGBA', (item.width + pad * 2, item.height + pad * 2), (0, 0, 0, 0))
    big.paste(shade, (pad, pad), shade)
    big = big.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(big, (xy[0] - pad + offset[0], xy[1] - pad + offset[1]))
    canvas.alpha_composite(item, xy)


def contain(image: Image.Image, box) -> Image.Image:
    image = image.copy()
    image.thumbnail(box, Image.LANCZOS)
    return image


def cover_fit(image: Image.Image, size) -> Image.Image:
    w, h = size
    scale = max(w / image.width, h / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = (resized.width - w) // 2, (resized.height - h) // 2
    return resized.crop((left, top, left + w, top + h))


def font(size: int, index: int = 0) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, size, index=index)


def T(pt: str, en: str, key: str) -> dict:
    return {key: en, f'{key}_pt': pt}


# =====================================================================
# Deals Days — identity from scratch
# =====================================================================
DD = 'deals-days'
TEAL = '#0CC0DF'
INK = '#000000'


def trace_deals_days() -> dict:
    """Trace the client PNG into a coloured vector (teal + ink layers)."""
    image = Image.open(src('Deals Days/Deals Days Bottom sem fundo.png')).convert('RGBA')
    image = image.crop(image.split()[3].point(lambda a: 255 if a > 40 else 0).getbbox())
    image.thumbnail((1800, 1800))
    w, h = image.size
    pixels = image.load()
    layers = {'ink': (INK, lambda r, g, b: r < 90 and g < 90 and b < 90),
              'teal': (TEAL, lambda r, g, b: b > 120 and g > 120 and r < 120)}
    groups = []
    for name, (fill, test) in layers.items():
        bitmap = Image.new('1', (w, h), 1)
        bp = bitmap.load()
        for y in range(h):
            for x in range(w):
                r, g, b, a = pixels[x, y]
                if a > 110 and test(r, g, b):
                    bp[x, y] = 0
        pbm, svg = WORK / f'{name}.pbm', WORK / f'{name}.svg'
        bitmap.save(pbm)
        subprocess.run(['potrace', str(pbm), '-s', '-o', str(svg), '--turdsize', '8', '--alphamax', '1.0', '--opttolerance', '0.4'], check=True)
        g = re.search(r'<g transform="([^"]+)"[^>]*>(.*?)</g>', svg.read_text(), re.S)
        groups.append((name, fill, g.group(1), re.sub(r'\s+', ' ', g.group(2))))

    def build(colours: dict, view_box: str) -> str:
        body = ''.join(f'<g transform="{tf}" fill="{colours[name]}" stroke="none">{paths}</g>' for name, _, tf, paths in groups)
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}">{body}</svg>'

    full = f'0 0 {w} {h}'
    icon_box = f'{int(w * 0.22)} 0 {int(w * 0.56)} {int(h * 0.57)}'  # the bag only (above the name)
    return {
        'colour': build({'ink': INK, 'teal': TEAL}, full),
        'white': build({'ink': '#FFFFFF', 'teal': '#FFFFFF'}, full),
        'on_dark': build({'ink': '#FFFFFF', 'teal': TEAL}, full),
        'icon_white': build({'ink': 'none', 'teal': '#FFFFFF'}, icon_box),
        'icon_teal': build({'ink': 'none', 'teal': TEAL}, icon_box),
    }


def speed_lines_svg(colour: str, opacity: float) -> str:
    """Graphic element: the speed lines of the bag, repeated at the panel edges."""
    lines = ''.join(
        f'<rect x="{x}" y="{y}" width="{w}" height="10" rx="5" fill="{colour}" fill-opacity="{opacity}"/>'
        for x, y, w in [(30, 70, 150), (70, 100, 110), (10, 130, 190), (60, 160, 120),
                        (640, 440, 140), (600, 470, 190), (660, 500, 110), (620, 530, 160)])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">{lines}</svg>'


def app_icon_svg(icon_markup: str, slug: str) -> str:
    """The app icon as a vector: white symbol on a turquoise rounded square."""
    inner = re.search(r'<svg[^>]*viewBox="([^"]+)"[^>]*>(.*)</svg>', icon_markup, re.S)
    x, y, w, h = (float(v) for v in inner.group(1).split())
    size = max(w, h) / 0.62
    ox, oy = x - (size - w) / 2, y - (size - h) / 2
    markup = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{ox:.0f} {oy:.0f} {size:.0f} {size:.0f}">'
              f'<rect x="{ox:.0f}" y="{oy:.0f}" width="{size:.0f}" height="{size:.0f}" rx="{size * 0.22:.0f}" fill="{TEAL}"/>{inner.group(2)}</svg>')
    path = out(slug, 'app-icon.svg')
    path.write_text(markup)
    return url(path)


def cover_card(white_logo: str, teal) -> Image.Image:
    """List card (4:3): the white logo centred with a safe margin on turquoise, with the speed lines."""
    path = WORK / 'dd-white.svg'
    path.write_text(white_logo)
    canvas = Image.new('RGBA', (1200, 900), teal)
    lines = WORK / 'dd-lines.svg'
    lines.write_text(speed_lines_svg('#FFFFFF', 0.22))
    canvas.alpha_composite(raster(lines, 1200).resize((1200, 900)))
    logo = contain(raster(path, 900), (560, 470))
    canvas.alpha_composite(logo, ((1200 - logo.width) // 2, (900 - logo.height) // 2))
    return canvas


def deals_days():
    svgs = trace_deals_days()
    files = {}
    for key, markup in svgs.items():
        path = out(DD, f'logo-{key.replace("_", "-")}.svg')
        path.write_text(markup)
        files[key] = path
    logo = raster(files['colour'], 900)
    icon_white = raster(files['icon_white'], 400)
    teal = (12, 192, 223, 255)

    # 1. Business cards: front (logo on white) and back (white symbol on teal).
    canvas = Image.new('RGBA', (1200, 900), (233, 238, 241, 255))
    back = rounded((620, 354), 18, teal)
    symbol = contain(icon_white, (200, 200))
    back.alpha_composite(symbol, ((620 - symbol.width) // 2, (354 - symbol.height) // 2))
    back = back.rotate(-8, expand=True, resample=Image.BICUBIC)
    front = rounded((620, 354), 18, (255, 255, 255, 255))
    mark = contain(logo, (330, 230))
    front.alpha_composite(mark, ((620 - mark.width) // 2, (354 - mark.height) // 2))
    front = front.rotate(5, expand=True, resample=Image.BICUBIC)
    shadow_paste(canvas, back, (470, 150))
    shadow_paste(canvas, front, (120, 380))
    card = save_webp(canvas, DD, 'mockup-cards', 1040)

    # 2. App icon on a home screen.
    canvas = Image.new('RGBA', (1200, 900), (0, 0, 0, 0))
    grad = Image.new('RGBA', (1200, 900))
    gd = ImageDraw.Draw(grad)
    for y in range(900):
        k = y / 900
        gd.line([(0, y), (1200, y)], fill=(int(214 - 60 * k), int(238 - 40 * k), int(244 - 30 * k), 255))
    canvas.alpha_composite(grad)
    tile, gap = 150, 64
    origin_x, origin_y = (1200 - (4 * tile + 3 * gap)) // 2, 170
    for row in range(3):
        for col in range(4):
            x, y = origin_x + col * (tile + gap), origin_y + row * (tile + gap + 30)
            if (row, col) == (1, 1):
                icon = rounded((tile, tile), 36, teal)
                symbol = contain(icon_white, (96, 96))
                icon.alpha_composite(symbol, ((tile - symbol.width) // 2, (tile - symbol.height) // 2))
                shadow_paste(canvas, icon, (x, y), blur=14, offset=(0, 10), alpha=90)
                d = ImageDraw.Draw(canvas)
                tw = d.textlength('Deals Days', font=font(26))
                d.text((x + (tile - tw) / 2, y + tile + 12), 'Deals Days', font=font(26), fill=(20, 30, 40, 255))
            else:
                canvas.alpha_composite(rounded((tile, tile), 36, (255, 255, 255, 120)), (x, y))
    app_icon = save_webp(canvas, DD, 'mockup-app-icon', 1040)

    # 3. Shop screen on a phone.
    canvas = Image.new('RGBA', (1200, 900), (233, 238, 241, 255))
    phone = rounded((400, 820), 56, (17, 17, 17, 255))
    screen = rounded((372, 792), 44, (255, 255, 255, 255))
    sd = ImageDraw.Draw(screen)
    header = contain(raster(files['colour'], 300), (120, 90))
    screen.alpha_composite(header, ((372 - header.width) // 2, 40))
    sd.rounded_rectangle((24, 150, 348, 194), 22, fill=(242, 244, 246, 255))
    banner = rounded((324, 150), 20, teal)
    bd = ImageDraw.Draw(banner)
    for i, (x, w) in enumerate([(20, 90), (40, 70), (10, 110), (30, 80)]):
        bd.rounded_rectangle((x, 30 + i * 24, x + w, 40 + i * 24), 5, fill=(255, 255, 255, 170))
    banner.alpha_composite(contain(icon_white, (90, 90)), (210, 30))
    screen.alpha_composite(banner, (24, 214))
    for i in range(4):
        x, y = 24 + (i % 2) * 168, 390 + (i // 2) * 190
        sd.rounded_rectangle((x, y, x + 156, y + 120), 16, fill=(242, 244, 246, 255))
        sd.rounded_rectangle((x, y + 132, x + 110, y + 144), 6, fill=(210, 214, 218, 255))
        sd.rounded_rectangle((x, y + 152, x + 60, y + 166), 7, fill=teal)
    sd.rectangle((0, 740, 372, 792), fill=(250, 250, 250, 255))
    for i in range(4):
        sd.ellipse((50 + i * 82, 756, 70 + i * 82, 776), fill=teal if i == 0 else (200, 204, 208, 255))
    phone.alpha_composite(screen, (14, 14))
    shadow_paste(canvas, phone, (400, 40))
    screen_url = save_webp(canvas, DD, 'mockup-shop-screen', 1040)

    # 4. Shopping bag.
    canvas = Image.new('RGBA', (1200, 900), (233, 238, 241, 255))
    bag = Image.new('RGBA', (520, 640), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(bag)
    bdraw.arc((150, 20, 370, 230), 180, 360, fill=teal, width=18)
    bdraw.polygon([(40, 130), (480, 130), (500, 630), (20, 630)], fill=(255, 255, 255, 255))
    bdraw.polygon([(480, 130), (500, 630), (470, 630), (452, 130)], fill=(236, 240, 242, 255))
    mark = contain(logo, (300, 260))
    bag.alpha_composite(mark, ((520 - mark.width) // 2, 260))
    shadow_paste(canvas, bag, (340, 150))
    bag_url = save_webp(canvas, DD, 'mockup-bag', 1040)

    card_cover = save_webp(cover_card(svgs['white'], teal), DD, 'card', 1200)

    blocks = [
        ('cover', dict(logo_svg=svgs['white'], background=TEAL, graphic_svg=speed_lines_svg('#FFFFFF', 0.22),
                       **T('Loja online · identidade do zero', 'Online shop · identity from scratch', 'eyebrow'),
                       **T('Uma loja online de promoções precisava de uma marca que dissesse rapidez e compras ao primeiro olhar.',
                           'An online deals shop needed a brand that said speed and shopping at first glance.', 'lead'))),
        ('brief', dict(**T('A Deals Days é uma loja online de promoções. Pediram uma identidade de raiz: um logo que se lesse logo como loja e que funcionasse no site, nas redes sociais e na embalagem.',
                           'Deals Days is an online deals shop. They asked for an identity from scratch: a logo that read straight away as a shop and worked on the site, on social media and on packaging.', 'brief'),
                       **T('Saco de compras é o símbolo mais gasto do comércio online. Tinha de ser reconhecível como saco e, ao mesmo tempo, dizer "promoção que passa depressa", sem precisar de texto.',
                           'A shopping bag is the most worn-out symbol in online retail. It had to read as a bag and, at the same time, say "a deal that goes fast", without needing words.', 'challenge'),
                       **T('Logo e símbolo\nVersões a cores, a branco e sobre escuro\nÍcone de app\nPaleta e tipografia\nAplicações: cartão, ecrã da loja, saco',
                           'Logo and symbol\nColour, white and on-dark versions\nApp icon\nPalette and typography\nApplications: card, shop screen, bag', 'deliverables'))),
        ('construction', dict(svg=svgs['colour'],
                              **T('O saco é desenhado só com linha, com a lateral aberta para dar volume. À esquerda, traços de velocidade de comprimentos diferentes; em cima, uma etiqueta a saltar. O nome fica por baixo, em Roboto, e "ONLINE SHOP" em itálico, na cor do símbolo.',
                                  'The bag is drawn with line only, with the side left open to give it volume. On the left, speed strokes of different lengths; on top, a tag jumping off. The name sits below in Roboto, and "ONLINE SHOP" in italic, in the colour of the symbol.', 'notes'))),
        ('variations', dict(items=[
            dict(image=url(files['colour']), background='#FFFFFF', **T('A cores, sobre branco', 'Colour, on white', 'label')),
            dict(image=url(files['white']), background=TEAL, **T('A branco, sobre turquesa', 'White, on turquoise', 'label')),
            dict(image=url(files['on_dark']), background='#0A0B13', **T('Sobre escuro', 'On dark', 'label')),
            dict(image=url(files['icon_teal']), background='#FFFFFF', **T('Só o símbolo', 'Symbol only', 'label'))])),
        ('icon', dict(image=app_icon_svg(svgs['icon_white'], DD), sizes='24, 32, 48, 64, 96', min_size='24', background='#14151F',
                      **T('O saco sozinho, a branco sobre turquesa, é o ícone da app e a foto de perfil. Abaixo de 24 px os traços de velocidade colam-se; aí usa-se só o saco.',
                          'The bag alone, white on turquoise, is the app icon and the profile picture. Below 24 px the speed strokes merge; there, use the bag alone.', 'note'))),
        ('color', dict(colors=[dict(hex=TEAL, name='Turquoise', name_pt='Turquesa', role='The symbol and accents', role_pt='O símbolo e os destaques'),
                               dict(hex='#000000', name='Black', name_pt='Preto', role='The name and text', role_pt='O nome e o texto'),
                               dict(hex='#FFFFFF', name='White', name_pt='Branco', role='Backgrounds and the logo on turquoise', role_pt='Fundos e o logo sobre turquesa')],
                       **T('Tirada do próprio logo: o turquesa do símbolo e o preto do nome, com muito branco.',
                           'Taken from the logo itself: the turquoise of the symbol and the black of the name, with plenty of white.', 'intro'))),
        ('typography', dict(faces=[
            dict(family='Roboto', font_url='/fonts/design/roboto-latin-var.woff2', weights='400, 500', **T('O nome', 'The name', 'role'), **T('Deals Days', 'Deals Days', 'sample')),
            dict(family='Roboto Italic', font_url='/fonts/design/roboto-italic-latin-var.woff2', style='italic', weights='500', **T('"ONLINE SHOP" e destaques', '"ONLINE SHOP" and highlights', 'role'), **T('ONLINE SHOP', 'ONLINE SHOP', 'sample'))],
            **T('Roboto, identificada pela forma das letras do logo: neutra, legível em ecrã e com um itálico próprio.', 'Roboto, identified from the letterforms of the logo: neutral, legible on screen and with a true italic.', 'intro'))),
        ('mockups', dict(images=[
            dict(url=card, **T('Cartão de visita, frente e verso', 'Business card, front and back', 'caption')),
            dict(url=app_icon, **T('Ícone da app', 'App icon', 'caption')),
            dict(url=screen_url, **T('Ecrã da loja', 'Shop screen', 'caption')),
            dict(url=bag_url, **T('Saco de compras', 'Shopping bag', 'caption'))],
            **T('Aplicações feitas a partir do logo e da paleta, para ver a marca onde a loja vive: no telemóvel, na mão do cliente e no saco que chega a casa.',
                'Applications built from the logo and the palette, to see the brand where the shop lives: on the phone, in the client\'s hand and on the bag that arrives home.', 'intro'))),
        ('closing', dict(**T('Um saco de compras a linha, com traços de velocidade e uma etiqueta a saltar, em turquesa sobre branco. A marca vem com versões a cores, a branco e sobre escuro, um ícone de app e as aplicações para a loja online.',
                             'A line-drawn shopping bag with speed strokes and a tag jumping off, in turquoise on white. The brand comes with colour, white and on-dark versions, an app icon and the applications for the online shop.', 'result'))),
    ]
    return dict(slug=DD, cover_url=card_cover, blocks=blocks)


# =====================================================================
# Dunamis — social media and print (the client already had a logo)
# =====================================================================
DN = 'dunamis'


def dunamis():
    logo = Image.open(src('Dunamis/logo Dunamis.png')).convert('RGBA')
    logo_url = save_webp(logo, DN, 'logo', 900)

    posts = [
        ('Dunamis/Devocional matinal/Instagram post 2/Instagram post 2 - 1.png', 'Devocional: capa', 'Devotional: cover'),
        ('Dunamis/Devocional matinal/Instagram post 2/Instagram post 2 - 3.png', 'Devocional: reflexão', 'Devotional: reflection'),
        ('Dunamis/Devocional matinal/Instagram post 3/Instagram post 3 - 1.png', 'Devocional: capa', 'Devotional: cover'),
        ('Dunamis/Devocional matinal/Instagram post 4/Instagram post 4 - 1.jpg', 'Devocional: capa', 'Devotional: cover'),
        ('Dunamis/Devocional matinal/Instagram post 5/Instagram post 5 - 1.jpg', 'Devocional: capa', 'Devotional: cover'),
        ('Dunamis/Devocional matinal/Instagram post 1/Instagram post 1 - 1.png', 'Devocional: capa', 'Devotional: cover'),
        ('Dunamis/Testemunhos/Testemunhos 1 - 1.png', 'Testemunho', 'Testimony'),
        ('Dunamis/Agradecimento/Agradecimento 1 - 1.png', 'Agradecimento', 'Thank-you'),
        ('Dunamis/Anuncio/Anuncio 1 - 1.png', 'Anúncio do encontro', 'Gathering announcement'),
        ('Dunamis/Anuncio/Anuncio 2 - 1.png', 'Convite', 'Invitation'),
        ('Dunamis/Datas comemorativas/DC D do Pai 2.png', 'Dia do Pai', 'Father\'s Day'),
        ('Dunamis/Datas comemorativas/DC Di da mulher 1 - 1.png', 'Dia da Mulher', 'Women\'s Day'),
    ]
    post_items, post_images = [], []
    for i, (rel, pt, en) in enumerate(posts):
        image = Image.open(src(rel)).convert('RGB')
        post_images.append(image)
        post_items.append(dict(url=save_webp(image, DN, f'post-{i + 1}', 1080), **T(pt, en, 'caption')))

    # 1. Instagram profile on a phone: highlights + grid of the real posts.
    canvas = Image.new('RGBA', (1200, 900), (18, 18, 20, 255))
    phone = rounded((420, 860), 58, (8, 8, 8, 255))
    screen = rounded((392, 832), 46, (255, 255, 255, 255))
    d = ImageDraw.Draw(screen)
    avatar = Image.new('RGBA', (92, 92), (0, 0, 0, 0))
    ImageDraw.Draw(avatar).ellipse((0, 0, 91, 91), fill=(10, 10, 10, 255))
    mark = contain(logo, (74, 40))
    avatar.alpha_composite(mark, ((92 - mark.width) // 2, (92 - mark.height) // 2))
    screen.alpha_composite(avatar, (22, 60))
    d.text((132, 74), 'acendalhadunamis', font=font(22, 1), fill=(20, 20, 20, 255))
    d.text((132, 106), 'Dunamis Total', font=font(18), fill=(110, 110, 110, 255))
    for i in range(5):
        story = Image.open(src(f'Dunamis/destaques/Instagram story - {i + 1}.png')).convert('RGB')
        square = story.crop((0, story.height // 2 - story.width // 2, story.width, story.height // 2 + story.width // 2))
        circle = cover_fit(square, (62, 62))
        mask = Image.new('L', (62, 62), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, 61, 61), fill=255)
        x = 22 + i * 74
        d.ellipse((x - 3, 177, x + 65, 245), outline=(200, 200, 200, 255), width=2)
        screen.paste(circle, (x, 180), mask)
    size, gap = 127, 3
    for i, image in enumerate(post_images[:9]):
        screen.paste(cover_fit(image, (size, size)), (2 + (i % 3) * (size + gap), 272 + (i // 3) * (size + gap)))
    phone.alpha_composite(screen, (14, 14))
    shadow_paste(canvas, phone, (390, 20), alpha=160)
    profile = save_webp(canvas, DN, 'mockup-profile', 1040)

    # 2. The "Série de Lives" flyer on a surface.
    canvas = Image.new('RGBA', (1200, 900), (233, 229, 224, 255))
    flyer = contain(Image.open(src('Dunamis/Flayers/Flayer 1.png')).convert('RGBA'), (430, 760))
    shadow_paste(canvas, flyer.rotate(-4, expand=True, resample=Image.BICUBIC), (370, 60))
    flyer_url = save_webp(canvas, DN, 'mockup-flyer', 1040)

    # 3. Round sticker with a white die-cut border.
    canvas = Image.new('RGBA', (1200, 900), (30, 30, 34, 255))
    art = contain(Image.open(src('Dunamis/Autocolante/Autocolante 1.png')).convert('RGBA'), (520, 520))
    sticker = Image.new('RGBA', (560, 560), (0, 0, 0, 0))
    ImageDraw.Draw(sticker).ellipse((0, 0, 559, 559), fill=(255, 255, 255, 255))
    circle = Image.new('L', art.size, 0)
    ImageDraw.Draw(circle).ellipse((0, 0, art.width - 1, art.height - 1), fill=255)
    sticker.paste(art, ((560 - art.width) // 2, (560 - art.height) // 2), circle)
    shadow_paste(canvas, sticker.rotate(8, expand=True, resample=Image.BICUBIC), (310, 150), alpha=170)
    sticker_url = save_webp(canvas, DN, 'mockup-sticker', 1040)

    # 4. Certificate on a desk.
    pdf_png = WORK / 'certificado.png'
    subprocess.run(['sips', '-s', 'format', 'png', '-Z', '1600', str(src('Dunamis/Certificado/Certificado de Entrega.pdf')), '--out', str(pdf_png)], check=True, capture_output=True)
    canvas = Image.new('RGBA', (1200, 900), (214, 205, 192, 255))
    paper = contain(Image.open(pdf_png).convert('RGBA'), (900, 640))
    shadow_paste(canvas, paper.rotate(2, expand=True, resample=Image.BICUBIC), ((1200 - paper.width) // 2, (900 - paper.height) // 2 - 20))
    certificate = save_webp(canvas, DN, 'mockup-certificate', 1040)

    # List card: the gold logo centred on black with fine gold rings.
    canvas = Image.new('RGBA', (1200, 900), (11, 11, 12, 255))
    rings = ImageDraw.Draw(canvas)
    for r in (520, 600, 680):
        rings.ellipse((600 - r, 450 - r, 600 + r, 450 + r), outline=(201, 161, 90, 40), width=2)
    mark = contain(logo, (620, 300))
    canvas.alpha_composite(mark, ((1200 - mark.width) // 2, (900 - mark.height) // 2))
    card = save_webp(canvas, DN, 'card', 1200)

    rings_svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">'
                 + ''.join(f'<circle cx="400" cy="300" r="{r}" fill="none" stroke="#C9A15A" stroke-opacity="0.18" stroke-width="1.5"/>' for r in (260, 320, 380))
                 + '</svg>')

    blocks = [
        ('cover', dict(logo_image=logo_url, background='#0B0B0C', graphic_svg=rings_svg,
                       **T('Ministério · redes sociais e materiais', 'Ministry · social media and print', 'eyebrow'),
                       **T('Presença semanal nas redes e materiais impressos para o ministério Dunamis Total e para o devocional Acendalha, a partir do logo que já tinham.',
                           'A weekly social presence and printed materials for the Dunamis Total ministry and the Acendalha devotional, built on the logo they already had.', 'lead'))),
        ('brief', dict(**T('O Dunamis Total já tinha logo (não é meu). Pediram presença regular no Instagram: o devocional da manhã, o Acendalha, em carrossel; anúncios de encontros e de ações sociais; testemunhos; datas comemorativas. E materiais para imprimir: flyers, autocolantes e certificados.',
                           'Dunamis Total already had a logo (not mine). They asked for a steady Instagram presence: the morning devotional, Acendalha, as carousels; announcements of gatherings and outreach; testimonies; special dates. And print: flyers, stickers and certificates.', 'brief'),
                       **T('Muitos tipos de peça, a publicar todas as semanas, por pessoas diferentes, sem cada uma parecer de uma página diferente. E o texto do devocional é longo: tinha de se ler no telemóvel.',
                           'Many kinds of pieces, published every week, by different people, without each one looking like it came from a different page. And the devotional text is long: it had to read on a phone.', 'challenge'),
                       **T('Carrosséis do devocional Acendalha\nAnúncios, convites e testemunhos\nDatas comemorativas\nCapas dos destaques do Instagram\nFlyers, autocolante e certificado',
                           'Acendalha devotional carousels\nAnnouncements, invitations and testimonies\nSpecial dates\nInstagram highlight covers\nFlyers, sticker and certificate', 'deliverables'))),
        ('posts', dict(images=post_items,
                       **T('Uma seleção do feed. O devocional abre com uma capa de fotografia e o título do dia; os slides seguintes são texto sobre um fundo claro em tons de pêssego, sempre com a mesma estrutura.',
                           'A selection from the feed. The devotional opens with a photo cover and the day\'s title; the following slides are text on a light peach background, always with the same structure.', 'intro'))),
        ('color', dict(colors=[dict(hex='#0B0B0C', name='Black', name_pt='Preto', role='The logo background', role_pt='Fundo do logo'),
                               dict(hex='#C9A15A', name='Gold', name_pt='Dourado', role='The Dunamis Total logo', role_pt='O logo Dunamis Total'),
                               dict(hex='#F3D9C6', name='Peach', name_pt='Pêssego', role='Acendalha backgrounds', role_pt='Fundos do Acendalha'),
                               dict(hex='#E8825A', name='Orange', name_pt='Laranja', role='Highlights and verses', role_pt='Destaques e versículos')],
                       **T('O dourado e o preto vêm do logo; o pêssego e o laranja são a cor do devocional Acendalha.',
                           'Gold and black come from the logo; peach and orange are the colour of the Acendalha devotional.', 'intro'))),
        ('typography', dict(faces=[
            dict(family='Inter', font_url='/fonts/design/inter-latin-var.woff2', weights='400, 600', **T('Títulos e texto dos posts', 'Post headings and text', 'role'),
                 **T('O Senhor representa tudo o que nunca nos faltará.', 'The Lord is everything we will never lack.', 'sample'))],
            **T('Inter, identificada pela forma das letras nos slides: lê-se bem em parágrafos longos num ecrã pequeno.',
                'Inter, identified from the letterforms in the slides: it reads well in long paragraphs on a small screen.', 'intro'))),
        ('mockups', dict(images=[
            dict(url=profile, **T('O perfil, com os destaques e a grelha', 'The profile, with highlights and grid', 'caption')),
            dict(url=flyer_url, **T('Flyer da série de lives', 'Live series flyer', 'caption')),
            dict(url=sticker_url, **T('Autocolante', 'Sticker', 'caption')),
            dict(url=certificate, **T('Certificado de entrega', 'Certificate', 'caption'))],
            **T('As peças no sítio onde vivem: o perfil do Instagram e o material impresso.', 'The pieces where they live: the Instagram profile and the printed material.', 'intro'))),
        ('closing', dict(**T('Uma linha com duas vozes: o dourado sobre preto do Dunamis Total para os anúncios e o pêssego do Acendalha para o devocional. Cada tipo de peça tem a sua estrutura fixa, por isso dá para publicar todas as semanas sem desenhar tudo de novo.',
                             'A line with two voices: the gold on black of Dunamis Total for announcements and the Acendalha peach for the devotional. Each kind of piece has a fixed structure, so it can be published every week without redesigning everything.', 'result'))),
    ]
    return dict(slug=DN, cover_url=card, blocks=blocks)


# ---------- SQL ----------
def q(value) -> str:
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    assert '$rp$' not in text
    return f'$rp${text}$rp$'


def main() -> None:
    cases = [deals_days(), dunamis()]
    print('begin;')
    for case in cases:
        slug = q(case['slug'])
        print(f"update public.design_works set cover_url = {q(case['cover_url'])}, is_published = true where slug = {slug};")
        print(f'delete from public.design_work_blocks where work_id = (select id from public.design_works where slug = {slug});')
        for position, (block_type, data) in enumerate(case['blocks']):
            print('insert into public.design_work_blocks (work_id, type, position, data) '
                  f'select id, {q(block_type)}, {position}, {q(data)}::jsonb from public.design_works where slug = {slug};')
    # Every other client case goes back to draft until it is rebuilt to this level.
    print("update public.design_works set is_published = false where slug not in ('deals-days', 'dunamis', 'identidade-rafael-pilartes');")
    print('commit;')


if __name__ == '__main__':
    main()
