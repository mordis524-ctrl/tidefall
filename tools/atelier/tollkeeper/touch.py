"""does the clapper really touch the bell? prints how far the ball's skin is from the bell at a clip's blow"""
import sys, rig; from clips import *; import moves
for name, t in (('toll', 1.34), ('bells', 4.55), ('bells', 5.01), ('rise', 3.28), ('fall', 2.42)):
    f = moves.ALL[name]()['fr'][int(round(t * 30))]; R, X = f; ball = X['weapon'] + R['weapon'] @ V(0, 0, 1) * (BALL - HOLD) * CLUB; q = (R['head'].T @ (ball - X['head'])); mid = 1.13 * .5 * .33; r = .16 * 1.13
    print(name, t, 'ball', ball.round(2), 'in the bell\'s own space', q.round(2), 'gap', round(float(np.hypot(q[0], q[2]) - r - .126 * CLUB), 3), 'hand off by', np.round(np.linalg.norm(X['handR'] - X['armR']), 2))
