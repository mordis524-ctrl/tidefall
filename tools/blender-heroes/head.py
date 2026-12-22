from mesh import *

# Height from sole, half breadth, temple plane, facial projection, occiput, nose.
profile=[
 (1556,14,102,115,83,0),(1561,27,86,121,65,0),(1574,41,54,124,29,0),
 (1589,56,29,125,-8,0),(1605,65,20,130,-34,0),(1615,70,17,129,-45,0),
 (1625,74,15,127,-55,2),(1633,77,15,127,-61,16),(1642,80,14,126,-68,26),
 (1651,82,14,126,-72,20),(1667,85,13,124,-79,14),(1681,86,13,123,-85,11),
 (1693,86,13,125,-88,6),(1705,86,13,132,-90,2),(1720,87,13,132,-92,0),
 (1743,88,13,126,-90,0),(1766,84,13,114,-86,0),(1791,68,13,90,-65,0),
 (1810,38,12,51,-33,0),(1819,1,12,13,11,0)]

def head():
    prev=None
    for y,r,z0,zf,zb,nose in profile:
        row=[]
        for f in [-1,-.96,-.86,-.72,-.56,-.39,-.26,-.18,-.10,0,.10,.18,.26,.39,.56,.72,.86,.96,1]:
            x=r*f
            z=z0+(zf-z0)*(1-f*f)**.37+nose*exp(-(x/13.5)**2)
            z-=4*exp(-((abs(x)-40)/22)**2-((y-1681)/13)**2)
            row.append(vertex((x,y,z),'Head',(130+x*1.34,264-(y-1556)*.96)))
        for k in range(1,10):
            a=k*pi/10
            row.append(vertex((r*cos(a),y,z0+(zb-z0)*sin(a)),'Head',
                              (130+r*cos(a)*1.34,264-(y-1556)*.96)))
        # Back of the skull has a separate UV strip.
        if prev: bridge(prev[:19],row[:19])
        back=[vertex((1000*verts[i][0],y,-1000*verts[i][1]),'Head',(273+k*5,12+(y-1556)*.59))
              for k,i in enumerate(row[18:]+[row[0]])]
        if prev: bridge(last,back)
        last=back
        prev=row
    # Close the underside below the jaw.
    for i,(y,z,r,d) in enumerate([(1557,102,13,13),(1563,84,26,34),(1580,54,42,60),(1606,28,62,80)]):
        row=[vertex((r*sin(k*pi/6),y,z+d*cos(k*pi/6)),'Head',(273+4*k,28+i*10)) for k in range(13)]
        if i: bridge(last,row)
        last=row
    for s in [-1,1]:
        sweep([(V((s*x,y,z)),r,d,'Head') for x,y,z,r,d in
               [(78,1624,22,2,3),(85,1635,22,13,11),(89,1655,21,17,14),
                (93,1676,16,16,11),(94,1685,13,10,8),(92,1688,13,1,1)]],10,(265,191,66,86))
    # Fitted hairline with a pointed widow's peak and a low V at the nape.
    for i,(r,h) in enumerate([(0.95,0),(1,.1),(1.08,.37),(1.02,.6),(.75,.83),(.04,1)]):
        row=[]
        for k in range(25):
            a=tau*k/24
            low=1750+13*sin(a)**2+11*sin(min(pi,abs(sin(a))*5))-125*min(1,(1-cos(a))**2)-26*max(0,-cos(a))**8
            y=low+(1827-low)*h
            row.append(vertex((96*r*sin(a),y,12+122*r*cos(a)),'Head',(366+220*k/24,292-i*51)))
        if i: bridge(last,row)
        last=row
    # Individual locks fan from the temples over the crown. Each has a broad belly,
    # a darker underside, a streaked transition and an incandescent tapered end.
    def lock(path,width,box,axis=(1,0,0),glow=5):
        pts=[(V(c),r,.76*r,'Head') for c,r in zip(path,width)]
        if glow:
            p,q=pts[-2],pts[-1]
            pts.insert(-1,(p[0].lerp(q[0],.54)-V((0,5,0)),p[1]*.5,p[2]*.5,'Head'))
            glow=6
        sweep(pts,8,box,axis,glow)
    crown=(613,15,169,268)
    tail=(811,15,191,268)
    lock([(-3,1743,132),(-19,1786,122),(-19,1816,105),(-4,1842,83),(32,1864,63),(55,1899,42)],
         [2,28,39,37,18,1],crown)
    for s in [-1,1]:
        def wave(path,width,box=crown,axis=(1,0,0),glow=5):
            lock([(s*x,y+(min(1,i/4)**3*(-14 if s<0 else 0)),z) for i,(x,y,z) in enumerate(path)],width,box,axis,glow)
        wave([(6,1753,122),(34,1782,110),(54,1805,91),(69,1823,80),(97,1837,51),(113,1877,15)],
             [2,28,35,35,18,1])
        wave([(53,1751,92),(75,1767,93),(91,1784,69),(108,1789,37),(126,1794,1),(151,1826,-35)],
             [4,27,36,35,20,1],crown,(0,1,0))
        wave([(75,1680,61),(86,1711,62),(97,1739,38),(109,1751,-9),(125,1750,-56),(151,1778,-94)],
             [3,15,26,29,16,1],crown,(0,1,0))
        wave([(81,1683,19),(91,1700,-6),(95,1716,-31),(105,1718,-72),(118,1727,-105),(130,1718,-132)],
             [4,14,23,25,14,1],crown,(0,1,0),0)
        wave([(45,1769,36),(54,1807,9),(58,1829,-50),(57,1834,-103),(73,1840,-155),(90,1865,-183)],
             [12,38,45,40,23,1],tail)
        wave([(36,1677,-68),(48,1717,-91),(62,1753,-119),(79,1773,-146),(97,1788,-171),(114,1811,-185)],
             [6,33,43,39,22,1],tail)
        wave([(14,1619,-73),(30,1659,-95),(37,1691,-120),(57,1714,-143),(78,1729,-150),(99,1748,-164)],
             [3,21,30,26,13,1],crown,glow=0)
    lock([(-24,1783,62),(-40,1822,48),(-49,1842,11),(-50,1852,-58),(-43,1866,-133),(-55,1890,-165)],
         [16,34,42,38,20,1],tail)
    lock([(0,1665,-94),(-11,1711,-115),(-7,1759,-140),(5,1795,-170),(27,1812,-196),(43,1840,-218)],
         [3,36,51,43,25,1],tail)
