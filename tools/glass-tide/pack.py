# GLASS TIDE art: crops tools/glass-tide/pond.py's pictures from /tmp/glasstide into assets/art/glassTide/.
import os
from PIL import Image
src, out = '/tmp/glasstide/', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/art/glassTide/')
Image.open(src + 'pond.png').convert('RGB').save(out + 'pond.jpg', quality=88)
for name, width in dict(hero=860, weapon=640, a=300, b=300, c=300, d=300).items():
    im = Image.open(src + name + '.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(out + f'pad-{name}.webp', quality=88, method=6); print(name, im.size)
