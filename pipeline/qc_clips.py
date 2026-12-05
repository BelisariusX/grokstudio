"""Per-clip CPU heuristics for generated footage (Wan/Depthflow). Usage: python3 qc.py --clips DIR [--ocr]"""
import cv2,numpy as np,glob,os,sys,json
TH=dict(frozen_run=12,frozen_diff=0.03,black_luma=12,black_frac=0.08,blur_lap=25,flicker_z=6.0,flicker_abs=18,warp_mag=9.5,warp_div=1.125)
def analyse(path,ocr=False):
    cap=cv2.VideoCapture(path); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(416,240)))
    n=len(fr); r={"frames":n,"flags":[]}
    if n<8: r["flags"].append("too_short"); return r
    a=np.stack(fr).astype(np.float32); luma=a.mean((1,2))
    an=(a-a.mean())/(a.std()+1e-3)*40; d=np.abs(np.diff(an,axis=0)).mean((1,2)); run=best=0  # contrast-normalised so dark shots are not 'frozen'
    for v in d: run=run+1 if v<TH["frozen_diff"] else 0; best=max(best,run)
    r["frozen_run"]=int(best)
    if best>=TH["frozen_run"]: r["flags"].append(f"frozen {best}f")
    bf=float((luma<TH["black_luma"]).mean()); r["black_frac"]=round(bf,3)
    if bf>TH["black_frac"]: r["flags"].append(f"black {bf:.0%}")
    lap=np.array([cv2.Laplacian(x,cv2.CV_32F).var() for x in fr[::4]]); r["blur_min"]=round(float(lap.min()),1)
    if np.median(lap)<TH["blur_lap"]: r["flags"].append(f"blurry lap={np.median(lap):.0f}")
    dl=np.abs(np.diff(luma)); z=(dl-np.median(dl))/(np.median(np.abs(dl-np.median(dl)))+0.3)
    if (dl>TH["flicker_abs"]).any() or (z>TH["flicker_z"]*3).any(): r["flags"].append(f"flicker dL={dl.max():.0f}")
    r["flicker_max"]=round(float(dl.max()),1); mags=[];divs=[]
    for i in range(0,n-2,3):
        fl=cv2.calcOpticalFlowFarneback(fr[i],fr[i+2],None,0.5,3,15,3,5,1.2,0)
        m=np.linalg.norm(fl,axis=2); mags.append(float(np.percentile(m,95)))
        dx=cv2.Sobel(fl[...,0],cv2.CV_32F,1,0); dy=cv2.Sobel(fl[...,1],cv2.CV_32F,0,1); divs.append(float(np.percentile(np.abs(dx+dy),99)))
    r["warp_p95"]=round(max(mags),2); r["div_p99"]=round(max(divs),2)
    if max(mags)>TH["warp_mag"]: r["flags"].append(f"warp/fast motion {max(mags):.1f}px")
    if max(divs)>TH["warp_div"]*8: r["flags"].append(f"warp tearing div={max(divs):.1f}")
    if ocr:
        try:
            import pytesseract
            from PIL import Image
            txt="".join(pytesseract.image_to_string(Image.fromarray(fr[n//2])).split())
            if len(txt)>=6: r["flags"].append(f"text '{txt[:20]}'")
        except Exception as e: r["ocr"]="skip:"+type(e).__name__
    return r
def main(argv):
    d=argv[argv.index("--clips")+1]; ocr="--ocr" in argv; out={}
    for f in sorted(glob.glob(os.path.join(d,"*.mp4"))):
        out[os.path.basename(f)]=r=analyse(f,ocr); print(("FLAG " if r["flags"] else "ok   ")+os.path.basename(f),r["flags"] or "",flush=True)
    json.dump(out,open(os.path.join(d,"clip_qc.json"),"w"),indent=1)
    print("flagged",sum(1 for v in out.values() if v["flags"]),"of",len(out))
if __name__=="__main__": main(sys.argv)
