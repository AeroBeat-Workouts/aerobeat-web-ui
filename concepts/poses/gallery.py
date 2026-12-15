from pathlib import Path
from PIL import Image
from io import BytesIO
from base64 import b64encode

root=Path(__file__).parent
out=Path('.tmp/pose-output')
html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AeroBeat · Avatar pose review</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1360px;padding:clamp(12px,3vw,40px);background:#09111d;color:#eef5ff;font:16px/1.5 system-ui}header,section{padding:24px 0;border-bottom:1px solid #334457}small,b,a{color:#76e6e3;font-weight:650}a{display:inline-block;margin:4px 14px 4px 0}small{letter-spacing:.14em}h1,h2,h3,p{margin:6px 0 12px}h1{font-size:clamp(30px,5vw,56px);line-height:1.1}h2{font-size:28px}p{max-width:78ch;color:#c2d2e6}h3{margin-top:24px}.grid{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}.fit{grid-template-columns:repeat(3,minmax(0,1fr))}figure{margin:0;max-width:420px;border-radius:12px;overflow:hidden;background:#131d2e}img{display:block;width:100%;height:auto}figcaption{padding:10px 12px;background:#1d2c42;font-size:14px}figcaption b{display:block}@media(max-width:820px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.fit figure:first-child{grid-column:1/-1;width:calc(50% - 6px);justify-self:center}figcaption{padding:8px;font-size:13px}}
</style><header id="top"><small>AEROBEAT &nbsp; / &nbsp; AVATAR STUDY &nbsp; · &nbsp; 01</small><h1>Helmet fit &amp; loop poses</h1><p>Two body styles, one camera per comparison. Review the helmet silhouette first, then compare the first and last frames of each recording. These are model studies, not Settings screens.</p><nav><a href="#fit">Helmet fit</a><a href="#flow">Flow</a><a href="#boxing">Boxing</a></nav></header>
<section id="fit"><h2>01 &nbsp; Boxing helmet</h2><p>The shell is wide before the body moves. Its scale stays at 1× during playback. The proposed shell is narrower and shorter, with hair tucked underneath and room left at the chin. The head bone, outfit and camera stay fixed.</p><p>Compare in a neutral stance so the gloves don’t hide the fit. This is a silhouette proposal, not a final collision-tested asset.</p>'''
styles=[('male','Style A'),('female','Style B')]
views=[(0,'Front'),(40,'Three-quarter')]
def card(key,title,caption):
    image=Image.open(out/(key+'.png'))
    assert image.size==(840,1080)
    buf=BytesIO();image.save(buf,'WEBP',quality=92,method=5)
    data=b64encode(buf.getvalue()).decode()
    return f'<figure><figcaption><b>{title}</b>{caption}</figcaption><img alt="{title} · {caption}" width="840" height="1080" src="data:image/webp;base64,{data}"></figure>\n'
for s,label in styles:
    html+=f'<h3>{label} &nbsp; / &nbsp; '+('13% narrower' if s=='male' else '16% narrower')+'</h3>'
    for angle,view in views+[(145,'Rear three-quarter')]:
        html+='<div class="grid fit">'+''.join(card(f'{s}-{state}-{angle}',f'{label} · {view}',text) for state,text in [('bare','Head reference'),('before','Before · current'),('after','After · proposal')])+'</div><br>'
html+='</section>'
for num,mode in enumerate(['flow','boxing'],2):
    html+=f'<section id="{mode}"><a href="#top">↑ Index</a><h2>0{num} &nbsp; {mode.title()} loop</h2><p>Recorded XR reference · 12 seconds at 30 fps. Frame 359 is the final sample before wrap, not a copy of frame 0. '+('Watch the lower hand and blade angle.' if mode=='flow' else 'Watch the gap between gloves. These poses retain the current helmet.')+'</p>'
    for s,label in styles:
        html+=f'<h3>{label} · {mode.title()}</h3><div class="grid">'
        for angle,view in views:
            for state,text in [('start','Start · 0 / 0.000 s'),('end','End · 359 / 11.967 s')]:
                html+=card(f'{s}-{mode}-{state}-{angle}',f'{label} · {view}',text)
        html+='</div>'
    html+='</section>'
html+='''<footer><p>Source: fitted Meshy bodies and the ghost renderer’s two recorded XR fixtures. Neither body contains an embedded idle or other animation. Rest is a fitting reference, not an idle clip. No new transitions have been authored.</p><a href="#top">↑ Index</a></footer></html>'''
(root/'index.html').write_text(html)
