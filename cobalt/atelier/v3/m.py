import bpy,numpy as np
bpy.ops.wm.open_mainfile(filepath='out/athle.blend')
for b in bpy.data.objects['sq'].data.bones:
    if not any(k in b.name for k in('_02_','_03_','pinky','ring','_r')):print(b.name,[round(x,3) for x in b.head_local],[round(x,3) for x in b.tail_local])
T=np.array([v.co[:] for v in bpy.data.objects['tissu'].data.vertices]);B=np.array([v.co[:] for v in bpy.data.objects['corps'].data.vertices])
for z in(.3,.5,.75,.95,1.05,1.15,1.25,1.35,1.45):
    q=T[(abs(T[:,2]-z)<.015)&(abs(T[:,0])<.2)];c=q[abs(q[:,0])<.05];print(z,'x',q[:,0].min().round(3),q[:,0].max().round(3),'y',q[:,1].min().round(3),q[:,1].max().round(3),'mil',c[:,1].min().round(3) if len(c) else '',c[:,1].max().round(3) if len(c) else '')
for z in(1.6,1.65,1.7,1.75,1.79):
    q=B[abs(B[:,2]-z)<.012];print(z,q.min(0).round(3),q.max(0).round(3))
