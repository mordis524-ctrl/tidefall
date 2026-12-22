from gv import *
A=[('keep',[('drowned_sailor',1.75,'Drowned Sailor','sailor','run',None,9),('drowned_gunner',1.95,'Drowned Gunner','sailor','run',{'recolor':[{'from':'#635b5c','to':'#7c6cc8','range':.24}]},9.5),('barrel_crab',1.85,'Barrel Crab','crimsonCrab','run',None,9.5),('rattling_skeleton',1.8,'Rattling Skeleton','skeleton','idle',None,9)]),
('ice',[('snowglobe_imp',1.45,'Snowglobe Imp','skeleton','running',None,9),('icicle_lobber',1.85,'Icicle Lobber','sailor','run',None,9),('frost_titan',3.7,'Frost Titan','frostTitan','idle',None,9)]),
('castle',[('lacquer_guard',1.95,'Lacquer Guard','sailor','run','#64fff9',9.5),('gilt_rattler',1.75,'Gilt Rattler','skeleton','idle','#ffde79',9.5),('roseglass_bow',1.85,'Roseglass Bow','sailor','run','#ff9c85',9)]),
('ember',[('basalt_brute',2.5,'Basalt Hammer Brute','basaltBrute','idle',None,8.5)])]
C=[]
for z,L in A:
    with GV(z,640,480) as g:
        for n,h,t,old,oc,tint,s in L:
            g.wait(old);g.js('()=>G.clear()');g.load(n,f'/out/{n}.glb',h);oh=g.js(f'()=>G.MODELS.{old}.height');k=max(h,oh)/1.85;w=.95*k if n!='basalt_brute' else 1.35*k
            g.add(n,x=-w*.72,yaw=.25,clip='idle',t=.5);g.add(old,x=w*.95,yaw=-.15,clip=oc,t=.35,**({'tint':tint} if tint else {}));g.cam([0,2.7*k,4.4*k],[0,.82*k,0],40);im=g.shot();label(im,t,14,40,.95);label(im,f'{s} / 10',14,74,.75);label(im,'NEW',150,462,.6);label(im,'NOW',460,462,.6);C.append(im)
C.append(np.full_like(C[0],(56,30,40)));label(C[-1],'Tidefall',40,150,1.6);label(C[-1],'Blender enemies',40,210,1.2);label(C[-1],'11 new, all in the game look',40,260,.8);label(C[-1],'Left: new. Right: in the game now.',40,300,.8)
cv2.imwrite('out/all_enemies_new_and_old.jpg',np.vstack([np.hstack(C[i:i+4]) for i in(0,4,8)]),[1,90])
