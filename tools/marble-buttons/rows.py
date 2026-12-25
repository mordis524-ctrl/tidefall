import sys,glob
sys.path.insert(0,'/home/claude/w2')
from PIL import Image,ImageDraw,ImageFont
from disc import disc
m='/home/claude/w2/out/large/';r='/home/claude/mb/tools/marble-buttons/large/'
S={'Warrior':(r,'cleave:Cleave spin:Spin jump:Jump warcry:War_Cry dodge:Dodge'),'Mage':(m,'firebolt:Firebolt frostnova:Frost_Nova arcstep:Arc_Step stormfall:Stormfall'),
'Rogue':(m,'twinstrike:Twin_Strike venomcloud:Venom_Cloud shadowstep:Shadowstep nightfall:Nightfall'),'Ranger':(m,'piercingshot:Piercing_Shot arrowrain:Arrow_Rain quickstep:Quickstep starvolley:Star_Volley'),
'Summoner':(m,'briarlash:Briar_Lash packsignal:Pack_Signal guardianbond:Guardian_Bond wildheartbloom:Wildheart_Bloom'),'Necromancer':(m,'raiseskeleton:Raise_Skeleton bonerush:Bone_Rush bonearmor:Bone_Armor armyofthedead:Army_of_the_Dead')}
F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold.' in f or 'LiberationSans-Bold.' in f][0];f=lambda s:ImageFont.truetype(F,s)
def sheet(names,out,big=290):
    n=max(len(S[k][1].split()) for k in names);w=max(60+n*(big+20),220+n*84);h=len(names)*(big+115)+70+len(names)*84+30
    im=Image.new('RGB',(w,h),(24,26,38));d=ImageDraw.Draw(im);y=20
    for k in names:
        p,b=S[k];d.text((30,y),k,font=f(34),fill=(240,232,255));y+=50
        for i,q in enumerate(b.split()):
            a,t=q.split(':');im0=disc(Image.open(p+a+'.png'),big);im.paste(im0,(30+i*(big+20),y),im0);d.text((30+big//2+i*(big+20),y+big+10),t.replace('_',' '),font=f(24),fill=(205,198,225),anchor='mt')
            if p==m:Image.open(p+a+'.png').convert('RGB').resize((256,256),1).save(f'/home/claude/w2/out/buttons/{a}.webp',quality=90,method=6)
        y+=big+65
    d.text((30,y+5),'Real button size (64 px)',font=f(28),fill=(240,232,255));y+=60
    for k in names:
        p,b=S[k];d.text((30,y+20),k,font=f(22),fill=(205,198,225))
        for i,q in enumerate(b.split()):im0=disc(Image.open(p+q.split(':')[0]+'.png'),64);im.paste(im0,(205+i*84,y),im0)
        y+=84
    im.save(out)
if __name__=='__main__':sheet(sys.argv[2].split(','),sys.argv[1],int(sys.argv[3]) if len(sys.argv)>3 else 290)
