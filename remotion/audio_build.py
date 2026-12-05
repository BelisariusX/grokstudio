"""GrokStudio remotion_rd: Kokoro narration + timeline + procedural dark ambient score (own work).
Usage: python audio_build.py   (run from E:\\AI\\GrokStudio\\remotion_rd)"""
import json, os, sys, time, math
import numpy as np, soundfile as sf
from scipy import signal
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "audio"); os.makedirs(OUT, exist_ok=True)
FPS = 30; TOTAL = 5400; SR = 48000
S = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
LEAD, TAIL = 0.7, 0.9

def tts(speed):
    from kokoro_onnx import Kokoro
    V = r"E:\AI\GrokStudio\models\voices"
    k = Kokoro(os.path.join(V, "kokoro-v1.0.onnx"), os.path.join(V, "voices-v1.0.bin"))
    clips = []
    for i, sc in enumerate(S["scenes"]):
        a, sr = k.create(sc["text"], voice=S["voice"], speed=speed, lang="en-us")
        idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, idx[0]-800): idx[-1]+2400]
        a = signal.resample_poly(a, SR, sr).astype(np.float32)
        clips.append(a)
    return clips

t0 = time.time(); speed = S.get("speed", 1.0)
clips = tts(speed)
need = sum(len(c)/SR + LEAD + TAIL for c in clips)
if need > TOTAL/FPS - 10:
    speed = round(speed * need / (TOTAL/FPS - 12), 3); print("re-tts at speed", speed); clips = tts(speed)
durs = [len(c)/SR for c in clips]
base = [d + LEAD + TAIL for d in durs]
spare = TOTAL/FPS - sum(base)
# spread spare time: more air for cold open, title, collapse, epilogue
w = {"cold": 2.0, "title": 2.2, "collapse": 1.6, "epilogue": 2.2, "memo": 1.3}
ws = [w.get(sc["id"], 1.0) for sc in S["scenes"]]
secs = [b + spare*x/sum(ws) for b, x in zip(base, ws)]
frames = [int(round(s*FPS)) for s in secs]; frames[-1] += TOTAL - sum(frames)
tl = []; start = 0
for sc, f, d in zip(S["scenes"], frames, durs):
    tl.append({"id": sc["id"], "start": start, "frames": f, "voStart": start + int(LEAD*FPS), "voFrames": int(math.ceil(d*FPS)), "text": sc["text"]})
    start += f
json.dump({"fps": FPS, "total": TOTAL, "speed": speed, "scenes": tl}, open(os.path.join(ROOT, "proj", "src", "timeline.json"), "w"), indent=1)
N = TOTAL * SR // FPS
voice = np.zeros(N, np.float32)
for c, s in zip(clips, tl):
    o = s["voStart"] * SR // FPS; voice[o:o+len(c)] += c[:N-o]
sf.write(os.path.join(OUT, "voice.wav"), voice, SR)
print("TTS done", round(time.time()-t0, 1), "s, speed", speed, "vo total", round(sum(durs), 1))
for s in tl: print(f'{s["id"]:10s} start {s["start"]/FPS:6.1f}s len {s["frames"]/FPS:5.1f}s vo {s["voFrames"]/FPS:5.1f}s')

# ---------- SRT from script (sentence split, proportional timing) ----------
import re
def ts(x):
    h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int((s-int(s))*1000):03d}"
srt=[]; n=1
for s in tl:
    parts=[p.strip() for p in re.split(r'(?<=[.!?])\s+', s["text"]) if p.strip()]
    tot=sum(len(p) for p in parts); t=s["voStart"]/FPS; D=s["voFrames"]/FPS
    for p in parts:
        d=D*len(p)/tot; srt.append(f"{n}\n{ts(t)} --> {ts(t+d)}\n{p}\n"); n+=1; t+=d
open(os.path.join(OUT,"captions.srt"),"w",encoding="utf-8").write("\n".join(srt))

# ---------- procedural dark ambient score ----------
rng = np.random.default_rng(7)
t = np.arange(N) / SR
def note(m): return 440.0 * 2 ** ((m - 69) / 12)
def pad(freq, amp, tt, det=0.12):
    y = np.zeros(len(tt), np.float32)
    for dv in (-det, 0, det):
        f = freq * 2 ** (dv/12)
        for h in range(1, 7):
            y += (amp / (h**1.6)) * np.sin(2*np.pi*f*h*tt + rng.uniform(0, 6.28)).astype(np.float32)
    return y / 3
# chord per scene (minor/dark): roots in MIDI
chords = {"cold":[38,45,50,53],"title":[38,45,50,57],"origin":[34,41,46,50],"idea":[36,43,48,51],
 "rise":[41,48,53,57],"stock":[43,50,55,58],"trading":[34,41,50,53],"memo":[33,40,45,48],
 "machine":[31,38,43,46],"collapse":[33,40,46,49],"aftermath":[34,41,46,50],"epilogue":[38,45,50,53]}
inten = {"cold":0.7,"title":0.9,"origin":0.55,"idea":0.6,"rise":0.75,"stock":0.8,"trading":0.75,"memo":0.6,"machine":0.85,"collapse":1.0,"aftermath":0.55,"epilogue":0.75}
music = np.zeros(N, np.float32)
for s in tl:
    a = s["start"]*SR//FPS; b = (s["start"]+s["frames"])*SR//FPS
    env = np.zeros(N, np.float32); fade = int(3.0*SR)
    lo, hi = max(0, a-fade//2), min(N, b+fade//2)
    env[lo:hi] = 1.0
    r = np.linspace(0, 1, fade, dtype=np.float32)
    env[lo:lo+fade] *= r[:min(fade, hi-lo)] if lo > 0 else 1
    if hi < N: env[hi-fade:hi] *= r[::-1]
    seg = np.zeros(N, np.float32)
    for j, m in enumerate(chords[s["id"]]):
        seg[lo:hi] += pad(note(m), (0.22 if j == 0 else 0.12), t[lo:hi])
    music += seg * env * inten[s["id"]]
# slow breathing LFO
music *= (0.8 + 0.2*np.sin(2*np.pi*t/11.0)).astype(np.float32)
# lowpass for darkness
b_, a_ = signal.butter(4, 1400/(SR/2)); music = signal.lfilter(b_, a_, music).astype(np.float32)
# air: band-passed noise with slow sweep (two bands crossfaded)
noise = rng.standard_normal(N).astype(np.float32)
b1, a1 = signal.butter(2, [300/(SR/2), 900/(SR/2)], "band"); b2, a2 = signal.butter(2, [1500/(SR/2), 4000/(SR/2)], "band")
air = signal.lfilter(b1, a1, noise)*(0.5+0.5*np.sin(2*np.pi*t/23)) + 0.4*signal.lfilter(b2, a2, noise)*(0.5+0.5*np.cos(2*np.pi*t/31))
music += (0.035*air).astype(np.float32)
# sub pulse (heartbeat) in tension scenes
pulse = np.zeros(N, np.float32)
for s in tl:
    if s["id"] in ("stock", "machine", "collapse", "memo"):
        bpm = 58 if s["id"] != "collapse" else 72
        k = s["start"]/FPS
        while k < (s["start"]+s["frames"])/FPS - 0.5:
            for off, g in ((0, 1.0), (0.28, 0.6)):
                o = int((k+off)*SR); L = int(0.7*SR)
                if o+L < N:
                    tt = np.arange(L)/SR; pulse[o:o+L] += g*0.35*np.sin(2*np.pi*(52-14*tt)*tt)*np.exp(-tt*7)*np.minimum(1, tt/0.012)
            k += 60/bpm
music += pulse
# soft booms at chapter starts (soft attack, rules: <= -20 dB)
for s in tl:
    if s["id"] in ("title", "origin", "rise", "memo", "collapse", "epilogue"):
        o = s["start"]*SR//FPS; L = int(3.0*SR); tt = np.arange(L)/SR
        boom = 0.5*np.sin(2*np.pi*(58-22*tt)*tt)*np.exp(-tt*1.6)*np.minimum(1, tt/0.06)
        music[o:o+L] += boom[:N-o].astype(np.float32)
# reverb: exponentially decaying noise IR
L = int(3.2*SR); ir = rng.standard_normal(L).astype(np.float32)*np.exp(-np.arange(L)/SR*2.2).astype(np.float32); ir /= np.sqrt((ir**2).sum())
wet = signal.fftconvolve(music, ir)[:N].astype(np.float32)
music = 0.6*music + 0.55*wet
# global fades
fi = int(2.5*SR); music[:fi] *= np.linspace(0, 1, fi); fo = int(5*SR); music[-fo:] *= np.linspace(1, 0, fo)
music /= np.max(np.abs(music)) + 1e-9
# ducking under voice
env = np.abs(voice); win = int(0.25*SR)
env = signal.fftconvolve(env, np.ones(win)/win)[:N]
duck = 1.0 - 0.55*np.clip(env/0.04, 0, 1)
duck = signal.fftconvolve(duck, np.ones(int(0.3*SR))/int(0.3*SR), mode="same")
music_d = (music * duck).astype(np.float32)
sf.write(os.path.join(OUT, "music.wav"), np.stack([music_d, np.roll(music_d, 240)], 1), SR)
# rough pre-mix (final loudness via ffmpeg loudnorm 2-pass)
vrms = np.sqrt(np.mean(voice[np.abs(voice) > 0.01]**2)); mrms = np.sqrt(np.mean(music_d**2))
mus_gain = (vrms/mrms) * 10**(-12/20)   # music ~12 dB under voice
mix = np.stack([voice + mus_gain*music_d, voice + mus_gain*np.roll(music_d, 240)], 1)
mix /= np.max(np.abs(mix)) / 0.7
sf.write(os.path.join(OUT, "premix.wav"), mix.astype(np.float32), SR, subtype="FLOAT")
print("audio done", round(time.time()-t0, 1), "s")
