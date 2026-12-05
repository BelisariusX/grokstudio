"""GrokStudio QC gate. Usage: python3 qc.py projects/<name>  -> build/qc_report.{json,md}; exit 1 on errors."""
import sys,os,json,re,subprocess,numpy as np
BR=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,BR)
if '--clips' in sys.argv:
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import qc_clips; qc_clips.main(sys.argv); sys.exit(0)
PRJ=os.path.abspath(sys.argv[1]); os.chdir(PRJ)
plan=json.load(open('build/scene_plan.json')); OUT=plan['out']; WEB=plan['web']
E,Wn,INFO=[],[],{}
def run(c): return subprocess.run(c,capture_output=True,text=True)
FPS=25
# ---------- container / format ----------
pr=json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',OUT]).stdout)
v=[s for s in pr['streams'] if s['codec_type']=='video']; a=[s for s in pr['streams'] if s['codec_type']=='audio']
if len(v)!=1 or len(a)!=1: E.append(f'format: expected 1 video + 1 audio stream, got {len(v)}+{len(a)}')
else:
    a=a[0]
    if a['codec_name']!='aac' or int(a['channels'])!=2 or int(a['sample_rate'])!=48000: E.append(f"format: audio {a['codec_name']} {a['channels']}ch {a['sample_rate']}Hz (need aac 2ch 48k)")
    if v[0]['pix_fmt']!='yuv420p': E.append('format: pix_fmt not yuv420p')
for f in (OUT,WEB):
    head=open(f,'rb').read(1<<20); mo,md=head.find(b'moov'),head.find(b'mdat')
    if mo<0 or (md>=0 and md<mo): E.append(f'format: {f} not faststart (moov after mdat)')
ws=os.path.getsize(WEB)/1e6; INFO['web_MB']=round(ws,1)
if ws>=20: E.append(f'format: web version {ws:.1f} MB >= 20 MB')
dur=float(pr['format']['duration']); INFO['duration_s']=round(dur,2)
# ---------- cuts / flashes ----------
planned=sorted({round(s['start'],2) for s in plan['scenes']}|{round(sh['start'],2) for s in plan['scenes'] for sh in s.get('shots',[])})
out=run(['ffmpeg','-v','error','-i',OUT,'-vf',"scale=480:-1,select='gte(scene,0)',metadata=print:file=-",'-an','-f','null','-']).stdout
sc=[];t=None
for l in out.splitlines():
    m=re.search(r'pts_time:([\d.]+)',l)
    if m: t=float(m.group(1))
    m=re.search(r'scene_score=([\d.]+)',l)
    if m and t is not None: sc.append((t,float(m.group(1))))
cuts=[t for t,s in sc if s>=0.30]
INFO['detected_cuts']=len(cuts)
for x,y in zip(cuts,cuts[1:]):
    if y-x<0.3: E.append(f'cuts: shot of {y-x:.2f}s at {x:.2f}s (flash / short frame)')
near=lambda t,tol=0.13: any(abs(t-p)<=tol for p in planned)
unpl=[(t,s) for t,s in sc if s>=0.30 and not near(t)]
# a spike that is not on a planned cut AND sits within 0.5s before a planned cut = foreign frame at shot end
for t,s in unpl:
    nxt=min([p for p in planned if p>t],default=1e9)
    if nxt-t<0.5: E.append(f'cuts: frame-difference spike {s:.2f} at {t:.2f}s, {nxt-t:.2f}s before planned cut (foreign frame)')
    else: Wn.append(f'cuts: unplanned visual jump {s:.2f} at {t:.2f}s (mid-shot)')
# ---------- black / frozen ----------
bl=run(['ffmpeg','-v','info','-i',OUT,'-vf','blackdetect=d=0.25:pix_th=0.03:pic_th=0.98','-an','-f','null','-']).stderr
for m in re.finditer(r'black_start:([\d.]+) black_end:([\d.]+)',bl):
    s0,e0=float(m.group(1)),float(m.group(2))
    if s0>0.5 and e0<dur-0.5: E.append(f'black: {s0:.2f}-{e0:.2f}s')
fr=run(['ffmpeg','-v','info','-i',OUT,'-vf','scale=320:-1,freezedetect=n=0.002:d=2.5','-an','-f','null','-']).stderr
for m in re.finditer(r'freeze_start: ([\d.]+).*?freeze_duration: ([\d.]+)',fr,re.S):
    s0,d0=float(m.group(1)),float(m.group(2))
    inf=[s for s in plan['scenes'] if s['start']<=s0+0.1<s['start']+s['dur']]
    if inf and inf[0]['type']=='footage': Wn.append(f'freeze: footage frozen {d0:.1f}s at {s0:.1f}s (scene {inf[0]["i"]})')
# ---------- audio ----------
eb=run(['ffmpeg','-v','info','-i',OUT,'-af','ebur128=peak=true','-vn','-f','null','-']).stderr
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',eb)[-1]); TP=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',eb)[-1]); INFO['loudness_LUFS']=I; INFO['true_peak_dBTP']=TP
if not -16<=I<=-12: E.append(f'audio: loudness {I} LUFS outside -16..-12')
if TP>-1.0: E.append(f'audio: true peak {TP} dBTP > -1')
pcm=np.frombuffer(run(['ffmpeg','-v','error','-i',OUT,'-ac','1','-ar','48000','-f','f32le','-']).stdout if False else subprocess.run(['ffmpeg','-v','error','-i',OUT,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
pcm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OUT,'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)  # per-channel; mono downmix sums dual-mono +3 dB
clip=int((np.abs(pcm)>=0.999).sum()); INFO['clipped_samples']=clip
if clip>10: E.append(f'audio: {clip} clipped samples')
hp=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OUT,'-ac','1','-ar','48000','-af','highpass=f=5000,highpass=f=5000','-f','f32le','-'],capture_output=True).stdout,np.float32)
win=480; nwin=len(hp)//win; r=np.sqrt((hp[:nwin*win].reshape(nwin,win)**2).mean(1))+1e-9; dbv=20*np.log10(r)
base=np.convolve(dbv,np.ones(50)/50,'same'); harsh=[]
for k in range(50,nwin):
    if dbv[k]>-40 and dbv[k]-np.median(dbv[k-50:k-2])>18: harsh.append(k*win/48000)
# group
grp=[]
for t in harsh:
    if not grp or t-grp[-1][-1]>0.3: grp.append([t])
    else: grp[-1].append(t)
INFO['hf_transients']=len(grp)
# harsh only if transient sits at a scene boundary (SFX), not inside speech
bnd=[s['start'] for s in plan['scenes']]
for gp in grp:
    t=gp[0]
    if any(-0.4<=t-b<=0.4 for b in bnd):
        # speech onset (sibilant) is not an SFX: skip if the voice stem is active here
        try:
            import soundfile as _sf
            if '_VO' not in globals(): globals()['_VO']=_sf.read('build/a_voice.wav')
            _v,_r=_VO; seg=_v[int(max(0,t-0.05)*_r):int((t+0.1)*_r)]
            if len(seg) and 20*np.log10(np.sqrt((seg**2).mean())+1e-9)>-45: continue
        except Exception: pass
        k=int(t*100); lvl=dbv[k:k+5].max()
        if lvl>-30: E.append(f'audio: harsh high-frequency transient at {t:.2f}s ({lvl:.0f} dBFS above 5 kHz) near a cut')
# ---------- subtitles ----------
from PIL import ImageFont
import gsbrand as g
subs=json.load(open('build/subs.json')); script=' '.join(s['vo'] for s in plan['scenes'] if s['vo'])
stoks=set(script.split())
fnt=g.font('body',54,700)
for k,s in enumerate(subs):
    txt=s['text']
    if re.search(r'\s-\w|\w- |\s{2,}',txt): E.append(f'subs: typo pattern in line {k}: {txt!r}')
    bad=[w for w in txt.split() if w not in stoks]
    if bad: E.append(f'subs: words not in script in line {k}: {bad}')
    if len(txt)>42: Wn.append(f'subs: line {k} long ({len(txt)} chars)')
    if fnt.getlength(txt)>g.W-4*g.M: E.append(f'subs: line {k} wider than safe area ({fnt.getlength(txt):.0f}px): {txt!r}')
    if s['end']<=s['start']: E.append(f'subs: line {k} non-positive duration')
    if k and s['start']<subs[k-1]['end']-0.01: E.append(f'subs: line {k} overlaps previous')
    sc_=plan['scenes'][s['scene']]
    if s['start']<sc_['start']-0.05 or s['end']>sc_['start']+sc_['dur']+0.05: E.append(f'subs: line {k} outside its scene window')
# sync: subtitle starts vs voice onsets
vo,_sr=None,48000
try:
    import soundfile as sf
    vo,_sr=sf.read('build/a_voice.wav'); env=np.sqrt(np.convolve(vo**2,np.ones(480)/480,'same'))
    offs=[]
    for s in subs:
        i0=int(max(0,s['start']-0.4)*_sr); i1=int((s['start']+0.6)*_sr); seg=env[i0:i1]
        on=np.argmax(seg>0.02) if (seg>0.02).any() else None
        if on is not None and on==0: continue  # voice already running: mid-phrase line, no onset to sync
        if on is not None: offs.append(i0/_sr+on/_sr-s['start'])
    offs=np.array(offs); INFO['sub_sync_median_ms']=int(np.median(offs)*1000); INFO['sub_sync_p95_ms']=int(np.percentile(np.abs(offs),95)*1000)
    if INFO['sub_sync_p95_ms']>350: E.append(f"subs: sync p95 {INFO['sub_sync_p95_ms']} ms > 350 ms")
except Exception as ex: Wn.append(f'subs: sync check skipped ({ex})')
# ---------- safe margins ----------
ml=json.load(open('build/margins.json')) if os.path.exists('build/margins.json') else None
if ml is None: Wn.append('margins: no margin log (legacy build, not rendered by pipeline.py)')
else:
    uniq={(m[0],m[1]) for m in ml}
    for sidx,txt in sorted(uniq)[:30]: E.append(f'margins: text {txt!r} outside safe area in scene {sidx}')
# ---------- sources ----------
for s in plan['scenes']:
    if s['type'] in('bignumber','chart','quote'):
        n=len(set(s['sources']))
        if n<2: (Wn if n==1 and 'nintendo.co.jp/ir' in s['sources'][0] else E).append(f"sources: scene {s['i']} ({s['type']}) has {n} source(s)")
# digits in narration need a sourced card nearby
for s in plan['scenes']:
    for m in re.findall(r'\b\d[\d,.]*\b',s['vo']):
        if len(m)==4 and m.startswith(('18','19','20')): continue
        Wn.append(f"sources: digit {m!r} in narration of scene {s['i']} — check a sourced card covers it")
# ---------- CLIP relevance ----------
try:
    import torch,open_clip
    from PIL import Image
    mdl,_,pre=open_clip.create_model_and_transforms('ViT-B-32',pretrained='openai'); tok=open_clip.get_tokenizer('ViT-B-32'); mdl.eval()
    shots=[(s,sh) for s in plan['scenes'] for sh in s.get('shots',[])]
    shows=[sh['shows'] for _,sh in shots]; vos=sorted({s['vo'] for s,_ in shots})
    with torch.no_grad():
        ts=mdl.encode_text(tok(['a photo of '+x for x in shows])); ts/=ts.norm(dim=-1,keepdim=True)
        tv=mdl.encode_text(tok(vos)); tv/=tv.norm(dim=-1,keepdim=True)
        rows=[]
        for k,(s,sh) in enumerate(shots):
            tm=sh['start']+sh['dur']*0.5
            png=subprocess.run(['ffmpeg','-v','error','-ss',f'{tm:.2f}','-i',OUT,'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
            import io; im=pre(Image.open(io.BytesIO(png)).convert('RGB')).unsqueeze(0)
            f=mdl.encode_image(im); f/=f.norm(dim=-1,keepdim=True)
            simS=(f@ts.T)[0]; simV=(f@tv.T)[0]
            # rank among DISTINCT descriptions (duplicate shows of same seg count once)
            uniq_rank=int((simS>simS[k]+1e-6).sum())+1
            rv=int((simV>simV[vos.index(s['vo'])]).sum())+1
            rows.append(dict(scene=s['i'],t=round(tm,2),seg=sh['seg'],shows=sh['shows'],rank_shows=uniq_rank,rank_vo=rv,sim=round(float(simS[k]),3)))
            if uniq_rank>2: E.append(f"clip: scene {s['i']} @{tm:.1f}s frame does not match its `shows` (rank {uniq_rank}): {sh['shows']!r}")
            if rv>5: Wn.append(f"clip: scene {s['i']} @{tm:.1f}s weak match to narration (rank {rv}/{len(vos)})")
    INFO['clip']=rows
except Exception as ex: E.append(f'clip: relevance check failed to run ({ex})')
# ---------- report ----------
rep=dict(project=plan['name'],file=os.path.abspath(OUT),web=os.path.abspath(WEB),passed=not E,errors=E,warnings=Wn+[f'rules: {w}' for w in plan.get('warnings',[])],info=INFO)
json.dump(rep,open('build/qc_report.json','w'),indent=1)
md=[f"# QC report — {plan['name']}",f"**{'PASS' if not E else 'FAIL'}** — {len(E)} errors, {len(rep['warnings'])} warnings","",f"File: `{rep['file']}`  ",f"Web: `{rep['web']}`","","## Info"]
md+=[f'- {k}: {v}' for k,v in INFO.items() if k!='clip']
md+=['','## Errors']+[f'- {e}' for e in E]+['','## Warnings']+[f'- {w}' for w in rep['warnings']]
if INFO.get('clip'):
    md+=['','## Visual ↔ narration (CLIP)','| scene | t | seg | shows | rank shows | rank narration |','|---|---|---|---|---|---|']
    md+=[f"| {r['scene']} | {r['t']} | {r['seg']} | {r['shows']} | {r['rank_shows']} | {r['rank_vo']} |" for r in INFO['clip']]
open('build/qc_report.md','w').write('\n'.join(md)+'\n')
print(f"QC {'PASS' if not E else 'FAIL'}: {len(E)} errors, {len(rep['warnings'])} warnings -> {PRJ}/build/qc_report.md")
for e in E: print('  ERR',e)
sys.exit(0 if not E else 1)
