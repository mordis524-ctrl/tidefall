"""Pack rigid skin weights and UVs using standard normalized glTF accessors.
Keep the full animation sampling rate. Drop tracks identical to the bind pose.
"""
import struct,json
import numpy as np

def pack(path):
    raw=path.read_bytes()
    n=struct.unpack_from('<I',raw,12)[0]
    g=json.loads(raw[20:20+n])
    src=raw[n+28:]
    av=g['accessors']
    def data(a):
        v=g['bufferViews'][a['bufferView']]
        i=v.get('byteOffset',0)
        return src[i:i+v['byteLength']]
    edits={}
    for p in g['meshes'][0]['primitives']:
        for name,typ,num in [('WEIGHTS_0','u1',5121),('TEXCOORD_0','<u2',5123)]:
            a=av[p['attributes'][name]]
            values=np.frombuffer(data(a),'<f4')
            assert values.min()>=0 and values.max()<=1
            if name=='WEIGHTS_0':assert np.all((values==0)|(values==1))
            edits[a['bufferView']]=np.rint(values*np.iinfo(typ).max).astype(typ).tobytes()
            a.update(componentType=num,normalized=True)
    # The exporter places skin and geometry accessors before all animation data.
    first=min(s[k] for c in g['animations'] for s in c['samplers'] for k in ('input','output'))
    used=list(range(first))
    defaults={'scale':[1,1,1],'rotation':[0,0,0,1],'translation':[0,0,0]}
    for clip in g['animations']:
        samplers=[]
        channels=[]
        for c in clip['channels']:
            t=c['target']
            k=t['path']
            sampler=clip['samplers'][c['sampler']]
            rest=g['nodes'][t['node']].get(k,defaults[k])
            v=np.frombuffer(data(av[sampler['output']]),'<f4').reshape(-1,len(rest))
            if np.max(np.abs(v-rest))<.000001:continue
            c['sampler']=len(samplers)
            channels.append(c)
            samplers.append(sampler)
            for key in ('input','output'):
                i=sampler[key]
                if i not in used:used.append(i)
                sampler[key]=used.index(i)
        clip.update(channels=channels,samplers=samplers)
    g['accessors']=[av[i] for i in used]
    views=[]
    out=bytearray()
    lookup={}
    for a in g['accessors']+g['images']:
        i=a['bufferView']
        if i not in lookup:
            block=edits[i] if i in edits else data(a)
            views.append(dict(g['bufferViews'][i],byteOffset=len(out),byteLength=len(block)))
            out.extend(block)
            out.extend(bytes(-len(out)%4))
            lookup[i]=len(views)-1
        a['bufferView']=lookup[i]
    g['bufferViews']=views
    g['buffers'][0]['byteLength']=len(out)
    meta=json.dumps(g,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(out),len(meta),b'JSON')+
                     meta+struct.pack('<I4s',len(out),b'BIN\0')+out)
