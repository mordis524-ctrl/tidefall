"""Old Wendell, seated in his boat with a line in the water. In the boat's own metres: bow and gaze toward +z."""
from land import *
from kit import *
import kit
SEAT=(-.12,.164,.30)
def build():
    p=start('wendell')
    with kit.at(*SEAT):
        with kit.at(0,.17,-.16): box((0,0,0),(.62,.34,.46),'wood',.55,.03); box((0,.18,0),(.68,.06,.52),'gold',.6,.02)
        # long coat: broad shoulders, a hem that spreads over the seat
        lathe([(.30,.40,.22),(.36,.46,.42),(.52,.43,.52),(.74,.39,.56),(.94,.37,.60),(1.08,.30,.66),(1.17,.17,.62),(1.20,.10,.4)],'iron',18,wob=.05)
        for a in np.linspace(-2.6,2.6,9): tube([(.45*sin(a),.38,.45*cos(a)),(.40*sin(a),.70,.40*cos(a)),(.35*sin(a),1.0,.35*cos(a))],'iron',.022,4,.72)
        for h in (.60,.78,.96): ball((0,h,.40),.035,'gold',.85,7,5)
        # a knitted scarf, one end over the shoulder
        tube([(.21*sin(a),1.17+.03*sin(a*3),.20*cos(a)) for a in np.linspace(0,tau,16)],'coral',.085,8,.58); tube([(-.14,1.14,-.16),(-.22,.98,-.33),(-.24,.72,-.42)],'coral',[.075,.085,.07],7,.56)
        # legs and boots
        for s in (-1,1): tube([(s*.17,.40,.14),(s*.19,.42,.44),(s*.20,.10,.52)],'teal',[.135,.125,.10],8,.38); ball((s*.20,.07,.60),(.105,.085,.17),'wood',.36,10,6)
        # head, beard, big nose, and a wide straw hat that shades his eyes
        with kit.at(0,1.38,.03,0,1,-.60):
            ball((0,0,0),(.19,.21,.19),'path',.74,14,10); ball((0,-.03,.20),(.05,.055,.055),'coral',.80,9,6)
            for k in range(9):
                a=(k-4)*.27; tube([(.17*sin(a),-.03,.15*cos(a)),(.21*sin(a),-.17,.19*cos(a)+.03),(.13*sin(a),-.36+.05*abs(k-4)*.4,.20*cos(a)+.04)],'plaster',[.06,.075,.02],6,.78)
            for s in (-1,1): tube([(0,-.075,.21),(s*.08,-.10,.215),(s*.15,-.085,.17)],'plaster',[.035,.04,.012],6,.9); ball((s*.075,.05,.165),(.045,.018,.03),'plaster',.85,7,4); ball((s*.19,-.01,0),(.035,.06,.045),'path',.68,7,5)
            with kit.at(0,.115,-.125,0,.82,-.34):
                lathe([(-.03,.50,.40),(.0,.54,.66),(.03,.52,.78),(.07,.33,.68),(.09,.24,.5),(.20,.215,.70),(.27,.17,.8),(.30,.07,.88),(.30,.01,.9)],'gold',24,True,.025); lathe([(-.032,.49,.22),(.05,.23,.18)],'wood',20)
                tube([(.235*sin(a),.115,.235*cos(a)) for a in np.linspace(0,tau,20)],'coral',.035,6,.6)
                for r_ in (.30,.38,.46): tube([(r_*sin(a),.075-.06*(r_-.30)/.16*.8,r_*cos(a)) for a in np.linspace(0,tau,26)],'gold',.009,4,.42)
        # arms and the rod
        for s,h in ((-1,(.02,.66,.50)),(1,(.10,.60,.36))):
            tube([(s*.33,1.02,.02),(s*.42,.78,.16),h],'iron',[.12,.11,.085],8,.58); ball(h,.075,'path',.74,8,6)
        rod=[(.13,.52,.20),(.02,.67,.52),(-.22,1.12,1.25),(-.55,1.52,1.95),(-.95,1.66,2.55)]; tube(rod,'wood',[.03,.028,.022,.016,.01],6,.72); tube([(.10,.58,.33),(.05,.64,.44)],'gold',.042,7,.7)
        tube([rod[-1],(-1.02,.6,2.72),(-1.04,-.12,2.80)],'plaster',.008,3,.98); ball((-1.04,-.13,2.80),(.07,.09,.07),'coral',.7,9,6); ball((-1.04,-.06,2.80),(.05,.05,.05),'plaster',.9,8,5)
    return p
