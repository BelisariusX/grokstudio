"""GROK STUDIO brand templates (concept B 'Night Market'). CPU only.
Each template: fn(spec, t, dur) -> PIL RGB 1920x1080 frame. Footage scenes get overlays.
render_video(scenes, out) streams frames to ffmpeg. Fonts: OFL (Bebas Neue, Inter)."""
import json, math, subprocess, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1920,1080,25
HERE=os.path.dirname(os.path.abspath(__file__))
G='/usr/share/fonts/truetype/sand-box/google/'
P=dict(bg='#0B0F1A',bg2='#141A2A',line='#26304A',white='#F5F7FA',mute='#8A94A8',
       amber='#FFC23D',teal='#00C2A8',crisis='#FF4D4D',crisis_bg='#1A0B0F')
M=96  # safe margin (5%) ; title-safe 96px, action-safe 48px
def rgb(h,a=255): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))+(a,)
_fc={}
def font(kind,size,w=700):
    k=(kind,size,w)
    if k not in _fc:
        if kind=='head': f=ImageFont.truetype(G+'Bebas Neue/BebasNeue-Regular.ttf',size)
        else:
            f=ImageFont.truetype(G+'Inter/Inter-VariableFont_opsz,wght.ttf',size)
            try: f.set_variation_by_axes([min(32,max(14,size)),w])
            except Exception: pass
        _fc[k]=f
    return _fc[k]
# easing
def clamp(x): return max(0.0,min(1.0,x))
def ease(x): x=clamp(x); return 1-(1-x)**3            # easeOutCubic
def inout(x): x=clamp(x); return x*x*(3-2*x)
def prog(t,a,d): return ease((t-a)/d)
def fade_alpha(t,dur,fi=0.3,fo=0.3): return clamp(min(t/fi if fi else 1,(dur-t)/fo if fo else 1))

def canvas(c=None): return Image.new('RGB',(W,H),c or P['bg'])
def grid_bg(img,accent='teal'):
    d=ImageDraw.Draw(img,'RGBA')
    for x in range(0,W,120): d.line([x,0,x,H],fill=rgb(P['line'],60))
    for y in range(0,H,120): d.line([0,y,W,y],fill=rgb(P['line'],60))
    return img
def text_c(d,xy,s,f,fill,anchor='mm'): d.text(xy,s,font=f,fill=fill,anchor=anchor)
def overlay_alpha(base,layer,a):
    if a<=0: return base
    if a>=1: base.paste(layer,(0,0),layer); return base
    l=layer.copy(); al=l.getchannel('A').point(lambda v:int(v*a)); l.putalpha(al); base.paste(l,(0,0),l); return base

# ---------- footage grade ----------
GRADE=("eq=saturation=0.82:contrast=1.06:brightness=-0.03,"
       "colorbalance=rs=-0.06:gs=0.02:bs=0.08:rh=0.06:gh=0.02:bh=-0.06,"
       "vignette=PI/4.5")
CRISIS_GRADE=("eq=saturation=0.6:contrast=1.12:brightness=-0.05,"
       "colorbalance=rs=0.10:gs=-0.03:bs=-0.02:rh=0.05:bh=-0.05,vignette=PI/4")
def write_cube(path,n=17):
    """Same look as GRADE as a .cube LUT (teal shadows, amber highlights, -18% sat)."""
    with open(path,'w') as f:
        f.write('TITLE "GROK STUDIO NightMarket"\nLUT_3D_SIZE %d\n'%n)
        for b in range(n):
            for g in range(n):
                for r in range(n):
                    c=np.array([r,g,b])/(n-1); l=c@[0.2126,0.7152,0.0722]
                    c=l+(c-l)*0.82; c=(c-0.5)*1.06+0.47
                    sh=(1-l)**2; hi=l**2
                    c=c+sh*np.array([-0.05,0.02,0.07])+hi*np.array([0.05,0.02,-0.05])
                    f.write('%.5f %.5f %.5f\n'%tuple(np.clip(c,0,1)))
def footage_frames(src,start,dur,crisis=False,zoom=0.06,avail=None):
    """Frame-exact: decode ONLY [start,start+avail] (a clean window from source_index), constant FPS.
    If the scene is longer than the window, stretch (slow-mo up to 1.6x) then hold the last frame;
    never read past the window -> no foreign frames at the end of a shot."""
    avail=dur if avail is None else min(avail,dur)
    vf=(CRISIS_GRADE if crisis else GRADE)+f",scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}"
    p=subprocess.Popen(['ffmpeg','-v','error','-ss',f'{start:.3f}','-i',src,'-t',f'{avail:.3f}','-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    src_frames=[]
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        src_frames.append(b)
    p.stdout.close(); p.wait()
    if not src_frames: raise RuntimeError(f'no frames {src}@{start}')
    n=int(round(dur*FPS)); m=len(src_frames)
    for i in range(n):
        k=min(1.6,max(1.0,n/m)); j=min(m-1,int(i/k))
        im=Image.frombytes('RGB',(W,H),src_frames[j])
        z=1+zoom*i/max(1,n-1)
        if zoom:
            cw,ch=W/z,H/z; im=im.crop(((W-cw)/2,(H-ch)/2,(W+cw)/2,(H+ch)/2)).resize((W,H),Image.BILINEAR)
        yield im

# ---------- persistent overlays ----------
def timeline_bar(img,spec,t):
    """Top bar: chapters as segments, amber fill = story progress, current chapter label."""
    tl=spec.get('timeline');
    if not tl: return img
    L=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(L)
    d.rectangle([0,0,W,64],fill=rgb(P['bg'],215))
    ch=tl['chapters']; cur=tl['current']; x0,x1=M,W-M; y=44
    seg=(x1-x0)/len(ch); acc=P['crisis'] if tl.get('crisis') else P['amber']
    for i,c in enumerate(ch):
        a,b=x0+i*seg+4,x0+(i+1)*seg-4
        d.rectangle([a,y,b,y+6],fill=rgb(P['line']))
        if i<cur: d.rectangle([a,y,b,y+6],fill=rgb(P['teal']))
        if i==cur:
            f=tl.get('frac',0)+0.15*clamp(t/6)
            d.rectangle([a,y,a+(b-a)*clamp(f),y+6],fill=rgb(acc))
        col=P['white'] if i==cur else P['mute']
        d.text((a,14),str(c[0]),font=font('body',20,700 if i==cur else 500),fill=rgb(acc if i==cur else col))
        if i==cur: d.text((a+62,14),c[1].upper(),font=font('body',20,600),fill=rgb(P['white']))
    return overlay_alpha(img,L,1)
def stamp(img,s,t,dur):
    """Date + place stamp, top-left under the bar. In 0.4s slide, out 0.3s."""
    if not s: return img
    a=fade_alpha(t,dur,0.4,0.3); dx=int(-40*(1-ease(t/0.4)))
    L=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(L)
    acc=P['crisis'] if s.get('crisis') else P['amber']
    x,y=M+dx,110; fy=font('head',110); fp=font('body',28,600)
    w=max(d.textlength(s['date'],font=fy),d.textlength(s['place'].upper(),font=fp))+60
    d.rectangle([x,y,x+w,y+175],fill=rgb(P['bg'],225)); d.rectangle([x,y,x+10,y+175],fill=rgb(acc))
    d.text((x+32,y+10),s['date'],font=fy,fill=rgb(acc)); d.text((x+34,y+128),s['place'].upper(),font=fp,fill=rgb(P['white']))
    return overlay_alpha(img,L,a)
def lower_third(img,s,t,dur):
    if not s: return img
    a=fade_alpha(t-0.3,dur-0.3,0.4,0.3) if t>0.3 else 0
    L=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(L)
    x,y=M,H-330; fn=font('head',72); fr=font('body',30,500)
    w=int((max(d.textlength(s['name'].upper(),font=fn),d.textlength(s['role'],font=fr))+70)*ease((t-0.3)/0.5))
    d.rectangle([x,y,x+w,y+140],fill=rgb(P['bg'],235)); d.rectangle([x,y+140,x+w,y+146],fill=rgb(P['amber']))
    if w>40:
        d.text((x+30,y+12),s['name'].upper(),font=fn,fill=rgb(P['white'])); d.text((x+32,y+92),s['role'],font=fr,fill=rgb(P['teal']))
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rectangle([x,0,x+w,H],fill=255)
    L.putalpha(Image.fromarray(np.minimum(np.array(L.getchannel('A')),np.array(m))))
    return overlay_alpha(img,L,a)
def example_tag(d,txt='EXAMPLE DATA — NOT SOURCED'):
    d.text((W-M,H-M+20),txt,font=font('body',22,600),fill=rgb(P['crisis']),anchor='rs')

# ---------- full-screen templates ----------
def t_intro(s,t,dur):
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    name=s.get('name','GROK STUDIO'); f=font('head',190)
    p=prog(t,0.2,0.7); tw=d.textlength(name,font=f)
    bx=W/2-tw/2; d.rectangle([bx-40,H/2+105,bx-40+(tw+80)*p,H/2+117],fill=rgb(P['amber']))
    shown=name[:int(len(name)*clamp((t-0.1)/0.8))+1] if t<0.9 else name
    text_c(d,(W/2,H/2),shown,f,rgb(P['white']))
    if t>1.1: text_c(d,(W/2,H/2+170),s.get('tag','HOW COMPANIES REALLY GOT BIG'),font('body',30,600),rgb(P['teal']))
    a=fade_alpha(t,dur,0.15,0.35); return Image.blend(canvas(),im,a)
def t_bignumber(s,t,dur,bg=None):
    im=bg.copy() if bg is not None else grid_bg(canvas())
    if bg is not None: im=Image.blend(im,canvas(),0.62)
    d=ImageDraw.Draw(im); crisis=s.get('crisis'); acc=P['crisis'] if crisis else P['amber']
    v=s['value']; p=prog(t,0.1,1.2)
    if isinstance(v,(int,float)):
        cur=v*p; txt=s.get('prefix','')+(f"{cur:,.{s.get('dec',0)}f}")+s.get('suffix','')
    else: txt=v
    fs=320
    while fs>120 and d.textlength(txt,font=font('head',fs))>W-2*M: fs-=10
    text_c(d,(W/2,H/2-40),txt,font('head',fs),rgb(acc))
    if t>0.6: text_c(d,(W/2,H/2+140),s.get('label',''),font('body',46,600),rgb(P['white']))
    if s.get('question') and t>1.6:
        q=s['question']; f=font('body',40,500); text_c(d,(W/2,H/2+230),q,f,rgb(P['teal']))
    if s.get('example'): example_tag(d)
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
def t_chapter(s,t,dur):
    crisis=s.get('crisis'); acc=P['crisis'] if crisis else P['amber']
    im=grid_bg(canvas(P['crisis_bg'] if crisis else P['bg'])); d=ImageDraw.Draw(im)
    text_c(d,(W/2,330),f"CHAPTER {s['n']}",font('body',38,700),rgb(acc))
    p=prog(t,0.15,0.6); f=font('head',200); y=500+int(40*(1-p))
    L=Image.new('RGBA',(W,H)); ImageDraw.Draw(L).text((W/2,y),s['years'],font=f,fill=rgb(P['white']),anchor='mm'); overlay_alpha(im,L,p)
    if t>0.5: text_c(d,(W/2,660),s['title'],font('body',58,600),rgb(P['teal'] if not crisis else P['white']))
    lw=260*prog(t,0.6,0.5); d.rectangle([W/2-lw/2,740,W/2+lw/2,752],fill=rgb(acc))
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.25))
def t_timeline(s,t,dur):
    """Chapter map: horizontal axis, chapters pop in sequentially, crisis one in red."""
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    d.text((M,M),s.get('title','THE STORY IN 7 CHAPTERS'),font=font('head',96),fill=rgb(P['white']))
    ch=s['chapters']; x0,x1=M+40,W-M-40; y=600
    pl=prog(t,0.2,1.5); d.rectangle([x0,y-3,x0+(x1-x0)*pl,y+3],fill=rgb(P['line']))
    for i,c in enumerate(ch):
        x=x0+(x1-x0)*i/(len(ch)-1); a=prog(t,0.3+i*0.28,0.4)
        if a<=0: continue
        col=P['crisis'] if (len(c)>2 and c[2]) else P['amber']
        r=14*a; d.ellipse([x-r,y-r,x+r,y+r],fill=rgb(col))
        up=i%2==0; ty=y-60 if up else y+60
        d.line([x,y-(16 if up else -16),x,ty+(20 if up else -20)],fill=rgb(P['mute']))
        d.text((x,ty-(40 if up else -10)),str(c[0]),font=font('head',64),fill=rgb(col),anchor='mm' if up else 'mt')
        d.text((x,ty+(10 if up else 75)),c[1],font=font('body',24,600),fill=rgb(P['white']),anchor='mm' if up else 'mt')
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
_geo=None
def _polys():
    global _geo
    if _geo is None:
        g=json.load(open(os.path.join(HERE,'assets','countries.geojson'))); _geo=[]
        for f in g['features']:
            iso=f['properties'].get('ISO_A3'); gm=f['geometry']
            rings=[gm['coordinates']] if gm['type']=='Polygon' else gm['coordinates']
            for r in rings: _geo.append((iso,np.array(r[0])))
    return _geo
def t_map(s,t,dur):
    """World -> zoom to target country, highlighted teal, pulsing amber dot + label."""
    im=canvas(); d=ImageDraw.Draw(im)
    lon,lat=s['lon'],s['lat']; z=1+(s.get('zoom',6)-1)*inout((t-0.3)/1.6)
    cx=0+(lon-0)*inout((t-0.3)/1.6); cy=15+(lat-15)*inout((t-0.3)/1.6)
    k=W/360*z
    def pr(a): return np.c_[(a[:,0]-cx)*k+W/2,-(a[:,1]-cy)*k+H/2]
    for iso,ring in _polys():
        pts=pr(ring)
        if pts[:,0].max()<0 or pts[:,0].min()>W or pts[:,1].max()<0 or pts[:,1].min()>H: continue
        hl=iso==s.get('iso')
        d.polygon([tuple(p) for p in pts],fill=rgb(P['teal'] if hl else P['bg2']),outline=rgb(P['line']))
    x,y=W/2+(lon-cx)*k,H/2-(lat-cy)*k; ph=(t*1.5)%1
    if t>1.8:
        r=12+40*ph; d.ellipse([x-r,y-r,x+r,y+r],outline=rgb(P['amber']),width=3)
        d.ellipse([x-12,y-12,x+12,y+12],fill=rgb(P['amber']))
        d.rectangle([x+30,y-34,x+40+d.textlength(s['label'].upper(),font=font('body',36,700))+20,y+30],fill=rgb(P['bg']))
        d.text((x+50,y),s['label'].upper(),font=font('body',36,700),fill=rgb(P['white']),anchor='lm')
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
def t_chart(s,t,dur):
    """Line (draw-on) or bar (grow) chart. data=[[x,y],...]; highlight index gets callout."""
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    d.text((M,M-10),s['title'].upper(),font=font('head',96),fill=rgb(P['white']))
    d.text((M,M+90),s.get('unit',''),font=font('body',30,500),fill=rgb(P['teal']))
    data=s['data']; xs=[a for a,_ in data]; ys=[b for _,b in data]
    L,R,T,B=M+80,W-M-40,330,H-170; mx=s.get('ymax') or max(ys)*1.15
    for i in range(5):
        v=mx*i/4; yy=B-(B-T)*i/4; d.line([L,yy,R,yy],fill=rgb(P['line'])); d.text((L-18,yy),f"{v:g}",font=font('body',24,500),fill=rgb(P['mute']),anchor='rm')
    p=clamp((t-0.3)/(dur*0.55)); n=len(data); hi=s.get('highlight')
    if s.get('kind','line')=='bar':
        bw=(R-L)/n*0.62
        for i,(x,y) in enumerate(data):
            cx=L+(R-L)*(i+0.5)/n; g=ease(p*n-i*0.6) if p*n>i*0.6 else 0
            top=B-(B-T)*y/mx*g; col=P['amber'] if i==hi else P['teal']
            d.rectangle([cx-bw/2,top,cx+bw/2,B],fill=rgb(col))
            d.text((cx,B+30),str(x),font=font('body',26,600),fill=rgb(P['white']),anchor='mm')
            if g>0.9: d.text((cx,top-12),f"{y:g}",font=font('body',30,700),fill=rgb(P['white']),anchor='mb')
    else:
        pts=[(L+(R-L)*(x-xs[0])/(xs[-1]-xs[0]),B-(B-T)*y/mx) for x,y in data]
        seg=p*(n-1); k=int(seg); fr=seg-k
        draw=pts[:k+1]+([(pts[k][0]+(pts[k+1][0]-pts[k][0])*fr,pts[k][1]+(pts[k+1][1]-pts[k][1])*fr)] if k<n-1 else [])
        if len(draw)>1:
            poly=draw+[(draw[-1][0],B),(draw[0][0],B)]
            A=Image.new('RGBA',(W,H)); ImageDraw.Draw(A).polygon(poly,fill=rgb(P['amber'],40)); im.paste(A,(0,0),A); d=ImageDraw.Draw(im)
            d.line(draw,fill=rgb(P['amber']),width=8,joint='curve'); hx,hy=draw[-1]; d.ellipse([hx-10,hy-10,hx+10,hy+10],fill=rgb(P['white']))
        for x,_ in data: d.text((L+(R-L)*(x-xs[0])/(xs[-1]-xs[0]),B+30),str(x),font=font('body',24,600),fill=rgb(P['mute']),anchor='mm')
        if hi is not None and seg>=hi:
            px,py=pts[hi]; y=ys[hi]; c=s.get('callout',f'{y:g}')
            f=font('body',32,700); w=d.textlength(c,font=f)+40
            bx=px+30 if px+30+w<W-M else px-30-w
            d.rectangle([bx,py-30,bx+w,py+30],fill=rgb(P['white'])); d.text((bx+20,py),c,font=f,fill=rgb(P['bg']),anchor='lm')
            d.ellipse([px-14,py-14,px+14,py+14],outline=rgb(P['amber']),width=5)
    d.text((M,H-M+20),'Source: '+s.get('source','—'),font=font('body',22,500),fill=rgb(P['mute']),anchor='ls')
    if s.get('example'): example_tag(d)
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
def _wrap(d,txt,f,maxw):
    out=[];cur=''
    for w in txt.split():
        if d.textlength((cur+' '+w).strip(),font=f)>maxw: out.append(cur);cur=w
        else: cur=(cur+' '+w).strip()
    return out+[cur]
def t_quote(s,t,dur):
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    d.text((M+40,170),'“',font=font('head',400),fill=rgb(P['amber']))
    f=font('body',64,600); lines=_wrap(d,s['text'],f,W-2*M-240)
    words_shown=int(len(s['text'].split())*clamp((t-0.3)/1.5))+1; k=0
    for i,l in enumerate(lines):
        ws=l.split(); vis=' '.join(ws[:max(0,words_shown-k)]); k+=len(ws)
        d.text((M+200,400+i*90),vis,font=f,fill=rgb(P['white']))
    if t>1.6:
        y=400+len(lines)*90+40; d.rectangle([M+200,y,M+260,y+6],fill=rgb(P['teal']))
        d.text((M+280,y+3),s['author'],font=font('body',36,600),fill=rgb(P['teal']),anchor='lm')
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
def t_lessons(s,t,dur):
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    d.text((M,M),s.get('title','3 LESSONS'),font=font('head',110),fill=rgb(P['white']))
    cw=(W-2*M-2*40)/3
    for i,(h,b) in enumerate(s['items']):
        a=prog(t,0.4+i*0.9,0.5)
        if a<=0: continue
        x=M+i*(cw+40); y=330+int(40*(1-a))
        L=Image.new('RGBA',(W,H)); e=ImageDraw.Draw(L)
        e.rectangle([x,y,x+cw,y+560],fill=rgb(P['bg2'])); e.rectangle([x,y,x+cw,y+8],fill=rgb(P['amber']))
        e.text((x+40,y+40),f"0{i+1}",font=font('head',140),fill=rgb(P['amber']))
        for j,l in enumerate(_wrap(e,h.upper(),font('head',64),cw-80)): e.text((x+40,y+210+j*66),l,font=font('head',64),fill=rgb(P['white']))
        for j,l in enumerate(_wrap(e,b,font('body',30,500),cw-80)): e.text((x+40,y+370+j*42),l,font=font('body',30,500),fill=rgb(P['mute']))
        overlay_alpha(im,L,a)
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.2,0.3))
def t_end(s,t,dur):
    im=grid_bg(canvas()); d=ImageDraw.Draw(im)
    text_c(d,(W/2,190),s['question'],font('head',96),rgb(P['white']))
    text_c(d,(W/2,280),'TELL US IN THE COMMENTS',font('body',30,700),rgb(P['teal']))
    # YouTube end-screen element slots (keep empty: YT overlays clickable cards here)
    for i,lab in enumerate(['NEXT: '+s['next'],'WATCH NEXT']):
        x=M+120+i*(860); y=420; d.rectangle([x,y,x+760,y+428],outline=rgb(P['amber'] if i==0 else P['line']),width=4)
        text_c(d,(x+380,y+214),lab,font('head',60),rgb(P['amber'] if i==0 else P['mute']))
    text_c(d,(W/2,960),'GROK STUDIO · SUBSCRIBE',font('body',30,600),rgb(P['mute']))
    return Image.blend(canvas(),im,fade_alpha(t,dur,0.3,0.6))
TEMPL=dict(intro=t_intro,bignumber=t_bignumber,chapter=t_chapter,timeline=t_timeline,map=t_map,chart=t_chart,quote=t_quote,lessons=t_lessons,end=t_end)

# ---------- subtitles: word-highlight ASS ----------
def write_ass(lines,path):
    """lines=[{'start':s,'end':e,'text':'...'}]; words timed evenly unless 'words' [[w,s,e]] given."""
    hdr=f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter,54,&H00FAF7F5,&H00FAF7F5,&H401A0F0B,&H401A0F0B,-1,0,0,0,100,100,0,0,3,14,0,2,{M*2},{M*2},{M},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
    ev=[]
    for L in lines:
        ws=L.get('words')
        if not ws:
            toks=L['text'].split(); tot=sum(len(w)+2 for w in toks); c=L['start']; ws=[]
            for w in toks: d=(L['end']-L['start'])*(len(w)+2)/tot; ws.append([w,c,c+d]); c+=d
        for i,(w,a,b) in enumerate(ws):
            txt=' '.join(('{\\c&H3DC2FF&}'+x+'{\\c&HFAF7F5&}') if j==i else x for j,(x,_,_) in enumerate(ws))
            ev.append(f"Dialogue: 0,{ts(a)},{ts(b if i<len(ws)-1 else L['end'])},Sub,,0,0,0,,{txt}")
    open(path,'w').write(hdr+'\n'.join(ev)+'\n')

# ---------- renderer ----------
def scene_frames(sc):
    dur=sc['dur']; n=int(round(dur*FPS))
    if sc['type']=='footage':
        shots=sc['shots']  # [[start,dur,avail]] resolved by pipeline from clean windows
        fi=0
        for st,sd,av in shots:
            for im in footage_frames(sc['src'],st,sd,sc.get('crisis',False),avail=av):
                t=fi/FPS; im=timeline_bar(im,sc,t); im=stamp(im,sc.get('stamp'),t,dur); im=lower_third(im,sc.get('lower'),t,dur)
                yield im; fi+=1
    elif sc['type']=='bignumber' and sc.get('src'):
        st,_,av=sc['shots'][0]
        for i,bg in enumerate(footage_frames(sc['src'],st,dur,avail=av)): yield t_bignumber(sc,i/FPS,dur,bg)
    else:
        f=TEMPL[sc['type']]
        for i in range(n): yield f(sc,i/FPS,dur)
def render_video(spec,out,scale=None):
    vf=['-vf',f'scale={scale}'] if scale else []
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',*vf,
        '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for sc in spec['scenes']:
        for im in scene_frames(sc): p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait()
def still(sc,t,path):
    for i,im in enumerate(scene_frames(sc)):
        if i>=int(t*FPS): im.save(path); return
if __name__=='__main__':
    spec=json.load(open(sys.argv[1])); render_video(spec,sys.argv[2])
