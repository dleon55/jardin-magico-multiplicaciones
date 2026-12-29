import json,sys,os,urllib.request
dest=sys.argv[1]
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=120).read()
for n in sys.argv[2:]:
    tipo,n=n.split(':')
    d=json.loads(get('https://api.polyhaven.com/files/'+n))
    os.makedirs(f'{dest}/{n}/textures',exist_ok=True)
    if tipo=='m':
        g=d['gltf']['1k']['gltf']; open(f'{dest}/{n}/{n}.gltf','wb').write(get(g['url'])); tot=g['size']
        for k,v in g['include'].items(): open(f'{dest}/{n}/{k}','wb').write(get(v['url'])); tot+=v['size']
        print(n,'modelo',tot)
    elif tipo=='t':
        for m in ('Diffuse','nor_gl','Rough'):
            if m in d:
                v=d[m]['1k']['jpg']; open(f'{dest}/{n}/{m}.jpg','wb').write(get(v['url'])); print(n,m,v['size'])
    elif tipo=='h':
        v=d['hdri'][sys.argv[0] and '1k']['hdr']; open(f'{dest}/{n}/{n}_1k.hdr','wb').write(get(v['url'])); print(n,'hdr',v['size'])
        t=d.get('tonemapped'); 
        if t: open(f'{dest}/{n}/{n}.jpg','wb').write(get(t['url'])); print(n,'jpg',t['size'])
