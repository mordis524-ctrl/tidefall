from PIL import Image,ImageDraw
def disc(im,s,k=4):
    im=im.convert('RGB').resize((s,s),Image.LANCZOS);m=Image.new('L',(s*k,s*k));ImageDraw.Draw(m).ellipse((0,0,s*k-1,s*k-1),fill=255);im.putalpha(m.resize((s,s),Image.LANCZOS));return im
