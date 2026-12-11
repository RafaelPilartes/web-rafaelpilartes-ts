"""Round 4 (2026-12-11): every client design work from ~/Pictures/Designs-UI-UX.

Folder names are the source of truth for client names. For each work this
script copies/converts the chosen files into public/images/design/<slug>/,
builds the blocks that fit its category and prints SQL that (re)creates the
works and their blocks, published.

Rules for the copy: brief, challenge and solution written from what the files
show, in Rafael's voice; no invented numbers, results or client quotes (the
closing block carries the solution only, never a quote).

    python3 client_works.py > /tmp/client_works.sql   (needs Pillow, rsvg-convert, sips)
"""
import colorsys
import json
import os
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

from PIL import Image

SRC = Path.home() / 'Pictures/Designs-UI-UX'
REPOS = Path.home() / 'Projects'
ROOT = Path(__file__).resolve().parents[3]
PUBLIC = ROOT / 'public/images/design'
CACHE = Path(os.environ.get('DESIGN_CACHE', '/tmp/design-cache'))
CACHE.mkdir(parents=True, exist_ok=True)


# ---------- assets ----------
def _out(slug: str, name: str, ext: str) -> Path:
    folder = PUBLIC / slug
    folder.mkdir(parents=True, exist_ok=True)
    return folder / f'{name}.{ext}'


def _rasterise(src: Path) -> Path:
    """SVG/PDF -> PNG in the cache (first page for PDFs)."""
    target = CACHE / (src.name + '.png')
    if not target.exists():
        if src.suffix.lower() == '.svg':
            subprocess.run(['rsvg-convert', '-w', '1600', str(src), '-o', str(target)], check=True)
        else:
            subprocess.run(['sips', '-s', 'format', 'png', '-Z', '1600', str(src), '--out', str(target)], check=True, capture_output=True)
    return target


def _src(rel: str) -> Path:
    path = Path(rel) if rel.startswith('/') else SRC / rel
    if path.exists():
        return path
    # Some names are stored decomposed (NFD) or with non-breaking spaces: match loosely.
    def loose(name: str) -> str:
        return unicodedata.normalize('NFC', name).replace('\xa0', ' ')
    for candidate in path.parent.iterdir() if path.parent.exists() else []:
        if loose(candidate.name) == loose(path.name):
            return candidate
    return path


def img(slug: str, rel: str, name: str, max_w: int = 1600, crop_top: float | None = None) -> str:
    """Any image (png/jpg/svg/pdf) -> webp under public; returns the site URL."""
    src = _src(rel)
    if src.suffix.lower() in ('.svg', '.pdf'):
        src = _rasterise(src)
    out = _out(slug, name, 'webp')
    if not out.exists():
        image = Image.open(src)
        image = image.convert('RGBA') if image.mode in ('RGBA', 'LA', 'P') else image.convert('RGB')
        if crop_top:  # very tall screenshots: keep the top part only
            image = image.crop((0, 0, image.width, int(image.width * crop_top)))
        image.thumbnail((max_w, max_w * 4))
        image.save(out, 'WEBP', quality=82, method=6)
    return f'/images/design/{slug}/{out.name}'


def svg_file(slug: str, rel: str, name: str) -> str:
    out = _out(slug, name, 'svg')
    shutil.copyfile(_src(rel), out)
    return f'/images/design/{slug}/{out.name}'


def svg_text(rel: str) -> str:
    return _src(rel).read_text().strip()


# ---------- palette from a logo ----------
HUES = [(15, 'Vermelho', 'Red'), (40, 'Laranja', 'Orange'), (65, 'Amarelo', 'Yellow'), (160, 'Verde', 'Green'),
        (200, 'Azul-claro', 'Light blue'), (250, 'Azul', 'Blue'), (290, 'Roxo', 'Purple'), (330, 'Rosa', 'Pink'), (360, 'Vermelho', 'Red')]


def colour_name(hex_value: str) -> tuple[str, str]:
    r, g, b = (int(hex_value[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if l > 0.92:
        return 'Branco', 'White'
    if l < 0.12:
        return 'Preto', 'Black'
    if s < 0.15:
        return 'Cinzento', 'Grey'
    if 0.08 < h < 0.15 and s < 0.65 and l < 0.6:
        return 'Dourado', 'Gold'
    deg = h * 360
    for limit, pt, en in HUES:
        if deg <= limit:
            return pt, en
    return 'Vermelho', 'Red'


def palette(rel: str, count: int = 4) -> list[dict]:
    """Main colours of a logo file, most used first; transparent and near-duplicate colours dropped."""
    src = _src(rel)
    if src.suffix.lower() in ('.svg', '.pdf'):
        src = _rasterise(src)
    image = Image.open(src).convert('RGBA')
    image.thumbnail((300, 300))
    pixels = [p[:3] for p in image.getdata() if p[3] > 200]
    sample = Image.new('RGB', (len(pixels), 1))
    sample.putdata(pixels)
    quant = sample.quantize(colors=12, method=Image.Quantize.MEDIANCUT)
    pal = quant.getpalette()
    counts = sorted(quant.getcolors(), reverse=True)
    chosen: list[tuple[int, int, int]] = []
    for _, index in counts:
        rgb = tuple(pal[index * 3:index * 3 + 3])
        if all(sum(abs(a - b) for a, b in zip(rgb, other)) > 90 for other in chosen):
            chosen.append(rgb)
        if len(chosen) == count:
            break
    out = []
    for i, rgb in enumerate(chosen):
        hex_value = '#%02X%02X%02X' % rgb
        pt, en = colour_name(hex_value)
        role = ('Cor principal', 'Main colour') if i == 0 else ('Cor de apoio', 'Supporting colour')
        if pt in ('Branco', 'Preto'):
            role = ('Fundo e contraste', 'Background and contrast')
        out.append(dict(hex=hex_value, name=en, name_pt=pt, role=role[1], role_pt=role[0]))
    return out


# ---------- text helpers ----------
def T(pt: str, en: str, key: str) -> dict:
    return {key: en, f'{key}_pt': pt}


def images(slug: str, items: list[tuple[str, str, str]], prefix: str, max_w: int = 1400) -> list[dict]:
    """[(rel, caption_pt, caption_en)] -> gallery items."""
    return [dict(url=img(slug, rel, f'{prefix}-{i + 1}', max_w), caption=en, caption_pt=pt) for i, (rel, pt, en) in enumerate(items)]


def first(folder: str) -> str:
    """First image file inside a folder (relative to SRC)."""
    names = sorted(n for n in os.listdir(SRC / folder) if n.lower().endswith(('.png', '.jpg', '.jpeg')))
    return f'{folder}/{names[0]}'


WORKS: list[dict] = []


def work(slug, kind, client, title_pt, title_en, summary_pt, summary_en, cover, blocks):
    WORKS.append(dict(slug=slug, kind=kind, client=client, title=title_en, title_pt=title_pt,
                      summary=summary_en, summary_pt=summary_pt, cover=cover, blocks=blocks))


def brief(pt_brief, en_brief, pt_challenge, en_challenge, deliverables_pt='', deliverables_en=''):
    data = {**T(pt_brief, en_brief, 'brief'), **T(pt_challenge, en_challenge, 'challenge')}
    if deliverables_pt:
        data.update(T(deliverables_pt, deliverables_en, 'deliverables'))
    return ('brief', data)


def closing(pt, en):
    return ('closing', T(pt, en, 'result'))


# =====================================================================
# Identity from scratch
# =====================================================================
s = 'aclm'
work(s, 'identity', 'ACLM', 'ACLM: identidade visual', 'ACLM: brand identity',
     'Identidade para a Associação Cognitiva de Lapidação Mental: um perfil humano com a mente a florescer, entre o azul e o laranja, aplicado do selo à t-shirt.',
     'Identity for the Associação Cognitiva de Lapidação Mental: a human profile with the mind blooming, between blue and orange, applied from the seal to the t-shirt.',
     img(s, 'ACLM/logo/cover.png', 'cover'),
     [('cover', dict(image=img(s, 'ACLM/mockup/T-shirt Mockup.png', 'cover-shirt'), **T('Associação · identidade do zero', 'Association · identity from scratch', 'eyebrow'))),
      brief('A associação trabalha o desenvolvimento cognitivo e emocional e não tinha uma imagem própria. Pediram um logo que transmitisse cuidado e crescimento, sério o suficiente para documentos e próximo o suficiente para as redes sociais.',
            'The association works on cognitive and emotional development and had no image of its own. They asked for a logo that felt like care and growth, serious enough for documents and close enough for social media.',
            'O tema é abstrato: a mente. Era fácil cair no cérebro de banco de imagens. E o nome é comprido, por isso o símbolo tinha de funcionar sozinho.',
            'The subject is abstract: the mind. It was easy to end up with a stock-image brain. And the name is long, so the symbol had to work on its own.',
            'Logo e símbolo\nVersão em linha\nSelo circular\nAplicações: cartão, t-shirt, boné, carimbo, caneca, placa\nDestaques do Instagram',
            'Logo and symbol\nHorizontal version\nCircular seal\nApplications: card, t-shirt, cap, stamp, mug, sign\nInstagram highlights'),
      ('variations', dict(items=[
          dict(image=img(s, 'ACLM/logo/logo.png', 'logo-seal'), background='#FFFFFF', **T('Selo', 'Seal', 'label')),
          dict(image=img(s, 'ACLM/logo/Logo line.png', 'logo-line'), background='#FFFFFF', **T('Em linha', 'Horizontal', 'label')),
          dict(image=img(s, 'ACLM/logo/Icon.png', 'logo-icon'), background='#FFFFFF', **T('Símbolo', 'Symbol', 'label'))])),
      ('color', dict(colors=palette('ACLM/logo/logo.png'), **T('As cores saem do próprio símbolo: o azul dá a seriedade, o laranja dá o calor.', 'The colours come from the symbol itself: blue brings the seriousness, orange brings the warmth.', 'intro'))),
      ('mockups', dict(images=images(s, [
          ('ACLM/mockup/card.png', 'Cartão de visita', 'Business card'),
          ('ACLM/mockup/Stamp Mockup.png', 'Carimbo', 'Stamp'),
          ('ACLM/mockup/White Hat Mockup Front Side.png', 'Boné', 'Cap'),
          ('ACLM/mockup/Porcelain Cup Mockup Close Up View.png', 'Caneca', 'Mug'),
          ('ACLM/mockup/Wood Round Signboard Mockup.png', 'Placa', 'Sign'),
          ('ACLM/mockup/Clipboard Cardboard and Paper Mockup.png', 'Papelaria', 'Stationery'),
          ('ACLM/Destaque/Instagram story - 1.png', 'Destaque do Instagram', 'Instagram highlight'),
          ('ACLM/Destaque/Instagram story - 2.png', 'Destaque do Instagram', 'Instagram highlight')], 'mockup'))),
      closing('Um perfil humano de onde nascem formas abertas, para falar de mente sem desenhar um cérebro. O mesmo símbolo vive dentro do selo, ao lado do nome ou sozinho, e as aplicações mostram que aguenta do carimbo ao boné.',
              'A human profile with open shapes growing out of it, to talk about the mind without drawing a brain. The same symbol lives inside the seal, next to the name or on its own, and the applications show it holds from the stamp to the cap.')])

s = 'bold-bling'
work(s, 'identity', 'Bold Bling', 'Bold Bling: identidade visual', 'Bold Bling: brand identity',
     'Identidade para uma loja de acessórios masculinos em prata e ouro: uma cruz com asas, em prata, em dourado e sobre preto.',
     'Identity for a shop of men\'s silver and gold accessories: a winged cross, in silver, in gold and on black.',
     img(s, 'Bold Bling/Bold Bling Logo-marca-prata-dourada bg-black.png', 'cover'),
     [('cover', dict(image=img(s, 'Bold Bling/Bold Bling Logo-marca-prata bg-black.png', 'cover-mark'), **T('Loja de prata e ouro · identidade do zero', 'Silver and gold shop · identity from scratch', 'eyebrow'))),
      brief('A Bold Bling vende acessórios masculinos em prata e ouro. Precisava de um logo com o peso das próprias peças: chamativo, mas com ar de joalharia e não de bijuteria.',
            'Bold Bling sells men\'s accessories in silver and gold. It needed a logo with the weight of the pieces themselves: bold, but with the feel of jewellery rather than costume jewellery.',
            'O logo tinha de funcionar em metal (prata e dourado) e também em plano, a uma cor, para etiquetas e redes sociais.',
            'The logo had to work as metal (silver and gold) and also flat, in one colour, for tags and social media.'),
      ('variations', dict(items=[
          dict(image=img(s, 'Bold Bling/Bold Bling Logo-marca-prata-dourada bg-black.png', 'mark-gold'), background='#000000', **T('Marca em dourado', 'Mark in gold', 'label')),
          dict(image=img(s, 'Bold Bling/Bold Bling Logo-marca-prata bg-black.png', 'mark-silver'), background='#000000', **T('Marca em prata', 'Mark in silver', 'label')),
          dict(image=img(s, 'Bold Bling/Bold Bling Logo prata bg-black.png', 'line-silver'), background='#000000', **T('Em linha, prata', 'Horizontal, silver', 'label')),
          dict(image=img(s, 'Bold Bling/Bold Bling Logo bg-white.png', 'line-white'), background='#FFFFFF', **T('Em linha, sobre branco', 'Horizontal, on white', 'label'))])),
      ('icon', dict(image=img(s, 'Bold Bling/Bold Bling Logo Marca.png', 'icon'), sizes='24, 32, 48, 64, 96', min_size='24', background='#14151F',
                    **T('A cruz com asas sozinha, para o avatar da loja e para gravar nas próprias peças.', 'The winged cross on its own, for the shop avatar and to engrave on the pieces themselves.', 'note'))),
      ('color', dict(colors=palette('Bold Bling/Bold Bling Logo-marca-prata-dourada bg-black.png'), **T('Preto, prata e dourado: as cores do que a loja vende.', 'Black, silver and gold: the colours of what the shop sells.', 'intro'))),
      closing('Uma cruz com asas, desenhada com volume para parecer metal, e o nome em letra pesada por baixo. Há versões em prata, em dourado e a uma cor, e o símbolo sozinho para o avatar e para as peças.',
              'A winged cross, drawn with volume so it reads as metal, and the name in a heavy face below it. There are silver, gold and one-colour versions, plus the symbol alone for the avatar and the pieces.')])

s = 'bumbar'
bumbar_routes = [('Bumbar/Group 10.png', 'Monograma bb', 'bb monogram'), ('Bumbar/Group 12.png', 'Maiúsculas com o b', 'Capitals with the b'),
                 ('Bumbar/Group 14.png', 'Símbolo empilhado', 'Stacked symbol'), ('Bumbar/Group 16.png', 'Símbolo redondo', 'Round symbol'),
                 ('Bumbar/Group 18.png', 'Nome com o b', 'Name with the b'), ('Bumbar/Group 7.png', 'bb sobre o nome', 'bb over the name')]
work(s, 'identity', 'Bumbar', 'Bumbar: identidade visual', 'Bumbar: brand identity',
     'Identidade para uma plataforma de trabalho em Angola: um B que é também uma porta aberta, a laranja sobre azul-noite.',
     'Identity for a work platform in Angola: a B that is also an open door, in orange on night blue.',
     img(s, 'Bumbar/Final_version.png', 'cover', 1200),
     [('cover', dict(image=img(s, 'Bumbar/Group 21.png', 'cover-mark', 1200), **T('Plataforma de trabalho · identidade do zero', 'Work platform · identity from scratch', 'eyebrow'))),
      brief('A Bumbar liga quem precisa de um serviço a quem o sabe fazer, em Angola. O nome vem de "bumbar", trabalhar. Pediram uma marca que soasse a oportunidade e que ficasse bem num ícone de app.',
            'Bumbar connects people who need a job done with people who can do it, in Angola. The name comes from "bumbar", to work. They asked for a brand that sounded like opportunity and looked good as an app icon.',
            'O nome é curto e repetitivo (b, m, b), o que convida a monogramas. O desafio foi escolher um que dissesse alguma coisa e não fosse só um jogo de letras.',
            'The name is short and repetitive (b, m, b), which invites monograms. The challenge was picking one that said something rather than being just a letter game.'),
      ('rejected', dict(items=[dict(image=img(s, rel, f'route-{i + 1}', 900), **T(pt, en, 'name'),
                                    **T('Testada e posta de parte: lia-se como letras e não como uma ideia.', 'Tested and dropped: it read as letters, not as an idea.', 'reason'))
                               for i, (rel, pt, en) in enumerate(bumbar_routes)],
                        **T('Explorei várias rotas antes de chegar ao B-porta. Estas foram as que ficaram pelo caminho.', 'I explored several routes before landing on the door-B. These are the ones left on the way.', 'intro'))),
      ('variations', dict(items=[
          dict(image=img(s, 'Bumbar/Final_version.png', 'final', 1200), background='#0D1020', **T('Versão final', 'Final version', 'label')),
          dict(image=img(s, 'Bumbar/Group 5.png', 'symbol', 1200), background='#0D1020', **T('Símbolo', 'Symbol', 'label'))])),
      ('color', dict(colors=palette('Bumbar/Final_version.png'), **T('Laranja para a energia de quem vai trabalhar, azul-noite para a confiança.', 'Orange for the energy of getting to work, night blue for trust.', 'intro'))),
      closing('O B ficou desenhado como uma porta entreaberta: a plataforma é a entrada para o próximo trabalho. Funciona como ícone de app, ao lado do nome ou sozinho.',
              'The B became a door left ajar: the platform is the way in to the next job. It works as an app icon, next to the name or on its own.')])

s = 'choosengo'
work(s, 'identity', 'ChooseNGo', 'ChooseNGo: identidade visual', 'ChooseNGo: brand identity',
     'Identidade para uma agência de viagens: uma mala com um avião a levantar voo, num gradiente de amarelo a laranja.',
     'Identity for a travel agency: a suitcase with a plane taking off, in a yellow-to-orange gradient.',
     img(s, 'ChooseNGo/logo/png/ChooseNGo - name bgLinear.png', 'cover', 1200),
     [('cover', dict(logo_svg=svg_text('ChooseNGo/logo/svg/ChooseNGo - name bgWhite.svg'), **T('Agência de viagens · identidade do zero', 'Travel agency · identity from scratch', 'eyebrow'))),
      brief('A ChooseNGo é uma agência de viagens. O nome já diz o que querem: escolhes e vais. Pediram uma marca alegre, que lembrasse férias e não papelada.',
            'ChooseNGo is a travel agency. The name already says it: you choose and you go. They asked for a cheerful brand that felt like holidays, not paperwork.',
            'Mala e avião são os símbolos mais usados em viagens. Tinha de os juntar numa forma só, simples o suficiente para um círculo de perfil.',
            'Suitcases and planes are the most used travel symbols. I had to merge them into one shape, simple enough for a round profile picture.'),
      ('construction', dict(svg=svg_text('ChooseNGo/logo/svg/ChooseNGo - bgWhite.svg'),
                            **T('O avião atravessa a mala na diagonal, de baixo para cima, como quem levanta voo. A pega da mala fecha a forma.', 'The plane crosses the suitcase diagonally, bottom to top, like a take-off. The suitcase handle closes the shape.', 'notes'))),
      ('variations', dict(items=[
          dict(image=svg_file(s, 'ChooseNGo/logo/svg/ChooseNGo - name bgLinear.svg', 'v-gradient'), background='#FFFFFF', **T('Sobre gradiente', 'On gradient', 'label')),
          dict(image=svg_file(s, 'ChooseNGo/logo/svg/ChooseNGo - name right bgWhite.svg', 'v-right'), background='#FFFFFF', **T('Nome à direita', 'Name on the right', 'label')),
          dict(image=svg_file(s, 'ChooseNGo/logo/svg/ChooseNGo - name linear circule.svg', 'v-circle'), background='#FFFFFF', **T('Em círculo', 'In a circle', 'label')),
          dict(image=svg_file(s, 'ChooseNGo/logo/svg/ChooseNGo - name right white.svg', 'v-white'), background='#F28C1C', **T('Branco', 'White', 'label'))])),
      ('icon', dict(image=svg_file(s, 'ChooseNGo/logo/svg/ChooseNGo - bgLinear circule.svg', 'icon'), sizes='24, 32, 48, 64, 96', min_size='24', background='#14151F',
                    **T('O símbolo dentro do círculo, para perfis e para o ícone do site.', 'The symbol inside the circle, for profiles and the site icon.', 'note'))),
      ('color', dict(colors=palette('ChooseNGo/logo/png/ChooseNGo - bgLinear.png'), **T('Um gradiente de amarelo a laranja: sol e partida.', 'A yellow-to-orange gradient: sun and departure.', 'intro'))),
      closing('Mala e avião numa forma só, com o avião a sair pela diagonal. A marca vem em versões com o nome em baixo, à direita, em círculo e a branco, prontas para as redes e para o site.',
              'Suitcase and plane in a single shape, with the plane leaving on the diagonal. The brand comes with the name below, to the right, in a circle and in white, ready for social media and the site.')])

s = 'radiante'
work(s, 'identity', 'Radiante', 'Radiante: identidade visual', 'Radiante: brand identity',
     'Identidade e primeiros posts para uma loja online de produtos alimentares: um cesto de compras verde e o nome com uma folha no lugar do d.',
     'Identity and first posts for an online grocery shop: a green shopping basket and the name with a leaf in place of the d.',
     img(s, 'Radiante/Logo Radiante.png', 'cover', 900),
     [('cover', dict(image=img(s, 'Radiante/Post Radiante - 3.png', 'cover-post', 1080), **T('Loja online · identidade do zero', 'Online shop · identity from scratch', 'eyebrow'))),
      brief('A Radiante vende produtos alimentares online. Precisava de uma marca que se lesse logo como loja e de posts para apresentar os produtos e a forma de encomendar.',
            'Radiante sells food products online. It needed a brand that read straight away as a shop, and posts to present the products and how to order.',
            'O nome não diz "comida". O cesto e a cor tinham de fazer esse trabalho sem tornar o logo genérico.',
            'The name does not say "food". The basket and the colour had to do that job without making the logo generic.'),
      ('before_after', dict(before=img(s, 'Radiante/Modelos de logo Radiante.png', 'models', 900), after=img(s, 'Radiante/Logo Radiante.png', 'logo', 900), background='#FFFFFF',
                            **T('Os modelos de lettering', 'Lettering models', 'before_label'), **T('O logo final', 'Final logo', 'after_label'))),
      ('variations', dict(items=[
          dict(image=img(s, 'Radiante/Logo Radiante.png', 'v-white', 900), background='#FFFFFF', **T('Sobre branco', 'On white', 'label')),
          dict(image=img(s, 'Radiante/Logo Radiante - Bg Green.png', 'v-green', 900), background='#1E7B34', **T('Sobre verde', 'On green', 'label'))])),
      ('color', dict(colors=palette('Radiante/Logo Radiante.png', 3), **T('Verde de mercado e preto para o nome.', 'Market green, and black for the name.', 'intro'))),
      ('posts', dict(images=images(s, [('Radiante/Post Radiante - 3.png', 'Boas-vindas', 'Welcome'), ('Radiante/Post Radiante - 1.png', 'Produto', 'Product'),
                                        ('Radiante/Post Radiante - 2.png', 'Produto', 'Product')], 'post', 1080))),
      closing('Um cesto de compras como símbolo e o nome com uma folha a fazer de letra. O verde fica no logo e nos posts, que mostram o produto em grande e dizem como encomendar.',
              'A shopping basket as the symbol and the name with a leaf standing in for a letter. The green carries into the posts, which show the product large and say how to order.')])

s = 'deals-days'
work(s, 'identity', 'Deals Days', 'Deals Days: identidade visual', 'Deals Days: brand identity',
     'Identidade para uma loja online: um saco de compras com linhas de velocidade, em azul-turquesa.',
     'Identity for an online shop: a shopping bag with speed lines, in turquoise.',
     img(s, 'Deals Days/Deals Days Bottom.png', 'cover', 1200),
     [('cover', dict(image=img(s, 'Deals Days/Deals Days logo.png', 'cover-mark', 1200), **T('Loja online · identidade do zero', 'Online shop · identity from scratch', 'eyebrow'))),
      brief('A Deals Days é uma loja online de promoções. Pediram um logo que passasse rapidez e compras, para o site e para as redes.',
            'Deals Days is an online deals shop. They asked for a logo that said speed and shopping, for the site and social media.',
            'Tinha de funcionar com o nome por baixo e ao lado, e o símbolo sozinho tinha de continuar a ser um saco de compras reconhecível.',
            'It had to work with the name below and beside, and the symbol alone still had to read as a shopping bag.'),
      ('variations', dict(items=[
          dict(image=img(s, 'Deals Days/Deals Days Bottom sem fundo.png', 'v-bottom', 1200), background='#FFFFFF', **T('Nome em baixo', 'Name below', 'label')),
          dict(image=img(s, 'Deals Days/Deals Days Right sem fundo.png', 'v-right', 1400), background='#FFFFFF', **T('Nome ao lado', 'Name beside', 'label')),
          dict(image=img(s, 'Deals Days/Deals Days logo.png', 'v-symbol', 1000), background='#FFFFFF', **T('Símbolo', 'Symbol', 'label'))])),
      ('color', dict(colors=palette('Deals Days/Deals Days Bottom sem fundo.png', 3), **T('Turquesa para o símbolo, preto para o nome.', 'Turquoise for the symbol, black for the name.', 'intro'))),
      closing('Um saco de compras desenhado a linha, com traços de velocidade e uma etiqueta a sair. O nome entra em baixo ou ao lado conforme o espaço.',
              'A line-drawn shopping bag with speed strokes and a tag flying off. The name sits below or beside it depending on the space.')])

s = 'ja-sei'
work(s, 'identity', 'Já Sei', 'Já Sei: identidade visual', 'Já Sei: brand identity',
     'Identidade para uma página de notícias: as iniciais J e S entrelaçadas num círculo, em azul e roxo.',
     'Identity for a news page: the initials J and S intertwined in a circle, in blue and purple.',
     img(s, 'Já sei/logo/png/Já Sei - bgBlue name.png', 'cover', 1000),
     [('cover', dict(logo_svg=svg_text('Já sei/logo/Svg/Já Sei - bgWhite name.svg'), **T('Página de notícias · identidade do zero', 'News page · identity from scratch', 'eyebrow'))),
      brief('O Já Sei é uma página de notícias nas redes sociais. Precisava de uma marca que funcionasse sobretudo como foto de perfil e como assinatura nas publicações.',
            'Já Sei is a news page on social media. It needed a brand that worked mainly as a profile picture and as a signature on posts.',
            'Num feed cheio de páginas de notícias, a marca tinha de se reconhecer num círculo pequeno, antes de se ler o nome.',
            'In a feed full of news pages, the brand had to be recognisable in a small circle before anyone reads the name.'),
      ('construction', dict(svg=svg_text('Já sei/logo/Svg/Já Sei - bgWhite.svg'),
                            **T('O J e o S partilham o mesmo traço dentro de um círculo, para o símbolo caber inteiro na foto de perfil.', 'The J and the S share the same stroke inside a circle, so the symbol fits whole in the profile picture.', 'notes'))),
      ('variations', dict(items=[
          dict(image=svg_file(s, 'Já sei/logo/Svg/Já Sei - bgBlue name.svg', 'v-blue'), background='#14103A', **T('Sobre azul', 'On blue', 'label')),
          dict(image=svg_file(s, 'Já sei/logo/Svg/Já Sei - bgWhite name right.svg', 'v-right'), background='#FFFFFF', **T('Nome ao lado', 'Name beside', 'label')),
          dict(image=svg_file(s, 'Já sei/logo/Svg/Já Sei - name black.svg', 'v-black'), background='#FFFFFF', **T('A preto', 'Black', 'label')),
          dict(image=svg_file(s, 'Já sei/logo/Svg/Já Sei - name white.svg', 'v-white'), background='#0A0B13', **T('A branco', 'White', 'label'))])),
      ('icon', dict(image=svg_file(s, 'Já sei/logo/Svg/Já Sei - bgBlue.svg', 'icon'), sizes='24, 32, 48, 64, 96', min_size='24', background='#14151F',
                    **T('O monograma no fundo azul é a foto de perfil.', 'The monogram on the blue background is the profile picture.', 'note'))),
      ('color', dict(colors=palette('Já sei/logo/png/Já Sei - bgBlue name.png'), **T('Azul e roxo em gradiente sobre um fundo escuro.', 'Blue and purple in a gradient over a dark background.', 'intro'))),
      closing('As iniciais entrelaçadas num círculo, com o nome em itálico pesado por baixo. Há versões a cores, a preto, a branco e com o nome ao lado, e o monograma sozinho para o perfil.',
              'The initials intertwined in a circle, with the name in a heavy italic below. There are colour, black, white and name-beside versions, and the monogram alone for the profile.')])

s = 'leonarda-sousa'
work(s, 'identity', 'Leonarda Sousa', 'Leonarda Sousa: identidade visual', 'Leonarda Sousa: brand identity',
     'Identidade para o negócio da Leonarda Sousa: um monograma LS em caligrafia, em dourado e em roxo, e a tabela de preços para os stories.',
     'Identity for Leonarda Sousa\'s business: a calligraphic LS monogram, in gold and in purple, and the price list for stories.',
     img(s, 'Leonarda sousa/Leonarda Sousa gold bg-black.png', 'cover', 900),
     [('cover', dict(image=img(s, 'Leonarda sousa/Instagram story - 1 gold.png', 'cover-story', 1080), **T('Negócio pessoal · identidade do zero', 'Personal business · identity from scratch', 'eyebrow'))),
      brief('A Leonarda queria uma marca com o nome dela para o negócio e uma forma clara de mostrar os produtos e os preços nos stories.',
            'Leonarda wanted a brand with her name for the business and a clear way to show products and prices in stories.',
            'Um monograma em caligrafia tinha de continuar legível pequeno e de funcionar em mais de uma cor.',
            'A calligraphic monogram had to stay legible at small sizes and work in more than one colour.'),
      ('variations', dict(items=[
          dict(image=img(s, 'Leonarda sousa/Leonarda Sousa gold bg-black.png', 'v-black', 900), background='#000000', **T('Dourado sobre preto', 'Gold on black', 'label')),
          dict(image=img(s, 'Leonarda sousa/Leonarda Sousa gold bg-white.png', 'v-white', 900), background='#FFFFFF', **T('Dourado sobre branco', 'Gold on white', 'label')),
          dict(image=img(s, 'Leonarda sousa/Leonarda Sousa purple bg-white.png', 'v-purple', 900), background='#FFFFFF', **T('Roxo, com moldura', 'Purple, framed', 'label'))])),
      ('color', dict(colors=palette('Leonarda sousa/Leonarda Sousa gold bg-black.png', 3), **T('Dourado como cor principal e roxo como alternativa.', 'Gold as the main colour and purple as the alternative.', 'intro'))),
      ('mockups', dict(images=images(s, [('Leonarda sousa/Instagram story - 1 gold.png', 'Story com a tabela de preços', 'Story with the price list'),
                                          ('Leonarda sousa/Instagram story - 1.png', 'A mesma story, na versão azul', 'The same story, blue version')], 'story', 1080))),
      closing('Um L e um S em caligrafia fina, ligados, com o nome por baixo. Nos stories, cada produto tem o seu cartão com o preço, para quem encomenda decidir sem perguntar.',
              'A fine calligraphic L and S joined together, with the name below. In the stories each product gets its own card with the price, so buyers can decide without asking.')])

s = 'milena-de-sousa'
work(s, 'identity', 'Milena de Sousa', 'Milena de Sousa: identidade e posts', 'Milena de Sousa: identity and posts',
     'Identidade e posts para um serviço de compras na África do Sul com entrega em Angola: logo em linha fina e uma grelha cor-de-rosa.',
     'Identity and posts for a shopping-in-South-Africa service with delivery to Angola: a fine-line logo and a pink grid.',
     img(s, 'Milena de Sousa/Teste 6.png', 'cover', 1200),
     [('cover', dict(image=img(s, 'Milena de Sousa/Post/New/Encomendas abertas.png', 'cover-post', 1080), **T('Compras e encomendas · identidade do zero', 'Shopping and orders · identity from scratch', 'eyebrow'))),
      brief('A Milena faz compras em lojas da África do Sul para clientes em Angola. Precisava de uma marca com o nome dela e de posts que explicassem o serviço: lojas, como encomendar, contacto e prazos.',
            'Milena shops in South African stores for clients in Angola. She needed a brand with her name and posts that explain the service: stores, how to order, contact and delivery times.',
            'Os posts tinham de dizer muita coisa prática sem parecer um panfleto, e manter-se reconhecíveis como da mesma marca.',
            'The posts had to say a lot of practical things without looking like a flyer, and still read as the same brand.'),
      ('before_after', dict(before=img(s, 'Milena de Sousa/Post/Old/Compre nas seguintes lojas.png', 'old-post', 1080), after=img(s, 'Milena de Sousa/Post/New/Compre nas seguintes lojas.png', 'new-post', 1080), background='#FFFFFF',
                            **T('Primeira versão', 'First version', 'before_label'), **T('Versão revista', 'Revised version', 'after_label'))),
      ('variations', dict(items=[
          dict(image=img(s, 'Milena de Sousa/Teste 4.png', 'v-light', 900), background='#F7E9EC', **T('Sobre rosa-claro', 'On light pink', 'label')),
          dict(image=img(s, 'Milena de Sousa/Teste 6.png', 'v-alt', 1100), background='#FFFFFF', **T('Alternativa', 'Alternative', 'label'))])),
      ('posts', dict(images=images(s, [('Milena de Sousa/Post/New/Encomendas abertas.png', 'Encomendas abertas', 'Orders open'),
                                        ('Milena de Sousa/Post/New/Faça compras na África de Sul.png', 'Compras na África do Sul', 'Shopping in South Africa'),
                                        ('Milena de Sousa/Post/New/Compre nas seguintes lojas.png', 'Lojas', 'Stores'),
                                        ('Milena de Sousa/Post/New/Folha de informações.png', 'Produtos', 'Products'),
                                        ('Milena de Sousa/Post/New/Entre em contato.png', 'Contacto', 'Contact'),
                                        ('Milena de Sousa/Post/New/Girl Havaiana.png', 'Novidade', 'New arrival')], 'post', 1080))),
      closing('Um logo em linha fina, com uma figura e o nome em caligrafia, e uma grelha de posts em rosa e branco. Cada post responde a uma pergunta que os clientes faziam, e a versão revista arrumou melhor a informação.',
              'A fine-line logo with a figure and the name in script, and a post grid in pink and white. Each post answers a question clients used to ask, and the revised version organises the information better.')])

s = 'mvelezza'
work(s, 'identity', 'MVelezza', 'MVelezza: identidade visual', 'MVelezza: brand identity',
     'Identidade para a M. Beleza (MVelezza): roxo, caligrafia e uma mensagem de agradecimento para cada encomenda.',
     'Identity for M. Beleza (MVelezza): purple, script lettering and a thank-you message for every order.',
     img(s, 'MVelezza/Post/Post - Gratidão - Instagram.png', 'cover', 1200),
     [('cover', dict(image=img(s, 'MVelezza/Post/Post - Gratidão - Instagram.png', 'cover-post', 1200), **T('Beleza · identidade do zero', 'Beauty · identity from scratch', 'eyebrow'))),
      brief('A MVelezza vende produtos de beleza e queria uma identidade própria. Uma das primeiras peças foi o cartão de agradecimento que acompanha cada encomenda.',
            'MVelezza sells beauty products and wanted its own identity. One of the first pieces was the thank-you card that goes with every order.',
            'Uma peça de agradecimento é fácil de fazer genérica. Tinha de soar à marca e não a modelo.',
            'A thank-you piece is easy to make generic. It had to sound like the brand, not like a template.'),
      ('posts', dict(images=images(s, [('MVelezza/Post/Post - Gratidão - Instagram.png', 'Agradecimento ao cliente', 'Thank-you to the client')], 'post', 1200))),
      closing('Roxo e branco, títulos em caligrafia e texto simples. A mesma linguagem serve o cartão da encomenda e as publicações.',
              'Purple and white, script headings and plain text. The same language serves the order card and the posts.')])

s = 'nalupa'
work(s, 'identity', 'NaLupa', 'NaLupa: identidade visual', 'NaLupa: brand identity',
     'Identidade da NaLupa, a plataforma contra fraudes digitais: uma pessoa dentro de um escudo, em azul, para detetar, analisar e proteger.',
     'Identity for NaLupa, the platform against digital fraud: a person inside a shield, in blue, to detect, analyse and protect.',
     img(s, 'NaLupa/NaLupa_cover.svg', 'cover'),
     [('cover', dict(logo_svg=svg_text('NaLupa_Logo.svg'), **T('Plataforma contra fraudes · identidade do zero', 'Anti-fraud platform · identity from scratch', 'eyebrow'))),
      brief('A NaLupa ajuda as pessoas em Angola a verificar mensagens suspeitas e a denunciar fraudes. A marca tinha de inspirar confiança logo à primeira, porque o produto pede às pessoas que confiem nele em vez de confiarem no burlão.',
            'NaLupa helps people in Angola check suspicious messages and report fraud. The brand had to inspire trust at first sight, because the product asks people to trust it instead of the scammer.',
            'Segurança costuma desenhar-se com cadeados e escudos frios. Aqui a pessoa tinha de estar no centro.',
            'Security is usually drawn with cold padlocks and shields. Here the person had to be at the centre.'),
      ('construction', dict(svg=svg_text('NaLupa_Logo.svg'), **T('O escudo envolve uma pessoa e o nome segue ao lado, com a frase "detetar, analisar, proteger" por baixo.', 'The shield wraps around a person and the name follows beside it, with "detect, analyse, protect" underneath.', 'notes'))),
      ('color', dict(colors=palette('NaLupa_Logo.svg', 3), **T('Azul para a confiança, do símbolo ao produto.', 'Blue for trust, from the symbol to the product.', 'intro'))),
      ('mockups', dict(images=[dict(url=img(s, 'NaLupa/NaLupa_cover.svg', 'mockup-cover'), **T('A marca no produto', 'The brand in the product', 'caption')),
                               dict(url=img(s, 'NaLupa/Home_Screen_Na_Lupa.png', 'mockup-home', 1400, crop_top=1.1), **T('Página inicial', 'Home page', 'caption'))])),
      closing('Um escudo com uma pessoa lá dentro: a proteção é para alguém, não para um sistema. O azul e o símbolo passaram para o site e para a app sem mudar.',
              'A shield with a person inside: the protection is for someone, not for a system. The blue and the symbol moved into the site and the app unchanged.')])

s = 'portal-dos-interpretes'
work(s, 'identity', 'Portal dos Intérpretes', 'Portal dos Intérpretes: identidade visual', 'Portal dos Intérpretes: brand identity',
     'Identidade do Portal dos Intérpretes: um símbolo redondo em azul e roxo e o nome em duas linhas, aplicado à plataforma.',
     'Identity for Portal dos Intérpretes: a round symbol in blue and purple and the name on two lines, applied to the platform.',
     img(s, 'Portal do interprete/PortalInterprete_cover.svg', 'cover'),
     [('cover', dict(image=img(s, 'PortalInterprete_Logo.svg', 'cover-logo', 1200), **T('Plataforma de intérpretes · identidade do zero', 'Interpreters platform · identity from scratch', 'eyebrow'))),
      brief('O Portal dos Intérpretes liga quem precisa de um intérprete, a começar pela Língua Gestual Angolana, a quem o sabe fazer. A marca tinha de servir instituições e pessoas, com a mesma seriedade.',
            'Portal dos Intérpretes connects people who need an interpreter, starting with Angolan Sign Language, with those who can do it. The brand had to serve institutions and individuals with the same seriousness.',
            'O nome é comprido e institucional. O símbolo tinha de trazer movimento e proximidade.',
            'The name is long and institutional. The symbol had to bring movement and closeness.'),
      ('color', dict(colors=palette('PortalInterprete_Logo.svg', 3), **T('Azul e roxo em gradiente, do símbolo à interface.', 'Blue and purple in a gradient, from the symbol to the interface.', 'intro'))),
      ('mockups', dict(images=[dict(url=img(s, 'Portal do interprete/PortalInterprete_cover.svg', 'mockup-cover'), **T('A marca na plataforma', 'The brand on the platform', 'caption'))])),
      closing('Um símbolo redondo, em gradiente de azul a roxo, ao lado do nome em duas linhas. A mesma paleta vestiu a plataforma.',
              'A round symbol in a blue-to-purple gradient next to the name on two lines. The same palette dressed the platform.')])

s = 'saude-em-casa'
work(s, 'identity', 'Saúde em Casa', 'Saúde em Casa: identidade visual', 'Saúde em Casa: brand identity',
     'Identidade para uma app de saúde ao domicílio: um coração que é também uma casa, com a cruz no lugar da chaminé.',
     'Identity for a home healthcare app: a heart that is also a house, with the cross where the chimney would be.',
     img(s, 'Saude em casa/final version/icon.png', 'cover', 1000),
     [('cover', dict(logo_svg=svg_text('Saude em casa/final version/Logo row.svg'), **T('App de saúde · identidade do zero', 'Health app · identity from scratch', 'eyebrow'))),
      brief('A Saúde em Casa leva cuidados de saúde a casa das pessoas, através de uma app. A marca tinha de juntar as duas ideias do nome numa forma só e funcionar como ícone no telemóvel.',
            'Saúde em Casa brings healthcare to people\'s homes through an app. The brand had to merge the two ideas in the name into one shape and work as a phone icon.',
            'Coração, cruz e casa são símbolos gastos. Tinha de os combinar sem parecer um hospital nem uma imobiliária.',
            'Heart, cross and house are worn-out symbols. I had to combine them without looking like a hospital or an estate agent.'),
      ('before_after', dict(before=img(s, 'Saude em casa/Ideias-2261359959.png', 'idea'), after=svg_file(s, 'Saude em casa/final version/Logo row.svg', 'logo-row'), background='#FFFFFF',
                            **T('Ideia inicial', 'First idea', 'before_label'), **T('Versão final', 'Final version', 'after_label'))),
      ('construction', dict(svg=svg_text('Saude em casa/final version/Logo col.svg'), **T('O coração ganha telhado e janela, e a cruz ocupa o lugar da chaminé.', 'The heart gets a roof and a window, and the cross takes the chimney\'s place.', 'notes'))),
      ('icon', dict(image=img(s, 'Saude em casa/final version/icon.png', 'icon', 512), sizes='16, 24, 32, 48, 64, 96', min_size='24', background='#14151F',
                    **T('O ícone da app e as versões para Android (fundo, frente e monocromático) saíram do mesmo símbolo.', 'The app icon and the Android versions (background, foreground and monochrome) came from the same symbol.', 'note'))),
      ('color', dict(colors=palette('Saude em casa/final version/icon.png', 3), **T('Um azul limpo, em gradiente, sobre branco.', 'A clean blue, in a gradient, over white.', 'intro'))),
      closing('Um coração com telhado: saúde e casa na mesma forma. O símbolo foi preparado para o ícone da app, o ecrã de arranque e o favicon.',
              'A heart with a roof: health and home in one shape. The symbol was prepared for the app icon, the splash screen and the favicon.')])

s = 'sousa-solucoes'
work(s, 'identity', 'Sousa Soluções', 'Sousa Soluções: identidade visual', 'Sousa Soluções: brand identity',
     'Identidade e posts para a Sousa Soluções: um S dentro de um círculo, em dourado e a preto, e anúncios de viaturas.',
     'Identity and posts for Sousa Soluções: an S inside a circle, in gold and in black, and vehicle listings.',
     img(s, 'Sousa/Logo png/Logo White gold down Bg-black.png', 'cover', 900),
     [('cover', dict(image=img(s, 'Sousa/Posts/Instagram post - 19.png', 'cover-post', 1080), **T('Viaturas · identidade do zero', 'Vehicles · identity from scratch', 'eyebrow'))),
      brief('A Sousa Soluções vende viaturas e precisava de uma marca com presença e de um modelo de post para anunciar cada carro.',
            'Sousa Soluções sells vehicles and needed a brand with presence and a post template to list each car.',
            'Os anúncios de carros têm muita informação (modelo, ano, características, preço). O modelo tinha de a arrumar sem esconder a fotografia.',
            'Car listings carry a lot of information (model, year, features, price). The template had to organise it without hiding the photo.'),
      ('variations', dict(items=[
          dict(image=img(s, 'Sousa/Logo png/Logo White gold down Bg-black.png', 'v-black', 900), background='#000000', **T('Dourado sobre preto', 'Gold on black', 'label')),
          dict(image=img(s, 'Sousa/Logo png/Logo gold right.png', 'v-right', 900), background='#FFFFFF', **T('Nome ao lado', 'Name beside', 'label')),
          dict(image=img(s, 'Sousa/Logo png/Logo black down.png', 'v-mono', 900), background='#FFFFFF', **T('A preto', 'Black', 'label')),
          dict(image=img(s, 'Sousa/Logo png/Logo white right.png', 'v-white', 900), background='#0A0B13', **T('A branco', 'White', 'label'))])),
      ('color', dict(colors=palette('Sousa/Logo png/Logo White gold down Bg-black.png', 3), **T('Dourado e preto para dar ar de serviço premium.', 'Gold and black for a premium-service feel.', 'intro'))),
      ('graphic', dict(image=img(s, 'Sousa/Fundo/Group 18.png', 'pattern', 800), **T('Fundos', 'Backgrounds', 'title'),
                       **T('O S do logo repete-se em fundos que servem de base às publicações e aos destaques.', 'The S from the logo repeats in backgrounds that serve as a base for posts and highlights.', 'text'))),
      ('posts', dict(images=images(s, [('Sousa/Posts/Instagram post - 19.png', 'Anúncio de viatura', 'Vehicle listing'), ('Sousa/Posts/Instagram post - 21.png', 'Anúncio de viatura', 'Vehicle listing'),
                                        ('Sousa/Posts/Post car - 2.png', 'Anúncio de viatura', 'Vehicle listing')], 'post', 1080))),
      closing('Um S dentro de um círculo, em dourado ou a uma cor, com o nome por baixo ou ao lado. Nos posts, a fotografia ocupa o topo e as características e o preço ficam arrumados por baixo, sempre no mesmo sítio.',
              'An S inside a circle, in gold or one colour, with the name below or beside it. In the posts the photo takes the top and the features and price sit below it, always in the same place.')])

s = 'eduka'
work(s, 'identity', 'Eduka', 'Eduka: identidade visual', 'Eduka: brand identity',
     'Identidade para um sistema escolar: o nome com um sinal de mais, em azul-petróleo, e uma escala de verdes para a interface.',
     'Identity for a school management system: the name with a plus sign, in teal, and a scale of greens for the interface.',
     img(s, 'Eduka/Educa-logo-center.svg', 'cover', 1200),
     [('cover', dict(logo_svg=svg_text('Eduka/Educa-logo-center.svg'), **T('Sistema escolar · identidade do zero', 'School system · identity from scratch', 'eyebrow'))),
      brief('O Eduka é um sistema de gestão escolar. A marca tinha de falar com direções, professores e encarregados de educação, e de servir de base à interface.',
            'Eduka is a school management system. The brand had to speak to school boards, teachers and parents, and serve as the base for the interface.',
            'Software escolar costuma parecer pesado e burocrático. A marca tinha de ser leve sem deixar de ser séria.',
            'School software tends to look heavy and bureaucratic. The brand had to be light without stopping being serious.'),
      ('construction', dict(svg=svg_text('Eduka/Educa-logo-center.svg'), **T('Letras arredondadas e um sinal de mais no fim do nome: o sistema acrescenta, não complica.', 'Rounded letters and a plus sign at the end of the name: the system adds, it does not complicate.', 'notes'))),
      ('color', dict(colors=palette('Eduka/Educa-logo-center.svg', 3), **T('Azul-petróleo no logo; a interface usa uma escala de verdes derivada dele.', 'Teal in the logo; the interface uses a scale of greens derived from it.', 'intro'))),
      ('mockups', dict(images=[dict(url=img(s, 'Eduka/Green.svg', 'scale', 900), **T('Escala de verdes para a interface', 'Green scale for the interface', 'caption')),
                               dict(url=img(s, 'Eduka/image 6.svg', 'symbol', 900), **T('Estudo do símbolo', 'Symbol study', 'caption'))])),
      closing('O nome em letras arredondadas com um mais no fim, e uma escala de cor pensada para a interface do sistema, dos botões aos estados.',
              'The name in rounded letters with a plus at the end, and a colour scale designed for the system interface, from buttons to states.')])

s = 'toquecast'
work(s, 'identity', 'ToqueCast', 'ToqueCast: identidade visual', 'ToqueCast: brand identity',
     'Identidade para uma app de podcasts, feita na empresa onde trabalhava, inspirada no logo da TalkPlay. Nunca chegou a ser publicada.',
     'Identity for a podcast app, made at the company I worked for, inspired by the TalkPlay logo. It was never published.',
     img(s, 'ToqueCast/Cover.svg', 'cover'),
     [('cover', dict(image=img(s, 'ToqueCast/Cover.svg', 'cover-image'), **T('App de podcasts · identidade do zero', 'Podcast app · identity from scratch', 'eyebrow'))),
      brief('Na empresa onde trabalhava começámos uma app de podcasts, a ToqueCast. Fiquei com a identidade, a partir do logo da TalkPlay, a marca-mãe, para as duas parecerem da mesma família.',
            'At the company I worked for we started a podcast app, ToqueCast. I took on the identity, starting from the TalkPlay logo, the parent brand, so both would look like the same family.',
            'Tinha de ser claramente parente da TalkPlay sem ser uma cópia, e funcionar como ícone de app ao lado de muitas outras apps de áudio.',
            'It had to be clearly related to TalkPlay without being a copy, and work as an app icon next to many other audio apps.'),
      ('mockups', dict(images=[dict(url=img(s, 'ToqueCast/Cover.svg', 'mockup-cover'), **T('Marca e ecrãs da app', 'Brand and app screens', 'caption'))])),
      ('color', dict(colors=palette('ToqueCast/Cover.svg', 3), **T('Vermelho, preto e branco, a cor da família TalkPlay.', 'Red, black and white, the TalkPlay family colour.', 'intro'))),
      closing('A identidade ficou pronta e chegou aos ecrãs da app, mas a app nunca foi publicada. Fica aqui como trabalho de identidade.',
              'The identity was finished and made it into the app screens, but the app was never published. It stays here as identity work.')])

# =====================================================================
# Logo redrawn in SVG from a client image
# =====================================================================
s = 'dossier-de-carreira'
dossier_logo = str(REPOS / 'Dossier/packages/auth/src/assets/logo/logo_dossier_color.png')
work(s, 'logo_redraw', 'Dossier de Carreira', 'Dossier de Carreira: logo redesenhado', 'Dossier de Carreira: logo redrawn',
     'O logo do Dossier de Carreira existia só como imagem 3D em dourado. Redesenhei-o em vetor para a plataforma e fiz os primeiros posts.',
     'The Dossier de Carreira logo only existed as a gold 3D image. I redrew it as a vector for the platform and made the first posts.',
     img(s, 'Dossier de carreira/post-dossier-02/slide-01-capa.png', 'cover', 1080),
     [('cover', dict(image=img(s, 'Dossier de carreira/post-dossier-02/slide-01-capa.png', 'cover-post', 1080), **T('Plataforma de recrutamento · logo redesenhado', 'Recruitment platform · logo redrawn', 'eyebrow'))),
      brief('O cliente tinha o símbolo (uma pasta aberta com duas pessoas de mãos dadas) apenas como uma imagem 3D gerada, em dourado. Para a plataforma, os documentos e as redes, precisava de um logo vetorial.',
            'The client had the symbol (an open folder with two people holding hands) only as a generated 3D image in gold. For the platform, documents and social media it needed a vector logo.',
            'Passar de uma imagem com volume, luz e sombra para uma forma plana sem perder o que a tornava reconhecível.',
            'Going from an image with volume, light and shadow to a flat shape without losing what made it recognisable.'),
      ('before_after', dict(before=img(s, 'Dossier de carreira/7fb05f13-967e-45e8-8a85-43f17d34a39c 1.png', 'client-image', 900), after=img(s, dossier_logo, 'logo-vector', 900), background='#FFFFFF',
                            **T('Imagem do cliente', 'Client image', 'before_label'), **T('Logo redesenhado', 'Redrawn logo', 'after_label'))),
      ('posts', dict(images=images(s, [('Dossier de carreira/post-dossier-02/slide-01-capa.png', 'Capa do carrossel', 'Carousel cover'),
                                        ('Dossier de carreira/post-dossier-02/slide-02-contexto.png', 'Contexto', 'Context'),
                                        ('Dossier de carreira/post-dossier-02/slide-03-simulacao.png', 'Simulação de entrevista', 'Interview simulation'),
                                        ('Dossier de carreira/post-dossier-02/slide-04-negociacao.png', 'Negociação salarial', 'Salary negotiation'),
                                        ('Dossier de carreira/post-dossier-02/slide-05-cta.png', 'Marcação', 'Booking'),
                                        ('Dossier de carreira/Post_1_brevemente.png', 'Lançamento do portal', 'Portal launch')], 'post', 1080))),
      closing('A pasta e as duas pessoas ficaram em formas planas, com o dourado em cor lisa, prontas para o cabeçalho da plataforma e para os posts. O primeiro carrossel já usa o logo novo.',
              'The folder and the two people became flat shapes, with the gold as a solid colour, ready for the platform header and the posts. The first carousel already uses the new logo.')])

s = 'plan-bee'
work(s, 'logo_redraw', 'Plan Bee', 'Plan Bee: logo redesenhado em SVG', 'Plan Bee: logo redrawn in SVG',
     'Logo da Plan Bee traçado em vetor a partir dos originais da empresa, com ícone de app, favicon simplificado e um manual de marca de trabalho.',
     'Plan Bee logo traced as a vector from the company\'s originals, with an app icon, a simplified favicon and a working brand manual.',
     img(s, 'Plan Bee/brand/logo/planbee-icone-app.svg', 'cover', 1000),
     [('cover', dict(logo_svg=svg_text('Plan Bee/brand/logo/planbee-logo-completo.svg'), **T('Lanches · logo redesenhado', 'Snacks · logo redrawn', 'eyebrow'))),
      brief('A Plan Bee tinha o logo só em imagem e não tinha manual. Para a app, o painel e o site era preciso um logo vetorial a sério e regras curtas de uso.',
            'Plan Bee had its logo only as an image and no brand manual. The app, the dashboard and the site needed a real vector logo and short usage rules.',
            'O símbolo tem quatro hexágonos de linha fina e uma abelha detalhada. A 16 pixéis isso vira uma mancha laranja.',
            'The symbol has four thin-line hexagons and a detailed bee. At 16 pixels that turns into an orange smudge.'),
      ('construction', dict(svg=svg_text('Plan Bee/brand/logo/planbee-logo-completo.svg'), **T('Favos e abelha traçados de novo a partir dos ficheiros da empresa: vetores de verdade, não um PNG embrulhado em SVG.', 'Honeycomb and bee traced again from the company\'s files: real vectors, not a PNG wrapped in an SVG.', 'notes'))),
      ('variations', dict(items=[
          dict(image=svg_file(s, 'Plan Bee/brand/logo/planbee-logo-completo.svg', 'v-full'), background='#FFFFFF', **T('Completo', 'Full', 'label')),
          dict(image=svg_file(s, 'Plan Bee/brand/logo/planbee-logo-fundo-escuro.svg', 'v-dark'), background='#1C1917', **T('Fundo escuro', 'Dark background', 'label')),
          dict(image=svg_file(s, 'Plan Bee/brand/logo/planbee-icone-app.svg', 'v-app'), background='#FAFAF9', **T('Ícone da app', 'App icon', 'label'))])),
      ('color', dict(colors=[dict(hex='#F0660E', name='Orange', name_pt='Laranja', role='Main, official', role_pt='Principal, oficial'),
                             dict(hex='#FF9911', name='Light orange', name_pt='Laranja-claro', role='Secondary, official', role_pt='Secundária, oficial'),
                             dict(hex='#C44D06', name='Text orange', name_pt='Laranja de texto', role='Orange text on white', role_pt='Texto laranja sobre branco'),
                             dict(hex='#4F63B8', name='Blue', name_pt='Azul', role='Information and links', role_pt='Informação e ligações'),
                             dict(hex='#1C1917', name='Ink', name_pt='Tinta', role='Main text', role_pt='Texto principal')],
                     **T('As duas cores oficiais da marca e as que acrescentei para a interface ter contraste suficiente.', 'The brand\'s two official colours and the ones I added so the interface has enough contrast.', 'intro'))),
      closing('O logo passou a vetor, com versão para fundo escuro, ícone de app em gradiente e um favicon simplificado (um só hexágono), porque o símbolo completo não se lê a 16 pixéis.',
              'The logo became a vector, with a dark-background version, a gradient app icon and a simplified favicon (a single hexagon), because the full symbol does not read at 16 pixels.')])

# =====================================================================
# Logo only
# =====================================================================
s = 'kandengue-pro'
KP = REPOS / 'Kandebgue/rn-expo-native-kandengue_pro-ts/src/assets/logo/svg'
work(s, 'logo', 'Kandengue', 'Kandengue Pro: logo da app', 'Kandengue Pro: app logo',
     'Logo para a Kandengue Pro, a app dos estafetas da Kandengue: o K da marca, pronto para o ícone da app e para a farda.',
     'Logo for Kandengue Pro, the Kandengue couriers\' app: the brand\'s K, ready for the app icon and the uniform.',
     img(s, 'Kandengue/Kandengue_cover.svg', 'cover'),
     [('cover', dict(logo_svg=(KP / 'logo-icon.svg').read_text().strip(), **T('App de estafetas · só logo', 'Couriers app · logo only', 'eyebrow'))),
      brief('A Kandengue tem duas apps: a dos clientes e a Kandengue Pro, para os estafetas. A Pro precisava de um logo próprio, da mesma família, que se distinguisse no telemóvel de quem tem as duas.',
            'Kandengue has two apps: the customer app and Kandengue Pro, for couriers. Pro needed its own logo from the same family, one that stands apart on the phone of someone who has both.',
            'A marca da Kandengue já existia. O logo da Pro tinha de ser claramente Kandengue e, ao mesmo tempo, dizer "isto é para quem trabalha".',
            'The Kandengue brand already existed. The Pro logo had to be clearly Kandengue and at the same time say "this is for the people who work".'),
      ('construction', dict(svg=(KP / 'logo-icon.svg').read_text().strip(), **T('O K redesenhado em vetor, com o traço da marca, para caber num ícone de app.', 'The K redrawn as a vector, with the brand\'s stroke, to fit an app icon.', 'notes'))),
      ('variations', dict(items=[
          dict(image=svg_file(s, str(KP / 'logo-kandengue-red.svg'), 'v-red'), background='#FFFFFF', **T('A vermelho', 'Red', 'label')),
          dict(image=svg_file(s, str(KP / 'logo-kandengue-black.svg'), 'v-black'), background='#FFFFFF', **T('A preto', 'Black', 'label')),
          dict(image=svg_file(s, str(KP / 'logo-kandengue-white.svg'), 'v-white'), background='#EB212D', **T('A branco', 'White', 'label'))])),
      ('mockups', dict(images=images(s, [('Kandengue/Kandengue_cover.svg', 'A marca nas apps', 'The brand in the apps'),
                                          ('Kandengue/a1-slide1.jpg', 'Na farda dos estafetas', 'On the couriers\' uniform'),
                                          ('Kandengue/a1-slide3.jpg', 'Na rua', 'On the street')], 'mockup'))),
      closing('O K da Kandengue, redesenhado para a app dos estafetas, com versões a vermelho, a preto e a branco. Funciona no ícone da app e na farda.',
              'The Kandengue K, redrawn for the couriers\' app, in red, black and white versions. It works on the app icon and on the uniform.')])

# =====================================================================
# Social media and print (client already had a logo)
# =====================================================================
s = 'academia-grace-mind'
work(s, 'social', 'Academia Grace Mind', 'Academia Grace Mind: posts e materiais', 'Academia Grace Mind: posts and print',
     'Cartões de visita, folheto, lona para a expo e capa para a Academia Grace Mind, a partir do logo que já existia.',
     'Business cards, a leaflet, an expo banner and a cover for Academia Grace Mind, built on the logo they already had.',
     img(s, 'Academia Grace Mind/Academia_cover.png', 'cover', 1280),
     [('cover', dict(image=img(s, 'Academia Grace Mind/folheto-exterior-2.pdf', 'cover-leaflet'), **T('Formação · redes sociais e materiais', 'Training · social media and print', 'eyebrow'))),
      brief('A Academia já tinha logo (não é meu). Precisava de materiais impressos para apresentar a academia e a direção: cartões, um folheto e uma lona para uma exposição.',
            'The Academy already had a logo (not mine). It needed printed materials to present the academy and its director: cards, a leaflet and a banner for an exhibition.',
            'O logo tem muito detalhe e cor. Os materiais tinham de lhe dar espaço sem competir com ele.',
            'The logo is full of detail and colour. The materials had to give it room without competing with it.'),
      ('mockups', dict(images=images(s, [('Academia Grace Mind/folheto-exterior-2.pdf', 'Folheto, exterior', 'Leaflet, outside'),
                                          ('Academia Grace Mind/folheto-interior-1.pdf', 'Folheto, interior', 'Leaflet, inside'),
                                          ('Academia Grace Mind/lona-expo-2026 1.pdf', 'Lona para a exposição', 'Exhibition banner'),
                                          ('Academia Grace Mind/cartao-agm-frente 2.pdf', 'Cartão da academia, frente', 'Academy card, front'),
                                          ('Academia Grace Mind/cartao-agm-verso 2.pdf', 'Cartão da academia, verso', 'Academy card, back'),
                                          ('Academia Grace Mind/cartao-gracinda-frente 2.pdf', 'Cartão da direção, frente', 'Director\'s card, front'),
                                          ('Academia Grace Mind/cartao-gracinda-verso 1.pdf', 'Cartão da direção, verso', 'Director\'s card, back')], 'print'))),
      closing('Os materiais usam o azul e o roxo do logo, com muito branco à volta. O cartão da direção tem uma linha própria, em azul-escuro e dourado, para se distinguir do da academia.',
              'The materials use the blue and purple from the logo, with plenty of white around it. The director\'s card has its own line, in dark blue and gold, to stand apart from the academy card.')])

s = 'dunamis'
DN = 'Dunamis'
work(s, 'social', 'Dunamis', 'Dunamis: posts e materiais', 'Dunamis: posts and print',
     'Posts, stories, flyers e autocolantes para o ministério Dunamis e para o devocional Acendalha, sobre o logo que já tinham.',
     'Posts, stories, flyers and stickers for the Dunamis ministry and the Acendalha devotional, built on the logo they already had.',
     img(s, f'{DN}/dunamis total.png', 'cover', 1280),
     [('cover', dict(image=img(s, f'{DN}/destaques/Instagram story - 2.png', 'cover-story', 1080), **T('Ministério · redes sociais e materiais', 'Ministry · social media and print', 'eyebrow'))),
      brief('O Dunamis já tinha logo. Precisava de presença regular nas redes: o devocional da manhã, anúncios de eventos, testemunhos, datas comemorativas, e materiais impressos como flyers, autocolantes e certificados.',
            'Dunamis already had a logo. It needed a steady presence on social media: the morning devotional, event announcements, testimonies, special dates, and print such as flyers, stickers and certificates.',
            'Muitos tipos de peça, para publicar com frequência, sem cada uma parecer de uma página diferente.',
            'Many kinds of pieces, published often, without each one looking like it came from a different page.'),
      ('posts', dict(images=images(s, [(first(f'{DN}/Devocional matinal/Instagram post 2'), 'Devocional da manhã', 'Morning devotional'),
                                        (first(f'{DN}/Devocional matinal/Instagram post 3'), 'Devocional da manhã', 'Morning devotional'),
                                        (first(f'{DN}/Devocional matinal/Instagram post 5'), 'Devocional da manhã', 'Morning devotional'),
                                        (first(f'{DN}/Anuncio'), 'Anúncio', 'Announcement'),
                                        (first(f'{DN}/Eventos'), 'Evento', 'Event'),
                                        (first(f'{DN}/Testemunhos'), 'Testemunho', 'Testimony')], 'post', 1080))),
      ('mockups', dict(images=images(s, [(first(f'{DN}/Flayers'), 'Flyer', 'Flyer'),
                                          (f'{DN}/Autocolante/Autocolante 1.png', 'Autocolante', 'Sticker'),
                                          (f'{DN}/Certificado/Certificado de Entrega.pdf', 'Certificado', 'Certificate'),
                                          (f'{DN}/destaques/Instagram story - 1.png', 'Destaque do Instagram', 'Instagram highlight')], 'print'))),
      closing('Uma linha visual com fundo claro, fotografia e o laranja do Acendalha, que se repete do devocional da manhã aos flyers. Cada tipo de peça tem a sua estrutura, por isso dá para publicar com frequência sem desenhar tudo de novo.',
              'A visual line with light backgrounds, photography and the Acendalha orange, repeated from the morning devotional to the flyers. Each kind of piece has its own structure, so it can be published often without redesigning everything.')])

s = 'na-mesa'
work(s, 'social', 'Na Mesa', 'Na Mesa: posts e materiais', 'Na Mesa: posts and print',
     'Posts, stories e capas para o Na Mesa, de comida angolana, sobre o logo que já existia: fundos fortes em vermelho, amarelo e verde.',
     'Posts, stories and covers for Na Mesa, an Angolan food business, built on the existing logo: bold red, yellow and green backgrounds.',
     img(s, 'Na Mesa/Yellow - Cover background.png', 'cover', 1400),
     [('cover', dict(image=img(s, 'Na Mesa/Post/Frame 3.png', 'cover-post', 1080), **T('Restauração · redes sociais e materiais', 'Food · social media and print', 'eyebrow'))),
      brief('O Na Mesa já tinha logo. Pediu posts para mostrar os pratos e as bebidas, stories e capas para as redes sociais.',
            'Na Mesa already had a logo. It asked for posts to show the dishes and drinks, plus stories and covers for its social media.',
            'Fotografias de comida competem facilmente com o texto. As peças tinham de abrir o apetite e continuar a ler-se num ecrã pequeno.',
            'Food photos easily compete with text. The pieces had to whet the appetite and still read on a small screen.'),
      ('posts', dict(images=images(s, [('Na Mesa/Post/Frame 3.png', 'O sabor de casa', 'The taste of home'), ('Na Mesa/Post/Frame 7.png', 'Promoção', 'Promotion'),
                                        ('Na Mesa/Fixed/Yellow post 0.png', 'Bebidas', 'Drinks'), ('Na Mesa/Post/Frame 2.png', 'Prato', 'Dish'),
                                        ('Na Mesa/Post/Frame 4.png', 'Prato', 'Dish'), ('Na Mesa/Fixed/Red post 0.png', 'Post fixo', 'Pinned post')], 'post', 1080))),
      ('mockups', dict(images=images(s, [('Na Mesa/Yellow - Cover background.png', 'Capa, amarelo', 'Cover, yellow'),
                                          ('Na Mesa/Green - Cover background.png', 'Capa, verde', 'Cover, green'),
                                          ('Na Mesa/Post/Story Instagram 1.png', 'Story', 'Story')], 'print'))),
      closing('Três cores fortes (vermelho, amarelo e verde) servem de fundo a pratos recortados e a títulos grandes. A grelha alterna as cores, e as capas seguem o mesmo sistema.',
              'Three bold colours (red, yellow and green) sit behind cut-out dishes and big headlines. The grid alternates the colours, and the covers follow the same system.')])


# ---------- SQL ----------
def q(value) -> str:
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    assert '$rp$' not in text
    return f'$rp${text}$rp$'


def main() -> None:
    order = {'identity': 10, 'logo_redraw': 40, 'logo': 50, 'rebrand': 60, 'social': 70}
    print('begin;')
    for index, w in enumerate(WORKS):
        print(f"delete from public.design_works where slug = {q(w['slug'])};")
        print('insert into public.design_works (slug, kind, title, title_pt, client_name, summary, summary_pt, cover_url, is_published, sort_order) values '
              f"({q(w['slug'])}, {q(w['kind'])}, {q(w['title'])}, {q(w['title_pt'])}, {q(w['client'])}, {q(w['summary'])}, {q(w['summary_pt'])}, {q(w['cover'])}, true, {order[w['kind']] + index});")
        for position, (block_type, data) in enumerate(w['blocks']):
            print('insert into public.design_work_blocks (work_id, type, position, data) '
                  f"select id, {q(block_type)}, {position}, {q(data)}::jsonb from public.design_works where slug = {q(w['slug'])};")
    print('commit;')
    print(f'-- {len(WORKS)} works', file=sys.stderr)


if __name__ == '__main__':
    main()
