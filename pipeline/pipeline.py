"""Canonical GrokStudio build. Usage: python3 pipeline.py projects/<name>
Reads LESSONS.md, validates (rules.py), voices, aligns, mixes, renders, encodes ONE file (+web), runs qc.py."""
import sys,os,json,time,hashlib,subprocess,difflib,re,importlib.util
import numpy as np,soundfile as sf
BR=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,BR)
import gsbrand as g, rules, source_index
SPD=float(os.environ.get('GS_SPEED','1.0')); PAD=float(os.environ.get('GS_PAD','0.6'))
from PIL import ImageDraw
PRJ=os.path.abspath(sys.argv[1]); NAME=os.path.basename(PRJ); os.chdir(PRJ); os.makedirs('build',exist_ok=True)
T0=time.time(); log=open('build/build_timing.log','w')
def L(m): s=f'{time.time()-T0:7.1f}s {m}'; print(s,flush=True); log.write(s+'\n'); log.flush()
assert os.path.exists(os.path.join(BR,'LESSONS.md')); L('LESSONS.md loaded: '+', '.join(re.findall(r'^## (R\d+)',open(os.path.join(BR,'LESSONS.md')).read(),re.M)))
spec=importlib.util.spec_from_file_location('story',os.path.join(PRJ,'story.py')); st=importlib.util.module_from_spec(spec); spec.loader.exec_module(st)
S,TL=st.S,st.TL
IDX=source_index.index(st.SRC)
E,Wn=rules.validate(S,IDX)
for w in Wn: L('RULE WARN '+w)
if E:
    for e in E: L('RULE ERROR '+e)
    sys.exit('rules.py: build aborted')
L(f'rules OK ({len(Wn)} warnings)')
# ---- voice (cached by text hash) ----
from kokoro_onnx import Kokoro
K=None; os.makedirs('build/vo',exist_ok=True)
for i,s in enumerate(S):
    if not s.get('vo'): continue
    p=f"build/vo/{hashlib.md5(('am_michael|'+('' if SPD==1.0 else str(SPD)+'|')+s['vo']).encode()).hexdigest()[:12]}.wav"
    if not os.path.exists(p):
        K=K or Kokoro(os.path.join(BR,'kokoro-v1.0.onnx'),os.path.join(BR,'voices-v1.0.bin'))
        a,sr=K.create(s['vo'],voice='am_michael',speed=SPD,lang='en-us'); sf.write(p,a,sr)
    s['vo_wav']=p; a,sr=sf.read(p); s['vo_len']=len(a)/sr
L('voice done')
LEAD=0.35
for s in S:
    if s.get('vo'): s['dur']=round(max(3.0,LEAD+s['vo_len']+s.get('pad',PAD)),2)
ch=-1
for s in S:
    if s['type']=='chapter': ch=s['n']-1
    s['chap']=ch
# ---- shots: clamp to clean windows ----
for i,s in enumerate(S):
    sp=s.get('shots_spec')
    if not sp: continue
    tw=sum(x.get('w',1) for x in sp); shots=[]; acc=0
    for k,x in enumerate(sp):
        d=round(s['dur']*x.get('w',1)/tw*25)/25 if k<len(sp)-1 else round((s['dur']-acc)*25)/25
        a,b=IDX[x['seg']]['clean']; av=b-a
        st0=a+max(0,(av-d)/2) if av>d else a   # centre inside window when longer
        shots.append([round(st0,3),d,round(min(av,d),3)]); acc+=d
        x['stretch']=round(d/av,2)
        if d/av>1.6: L(f'  scene {i} seg {x["seg"]}: window {av:.1f}s < {d:.1f}s -> slow-mo 1.6x + hold')
    s['shots']=shots
for i,s in enumerate(S):
    if s['type']=='footage':
        c=s['ch']; idx=[j for j,x in enumerate(S) if x.get('ch',x.get('chap'))==c and x['type']=='footage']
        s['timeline']=dict(chapters=TL,current=c,frac=idx.index(i)/len(idx),crisis=s.get('crisis',False))
starts=[];t=0
for s in S: starts.append(t); t+=s['dur']
TOTAL=t; L(f'plan: {len(S)} scenes, {TOTAL:.1f}s')
if os.environ.get('GS_PLANONLY'): sys.exit(0)
# ---- subtitles: script text, whisper timing via difflib ----
from faster_whisper import WhisperModel
wm=WhisperModel('small.en',device='cpu',compute_type='int8'); lines=[]
def norm(w): return ''.join(c for c in w.lower() if c.isalnum())
for i,s in enumerate(S):
    if not s.get('vo'): continue
    a,sr=sf.read(s['vo_wav']); a16=np.interp(np.arange(0,len(a),sr/16000),np.arange(len(a)),a).astype(np.float32)
    ww=[w for sg in wm.transcribe(a16,word_timestamps=True,initial_prompt=s['vo'])[0] for w in sg.words]
    toks=s['vo'].split(); off=starts[i]+LEAD; tim=[None]*len(toks)
    if ww:
        sm=difflib.SequenceMatcher(None,[norm(t) for t in toks],[norm(w.word) for w in ww],autojunk=False)
        for blk in sm.get_opcodes():
            tag,i1,i2,j1,j2=blk
            if tag=='equal':
                for k in range(i2-i1): tim[i1+k]=(ww[j1+k].start,ww[j1+k].end)
            elif j2>j1:   # replace: spread whisper span over script tokens
                a0,b0=ww[j1].start,ww[j2-1].end; n=i2-i1
                for k in range(n): tim[i1+k]=(a0+(b0-a0)*k/n,a0+(b0-a0)*(k+1)/n)
    # fill gaps by interpolation
    known=[k for k,x in enumerate(tim) if x]
    for k in range(len(toks)):
        if tim[k]: continue
        prv=max([j for j in known if j<k],default=None); nxt=min([j for j in known if j>k],default=None)
        a0=tim[prv][1] if prv is not None else 0; b0=tim[nxt][0] if nxt is not None else s['vo_len']
        gap=[j for j in range(k,len(toks)) if not tim[j] and (nxt is None or j<nxt)]; n=len(gap)
        for q,j in enumerate(gap): tim[j]=(a0+(b0-a0)*q/n,a0+(b0-a0)*(q+1)/n)
    if not ww: L(f'  scene {i}: no whisper words, even timing')
    words=[[tk,off+a,off+b,i] for tk,(a,b) in zip(toks,tim)]
    cur=[]
    for w in words:
        cur.append(w)
        if len(cur)>=7 or sum(len(x[0])+1 for x in cur)>36 or w[0][-1] in '.?!:':
            lines.append(cur); cur=[]
    if cur: lines.append(cur)
ev=[]
for k,ln in enumerate(lines):
    end=ln[-1][2]+0.25
    if k+1<len(lines): end=min(end,lines[k+1][0][1])
    for j in range(len(ln)-1): ln[j][2]=ln[j+1][1]
    ev.append(dict(start=ln[0][1],end=end,text=' '.join(x[0] for x in ln),words=[x[:3] for x in ln],scene=ln[0][3]))
g.write_ass(ev,'build/subs.ass'); json.dump(ev,open('build/subs.json','w')); L(f'subtitles: {len(ev)} lines (script text)')
# ---- audio ----
SR=48000; N=int((TOTAL+1)*SR); V=np.zeros(N)
for i,s in enumerate(S):
    if s.get('vo'):
        a,sr=sf.read(s['vo_wav']); a=np.interp(np.arange(0,len(a),sr/SR),np.arange(len(a)),a)
        p=int((starts[i]+LEAD)*SR); V[p:p+len(a)]+=a[:N-p]
tt=np.arange(N)/SR
def note(f): return 440*2**((f-69)/12)
KEYS={-1:[57,60,64,69],0:[57,60,64,67],1:[55,59,62,66],2:[45,48,51,55],3:[60,64,67,71],4:[62,66,69,73],5:[64,68,71,76],6:[60,64,67,72]}
Mu=np.zeros(N)
for c in sorted(set(s['chap'] for s in S)):
    idx=[i for i,s in enumerate(S) if s['chap']==c]
    a=int(starts[idx[0]]*SR); b=int((starts[idx[-1]]+S[idx[-1]]['dur'])*SR); seg=tt[a:b]-tt[a]
    crisis=c==2; chn=KEYS.get(c,KEYS[-1]); x=np.zeros(b-a)
    for n in chn: x+=np.sin(2*np.pi*note(n)*seg)*(0.6+0.4*np.sin(2*np.pi*0.07*seg+n))
    x+=0.8*np.sin(2*np.pi*note(chn[0]-12)*seg)
    bpm=118 if crisis else 96; beat=60/bpm; ph=(seg%beat)/beat
    arp=np.array(chn)[((seg//beat)%len(chn)).astype(int)]
    x+=1.0*np.sin(2*np.pi*440*2**((arp+12-69)/12)*seg)*(1-np.exp(-ph*120))*np.exp(-ph*6)  # soft attack, no click
    if crisis: x+=1.2*np.sin(2*np.pi*50*seg)*(1-np.exp(-ph*80))*np.exp(-ph*8)
    env=np.minimum(1,np.minimum(seg/1.5,(seg[-1]-seg)/1.5+0.001)); Mu[a:b]+=x*env/len(chn)*0.25
SX=np.zeros(N); db=lambda d:10**(d/20)
def add(t,x):
    i=int(t*SR); SX[i:i+len(x)]+=x[:N-i]
def lp(x,fc):  # one-pole low-pass applied twice
    a=np.exp(-2*np.pi*fc/SR); 
    for _ in range(2):
        y=np.zeros_like(x); acc=0.0
        for k in range(len(x)): acc=(1-a)*x[k]+a*acc; y[k]=acc
        x=y
    return x
def swell(n):  # soft low-passed tone swell, no noise
    x=np.arange(n)/SR; return np.sin(2*np.pi*110*x)*np.sin(np.linspace(0,np.pi,n))**2
SW=lp(swell(int(0.6*SR)),400); SW*=db(-30)/np.abs(SW).max()
xt=np.arange(int(.12*SR))/SR; TICK=lp(np.sin(2*np.pi*900*xt)*(1-np.exp(-xt*400))*np.exp(-xt*35),1500); TICK*=db(-30)/np.abs(TICK).max()
xb=np.arange(int(.9*SR))/SR; BOOM=np.sin(2*np.pi*55*xb)*(1-np.exp(-xb*60))*np.exp(-xb*4); BOOM*=db(-22)/np.abs(BOOM).max()
xi=np.arange(int(1.6*SR))/SR; CH=(np.sin(2*np.pi*220*xi)+0.6*np.sin(2*np.pi*330*xi))*(1-np.exp(-xi*15))*np.exp(-xi*2); CH*=db(-24)/np.abs(CH).max()
for i,s in enumerate(S):
    t=starts[i]
    if s['type'] in('chapter',): add(max(0,t-0.3),SW); add(t+0.2,TICK)
    if s['type']=='timeline': add(t+0.2,TICK)
    if s['type']=='bignumber': add(t+0.1,BOOM)
    if s['type']=='intro': add(t+0.1,CH)
for nm,arr in (('a_voice',V),('a_music',Mu),('a_sfx',SX)): sf.write(f'build/{nm}.wav',np.clip(arr,-1,1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','build/a_voice.wav','-i','build/a_music.wav','-i','build/a_sfx.wav','-filter_complex',
 '[0:a]deesser=i=0.6:m=0.6:f=0.5,highshelf=f=5000:g=-8,lowpass=f=11000,asplit=2[v][vsc];[1:a]volume=0.5,highshelf=f=5000:g=-6[mus];[mus][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[duck];'
 '[v][duck][2:a]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.7:level=false,pan=stereo|c0=c0|c1=c0[o]',
 '-map','[o]','-ar','48000','build/mix.wav'],check=True); L('audio mix done (no whoosh, soft SFX)')
# ---- render with safe-margin logging ----
MLOG=[]; CUR=[0]; _orig=ImageDraw.ImageDraw.text
def _text(self,xy,text,*a,**k):
    try:
        if self.im.size==(g.W,g.H) and str(text).strip():
            b=self.textbbox(xy,text,font=k.get('font'),anchor=k.get('anchor'))
            if b[0]<g.M/2 or b[2]>g.W-g.M/2 or b[1]<8 or b[3]>g.H-24: MLOG.append([CUR[0],str(text)[:40],[round(v) for v in b]])
    except Exception: pass
    return _orig(self,xy,text,*a,**k)
ImageDraw.ImageDraw.text=_text
key=hashlib.md5((json.dumps([{k:v for k,v in s.items() if k not in('vo_wav',)} for s in S],sort_keys=True,default=str)+open(os.path.join(BR,'gsbrand.py')).read()).encode()).hexdigest()[:12]
raw=f'build/video_raw_{key}.mp4'
if not os.path.exists(raw):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{g.W}x{g.H}','-r',str(g.FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',raw+'.tmp.mp4'],stdin=subprocess.PIPE)
    for i,sc in enumerate(S):
        CUR[0]=i
        for im in g.scene_frames(sc): p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait(); os.rename(raw+'.tmp.mp4',raw)
    json.dump(MLOG,open(f'build/margins_{key}.json','w')); L('video render done')
else: L('video render cached')
import shutil; shutil.copy(f'build/margins_{key}.json','build/margins.json')
F='/usr/share/fonts/truetype/sand-box/google/Inter'
OUT=f'{NAME}_1080p.mp4'; WEB=f'{NAME}_web.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-i','build/mix.wav','-vf',f'ass=build/subs.ass:fontsdir={F}','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p',
 '-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-shortest','-movflags','+faststart',OUT],check=True); L('final 1080p done')
subprocess.run(['ffmpeg','-v','error','-y','-i',OUT,'-vf','scale=1280:720','-c:v','libx264','-crf','25','-preset','slow','-maxrate','800k','-bufsize','1600k',
 '-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-movflags','+faststart',WEB],check=True); L('web version done')
plan=[]
for i,s in enumerate(S):
    d=dict(i=i,type=s['type'],start=round(starts[i],3),dur=s['dur'],vo=s.get('vo',''),sources=s.get('sources',[]),value=s.get('value'),data=s.get('data'))
    if s.get('shots'):
        t0=starts[i]; d['shots']=[]
        for (a,dd,av),x in zip(s['shots'],s['shots_spec']): d['shots'].append(dict(start=round(t0,3),dur=dd,seg=x['seg'],shows=x['shows'],stretch=x['stretch'])); t0+=dd
    plan.append(d)
json.dump(dict(name=NAME,out=OUT,web=WEB,total=TOTAL,lead=LEAD,warnings=Wn,scenes=plan),open('build/scene_plan.json','w'),indent=1)
L('build done -> running qc.py')
r=subprocess.run([sys.executable,os.path.join(BR,'qc.py'),PRJ]); L(f'qc exit {r.returncode}'); sys.exit(r.returncode)
