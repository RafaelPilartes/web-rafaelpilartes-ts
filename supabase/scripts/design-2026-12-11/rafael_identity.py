"""First real design case: Rafael's own identity (round 3, 2026-12-11).

Source: ~/Pictures/content-studio/brands/rafael/brand (brand.md, decisions.md,
logo/, fonts/, brand-guidelines/, templates/posts). Assets were copied to
public/images/design/rafael-pilartes and public/fonts/brand.

Prints the SQL that creates the work and its blocks:
    python3 rafael_identity.py > /tmp/rafael_identity.sql
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
ASSETS = '/images/design/rafael-pilartes'
LOGO_DIR = ROOT / 'public/images/design/rafael-pilartes/logo'


def construction_svg() -> str:
    """The light logo on a padded viewBox with its construction lines in <g data-guide>."""
    src = (LOGO_DIR / 'logo-on-light.svg').read_text()
    inner = re.sub(r'^<svg[^>]*>|</svg>\s*$', '', src.strip())
    slope = 11.0 / 19.6  # the diagonal cut shared by the r and the l stems
    cut_r = (-15, 28.9 + slope * 20, 45, 17.9 - slope * 20.4)
    cut_l = (284, 11 + slope * 20.4, 344, -slope * 20)
    # The block leans 10 units across for every 24.68 up.
    lean = 10 / 24.68
    block_a = (49.1 - lean * 17.42, 60, 59.1 + lean * 12.9, 5)
    block_b = (29.1 - lean * 17.42, 60, 39.1 + lean * 12.9, 5)
    lines = [
        (-20, 74, 350, 74),        # baseline
        (-20, 17.9, 350, 17.9),    # x-height
        (-20, 0, 350, 0),          # ascender (top of the l)
        (-20, 42.58, 70, 42.58),   # foot of the block
        cut_r, cut_l, block_a, block_b,
    ]
    guide = ''.join(
        f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}"/>' for x1, y1, x2, y2 in lines
    )
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -22 378 150">'
        f'<g data-guide="" stroke="#C22A3A">{guide}</g>{inner}</svg>'
    )


def cut_svg() -> str:
    """The cut as a graphic element: a fading row of blocks, a large block and list markers."""
    row = ''.join(
        f'<polygon fill="#C22A3A" fill-opacity="{1 - i * 0.12:.2f}" '
        f'points="{20 + i * 44},96 {48 + i * 44},96 {68 + i * 44},40 {40 + i * 44},40"/>'
        for i in range(7)
    )
    markers = ''.join(
        f'<polygon fill="#C22A3A" points="20,{150 + i * 34} 30,{150 + i * 34} 36,{134 + i * 34} 26,{134 + i * 34}"/>'
        f'<rect x="48" y="{138 + i * 34}" width="{150 - i * 30}" height="8" rx="4" fill="currentColor" fill-opacity="0.25"/>'
        for i in range(3)
    )
    big = '<polygon fill="#C22A3A" points="236,250 330,250 400,130 306,130"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">{row}{markers}{big}</svg>'


def logo(name: str) -> str:
    return (LOGO_DIR / name).read_text().strip()


WORK = dict(
    slug='identidade-rafael-pilartes',
    kind='identity',
    title='Rafael Pilartes: personal brand',
    title_pt='Rafael Pilartes: marca pessoal',
    client_name='Rafael Pilartes',
    year=2026,
    category='Identidade visual',
    summary='My own identity: a lowercase wordmark where the arm of the r becomes a slanted wine block, and that cut becomes the one graphic element in everything I publish.',
    summary_pt='A minha própria identidade: um logo em minúsculas em que o braço do r passa a ser um bloco inclinado a vinho, e esse corte passa a ser o único elemento gráfico de tudo o que publico.',
    cover_url=f'{ASSETS}/mockups/brand-guidelines.webp',
    is_published=True,
    sort_order=0,
)

BLOCKS = [
    ('cover', dict(
        eyebrow='Brand identity · 2026', eyebrow_pt='Identidade visual · 2026',
        lead='The brand behind my work as a developer: a name on one line, a wine cut, and short rules for everything I publish.',
        lead_pt='A marca do meu trabalho como dev: o nome numa linha, um corte a vinho e regras curtas para tudo o que publico.',
        logo_svg=logo('logo-on-dark.svg'),
    )),
    ('brief', dict(
        brief="I needed a brand for my work as a developer, one that holds up on the site, on LinkedIn, on Instagram and in videos. My old logo came from a drawing that looked like a T and a C (inspired by Chelsea) and, turned around, like an R. It no longer said anything about what I do.\n\nI wanted something modern and sophisticated, that hints at code without being a code cliché, and that is clearly mine.",
        brief_pt='Precisava de uma marca para o meu trabalho como dev, que aguentasse o site, o LinkedIn, o Instagram e os vídeos. O logo antigo vinha de um desenho que parecia um T e um C (inspirado no Chelsea) e que, virado, parecia um R. Já não dizia nada sobre o que faço.\n\nQueria algo moderno e sofisticado, que lembrasse código sem ser um cliché de código, e que fosse claramente meu.',
        challenge='The name had to fit on one line: two equal lines look like someone typed it in Word and hit Enter. The logo had to work small in the site header without forcing a big icon next to it. And it had to give me one graphic element that could carry posts, video covers and slides for months without wearing out.',
        challenge_pt='O nome tinha de caber numa linha: duas linhas iguais parecem alguém a escrever no Word e a carregar no Enter. O logo tinha de funcionar pequeno no cabeçalho do site, sem obrigar a pôr um ícone grande ao lado. E tinha de me dar um elemento gráfico que aguentasse posts, capas de vídeo e slides durante meses sem cansar.',
        deliverables='Logo and variations\nIcon and favicon\nColour palette\nTypography\nGraphic element (the cut)\nPost and reel cover templates\nBrand guidelines',
        deliverables_pt='Logo e variações\nÍcone e favicon\nPaleta\nTipografia\nElemento gráfico (o corte)\nModelos de posts e capas de reels\nGuia de marca',
    )),
    ('before_after', dict(
        before=f'{ASSETS}/logo/old-logo-retired.svg', after=f'{ASSETS}/logo/logo-on-light.svg',
        background='#FFFFFF',
        caption='The retired logo and the new one at the same scale. Drag the divider, or use the arrow keys.',
        caption_pt='O logo antigo e o novo, à mesma escala. Arrasta a divisória ou usa as setas do teclado.',
    )),
    ('construction', dict(
        svg=construction_svg(),
        notes='"rafael" in heavy lowercase, drawn from Poppins ExtraBold. The arm of the r is gone and a slanted wine block takes its place. The stems of the r and the l end in the same diagonal cut, so the name opens and closes with the same gesture.\n\n"pilartes" sits small in JetBrains Mono, under the right side: the surname goes in another typeface, like in the old logo, and the name stays on a single line.',
        notes_pt='"rafael" em minúsculas pesadas, desenhado a partir do Poppins ExtraBold. O braço do r sai e no lugar dele entra um bloco inclinado a vinho. As hastes do r e do l acabam com o mesmo corte diagonal, por isso o nome abre e fecha com o mesmo gesto.\n\n"pilartes" vai pequeno, em JetBrains Mono, por baixo do lado direito: o apelido fica noutra fonte, como no logo antigo, e o nome continua numa linha só.',
    )),
    ('rejected', dict(
        intro='I tested more than a dozen routes before this one. These five came closest, and this is why they fell.',
        intro_pt='Testei mais de uma dúzia de rotas antes desta. Estas cinco foram as que chegaram mais perto, e foi por isto que caíram.',
        items=[
            dict(image=f'{ASSETS}/rejected-monogram-stacked.png', name='Monogram, stacked', name_pt='Monograma empilhado',
                 reason='Generic, and two equal lines look like the name was typed in Word with an Enter in the middle.',
                 reason_pt='Genérico, e duas linhas iguais parecem o nome escrito no Word com um Enter a meio.'),
            dict(image=f'{ASSETS}/rejected-pixel-r-stacked.png', name='Pixel R, stacked', name_pt='R em píxeis, empilhado',
                 reason='Pixels are the most obvious way to say "code". Generic, and stacked again.',
                 reason_pt='Píxeis são a forma mais óbvia de dizer "código". Genérico, e outra vez empilhado.'),
            dict(image=f'{ASSETS}/rejected-repo-path.png', name='Repo path', name_pt='Caminho de repositório',
                 reason='It reads as code, but it is only text and a slash. Anyone would write it the same way.',
                 reason_pt='Lê-se como código, mas é só texto e uma barra. Qualquer pessoa o escreveria igual.'),
            dict(image=f'{ASSETS}/rejected-one-line.png', name='One line', name_pt='Linha contínua',
                 reason='Nice as a drawing, but it was not me.',
                 reason_pt='Bonito como desenho, mas não era eu.'),
            dict(image=f'{ASSETS}/rejected-cut-caps.png', name='Cut caps', name_pt='Maiúsculas cortadas',
                 reason='It had the cut, but in capitals it felt heavy and distant. The cut stayed; the capitals did not.',
                 reason_pt='Tinha o corte, mas em maiúsculas ficava pesado e distante. O corte ficou; as maiúsculas não.'),
        ],
    )),
    ('variations', dict(
        intro='Cream on dark, ink on light. The block is always wine; on a wine background it turns black. For headers there is a short version without the surname, never below 24 px tall.',
        intro_pt='Creme sobre escuro, tinta sobre claro. O bloco é sempre vinho; em fundo vinho passa a preto. Para cabeçalhos há uma versão curta, sem o apelido, nunca abaixo de 24 px de altura.',
        items=[
            dict(image=f'{ASSETS}/logo/logo-on-dark.svg', label='On dark', label_pt='Sobre escuro', background='#0A0B13'),
            dict(image=f'{ASSETS}/logo/logo-on-light.svg', label='On light', label_pt='Sobre claro', background='#FFFFFF'),
            dict(image=f'{ASSETS}/logo/logo-on-wine.svg', label='On wine', label_pt='Sobre vinho', background='#C22A3A'),
            dict(image=f'{ASSETS}/logo/wordmark-on-dark.svg', label='Short, for headers', label_pt='Curta, para cabeçalhos', background='#14151F'),
        ],
    )),
    ('icon', dict(
        image=f'{ASSETS}/logo/icon-wine.svg', sizes='16, 24, 32, 48, 64, 96', min_size='16', background='#14151F',
        note='The r on its own, for profile pictures and favicons, where the name does not fit. It still reads at 16 px.',
        note_pt='O r sozinho, para fotos de perfil e favicons, onde o nome não cabe. Continua a ler-se aos 16 px.',
    )),
    ('color', dict(
        intro='Nine colours, each with one job. Wine is the accent; green only shows up when something worked.',
        intro_pt='Nove cores, cada uma com um trabalho. O vinho é o acento; o verde só aparece quando alguma coisa funcionou.',
        colors=[
            dict(hex='#0A0B13', name='Black', name_pt='Preto', role='Dark backgrounds', role_pt='Fundos escuros'),
            dict(hex='#14151F', name='Surface', name_pt='Superfície', role='Cards and windows on dark', role_pt='Cartões e janelas sobre escuro'),
            dict(hex='#FFFFFF', name='White', name_pt='Branco', role='Every light background', role_pt='Todos os fundos claros'),
            dict(hex='#F4EFEA', name='Cream', name_pt='Creme', role='Text on dark only', role_pt='Só texto sobre escuro'),
            dict(hex='#C22A3A', name='Wine', name_pt='Vinho', role='Blocks, buttons, the logo block', role_pt='Blocos, botões, o bloco do logo'),
            dict(hex='#E0495A', name='Light wine', name_pt='Vinho claro', role='Wine text on dark', role_pt='Texto vinho sobre escuro'),
            dict(hex='#6E1422', name='Dark wine', name_pt='Vinho escuro', role='Gradients and glows', role_pt='Gradientes e brilhos'),
            dict(hex='#4FBF8B', name='Green', name_pt='Verde', role='Only "worked / live / passed"', role_pt='Só "funcionou / no ar / passou"'),
            dict(hex='#C9A24B', name='Gold', name_pt='Dourado', role='Rare detail, one per piece at most', role_pt='Detalhe raro, no máximo um por peça'),
        ],
    )),
    ('typography', dict(
        intro='Two families do the everyday work; two more only appear in one place each.',
        intro_pt='Duas famílias fazem o trabalho do dia a dia; outras duas só aparecem num sítio cada.',
        faces=[
            dict(family='Poppins', weights='300, 400, 600, 800', role='Titles and body text', role_pt='Títulos e texto',
                 sample='From problem to product, without losing the detail.', sample_pt='Do problema ao produto, sem perder o detalhe.'),
            dict(family='JetBrains Mono', weights='400, 500, 700', role='Code, labels and the surname in the logo', role_pt='Código, etiquetas e o apelido no logo',
                 sample='const rafael = { open: true }', sample_pt='const rafael = { open: true }'),
            dict(family='Anton', font_url='/fonts/brand/anton-latin-400-normal.woff2', weights='400', role='Cover headlines only', role_pt='Só títulos de capa',
                 sample='3 CHANGES. 3× FASTER.', sample_pt='3 MUDANÇAS. 3× MAIS RÁPIDO.'),
            dict(family='Instrument Serif', font_url='/fonts/brand/instrument-serif-latin-400-italic.woff2', style='italic', weights='400',
                 role='Only the keyword in video captions', role_pt='Só a palavra-chave nas legendas dos vídeos',
                 sample='the word that matters', sample_pt='a palavra que importa'),
        ],
    )),
    ('graphic', dict(
        title='The cut', title_pt='O corte',
        text='The slanted block from the logo is the one graphic element. It highlights a word, marks a list or fills a background, always in wine and always at the same lean as the block in the logo.',
        text_pt='O bloco inclinado do logo é o único elemento gráfico. Sublinha uma palavra, marca uma lista ou preenche um fundo, sempre a vinho e sempre com a mesma inclinação do bloco do logo.',
        svg=cut_svg(),
    )),
    ('mockups', dict(
        intro='Where the brand already lives: the guidelines, reel covers in both tones and the reel closing.',
        intro_pt='Onde a marca já vive: o guia de marca, capas de reels nos dois tons e o fecho dos reels.',
        images=[
            dict(url=f'{ASSETS}/mockups/brand-guidelines.webp', caption='Brand guidelines, nine pages', caption_pt='Guia de marca, nove páginas'),
            dict(url=f'{ASSETS}/mockups/reel-cover-light.webp', caption='Reel cover, light tone', caption_pt='Capa de reel, tom claro'),
            dict(url=f'{ASSETS}/mockups/reel-cover-dark.webp', caption='Reel cover, dark tone', caption_pt='Capa de reel, tom escuro'),
            dict(url=f'{ASSETS}/mockups/reel-closing.webp', caption='Reel closing', caption_pt='Fecho de reel'),
        ],
    )),
    ('posts', dict(
        intro='Post templates for Instagram and LinkedIn. The grid alternates dark and light, piece by piece.',
        intro_pt='Os modelos de posts para o Instagram e o LinkedIn. A grelha alterna escuro e claro, peça a peça.',
        images=[
            dict(url=f'{ASSETS}/posts/authority-cover.webp', caption='Authority', caption_pt='Autoridade'),
            dict(url=f'{ASSETS}/posts/concept-light.webp', caption='Illustrated concept', caption_pt='Conceito ilustrado'),
            dict(url=f'{ASSETS}/posts/explainer-slide.webp', caption='Technical explainer', caption_pt='Explicação técnica'),
            dict(url=f'{ASSETS}/posts/poster-light.webp', caption='Poster', caption_pt='Poster'),
            dict(url=f'{ASSETS}/posts/list-cover.webp', caption='List cover', caption_pt='Capa de lista'),
            dict(url=f'{ASSETS}/posts/tip-floating-icons.webp', caption='Tip with floating icons', caption_pt='Dica com ícones a voar'),
        ],
    )),
    ('closing', dict(
        result='A brand that fits in a 16 px favicon and holds a ten-slide carousel. It is on this site, on LinkedIn, on Instagram and in every reel.',
        result_pt='Uma marca que cabe num favicon de 16 px e aguenta um carrossel de dez slides. Está neste site, no LinkedIn, no Instagram e em cada reel.',
    )),
]


def q(value) -> str:
    """Dollar-quoted SQL literal (the content never contains the tag)."""
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    assert '$rp$' not in text
    return f'$rp${text}$rp$'


def main() -> None:
    cols = ', '.join(WORK)
    vals = ', '.join('true' if v is True else str(v) if isinstance(v, int) else q(v) for v in WORK.values())
    print('begin;')
    print(f"delete from public.design_works where slug = {q(WORK['slug'])};")
    print(f'insert into public.design_works ({cols}) values ({vals});')
    for position, (block_type, data) in enumerate(BLOCKS):
        print(
            'insert into public.design_work_blocks (work_id, type, position, data) '
            f"select id, {q(block_type)}, {position}, {q(data)}::jsonb from public.design_works where slug = {q(WORK['slug'])};"
        )
    print('commit;')


if __name__ == '__main__':
    main()
