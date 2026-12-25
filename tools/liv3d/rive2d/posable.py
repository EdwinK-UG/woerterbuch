# A figure file whose arms the player can lead (since k176): the bones get names (body, head, arms, hands), and the resting
# hands become loosely closed ones (the figure's own closed hand), so that they can hold a pen, a card or a handlebar.
#   python3 posable.py in.riv out.riv
import io, math, struct, sys
from PIL import Image
from rivlib import parse
b = open(sys.argv[1], 'rb').read(); O = parse(b)
P = lambda o: {k: v for k, ty, v, *_ in o[1]}
def vu(n):
    out = b''
    while True:
        c = n & 127; n >>= 7
        if n: out += bytes([c | 128])
        else: return out + bytes([c])
NAMES = ['pelvis', 'torso', 'head', 'uarmR', 'larmR', 'handR', 'larmR_s', 'uarmR_s', 'uarmL', 'larmL', 'handL', 'larmL_s', 'uarmL_s']
bones = [o for o in O if o[0] in (40, 41)][:len(NAMES)]; edits = []       # (from, to, bytes)
for o, n in zip(bones, NAMES): assert 4 not in P(o); e = o[3] - 1; assert b[e] == 0; edits.append((e, e, vu(4) + vu(len(n)) + n.encode()))
# the pictures: asset (105) followed by its bytes (106); images (100) name their asset and centre
assets = []; 
for i, o in enumerate(O):
    if o[0] == 105: assets.append((P(o)[203].decode().split(' ')[-1], O[i + 1]))
at = {}
for o in O:
    if o[0] == 100: p = P(o); at[assets[p[206]][0]] = (p[13], p[14])
pics = {n: Image.open(io.BytesIO(P(o)[212])).convert('RGBA') for n, o in assets}; ob = dict(assets)
rel = [P(o) for o in bones]
def wrist(s):      # the wrist's place and the hand's direction at rest
    i = 3 if s == 'R' else 8; t = rel[1]; a = t[15]; x, y = t[90], t[91]
    u = rel[i]; q = (u[90], u[91]); x, y = x + q[0] * math.cos(a) - q[1] * math.sin(a), y + q[0] * math.sin(a) + q[1] * math.cos(a); a += u[15]
    for k in (i, i + 1): x += rel[k][89] * math.cos(a); y += rel[k][89] * math.sin(a); a += rel[k + 1][15]
    return x, y, a
# what the resting hands used to cover: small see-through holes in the clothes are closed with the colours round them
import numpy as np
from PIL import ImageDraw
def filled(im):
    a = np.array(im).astype(float); m = Image.fromarray(np.where(a[..., 3] < 200, 0, 255).astype('uint8')); big = Image.new('L', (m.width + 2, m.height + 2), 0); big.paste(m, (1, 1)); ImageDraw.floodfill(big, (0, 0), 128)
    hole = np.array(big)[1:-1, 1:-1] == 0; n = int(hole.sum())
    if not n or n > 0.06 * hole.size: return None, n
    g = np.pad(hole, 2); near = np.zeros_like(hole)
    for dy in range(-2, 3):
        for dx in range(-2, 3): near |= g[2 + dy:g.shape[0] - 2 + dy, 2 + dx:g.shape[1] - 2 + dx]
    todo = near & (np.arange(hole.shape[1])[None, :] >= 0); inside = np.array(big)[1:-1, 1:-1] != 128; todo &= inside; known = (~todo) & (a[..., 3] > 240); rgb = a[..., :3] * known[..., None]
    while (todo & ~known).any():
        k = np.pad(known.astype(float), 1); c = np.pad(rgb, ((1, 1), (1, 1), (0, 0))); H, W = known.shape; w = sum(k[1 + y:H + 1 + y, 1 + x:W + 1 + x] for y in (-1, 0, 1) for x in (-1, 0, 1)); q = sum(c[1 + y:H + 1 + y, 1 + x:W + 1 + x] for y in (-1, 0, 1) for x in (-1, 0, 1))
        new = todo & ~known & (w > 0)
        if not new.any(): break
        rgb[new] = q[new] / w[new][:, None]; known = known | new
    done = todo & known; a[..., :3][done] = rgb[done]; a[..., 3][done] = 255; return Image.fromarray(a.round().astype('uint8')), n
# a notch in the edge that the resting hands covered: (figure's file, picture) → its corners as shares of the picture
NOTCH = {('a04', 'pelvis'): [(.47, .012), (.735, .045), (.75, .13), (.57, .13)]}
for (who, n), pts in NOTCH.items():
    if who not in sys.argv[1]: continue
    im = pics[n]; m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x * im.width, y * im.height) for x, y in pts], fill=255); col = im.getpixel((int(.45 * im.width), int(.14 * im.height)))
    under = Image.new('RGBA', im.size, (0, 0, 0, 0)); under.paste(col[:3] + (255,), (0, 0), m); under.alpha_composite(im); pics[n] = under; CLOSED = {n}
for n in list(pics):
    if n.split('_')[0] in ('pelvis', 'torso', 'ulegR', 'ulegL'):
        im, k = filled(pics[n]); im = im or (pics[n] if n in globals().get('CLOSED', ()) else None)
        if im:
            f = io.BytesIO(); im.save(f, 'WEBP', quality=92); data = f.getvalue(); o = ob[n]; _, ty, v, q, v0, e = [p for p in o[1] if p[0] == 212][0]; edits.append((v0, e, vu(len(data)) + data)); print('closed', n, k)
src = pics['handR_pick']; sx, sy = at['handR_pick']; wr = wrist('R')
for s in 'RL':
    n = 'hand' + s; old = pics[n]; w = wrist(s); cx, cy = at[n]; S = 4
    new = Image.new('RGBA', (old.width * S, old.height * S), (0, 0, 0, 0)); big = src.resize((src.width * S, src.height * S), Image.LANCZOS)
    da = w[2] - wr[2]; ox, oy = sx - wr[0], sy - wr[1]; px, py = w[0] + ox * math.cos(da) - oy * math.sin(da), w[1] + ox * math.sin(da) + oy * math.cos(da)
    big = big.rotate(-math.degrees(da), expand=True, resample=Image.BICUBIC)
    new.alpha_composite(big, (max(0, round((px - cx + old.width / 2) * S - big.width / 2)), max(0, round((py - cy + old.height / 2) * S - big.height / 2)))) if True else None
    new = new.resize(old.size, Image.LANCZOS); f = io.BytesIO(); new.save(f, 'WEBP', quality=92); data = f.getvalue()
    o = ob[n]; k, ty, v, q, v0, e = [p for p in o[1] if p[0] == 212][0]; edits.append((v0, e, vu(len(data)) + data))
out = b; 
for x, y, z in sorted(edits, reverse=True): out = out[:x] + z + out[y:]
open(sys.argv[2], 'wb').write(out); print(sys.argv[2], len(b), len(out), {s: [round(q, 2) for q in wrist(s)] for s in 'RL'})
