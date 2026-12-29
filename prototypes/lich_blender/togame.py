"""GLB from bake.py -> game pewter file (matt surface: the metal look goes into the colours). togame.py in.glb out.js tex height"""
import sys,json,struct,io,base64,numpy as np
from PIL import Image
sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','tools'));import build_cards as C
src,out,tex,height=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);blob=b[28+n:];parts=[];views=[];iv={im['bufferView']:im for im in j['images']}
for m in j['materials']:r=m['pbrMetallicRoughness'];r['metallicFactor']=0.;r['roughnessFactor']=.6
for i,v in enumerate(j['bufferViews']):
    d=blob[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if i in iv:
        im=Image.open(io.BytesIO(d)).convert('RGB').resize((tex,tex),Image.LANCZOS);nm=iv[i]['name']=='normal'
        if not nm:a=np.asarray(im)/255.;a=np.clip((a**1.15)*1.22,0,1);im=Image.fromarray((a*255).astype('uint8'))
        o=io.BytesIO();im.save(o,'JPEG',quality=86 if nm else 84);d=o.getvalue();print(iv[i]['name'],len(d)//1024,'KB')
    off=sum(map(len,parts));d+=b'\0'*(-len(d)%4);parts.append(d);views.append({**v,'byteOffset':off,'byteLength':len(d)})
j['bufferViews']=views;P=[j['accessors'][p['attributes']['POSITION']] for m in j['meshes'] for p in m['primitives']];h=max(a['max'][1] for a in P)-min(a['min'][1] for a in P);k=C.FIGURE_HUMAN*height/h
j['nodes'].append({'scale':[k]*3,'children':j['scenes'][0]['nodes'],'name':'lich'});j['scenes'][0]['nodes']=[len(j['nodes'])-1];body=b''.join(parts);j['buffers']=[{'byteLength':len(body)}]
t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);g=b'glTF'+struct.pack('<II',2,28+len(t)+len(body))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(body))+b'BIN\0'+body
open(out,'w').write(f'(window.HARMBRINGER_PEWTER = window.HARMBRINGER_PEWTER || {{}}).lich = "{base64.b64encode(g).decode()}";\n');print('GLB',len(g)//1024,'KB')
