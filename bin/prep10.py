import sys, os
import numpy as np
from PIL import Image, ImageFilter
S = sys.argv[1]           # survey dir
O = sys.argv[2]           # output img dir
X = sys.argv[3]           # scratch dir for previews
os.makedirs(O, exist_ok=True)
def L(k, n): return Image.open(f'{S}/img-{k}/{n}.png').convert('RGB')
def save(im, name, size=None, q=86):
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(f'{O}/{name}.jpg', quality=q); return im
def sq(im, n):
    w, h = im.size; s = min(w, h); return im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((n, n), Image.LANCZOS)

# Patina, Fig. 4 (stored upside down): Venice (easier), interior (easier), river (harder)
for name, n in [('pt-a', 'x-006-002'), ('pt-b', 'x-006-007'), ('pt-c', 'x-006-017')]:
    save(L('patina', n).rotate(180), name, (200, 200))

# Beyond, Fig. 6 landscape: epochs 0,1,3,5,10,20; row without and with tamper resistance; the clean edit as the painting
save(L('beyond', 'x-016-029'), 'by-in', (240, 240))
for i, n in enumerate(['x-016-030', 'x-016-031', 'x-016-032', 'x-016-033', 'x-016-034', 'x-016-035']): save(L('beyond', n), f'by-a{i}', (240, 240))
for i, n in enumerate(['x-016-022', 'x-016-024', 'x-016-025', 'x-016-026', 'x-016-027', 'x-016-028']): save(L('beyond', n), f'by-b{i}', (240, 240))

# DreamStyler, Fig. 1: the style reference of "a market place"
save(L('dreamstyler', 'x-001-008'), 'ds-ref', (192, 192))

# Interactive Cartoonization, Fig. 9 temple and Fig. 11 abstraction (lower zoom row)
for name, n in [('ct-photo', 'x-007-034'), ('ct-toon', 'x-007-035'), ('ct-pink', 'x-007-037')]: save(L('cartoon', n), name, (640, 360))
ab = L('cartoon', 'x-011-072')
for i, (x0, x1) in enumerate([(2, 460), (470, 928), (938, 1400)]): save(ab.crop((x0, 492, x1, 688)), f'ct-ab{i}', (300, 128))

# WebtoonMe, Fig. 4 (also on the project page): source and final; the webtoon exemplar inset of the source
src = L('webtoonme', 'x-003-014'); out = L('webtoonme', 'x-003-017')
save(src, 'wt-src', (480, 720)); save(out, 'wt-out', (480, 720))
a = np.asarray(src).astype(int); red = (a[:, :, 0] > 170) & (a[:, :, 1] < 90) & (a[:, :, 2] < 90)
ys, xs = np.where(red); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); print('webtoon inset', box, src.size)
src.crop(box).save(f'{O}/wt-ref.jpg', quality=88)

# ReFocus, Fig. 4 "two bananas": SDXL, +Layout, +Best-of-N, Round 1, Round 2
for name, n in [('rf-sdxl', 'x-004-060'), ('rf-layout', 'x-004-055'), ('rf-best', 'x-004-056'), ('rf-r1', 'x-004-057'), ('rf-r2', 'x-004-058')]: save(L('refocus', n), name)

# T2LF, Fig. 1: one view and the depth map (jet colours turned back into a scalar, near = white)
fig = L('t2lf', 'x-001-000')
view = fig.crop((1004, 0, 1615, 606)).resize((360, 360), Image.LANCZOS); save(view, 'lf-view')
dep = np.asarray(fig.crop((3759, 0, 4997, 1238)).resize((360, 360), Image.BILINEAR)).astype(float) / 255
t = np.linspace(0, 1, 256)
jet = np.stack([np.clip(1.5 - np.abs(4 * t - 3), 0, 1), np.clip(1.5 - np.abs(4 * t - 2), 0, 1), np.clip(1.5 - np.abs(4 * t - 1), 0, 1)], 1)
flat = dep.reshape(-1, 3); idx = np.empty(len(flat), int)
for i in range(0, len(flat), 20000): idx[i:i + 20000] = ((flat[i:i + 20000, None, :] - jet[None]) ** 2).sum(2).argmin(1)
d = (idx.reshape(360, 360) / 255.0)
dimg = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)); dimg.save(f'{O}/lf-depth.png')

# Impasto, Fig. 15 cartoon: original, PhotoGuard protected and its difference, +Impasto protected and its difference
f15 = L('tmm', 'x-018-062')
for name, b in [('im-orig', (1309, 51, 1548, 291)), ('im-pg', (1554, 51, 1792, 291)), ('im-pgd', (1794, 51, 2032, 291)), ('im-imp', (2052, 51, 2290, 291)), ('im-impd', (2291, 51, 2528, 291))]:
    save(f15.crop(b), name, (240, 240))

# DiffBlender, Fig. 1: three examples, inputs and the main result
db = L('diffblender', 'x-001-000')
crops = {'jeep': {'in': [(54, 121, 255, 255), (263, 77, 480, 371), (492, 116, 688, 232), (492, 240, 688, 371)], 'out': (51, 421, 534, 798)},
         'rabbit': {'in': [(784, 121, 1214, 410), (1222, 70, 1431, 364)], 'out': (781, 421, 1261, 798)},
         'astro': {'in': [(1516, 116, 1733, 244), (1941, 127, 2158, 247), (1516, 255, 1996, 371)], 'out': (1513, 421, 1996, 798)}}
prev = []
for k, v in crops.items():
    for i, b in enumerate(v['in']):
        im = db.crop(b); im.save(f'{O}/db-{k}-{i}.jpg', quality=88); prev.append(im)
    im = db.crop(v['out']); im.save(f'{O}/db-{k}.jpg', quality=88); prev.append(im)
sheet = Image.new('RGB', (1800, 600), 'white'); x = y = 0
for im in prev:
    im = im.copy(); im.thumbnail((170, 170))
    if x + im.width > 1800: x = 0; y += 180
    sheet.paste(im, (x, y)); x += im.width + 8
sheet.save(f'{X}/db-crops.png')
