"""Fetch dark atmospheric Pexels clips for Variant B. Key read by pexels.py (never printed)."""
import os, sys, json, requests
sys.path.insert(0, r"E:\AI\GrokStudio")
import pexels
OUT = r"E:\AI\GrokStudio\remotion_rd\proj\public\stock"
os.makedirs(OUT, exist_ok=True)
Q = [
 ("s05_power", "high voltage tower night"),
 ("s12_court", "gavel courtroom"),
 ("s13_server", "server room dark"),
 ("s14_money", "dollar bills dark"),
 ("s15_houston", "houston skyline night"),
]
used={18127052,15161525,8518319,38905686,27599833,2406631,8061370,11798288,40806780,33109847,7122113,28454583}; credits=[]
for name, q in Q:
    js = pexels._get("https://api.pexels.com/videos/search", {"query": q, "per_page": 30, "orientation": "landscape", "size": "large"})
    best=None
    for v in js.get("videos", []):
        if v["id"] in used or v["duration"] < 8: continue
        fs=[f for f in v["video_files"] if f.get("width") and f["width"]>=1920 and f["width"]<=2560 and f.get("file_type")=="video/mp4"]
        if not fs: continue
        f=sorted(fs,key=lambda f:f["width"])[0]
        best=(v,f); break
    if not best: print("NONE", name, q); continue
    v,f=best; used.add(v["id"])
    dst=os.path.join(OUT, name+".mp4")
    if not os.path.exists(dst):
        r=requests.get(f["link"], timeout=120); open(dst,"wb").write(r.content)
    credits.append({"file":name+".mp4","query":q,"id":v["id"],"url":v["url"],"author":v["user"]["name"],"dur":v["duration"],"w":f["width"],"h":f["height"]})
    print(name, v["id"], v["duration"], f["width"], v["url"])
old=json.load(open(os.path.join(OUT,"credits.json")))
names={c["file"] for c in credits}
old=[c for c in old if c["file"] not in names]+credits
json.dump(old, open(os.path.join(OUT,"credits.json"),"w"), indent=1)
