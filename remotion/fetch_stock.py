"""Fetch dark atmospheric Pexels clips for Variant B. Key read by pexels.py (never printed)."""
import os, sys, json, requests
sys.path.insert(0, r"E:\AI\GrokStudio")
import pexels
OUT = r"E:\AI\GrokStudio\remotion_rd\proj\public\stock"
os.makedirs(OUT, exist_ok=True)
Q = [
 ("s01_tower", "skyscraper night dark"),
 ("s02_rain", "rain window night city lights"),
 ("s03_pipe", "pipeline industrial night"),
 ("s04_ticker", "stock market numbers screen"),
 ("s05_power", "power lines night"),
 ("s06_glass", "glass office building reflection"),
 ("s07_paper", "documents papers desk dark"),
 ("s08_shred", "paper shredder"),
 ("s09_office", "empty office night"),
 ("s10_aerial", "city aerial night"),
 ("s11_smoke", "smoke dark background"),
 ("s12_court", "courthouse columns"),
]
used=set(); credits=[]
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
json.dump(credits, open(os.path.join(OUT,"credits.json"),"w"), indent=1)
