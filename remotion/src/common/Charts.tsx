import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';

export type Pt = {x: number; y: number};
/** Smooth-ish polyline path through points (catmull-rom to bezier) */
export const smoothPath = (pts: Pt[]) => {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = {x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6}, c2 = {x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6};
    d += ` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
};

type LC = {data: [number, number][]; xMin: number; xMax: number; yMax: number; w: number; h: number; p: number; color?: string; xTicks?: number[]; yTicks?: number[]; yFmt?: (n: number) => string; grid?: boolean; area?: boolean; id: string};
/** Animated line chart; p = 0..1 draw progress. */
export const LineChart: React.FC<LC> = ({data, xMin, xMax, yMax, w, h, p, color = C.amber, xTicks = [], yTicks = [], yFmt = (n) => `$${n}`, grid = true, area = true, id}) => {
  const f = useCurrentFrame();
  const X = (x: number) => ((x - xMin) / (xMax - xMin)) * w, Y = (y: number) => h - (y / yMax) * h;
  const pts = data.map(([x, y]) => ({x: X(x), y: Y(y)}));
  const d = smoothPath(pts);
  const L = getLength(d);
  const head = getPointAtLength(d, Math.max(0.01, L * p)) ?? {x: 0, y: h};
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <svg width={w + 140} height={h + 80} viewBox={`-90 -20 ${w + 140} ${h + 80}`} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id={`ar${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.35} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
        <clipPath id={`cp${id}`}><rect x={-10} y={-50} width={head.x + 10} height={h + 100} /></clipPath>
        <filter id={`gl${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {grid && yTicks.map((t) => (
        <g key={t}><line x1={0} x2={w} y1={Y(t)} y2={Y(t)} stroke="rgba(245,247,250,0.10)" strokeDasharray="4 8" />
          <text x={-18} y={Y(t) + 7} textAnchor="end" fill="rgba(245,247,250,0.5)" fontFamily={F.mono} fontSize={20}>{yFmt(t)}</text></g>
      ))}
      {xTicks.map((t) => (
        <g key={t}><line x1={X(t)} x2={X(t)} y1={h} y2={h + 10} stroke="rgba(245,247,250,0.35)" />
          <text x={X(t)} y={h + 40} textAnchor="middle" fill="rgba(245,247,250,0.55)" fontFamily={F.mono} fontSize={20}>{Math.floor(t)}</text></g>
      ))}
      <line x1={0} x2={w} y1={h} y2={h} stroke="rgba(245,247,250,0.3)" />
      {area && <path d={`${d} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`} fill={`url(#ar${id})`} clipPath={`url(#cp${id})`} />}
      <path d={d} fill="none" stroke={color} strokeWidth={4} strokeDasharray={L} strokeDashoffset={L * (1 - p)} filter={`url(#gl${id})`} strokeLinecap="round" />
      {p > 0.01 && <>
        <line x1={head.x} x2={head.x} y1={head.y} y2={h} stroke={color} strokeOpacity={0.35} strokeDasharray="3 6" />
        <circle cx={head.x} cy={head.y} r={10 + 14 * pulse} fill="none" stroke={color} strokeOpacity={0.5 * (1 - pulse)} strokeWidth={2} />
        <circle cx={head.x} cy={head.y} r={8} fill={color} filter={`url(#gl${id})`} />
      </>}
    </svg>
  );
};

/** ECG heartbeat line, drawn left to right */
export const Heartbeat: React.FC<{w: number; h: number; p: number; color?: string}> = ({w, h, p, color = C.red}) => {
  const seg = [0, 0, 0.05, -0.1, 0.1, 0.9, -0.6, 0.1, 0, 0];
  let d = `M 0 ${h / 2}`; const beats = 5, bw = w / beats;
  for (let b = 0; b < beats; b++) seg.forEach((v, i) => { d += ` L ${b * bw + (i / (seg.length - 1)) * bw} ${h / 2 - v * h * 0.45}`; });
  const L = getLength(d);
  return (
    <svg width={w} height={h}><path d={d} fill="none" stroke={color} strokeWidth={3} strokeDasharray={L} strokeDashoffset={L * (1 - p)} style={{filter: `drop-shadow(0 0 8px ${color})`}} /></svg>
  );
};

/** Enron (ENE) approximate monthly closes, USD (illustrative curve; key points: peak $90.75 Aug-2000, $0.26 Nov-30-2001) */
export const ENE: [number, number][] = [
  [1997.0, 20], [1997.5, 21], [1998.0, 23], [1998.5, 26], [1999.0, 28.5], [1999.3, 36], [1999.6, 39], [1999.9, 44], [2000.1, 70], [2000.3, 72],
  [2000.5, 76], [2000.64, 90.75], [2000.8, 82], [2000.95, 83], [2001.1, 76], [2001.2, 58], [2001.35, 52], [2001.5, 48], [2001.62, 36], [2001.72, 33],
  [2001.8, 26], [2001.84, 14], [2001.87, 9], [2001.9, 4], [2001.91, 0.9], [2001.92, 0.26],
];
export const REVENUE: [number, number][] = [[1996, 13.3], [1997, 20.3], [1998, 31.3], [1999, 40.1], [2000, 100.8]];
