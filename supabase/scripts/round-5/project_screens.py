"""Round 5: back screens for the home project folders (real app/site captures).

Sources: images embedded in the cover SVGs (~/Pictures/designs-ui-ux/*_cover.svg,
extracted to FRAMES), live/local captures in docs/reports/round-5, and the Dossier
demo-data captures from task 4. Output: public/images/projects/screens/*.webp (1280x720).
Run: <venv with Pillow>/python -I project_screens.py FRAMES_DIR
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
FRAMES = Path(sys.argv[1])
REPORTS = ROOT / 'docs/reports'
OUT = ROOT / 'public/images/projects/screens'
W, H = 1280, 720
BG = (10, 11, 19)


def canvas() -> Image.Image:
    base = Image.new('RGB', (W, H), BG)
    glow = Image.new('RGB', (W, H), BG)
    ImageDraw.Draw(glow).ellipse((W * 0.15, H * 0.35, W * 0.85, H * 1.4), fill=(110, 20, 34))
    return Image.blend(base, glow.filter(ImageFilter.GaussianBlur(160)), 0.55)


def rounded(im: Image.Image, radius: int) -> Image.Image:
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *im.size), radius, fill=255)
    out = im.convert('RGBA')
    out.putalpha(mask)
    return out


def paste_shadow(base: Image.Image, im: Image.Image, xy: tuple[int, int]) -> None:
    shadow = Image.new('RGBA', (im.width + 80, im.height + 80), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 150), (40, 50, 40 + im.width, 50 + im.height), im.split()[-1])
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    base.paste(shadow, (xy[0] - 40, xy[1] - 40), shadow)
    base.paste(im, xy, im)


def top_crop(path: Path, ratio: float = W / H) -> Image.Image:
    """Full-bleed: top of a page/screen, cropped to 16:9."""
    im = Image.open(path).convert('RGB')
    h = min(im.height, round(im.width / ratio))
    w = round(h * ratio)
    x = (im.width - w) // 2
    return im.crop((x, 0, x + w, h)).resize((W, H), Image.LANCZOS)


def phones(paths: list[Path]) -> Image.Image:
    base = canvas().convert('RGBA')
    ph = 620
    shots = [rounded(Image.open(p).convert('RGB').resize((round(ph * 739 / 1600), ph), Image.LANCZOS), 34) for p in paths]
    gap = 46
    total = sum(s.width for s in shots) + gap * (len(shots) - 1)
    x = (W - total) // 2
    for i, s in enumerate(shots):
        y = (H - ph) // 2 + (0 if i == 1 else 24)
        paste_shadow(base, s, (x, y))
        x += s.width + gap
    return base.convert('RGB')


def browser(path: Path) -> Image.Image:
    """A long page shown in a browser window on the dark canvas."""
    base = canvas().convert('RGBA')
    win_w = 1040
    page = Image.open(path).convert('RGB')
    page = page.resize((win_w, round(page.height * win_w / page.width)), Image.LANCZOS)
    win_h = min(640, page.height + 34)  # wide captures get a shorter window, never empty space
    page = page.crop((0, 0, win_w, win_h - 34))
    win = Image.new('RGB', (win_w, win_h), (28, 30, 40))
    d = ImageDraw.Draw(win)
    for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        d.ellipse((16 + i * 20, 12, 28 + i * 20, 24), fill=c)
    win.paste(page, (0, 34))
    paste_shadow(base, rounded(win, 14), ((W - win_w) // 2, (H - win_h) // 2 + 20))
    return base.convert('RGB')


JOBS = {
    'kandengue-1': lambda: phones([FRAMES / 'kandengue-4.png', FRAMES / 'kandengue-6.png', FRAMES / 'kandengue-0.png']),
    'kandengue-2': lambda: phones([FRAMES / 'kandengue-3.png', FRAMES / 'kandengue-5.png', FRAMES / 'kandengue-7.png']),
    'portal-1': lambda: top_crop(FRAMES / 'portal-0.png'),
    'portal-2': lambda: browser(FRAMES / 'portal-1.png'),
    'dossier-1': lambda: browser(REPORTS / '2026-12-10-task4/dossier-home.png'),
    'dossier-2': lambda: top_crop(REPORTS / '2026-12-10-task4/dossier-empresa.png'),
    'academia-1': lambda: browser(REPORTS / 'round-5/academy-top.png'),
    'academia-2': lambda: browser(REPORTS / 'round-5/academy-mid.png'),
    'nalupa-1': lambda: top_crop(FRAMES / 'nalupa-0.png'),
    'nalupa-2': lambda: browser(FRAMES / 'nalupa-1.png'),
    'graceup-1': lambda: top_crop(FRAMES / 'graceup-0.png'),
    'graceup-2': lambda: browser(FRAMES / 'graceup-1.png'),
    'soers-1': lambda: browser(REPORTS / 'round-5/soers-top.png'),
    'soers-2': lambda: browser(REPORTS / 'round-5/soers-mid.png'),
}

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for name, job in JOBS.items():
        job().save(OUT / f'{name}.webp', quality=82, method=6)
        print(name)


def service_frames() -> None:
    """Home 'What I do' mobile preview: three real Kandengue app screens."""
    out = ROOT / 'public/images/services'
    out.mkdir(parents=True, exist_ok=True)
    for i, frame in enumerate(('kandengue-5', 'kandengue-4', 'kandengue-6'), start=1):
        im = Image.open(FRAMES / f'{frame}.png').convert('RGB')
        im.resize((360, round(360 * im.height / im.width)), Image.LANCZOS).save(out / f'kandengue-app-{i}.webp', quality=82, method=6)


if __name__ == '__main__' and '--services' in sys.argv:
    service_frames()
