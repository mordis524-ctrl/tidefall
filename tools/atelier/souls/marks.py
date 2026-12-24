"""The marks scratched into the souls (js/data/soulFlames.js). x right, y up, about -1..1.
A mark is a list of strokes; a stroke is [(x, y, half width), ...], smoothed. sharp() keeps its corners.
Every stroke becomes a V-shaped cut, so it catches light on one side and shadow on the other."""
from math import sin, cos, pi, tau
def sharp(*p): return ('sharp', list(p))
def soft(*p): return ('soft', list(p))
def spike(x0, y0, x1, y1, w): return sharp((x0, y0, w), (x1, y1, .004))
def dot(x, y, r): return ('dot', (x, y, r))
def ring(x, y, r, w, a=0, b=360, n=22):
    return soft(*[(x + r*cos((a+(b-a)*i/n)*pi/180), y + r*sin((a+(b-a)*i/n)*pi/180), w) for i in range(n+1)])

# a hand reaching up out of a wave
sailor = [
    sharp((-.02,-.52,.17),(-.02,-.2,.2),(0,.02,.25),(.01,.14,.2)),                 # wrist and palm
    soft((-.17,.06,.075),(-.24,.4,.078),(-.27,.7,.03)),
    soft((-.05,.1,.08),(-.07,.55,.08),(-.05,.95,.03)),
    soft((.08,.1,.08),(.13,.5,.08),(.18,.86,.03)),
    soft((.19,.04,.07),(.31,.32,.07),(.4,.6,.028)),
    soft((-.14,-.12,.08),(-.38,.0,.078),(-.56,.24,.028)),                          # thumb
    soft((-.98,-.5,.012),(-.74,-.36,.07),(-.5,-.46,.095),(-.26,-.66,.1),(.02,-.68,.1),(.3,-.5,.1),(.58,-.38,.1),(.82,-.5,.075),(.78,-.68,.045),(.66,-.64,.012)),
    soft((-.62,-.86,.012),(-.32,-.95,.055),(.02,-.93,.07),(.36,-.82,.055),(.6,-.86,.012)),
]
# a ring of spikes around one eye
archer = [soft((-.52,0,.02),(-.27,.22,.06),(0,.31,.075),(.27,.22,.06),(.52,0,.02)),
          soft((-.52,0,.02),(-.27,-.22,.06),(0,-.31,.075),(.27,-.22,.06),(.52,0,.02)), dot(0,0,.17)]
for i in range(10):
    a = tau*i/10 + pi/2; r0, r1 = .57, .98 if i % 5 == 0 else .9
    archer.append(spike(cos(a)*r0, sin(a)*r0, cos(a)*r1, sin(a)*r1, .115))
# a cracked jaw, wide open
skeleton = [soft((-.72,.34,.03),(-.6,.66,.09),(-.3,.84,.105),(0,.88,.11),(.3,.84,.105),(.6,.66,.09),(.72,.34,.03)),
    soft((-.78,.16,.03),(-.74,-.3,.1),(-.48,-.7,.12),(-.17,-.88,.115)),               # lower jaw, left half
    soft((.78,.16,.03),(.74,-.3,.1),(.48,-.7,.12),(.2,-.8,.1)),                       # right half, dropped off the crack
    sharp((.02,-.98,.016),(-.02,-.72,.045),(.1,-.58,.045),(.0,-.4,.04),(.07,-.22,.006))]    # the crack
for x, l, w in [(-.44,.36,.085),(-.15,.3,.075),(.15,.3,.075),(.44,.36,.085)]:
    skeleton.append(spike(x, .74 - abs(x)*.16, x*.92, .74 - abs(x)*.16 - l, w))
for x, l, w in [(-.52,.4,.085),(-.25,.33,.075),(.27,.33,.075),(.52,.4,.085)]:
    y = -.76 + abs(x)*.33
    skeleton.append(spike(x, y, x*.92, y + l, w))
# a claw closed around a coin
crab = [ring(.02,.2,.25,.062), sharp((.02,.33,.012),(.02,.2,.06),(.02,.07,.012)),
    soft((-.1,-.52,.13),(-.44,-.32,.2),(-.64,.06,.21),(-.58,.48,.16),(-.34,.78,.1),(-.02,.92,.012)),   # the big finger
    soft((-.02,-.56,.12),(.36,-.38,.16),(.62,-.0,.15),(.63,.36,.11),(.48,.64,.06),(.3,.76,.01)),              # the small one
    spike(-.4,.42,-.2,.5,.07), spike(.5,.16,.33,.06,.06),
    soft((-.02,-.62,.19),(.02,-.8,.16),(.14,-.98,.1))]
# a captain's hat over an empty face
captain = [
    soft((-1,.72,.01),(-.8,.58,.06),(-.56,.6,.085),(-.34,.78,.1),(0,.92,.11),(.34,.78,.1),(.56,.6,.085),(.8,.58,.06),(1,.72,.01)),   # the crown between its two corners
    soft((-1,.7,.012),(-.88,.38,.085),(-.62,.16,.115),(-.3,.06,.125),(0,.03,.125),(.3,.06,.125),(.62,.16,.115),(.88,.38,.085),(1,.7,.012)),    # the turned-up brim
    sharp((0,.71,.008),(0,.48,.085),(0,.25,.008)), sharp((-.22,.48,.008),(0,.48,.085),(.22,.48,.008)),                # its star
    soft((-.6,-.06,.03),(-.62,-.28,.085),(-.54,-.54,.1),(-.36,-.76,.085),(-.24,-.98,.012)),                           # an empty face, down to the beard
    soft((.6,-.06,.03),(.62,-.28,.085),(.54,-.54,.1),(.36,-.76,.085),(.24,-.98,.012)),
    soft((-.3,-.6,.012),(-.13,-.72,.07),(0,-1,.012)), soft((.3,-.6,.012),(.13,-.72,.07),(0,-1,.012))]
MARKS = dict(sailor=sailor, archer=archer, skeleton=skeleton, crab=crab, captain=captain)
