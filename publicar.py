#!/usr/bin/env python3
"""Monta jogo/ a partir de fonte/. Uso: python3 publicar.py N  (N = numero da versao, sempre maior que o anterior).
Depois: git add -A && git commit && git push. O app baixa sozinho na proxima vez que abrir com internet."""
import base64, hashlib, os, re, sys
APP_MINIMO = 13  # aumente so quando o jogo precisar de algo novo do APK
raiz = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(raiz, 'fonte'); j = os.path.join(raiz, 'jogo')
v = int(sys.argv[1]); lista = os.path.join(j, 'versao.txt')
if os.path.exists(lista):
    ant = int(re.search(r'versao (\d+)', open(lista).read()).group(1)); assert v > ant, f'a versao precisa ser maior que {ant}'
h = open(os.path.join(f, 'index.html'), encoding='utf-8').read()
def troca(a, b):
    global h
    assert h.count(a) == 1, a; h = h.replace(a, b)
h = re.sub(r'<link rel="stylesheet"[^>]*>\n', '', h)
troca('<style>', "<style>\n@font-face{font-family:'Baloo 2';font-weight:800;src:url(baloo.woff2)}")
troca("fetch('sons/'+f+'.mp3').then(r=>r.arrayBuffer())", "Promise.resolve(Uint8Array.from(atob(SONS[f]),c=>c.charCodeAt(0)).buffer)")
troca('const VERSAO=0;', f'const VERSAO={v};')
troca('<script>\n{', '<script src="sons.js"></script>\n<script>\n{')
sons = sorted(x for x in os.listdir(os.path.join(f, 'sons')) if x.endswith('.mp3'))
s = 'const SONS={' + ','.join(f'{x[:-4]}:"{base64.b64encode(open(os.path.join(f, "sons", x), "rb").read()).decode()}"' for x in sons) + '};'
arq = {'index.html': h.encode(), 'missao.js': open(os.path.join(f, 'missao.js'), 'rb').read(), 'macieira.js': open(os.path.join(f, 'macieira.js'), 'rb').read(), 'sons.js': s.encode(), 'baloo.woff2': open(os.path.join(f, 'baloo.woff2'), 'rb').read()}
for n, b in arq.items(): open(os.path.join(j, n), 'wb').write(b)
open(lista, 'w').write(f'versao {v}\napp {APP_MINIMO}\n' + ''.join(f'{n} {hashlib.sha256(b).hexdigest()}\n' for n, b in arq.items()))
print(open(lista).read())
