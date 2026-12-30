import base64
import os;r=os.path.dirname(os.path.abspath(__file__))+'/';f=r+'node_modules/@fontsource/'
css=''
for fam,d,w in [('Handjet','handjet',600),('Handjet','handjet',700),('JetBrains Mono','jetbrains-mono',500)]:
    for sub,rng in [('cyrillic','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('latin','U+0000-00FF,U+2000-206F,U+20AC,U+2122')]:
        b=base64.b64encode(open(f'{f}{d}/files/{d}-{sub}-{w}-normal.woff2','rb').read()).decode()
        ww='500 600' if d=='jetbrains-mono' else w
        css+=f"@font-face{{font-family:'{fam}';font-weight:{ww};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}\n"
h=open(r+'src/page.html').read().replace('/*FONTS*/',css).replace('/*JS*/',''.join(open(r+'src/'+x).read() for x in ['engine.js','trees.js','trees2.js','trees3.js','secrets.js','finaltree.js','bgs.js','data.js','quiz.js','app.js']))
open(r+'index.html','w').write(h);print(len(h)//1024,'KB')
