import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {clamp, easeInOut, lerp, rng} from '../lib/anim';
import {TL} from '../lib/timeline';

export const CLIP_SEC: Record<string, number> = {s01_tower: 31, s02_rain: 15, s03_pipe: 12, s04_ticker: 27, s05_power: 13, s06_glass: 15, s07_paper: 9, s08_shred: 82,
  s09_office: 13, s10_aerial: 9, s11_smoke: 23, s12_court: 8, s13_server: 9, s14_money: 11, s15_houston: 31};

/** Graded stock clip with slow Ken Burns move. Auto playbackRate so the shot never runs past the source. */
export const Clip: React.FC<{src: string; dur: number; from?: number; zoom?: [number, number]; x?: [number, number]; y?: [number, number]; filter?: string; opacity?: number; blend?: React.CSSProperties['mixBlendMode']; maxRate?: number}> = ({src, dur, from = 0, zoom = [1.06, 1.16], x = [0, 0], y = [0, 0], filter = 'contrast(1.08) saturate(0.85) brightness(0.85)', opacity = 1, blend, maxRate = 1}) => {
  const f = useCurrentFrame();
  const k = f / Math.max(1, dur);
  const rate = Math.max(0.5, Math.min(maxRate, (CLIP_SEC[src] - from - 0.4) / (dur / 30)));
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity, mixBlendMode: blend}}>
      <OffthreadVideo src={staticFile(`stock/${src}.mp4`)} muted trimBefore={Math.round(from * 30)} playbackRate={rate}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${lerp(zoom[0], zoom[1], k)}) translate(${lerp(x[0], x[1], k)}px, ${lerp(y[0], y[1], k)}px)`, filter}} />
    </AbsoluteFill>
  );
};

export const Shade: React.FC<{top?: number; bottom?: number; left?: number; color?: string}> = ({top = 0.55, bottom = 0.7, left = 0, color = '6,8,13'}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(${color},${top}) 0%, rgba(${color},0) 35%, rgba(${color},0) 60%, rgba(${color},${bottom}) 100%)${left ? `, linear-gradient(90deg, rgba(${color},${left}) 0%, rgba(${color},0) 55%)` : ''}`}} />
);

/** Documentary timeline scrubber 1985–2006 */
const YEAR: Record<string, number> = {cold: 2001.92, title: 2001.92, origin: 1985, idea: 1992, rise: 1998, stock: 2000.64, trading: 2000.9, memo: 2001.62, machine: 2001.0, collapse: 2001.92, aftermath: 2004, epilogue: 2006};
export const Scrubber: React.FC = () => {
  const f = useCurrentFrame();
  const sc = TL.scenes;
  let yr = YEAR[sc[0].id];
  for (let i = 0; i < sc.length; i++) {
    const s = sc[i];
    if (f >= s.start) {
      const prev = YEAR[sc[Math.max(0, i - 1)].id];
      yr = interpolate(f, [s.start, s.start + 45], [prev, YEAR[s.id]], {...clamp, easing: easeInOut});
    }
  }
  const sOrigin = sc.find((s) => s.id === 'origin')!.start, sEpi = sc.find((s) => s.id === 'epilogue')!;
  const o = Math.min(interpolate(f, [sOrigin + 20, sOrigin + 50], [0, 1], clamp), interpolate(f, [sEpi.start + 60, sEpi.start + 100], [1, 0], clamp));
  const W = 1400, X = (y: number) => ((y - 1985) / 21) * W;
  return (
    <div style={{position: 'absolute', left: (1920 - W) / 2, top: 1000, width: W, height: 40, opacity: o}}>
      <div style={{position: 'absolute', top: 10, left: 0, width: W, height: 1, background: 'rgba(245,247,250,0.25)'}} />
      <div style={{position: 'absolute', top: 9, left: 0, width: X(yr), height: 3, background: `linear-gradient(90deg, rgba(255,194,61,0.1), ${C.amber})`}} />
      {Array.from({length: 22}, (_, i) => 1985 + i).map((y) => (
        <div key={y} style={{position: 'absolute', left: X(y), top: y % 5 === 0 ? 4 : 7, width: 1, height: y % 5 === 0 ? 13 : 7, background: 'rgba(245,247,250,0.45)'}} />
      ))}
      {[1985, 1990, 1995, 2000, 2005].map((y) => <div key={y} style={{position: 'absolute', left: X(y) - 30, width: 60, top: 20, textAlign: 'center', fontFamily: F.mono, fontSize: 14, color: 'rgba(245,247,250,0.5)'}}>{y}</div>)}
      <div style={{position: 'absolute', left: X(yr) - 7, top: 4, width: 14, height: 14, borderRadius: 7, background: C.amber, boxShadow: `0 0 16px ${C.amber}`}} />
      <div style={{position: 'absolute', left: X(yr) - 40, top: -26, width: 80, textAlign: 'center', fontFamily: F.mono, fontSize: 16, color: C.amber}}>{Math.floor(yr)}</div>
    </div>
  );
};

/** Stock-certificate style archival card (HTML) */
export const Certificate: React.FC<{title: string; sub: string; year: string; w?: number}> = ({title, sub, year, w = 760}) => (
  <div style={{width: w, height: w * 0.62, background: 'radial-gradient(ellipse at 40% 30%, #efe6cf, #d6c9a8 70%, #b9a985)', padding: 18, boxShadow: '0 40px 100px rgba(0,0,0,0.7)', position: 'relative'}}>
    <div style={{position: 'absolute', inset: 18, border: '3px double #6b5a35'}} />
    <div style={{position: 'absolute', inset: 30, border: '1px solid #6b5a35', backgroundImage: 'repeating-linear-gradient(45deg, rgba(107,90,53,0.06) 0 2px, transparent 2px 9px)'}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#3b311c', textAlign: 'center'}}>
      <div style={{fontFamily: F.sans, fontSize: 16, letterSpacing: 10, fontWeight: 600}}>{year}</div>
      <div style={{fontFamily: F.news, fontWeight: 700, fontSize: w * 0.068, marginTop: 14, lineHeight: 1.05, padding: '0 60px'}}>{title}</div>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: w * 0.03, marginTop: 14}}>{sub}</div>
      <div style={{width: 120, height: 120, borderRadius: 60, border: '2px solid #6b5a35', marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.news, fontSize: 26}}>SEAL</div>
    </div>
  </div>
);

/** 3D document plane with canvas texture (redrawn when `hl` changes) */
const LINES = ['The partnership will purchase assets from the company at', 'a price determined by the company. Gains are recognized', 'immediately. The partnership is not consolidated.', 'Equity is provided by the company in the form of', 'restricted stock. Hedge value depends on the share price.', 'Should the share price decline, the vehicle may be unable', 'to meet its obligations. Disclosure: limited.', 'Approved by the board of directors, special committee.'];
export const DocPlane: React.FC<{position: [number, number, number]; rotation?: [number, number, number]; seed: number; title: string; hl?: number; hlLine?: number; w?: number}> = ({position, rotation = [0, 0, 0], seed, title, hl = -1, hlLine = 2, w = 3.4}) => {
  const [handle] = useState(() => delayRender(`doc ${seed}`));
  const [ready, setReady] = useState(false);
  const {cv, tex} = useMemo(() => { const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1160; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return {cv, tex}; }, []);
  useEffect(() => { Promise.all([document.fonts.load('400 30px PlexMono'), document.fonts.load('800 40px Inter')]).then(() => { setReady(true); continueRender(handle); }); }, []); // eslint-disable-line
  const key = hl < 0 ? -1 : Math.round(hl * 60);
  useMemo(() => {
    if (!ready) return;
    const g = cv.getContext('2d')!; const r = rng(seed);
    const gr = g.createRadialGradient(300, 250, 50, 450, 580, 900); gr.addColorStop(0, '#f1ead8'); gr.addColorStop(1, '#c9bd9f'); g.fillStyle = gr; g.fillRect(0, 0, 900, 1160);
    g.fillStyle = '#25211a'; g.font = '800 40px Inter'; g.fillText(title, 70, 120);
    g.font = '400 24px PlexMono'; g.globalAlpha = 0.75; g.fillText(`REF ${Math.floor(r() * 9000 + 1000)}-${Math.floor(r() * 90 + 10)} · CONFIDENTIAL`, 70, 170); g.globalAlpha = 1;
    g.fillRect(70, 200, 760, 3);
    LINES.forEach((l, i) => {
      const y = 280 + i * 92;
      if (i === hlLine && hl >= 0) { g.fillStyle = 'rgba(255,194,61,0.8)'; g.fillRect(64, y - 34, 780 * hl, 46); }
      g.fillStyle = '#25211a'; g.font = '400 25px PlexMono'; g.fillText(l, 70, y);
      if (i === 5) { g.fillStyle = '#0b0b0b'; g.fillRect(70 + r() * 200, y + 18, 300 + r() * 200, 30); }
    });
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(37,33,26,0.35)'; g.fillRect(70, 1040 - i * 0 + (i % 3) * 30 - 60, 200 + r() * 500, 8); }
    tex.needsUpdate = true;
  }, [ready, key]); // eslint-disable-line
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, w * 1.289]} />
      <meshStandardMaterial map={tex} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
    </mesh>
  );
};
