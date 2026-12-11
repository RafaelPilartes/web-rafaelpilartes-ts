"""The 20 client design cases rebuilt to the level of the approved pilots (2026-12-11).

Per case:
- cover: composed panel (brand colour + brand pattern + logo, which draws
  itself on open when a real SVG exists) and one application beside it;
  the list card is the same composition as an image.
- curation: keeps only material that tells the brand story (from
  client_works.py: brief, variations, real before/after, rejected routes,
  posts...) and drops project covers and generic photos.
- mockups: composed here with mockups.py from the logo and colours (apps that
  look like real apps, an Instagram profile in the real layout, cards / boxes /
  facades in perspective).

Copy (brief, challenge, deliverables, closing) comes from client_works.py.
Prices in shop-app mockups are illustrative UI, not claims about the client.

    python3 client_cases.py > /tmp/client_cases.sql
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import unicodedata
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import client_works as cw  # noqa: E402  (provides the copy and the curated real blocks)
import mockups as m  # noqa: E402

SRC = Path.home() / 'Pictures/Designs-UI-UX'
REPOS = Path.home() / 'Projects'
ROOT = Path(__file__).resolve().parents[3]
PUBLIC = ROOT / 'public/images/design'
CACHE = Path(os.environ.get('DESIGN_CACHE', '/tmp/design-cache')) / 'cases'
CACHE.mkdir(parents=True, exist_ok=True)
OLD = {w['slug']: w for w in cw.WORKS}


# ---------- helpers ----------
def src(rel: str) -> Path:
    path = Path(rel) if rel.startswith('/') else SRC / rel
    if path.exists():
        return path

    def loose(name: str) -> str:
        return unicodedata.normalize('NFC', name).replace('\xa0', ' ')

    for candidate in path.parent.iterdir():
        if loose(candidate.name) == loose(path.name):
            return candidate
    return path


def load(rel: str, width: int = 1400) -> Image.Image:
    """Any image file (png/jpg/svg/pdf) as RGBA."""
    path = src(rel)
    if path.suffix.lower() in ('.svg', '.pdf'):
        target = CACHE / f'{path.stem}-{width}.png'
        if not target.exists():
            if path.suffix.lower() == '.svg':
                subprocess.run(['rsvg-convert', '-w', str(width), str(path), '-o', str(target)], check=True)
            else:
                subprocess.run(['sips', '-s', 'format', 'png', '-Z', str(width), str(path), '--out', str(target)], check=True, capture_output=True)
        path = target
    return Image.open(path).convert('RGBA')


def cutout(image: Image.Image, tolerance: int = 38) -> Image.Image:
    """Makes a flat background (same colour in the four corners) transparent and trims it."""
    image = image.convert('RGBA')
    px = image.load()
    w, h = image.size
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    base = corners[0]
    if any(sum(abs(a - b) for a, b in zip(c[:3], base[:3])) > tolerance for c in corners) or base[3] < 200:
        bbox = image.split()[3].point(lambda a: 255 if a > 20 else 0).getbbox()
        return image.crop(bbox) if bbox else image
    data = [(r, g, b, 0) if abs(r - base[0]) + abs(g - base[1]) + abs(b - base[2]) <= tolerance else (r, g, b, a) for r, g, b, a in image.getdata()]
    image.putdata(data)
    bbox = image.split()[3].point(lambda a: 255 if a > 20 else 0).getbbox()
    return image.crop(bbox) if bbox else image


def pattern_svg(kind: str, colour: str, opacity: float) -> str:
    """Brand pattern behind the cover logo."""
    if kind == 'rings':
        body = ''.join(f'<circle cx="400" cy="300" r="{r}" fill="none" stroke="{colour}" stroke-opacity="{opacity}" stroke-width="1.6"/>' for r in (230, 290, 350, 410))
    elif kind == 'dots':
        body = ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{colour}" fill-opacity="{opacity}"/>' for x in range(20, 800, 40) for y in range(20, 600, 40))
    elif kind == 'diagonal':
        body = ''.join(f'<line x1="{x}" y1="0" x2="{x - 600}" y2="600" stroke="{colour}" stroke-opacity="{opacity}" stroke-width="18"/>' for x in range(0, 1500, 90))
    else:  # arcs from the corners
        body = ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{colour}" stroke-opacity="{opacity}" stroke-width="2"/>'
                       for cx, cy in ((0, 600), (800, 0)) for r in (120, 200, 280, 360))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">{body}</svg>'


def card_image(background: str, pattern: str, logo: Image.Image) -> Image.Image:
    """List card (4:3): the cover composition as an image."""
    canvas = Image.new('RGBA', (1200, 900), m.rgb(background))
    svg = CACHE / 'pattern.svg'
    svg.write_text(pattern)
    png = CACHE / 'pattern.png'
    subprocess.run(['rsvg-convert', '-w', '1200', '-h', '900', str(svg), '-o', str(png)], check=True)
    canvas.alpha_composite(Image.open(png).convert('RGBA').resize((1200, 900)))
    m.paste_center(canvas, m.contain(logo, (620, 420)), (0, 0, 1200, 900))
    return canvas


def save(slug: str, name: str, image: Image.Image, width=1040) -> str:
    folder = PUBLIC / slug
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f'{name}.webp'
    out = image.convert('RGB')
    out.thumbnail((width, width))
    out.save(path, 'WEBP', quality=84, method=6)
    return f'/images/design/{slug}/{path.name}'


def T(pt: str, en: str, key: str) -> dict:
    return {key: en, f'{key}_pt': pt}


def old(slug: str, block_type: str):
    for t, data in OLD[slug]['blocks']:
        if t == block_type:
            return data
    return None


ORDER = ['cover', 'brief', 'before_after', 'construction', 'rejected', 'variations', 'icon', 'color', 'typography', 'graphic', 'posts', 'mockups', 'closing']


def case(slug: str, *, background: str, pattern: str, logo: Image.Image, logo_svg: str | None = None,
         mockups: list[tuple[Image.Image, str, str]], keep: tuple[str, ...] = (), extra: dict | None = None,
         intro: tuple[str, str] = ('Aplicações feitas a partir do logo e das cores, no sítio onde a marca vive.',
                                   'Applications built from the logo and the colours, where the brand lives.'),
         cover_image: Image.Image | None = None) -> dict:
    urls = [dict(url=save(slug, f'm-{i + 1}', image), **T(pt, en, 'caption')) for i, (image, pt, en) in enumerate(mockups)]
    eyebrow = old(slug, 'cover') or {}
    cover = dict(background=background, graphic_svg=pattern, application=urls[0]['url'] if urls else None,
                 application_alt=urls[0]['caption'] if urls else None, application_alt_pt=urls[0]['caption_pt'] if urls else None,
                 eyebrow=eyebrow.get('eyebrow'), eyebrow_pt=eyebrow.get('eyebrow_pt'))
    if logo_svg:
        cover['logo_svg'] = logo_svg
    elif cover_image is not None:
        cover['image'] = save(slug, 'cover-image', cover_image, 1200)
    else:
        cover['logo_image'] = save(slug, 'logo', logo, 900)
    blocks = {'cover': {k: v for k, v in cover.items() if v}, 'brief': old(slug, 'brief'), 'closing': old(slug, 'closing'),
              'mockups': dict(images=urls, **T(intro[0], intro[1], 'intro'))}
    for block_type in keep:
        data = old(slug, block_type)
        if data:
            blocks[block_type] = data
    blocks.update(extra or {})
    card = save(slug, 'card', card_image(background, pattern, logo) if cover_image is None else m.cover_fit(cover_image, (1200, 900)), 1200)
    return dict(slug=slug, cover_url=card, blocks=[(t, blocks[t]) for t in ORDER if blocks.get(t)])


def cards(logo_front, bg_front, logo_back, bg_back, scale_back=0.38):
    return m.business_cards(m.card_face(logo_front, bg_front), m.card_face(logo_back, bg_back, scale_back))


def phone(screen):
    return m.phone_scene(screen)


def icon_home(logo, bg, label, wallpaper=('#1d2b3a', '#3b5068')):
    return phone(m.home_screen(m.app_icon(logo, bg), label, wallpaper))


TABS_APP = [('home', 'Início'), ('search', 'Procurar'), ('calendar', 'Agenda'), ('chat', 'Mensagens'), ('user', 'Perfil')]


# ---------- the cases ----------
def build() -> list[dict]:
    out = []
    S = SRC

    # ACLM — identity
    # logo.png sits on solid black and cutout() keeps it; the seal variation is clean.
    # public/images/design/aclm/logo.webp is a copy of logo-seal.webp (round 5 fix).
    logo = cutout(load('ACLM/logo/logo.png'))
    line = cutout(load('ACLM/logo/Logo line.png'))
    out.append(case('aclm', background='#FFFFFF', pattern=pattern_svg('rings', '#2F6FB5', 0.16), logo=logo,
                    keep=('variations', 'color'),
                    mockups=[(cards(line, '#FFFFFF', cutout(load('ACLM/logo/Icon.png')), '#2F6FB5'), 'Cartão de visita, frente e verso', 'Business card, front and back'),
                             (load('ACLM/mockup/T-shirt Mockup.png'), 'T-shirt da associação', 'Association t-shirt'),
                             (load('ACLM/mockup/Stamp Mockup.png'), 'Carimbo', 'Stamp'),
                             (phone(m.instagram_profile(logo, 'aclm.angola', 'ACLM', 'Associação', ['Associação Cognitiva de', 'Lapidação Mental.'],
                                                        [load(f'ACLM/Destaque/Instagram story - {i}.png') for i in (1, 2, 3)] * 2,
                                                        [(load(f'ACLM/Destaque/Instagram story - {i}.png'), n) for i, n in ((1, 'Grupos'), (2, 'Agenda'), (3, 'Sobre'))])),
                              'Perfil com os destaques', 'Profile with the highlights')]))

    # Bold Bling — identity
    mark = load('Bold Bling/Bold Bling Logo-marca-prata-dourada bg-black.png')
    mark_cut = cutout(mark)
    wordmark = cutout(load('Bold Bling/Bold Bling Logo prata.png'))
    out.append(case('bold-bling', background='#000000', pattern=pattern_svg('rings', '#C9A15A', 0.2), logo=mark_cut,
                    keep=('variations', 'icon', 'color'),
                    mockups=[(m.box(mark_cut, '#0B0B0B'), 'Caixa das peças', 'Jewellery box'),
                             (cards(wordmark, '#0B0B0B', mark_cut, '#111111', 0.5), 'Cartão de visita', 'Business card'),
                             (m.storefront(wordmark, '#C9A15A', sign_hex='#0B0B0B'), 'Fachada da loja', 'Shopfront')]))

    # Bumbar — identity
    symbol = cutout(load('Bumbar/Group 5.png'))
    final = cutout(load('Bumbar/Final_version.png'))
    jobs = [('Canalizador', 'Reparação de fugas e instalação', 'Hoje'), ('Electricista', 'Quadros, tomadas e iluminação', 'Amanhã'),
            ('Limpeza', 'Casas e escritórios', 'Esta semana'), ('Pintor', 'Interiores e exteriores', 'Novo')]
    out.append(case('bumbar', background='#0D1020', pattern=pattern_svg('arcs', '#F26B1D', 0.22), logo=final,
                    keep=('rejected', 'variations', 'color'),
                    mockups=[(phone(m.list_app('#F26B1D', final, 'Olá, bem-vindo', 'Que serviço precisas hoje?', jobs, 'Publicar um pedido', TABS_APP)), 'App: pedidos de serviço', 'App: service requests'),
                             (icon_home(symbol, '#0D1020', 'Bumbar'), 'Ícone da app', 'App icon'),
                             (cards(final, '#0D1020', symbol, '#F26B1D', 0.32), 'Cartão de visita', 'Business card')]))

    # ChooseNGo — identity (vector)
    cng_white = cw.svg_text('ChooseNGo/logo/svg/ChooseNGo - name white.svg')
    cng = cutout(load('ChooseNGo/logo/png/ChooseNGo - name linear.png'))
    cng_icon = load('ChooseNGo/logo/png/ChooseNGo - bgLinear.png')
    trips = [('Cape Town', 'Cidade, montanha e mar', '6 dias'), ('Lisboa', 'Fim de semana na cidade', '3 dias'),
             ('Dubai', 'Compras e deserto', '5 dias'), ('Zanzibar', 'Praias de areia branca', '7 dias')]
    out.append(case('choosengo', background='#F7941D', pattern=pattern_svg('diagonal', '#FFFFFF', 0.08), logo=cutout(load('ChooseNGo/logo/png/ChooseNGo - name white.png')), logo_svg=cng_white,
                    keep=('construction', 'variations', 'icon', 'color'),
                    mockups=[(phone(m.list_app('#F7941D', cng, 'Para onde vamos?', 'Escolhe o destino e vai', trips, 'Pedir orçamento', TABS_APP)), 'App: destinos', 'App: destinations'),
                             (icon_home(cng_icon, '#F7941D', 'ChooseNGo', ('#3b2a14', '#8a5a1e')), 'Ícone da app', 'App icon'),
                             (cards(cng, '#FFFFFF', cutout(load('ChooseNGo/logo/png/ChooseNGo - name white.png')), '#F7941D'), 'Cartão de visita', 'Business card')]))

    # Radiante — identity
    rad = load('Radiante/Logo Radiante - Bg Green.png')  # despite the name, this file is the logo on white
    rad_cut = cutout(rad)
    posts = [load(f'Radiante/Post Radiante - {i}.png') for i in (1, 2, 3)]
    out.append(case('radiante', background='#FFFFFF', pattern=pattern_svg('dots', '#1E7B34', 0.22), logo=rad_cut,
                    keep=('color', 'posts'),
                    extra={'variations': dict(items=[
                        dict(image='/images/design/radiante/v-green.webp', background='#FFFFFF', **T('Sobre branco', 'On white', 'label')),
                        dict(image='/images/design/radiante/v-white.webp', background='#1E7B34', **T('Sobre verde', 'On green', 'label'))])},
                    mockups=[(phone(m.shop_app('#1E7B34', rad_cut, [(posts[0], 'Iogurte e bebidas lácteas', '1.500 Kz'), (posts[1], 'Temperos e especiarias', '2.200 Kz'),
                                                                     (None, 'Mercearia', '3.900 Kz'), (None, 'Frescos', '2.700 Kz')],
                                                   ['Todos', 'Mercearia', 'Bebidas', 'Frescos'], 'Faz já a tua encomenda', 'Entrega em casa')), 'App da loja', 'Shop app'),
                             (m.paper_bag(rad_cut, '#FFFFFF', '#1E7B34'), 'Saco de compras', 'Shopping bag'),
                             (phone(m.instagram_profile(rad_cut, 'radiante.ao', 'Radiante', 'Loja online', ['Encontre o extraordinário.', 'Encomendas e entregas.'], posts * 3)), 'Perfil do Instagram', 'Instagram profile')]))

    # Já Sei — identity (vector)
    js = cutout(load('Já sei/logo/png/Já Sei - name.png'))
    js_icon = load('Já sei/logo/png/Já Sei - bgBlue.png')
    sections = [('Política', 'As notícias do dia nesta secção', 'Agora'), ('Economia', 'Mercados, preços e negócios', 'Novo'),
                ('Desporto', 'Resultados e destaques', ''), ('Cultura', 'Música, cinema e eventos', '')]
    out.append(case('ja-sei', background='#14103A', pattern=pattern_svg('rings', '#7B5CFF', 0.25), logo=cutout(load('Já sei/logo/png/Já Sei - name white.png')),
                    logo_svg=cw.svg_text('Já sei/logo/Svg/Já Sei - name white.svg'), keep=('construction', 'variations', 'icon', 'color'),
                    mockups=[(phone(m.list_app('#4B3BD9', js, 'Bom dia', 'O que está a acontecer', sections, 'Ver as últimas', TABS_APP)), 'App de notícias', 'News app'),
                             (icon_home(js_icon, '#14103A', 'Já Sei'), 'Ícone da app', 'App icon'),
                             (cards(js, '#FFFFFF', cutout(load('Já sei/logo/png/Já Sei - name white.png')), '#14103A'), 'Cartão de visita', 'Business card')]))

    # Leonarda Sousa — identity
    ls_gold = load('Leonarda sousa/Leonarda Sousa gold bg-black.png')
    out.append(case('leonarda-sousa', background='#000000', pattern=pattern_svg('rings', '#D4AF37', 0.2), logo=cutout(ls_gold),
                    keep=('variations', 'color'),
                    mockups=[(phone(load('Leonarda sousa/Instagram story - 1 gold.png')), 'Story com a tabela de preços', 'Story with the price list'),
                             (cards(cutout(load('Leonarda sousa/Leonarda Sousa gold bg-white.png')), '#FFFFFF', cutout(ls_gold), '#0B0B0B', 0.5), 'Cartão de visita', 'Business card'),
                             (phone(load('Leonarda sousa/Instagram story - 1.png')), 'A mesma story, versão azul', 'The same story, blue version')]))

    # Milena de Sousa — identity + posts (real before/after: first vs revised posts)
    mil_logo = load('Milena de Sousa/Teste 4.png')
    new_posts = [load(f'Milena de Sousa/Post/New/{n}.png') for n in ('Encomendas abertas', 'Faça compras na África de Sul', 'Compre nas seguintes lojas',
                                                                    'Folha de informações', 'Entre em contato', 'Girl Havaiana', 'Entrega em até 15 dia',
                                                                    'Faça a sua encomenda', 'Obrigada pela preferência')]
    out.append(case('milena-de-sousa', background='#F7E9EC', pattern=pattern_svg('dots', '#E07A9A', 0.25), logo=cutout(mil_logo),
                    keep=('before_after', 'variations', 'posts'),
                    mockups=[(phone(m.instagram_profile(mil_logo, 'milenadesousa.shop', 'Milena de Sousa', 'Compras e encomendas',
                                                        ['Compras na África do Sul', 'com entrega em Angola.'], new_posts)), 'O perfil com a grelha nova', 'The profile with the new grid'),
                             (cards(cutout(mil_logo), '#FFFFFF', cutout(mil_logo), '#F7E9EC', 0.5), 'Cartão de visita', 'Business card')]))

    # MVelezza — identity (no logo file: the cover uses the thank-you piece)
    mv_post = load('MVelezza/Post/Post - Gratidão - Instagram.png')
    out.append(case('mvelezza', background='#5B2A86', pattern=pattern_svg('dots', '#FFFFFF', 0.1), logo=mv_post, cover_image=mv_post,
                    keep=('posts',),
                    mockups=[(m.print_on_table(mv_post), 'O cartão de agradecimento, impresso', 'The thank-you card, printed'),
                             (m.box(m.contain(mv_post, (600, 600)), '#5B2A86'), 'Caixa da encomenda', 'Order box')]))

    # NaLupa — identity (vector)
    nl = load('NaLupa_Logo.svg', 1200)
    nl_cut = cutout(nl)
    out.append(case('nalupa', background='#FFFFFF', pattern=pattern_svg('rings', '#1E5BD8', 0.12), logo=nl_cut, logo_svg=cw.svg_text('NaLupa_Logo.svg'),
                    keep=('construction', 'color'),
                    mockups=[(m.laptop(load('NaLupa/Home_Screen_Na_Lupa.png', 2344)), 'O site, com a marca', 'The website, with the brand'),
                             (icon_home(nl_cut, '#FFFFFF', 'NaLupa'), 'Ícone da app', 'App icon'),
                             (cards(nl_cut, '#FFFFFF', nl_cut, '#EAF1FF', 0.5), 'Cartão de visita', 'Business card')]))

    # Portal dos Intérpretes — identity
    pi = cutout(load('PortalInterprete_Logo.svg', 1200))
    requests = [('Língua Gestual Angolana', 'Intérpretes disponíveis', 'Hoje'), ('Consulta médica', 'Pedido de acompanhamento', 'Novo'),
                ('Tribunal', 'Audiência marcada', 'Amanhã'), ('Escola', 'Reunião de pais', '')]
    out.append(case('portal-dos-interpretes', background='#FFFFFF', pattern=pattern_svg('arcs', '#6C3FD1', 0.18), logo=pi,
                    keep=('color',),
                    mockups=[(phone(m.list_app('#5B3FD1', pi, 'Olá', 'Pede um intérprete', requests, 'Fazer um pedido', TABS_APP)), 'App: pedidos de intérprete', 'App: interpreter requests'),
                             (icon_home(pi, '#FFFFFF', 'Intérpretes'), 'Ícone da app', 'App icon'),
                             (cards(pi, '#FFFFFF', pi, '#EFEAFB', 0.5), 'Cartão de visita', 'Business card')]))

    # Saúde em Casa — identity (vector)
    sc_icon = load('Saude em casa/final version/icon.png')
    sc_row = cutout(load('Saude em casa/final version/Logo row.svg', 1200))
    out.append(case('saude-em-casa', background='#FFFFFF', pattern=pattern_svg('dots', '#1DA1F2', 0.18), logo=sc_row,
                    logo_svg=cw.svg_text('Saude em casa/final version/Logo row.svg'), keep=('before_after', 'construction', 'icon', 'color'),
                    mockups=[(icon_home(sc_icon, '#FFFFFF', 'Saúde'), 'Ícone da app', 'App icon'),
                             (phone(m.splash(load('Saude em casa/final version/splash-icon.png'), '#FFFFFF')), 'Ecrã de arranque', 'Splash screen'),
                             (cards(sc_row, '#FFFFFF', cutout(sc_icon), '#E8F5FE', 0.4), 'Cartão de visita', 'Business card')]))

    # Sousa Soluções — identity
    so = load('Sousa/Logo png/Logo White gold down Bg-black.png')
    so_right = cutout(load('Sousa/Logo png/Logo gold right.png'))
    so_posts = [load(f'Sousa/Posts/{n}') for n in ('Instagram post - 19.png', 'Instagram post - 21.png', 'Post car - 2.png')]
    out.append(case('sousa-solucoes', background='#000000', pattern=pattern_svg('rings', '#C9A15A', 0.2), logo=cutout(so),
                    keep=('variations', 'color', 'graphic', 'posts'),
                    mockups=[(phone(m.instagram_profile(so, 'sousa.solucoes', 'Sousa Soluções', 'Venda de viaturas', ['Viaturas novas e usadas.', 'Fale connosco.'], so_posts * 3)), 'Perfil com os anúncios', 'Profile with the listings'),
                             (m.storefront(so_right, '#C9A15A', sign_hex='#0B0B0B'), 'Fachada do stand', 'Showroom front'),
                             (cards(so_right, '#0B0B0B', cutout(so), '#111111', 0.4), 'Cartão de visita', 'Business card')]))

    # Eduka — identity (vector)
    ed = cutout(load('Eduka/Educa-logo-center.svg', 1200))
    classes = [('7.ª classe A', 'Presenças e notas de hoje', 'Aberta'), ('Matemática', 'Teste marcado', 'Sexta'),
               ('Encarregados', 'Reunião trimestral', 'Novo'), ('Calendário', 'Próximas avaliações', '')]
    out.append(case('eduka', background='#FFFFFF', pattern=pattern_svg('dots', '#13807A', 0.2), logo=ed,
                    logo_svg=cw.svg_text('Eduka/Educa-logo-center.svg'), keep=('construction', 'color'),
                    mockups=[(phone(m.list_app('#13807A', ed, 'Bom dia, professor', 'A sua turma de hoje', classes, 'Marcar presenças', TABS_APP)), 'App do professor', 'Teacher app'),
                             (icon_home(ed, '#FFFFFF', 'Eduka'), 'Ícone da app', 'App icon'),
                             (cards(ed, '#FFFFFF', ed, '#E3F4F2', 0.45), 'Cartão de visita', 'Business card')]))

    # ToqueCast — identity (only the cover file exists: logo cropped from it)
    tc_cover = load('ToqueCast/Cover.svg', 1600)
    tc_logo = cutout(tc_cover.crop((130, 160, 690, 280)))  # 'toquecast' wordmark (top left of the cover)
    tc_icon = tc_cover.crop((272, 618, 508, 812))  # the microphone on red
    episodes = [('Episódio 12', 'Conversa sobre tecnologia em Angola', 'Novo'), ('Episódio 11', 'Empreender a partir de casa', '42 min'),
                ('Episódio 10', 'Música e indústria', '38 min'), ('Episódio 9', 'Desporto e carreira', '51 min')]
    tabs = [('home', 'Início'), ('search', 'Procurar'), ('play', 'A ouvir'), ('heart', 'Favoritos'), ('user', 'Perfil')]
    out.append(case('toquecast', background='#F2F2F2', pattern=pattern_svg('rings', '#E3262E', 0.16), logo=tc_logo,
                    keep=('color',),
                    mockups=[(phone(m.list_app('#E3262E', tc_logo, 'Para ouvir hoje', 'Novos episódios', episodes, 'Ouvir agora', tabs)), 'App: episódios', 'App: episodes'),
                             (icon_home(tc_icon, '#E3262E', 'ToqueCast'), 'Ícone da app', 'App icon'),
                             (phone(m.splash(tc_logo, '#FFFFFF')), 'Ecrã de arranque', 'Splash screen')]))

    # Dossier de Carreira — logo redrawn (real before/after kept)
    do_white = load(str(REPOS / 'Dossier/packages/auth/src/assets/logo/logo_dossier_white.png'))
    do_colour = load(str(REPOS / 'Dossier/packages/auth/src/assets/logo/logo_dossier_color.png'))
    out.append(case('dossier-de-carreira', background='#0E1B2E', pattern=pattern_svg('arcs', '#C9A15A', 0.22), logo=cutout(do_white),
                    keep=('before_after', 'posts'),
                    mockups=[(cards(cutout(do_colour), '#FFFFFF', cutout(do_white), '#0E1B2E', 0.42), 'Cartão de visita', 'Business card'),
                             (icon_home(cutout(do_white), '#0E1B2E', 'Dossier'), 'Ícone da app', 'App icon')]))

    # Plan Bee — logo redrawn in SVG (fonts declared in the brand tokens)
    pb_dark = cw.svg_text('Plan Bee/brand/logo/planbee-logo-fundo-escuro.svg')
    pb_full = cutout(load('Plan Bee/brand/logo/planbee-logo-completo.svg', 1200))
    pb_icon = load('Plan Bee/brand/logo/planbee-icone-app.svg', 1024)
    snacks = [(load('Plan Bee/brand/fotos/produto/lanche-sandes-fiambre-queijo.png'), 'Sandes de fiambre e queijo', '1.200 Kz'),
              (load('Plan Bee/brand/fotos/produto/lanche-paezinhos-banana-sumo.png'), 'Pãezinhos, banana e sumo', '1.500 Kz'),
              (load('Plan Bee/brand/fotos/produto/lanche-minipizza-maca-sumo.png'), 'Mini-pizza, maçã e sumo', '1.800 Kz'), (None, 'Pacote semanal', '7.500 Kz')]
    typography = dict(faces=[dict(family='Baloo 2', font_url='/fonts/design/baloo2-latin-var.woff2', weights='600, 800', **T('Títulos', 'Headings', 'role'), **T('Lanches prontos para a escola', 'Snacks ready for school', 'sample')),
                             dict(family='Nunito', font_url='/fonts/design/nunito-latin-var.woff2', weights='400, 700', **T('Site e app', 'Site and app', 'role'), **T('Escolhe o pacote da semana.', 'Pick the week\'s pack.', 'sample')),
                             dict(family='Inter', font_url='/fonts/design/inter-latin-var.woff2', weights='400, 600', **T('Painel e números', 'Dashboard and numbers', 'role'), **T('Encomendas de hoje', 'Today\'s orders', 'sample'))],
                      **T('As fontes estão definidas nos tokens da marca: Baloo 2 para títulos, Nunito para o site e a app, Inter para o painel.',
                          'The fonts are set in the brand tokens: Baloo 2 for headings, Nunito for the site and app, Inter for the dashboard.', 'intro'))
    out.append(case('plan-bee', background='#1C1917', pattern=pattern_svg('dots', '#F0660E', 0.3), logo=cutout(load('Plan Bee/brand/logo/planbee-logo-fundo-escuro.svg', 1200)),
                    logo_svg=pb_dark, keep=('construction', 'variations', 'color'), extra={'typography': typography},
                    mockups=[(phone(m.shop_app('#F0660E', pb_full, snacks, ['Todos', 'Lanches', 'Pacotes', 'Bebidas'], 'Lanches para a semana', 'Entregues na escola')), 'App de encomendas', 'Ordering app'),
                             (m.box(pb_full, '#FFFFFF', '#FFF1E3'), 'Caixa do lanche', 'Snack box'),
                             (icon_home(pb_icon, '#F0660E', 'Plan Bee', ('#3a1d08', '#8a4a17')), 'Ícone da app', 'App icon')]))

    # Kandengue Pro — logo only (couriers app); generic courier photos dropped
    kp_svg = (REPOS / 'Kandebgue/rn-expo-native-kandengue_pro-ts/src/assets/logo/svg/logo-icon.svg').read_text().strip()
    kp_icon = cutout(load(str(REPOS / 'Kandebgue/rn-expo-native-kandengue_pro-ts/src/assets/logo/svg/logo-icon.svg'), 900))
    kp_red = cutout(load(str(REPOS / 'Kandebgue/rn-expo-native-kandengue_pro-ts/src/assets/logo/png/logo-kandengue-red.png')))
    kp_white = cutout(load(str(REPOS / 'Kandebgue/rn-expo-native-kandengue_pro-ts/src/assets/logo/png/logo-kandengue-white.png')))
    orders = [('Recolha em Talatona', 'Entrega no Kilamba', 'A caminho'), ('Recolha no Maculusso', 'Entrega na Ilha', 'Novo'),
              ('Recolha em Viana', 'Entrega no Zango', 'Hoje'), ('Recolha na Mutamba', 'Entrega no Alvalade', '')]
    tabs = [('home', 'Início'), ('list', 'Pedidos'), ('pin', 'Mapa'), ('chat', 'Mensagens'), ('user', 'Perfil')]
    out.append(case('kandengue-pro', background='#EB212D', pattern=pattern_svg('diagonal', '#FFFFFF', 0.08), logo=kp_white, logo_svg=None,
                    keep=('construction', 'variations'),
                    mockups=[(phone(m.list_app('#EB212D', kp_red, 'Olá, estafeta', 'Pedidos perto de ti', orders, 'Aceitar pedido', tabs)), 'App do estafeta', 'Courier app'),
                             (icon_home(kp_icon, '#FFFFFF', 'Kandengue Pro', ('#3a0a0d', '#7a161c')), 'Ícone da app', 'App icon')]))

    # Academia Grace Mind — social/print (the logo is not Rafael's)
    agm_logo = cutout(load('Academia Grace Mind/logo_white.png'))
    out.append(case('academia-grace-mind', background='#1B1464', pattern=pattern_svg('rings', '#8C6CFF', 0.25), logo=agm_logo,
                    mockups=[(m.business_cards(load('Academia Grace Mind/cartao-agm-frente 2.pdf'), load('Academia Grace Mind/cartao-agm-verso 2.pdf')), 'Cartão da academia, frente e verso', 'Academy card, front and back'),
                             (m.business_cards(load('Academia Grace Mind/cartao-gracinda-frente 2.pdf'), load('Academia Grace Mind/cartao-gracinda-verso 1.pdf')), 'Cartão da direção', 'Director\'s card'),
                             (m.print_on_table(load('Academia Grace Mind/folheto-exterior-2.pdf')), 'Folheto, exterior', 'Leaflet, outside'),
                             (m.print_on_table(load('Academia Grace Mind/folheto-interior-1.pdf')), 'Folheto, interior', 'Leaflet, inside'),
                             (m.print_on_table(load('Academia Grace Mind/lona-expo-2026 1.pdf')), 'Lona para a exposição', 'Exhibition banner')],
                    intro=('Os materiais impressos, apresentados como ficam na mão de quem os recebe.', 'The printed materials, shown as they look in the hands of whoever receives them.')))

    # Na Mesa — social (the client already had a logo)
    nm_logo = cutout(load('Na Mesa/logo.png'))
    nm_posts = [load(f'Na Mesa/Post/Frame {i}.png') for i in (3, 7, 2, 4, 5, 6)] + [load('Na Mesa/Fixed/Yellow post 0.png'), load('Na Mesa/Fixed/Red post 0.png'), load('Na Mesa/Fixed/Green Post 0.png')]
    out.append(case('na-mesa', background='#1B1B1B', pattern=pattern_svg('dots', '#E3262E', 0.3), logo=nm_logo,
                    keep=('posts',),
                    mockups=[(phone(m.instagram_profile(load('Na Mesa/Cover.png'), 'namesa.ao', 'Na Mesa', 'Restaurante', ['O sabor de casa na sua mesa.', 'Encomendas e entregas.'], nm_posts,
                                                        [(load('Na Mesa/Icon/food-delivery.png'), 'Entregas'), (load('Na Mesa/Icon/cutlery.png'), 'Menu'), (load('Na Mesa/Icon/drink.png'), 'Bebidas')])), 'O perfil com a grelha', 'The profile with the grid'),
                             (m.storefront(nm_logo, '#E3262E', sign_hex='#1B1B1B'), 'Fachada', 'Front'),
                             (phone(load('Na Mesa/Post/Story Instagram 1.png')), 'Story', 'Story')],
                    intro=('O trabalho nas redes, visto no telemóvel, e a marca aplicada à fachada.', 'The social work seen on a phone, and the brand applied to the front.')))
    return out


def q(value) -> str:
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    assert '$rp$' not in text
    return f'$rp${text}$rp$'


def main() -> None:
    only = set(sys.argv[1:])
    print('begin;')
    for item in build():
        if only and item['slug'] not in only:
            continue
        slug = q(item['slug'])
        print(f"update public.design_works set cover_url = {q(item['cover_url'])}, is_published = true where slug = {slug};")
        print(f'delete from public.design_work_blocks where work_id = (select id from public.design_works where slug = {slug});')
        for position, (block_type, data) in enumerate(item['blocks']):
            print('insert into public.design_work_blocks (work_id, type, position, data) '
                  f'select id, {q(block_type)}, {position}, {q(data)}::jsonb from public.design_works where slug = {slug};')
    print('commit;')


if __name__ == '__main__':
    main()
