"""Index a source video into clean shot windows (root-cause fix for 'flash before cut').
Cause found 31.10.2026: scenes were cut by narration time from a concatenated pilot, so when a scene ran
longer than its source clip the NEXT clip's first frames leaked in at the end (+ generated-clip tails jitter).
Rule: a shot may only use frames inside ONE clean window = [cut+HEAD, next_spike-TAIL]."""
import subprocess,re,json,os,sys
HEAD=0.10; TAIL=0.35; CUT=0.25; SPIKE=0.08; MINWIN=1.0
def scores(src):
    out=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',"select='gte(scene,0)',metadata=print:file=-",'-f','null','-'],capture_output=True,text=True).stdout
    res=[];t=None
    for l in out.splitlines():
        m=re.search(r'pts_time:([\d.]+)',l)
        if m: t=float(m.group(1))
        m=re.search(r'scene_score=([\d.]+)',l)
        if m and t is not None: res.append((t,float(m.group(1))))
    return res
def duration(src): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
def index(src,cache=True):
    cp=src+'.index.json'
    if cache and os.path.exists(cp) and os.path.getmtime(cp)>os.path.getmtime(src): return json.load(open(cp))
    sc=scores(src); D=duration(src)
    cuts=[0.0]+[t for t,s in sc if s>=CUT]+[D]
    segs=[]
    for a,b in zip(cuts,cuts[1:]):
        spikes=[a]+[t for t,s in sc if a<t<b and s>=SPIKE]+[b]
        wins=[(x+HEAD,y-TAIL) for x,y in zip(spikes,spikes[1:]) if y-TAIL-(x+HEAD)>=MINWIN]
        best=max(wins,key=lambda w:w[1]-w[0]) if wins else None
        segs.append(dict(i=len(segs),start=round(a,3),end=round(b,3),clean=[round(best[0],3),round(best[1],3)] if best else None,spikes=len(spikes)-2))
    json.dump(segs,open(cp,'w'),indent=1); return segs
if __name__=='__main__':
    for s in index(sys.argv[1],cache=False): print(s)
