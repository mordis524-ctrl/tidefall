"""Preserve emission tint through the toon conversion, compact rigid skin weights."""
import json
import struct
import numpy as np

def pack(path,colors,rigid=False):
    data=path.read_bytes()
    n=struct.unpack_from('<I',data,12)[0]
    gltf=json.loads(data[20:20+n])
    payload=data[28+n:]
    for material in gltf['materials']:
        if 'emissiveTexture' in material:
            material['emissiveFactor']=colors[material['name']][0]
    if rigid:
        # A rigid vertex has one influence. UNORM8 represents it exactly.
        parts=[p for mesh in gltf['meshes'] for p in mesh['primitives']]
        views=gltf['bufferViews']
        changes={}
        for p in parts:
            a=gltf['accessors'][p['attributes']['WEIGHTS_0']]
            i=a['bufferView']
            assert a['componentType']==5126 and not a.get('byteOffset')
            v=views[i]
            arr=np.frombuffer(payload,dtype='<f4',count=a['count']*4,offset=v.get('byteOffset',0))
            assert ((arr==0)|(arr==1)).all()
            changes[i]=(arr*255).astype('u1').tobytes()
            a.update(componentType=5121,normalized=True)
        updated=bytearray()
        for i,v in enumerate(views):
            off=v.get('byteOffset',0)
            part=changes.get(i,payload[off:off+v['byteLength']])
            updated.extend(bytes(-len(updated)%4))
            v.update(byteOffset=len(updated),byteLength=len(part))
            updated.extend(part)
        gltf['buffers'][0]['byteLength']=len(updated)
        payload=updated+bytes(-len(updated)%4)
    header=json.dumps(gltf,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(payload),len(header),b'JSON')
                     +header+struct.pack('<I4s',len(payload),b'BIN\0')+payload)
