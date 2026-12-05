import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {easeOut, prog} from '../lib/anim';

export type Seg = {t: string; hl?: number; red?: number; color?: string; bold?: boolean};
const Mark: React.FC<{s: Seg}> = ({s}) => {
  const f = useCurrentFrame();
  if (s.red !== undefined) {
    const p = prog(f, s.red, s.red + 14, easeOut);
    return <span style={{backgroundImage: 'linear-gradient(#0a0a0a,#0a0a0a)', backgroundRepeat: 'no-repeat', backgroundSize: `${p * 100}% 92%`, backgroundPosition: '0 60%'}}>{s.t}</span>;
  }
  if (s.hl !== undefined) {
    const p = prog(f, s.hl, s.hl + 22, easeOut);
    const col = s.color ?? 'rgba(255,194,61,0.78)';
    return <span style={{backgroundImage: `linear-gradient(${col},${col})`, backgroundRepeat: 'no-repeat', backgroundSize: `${p * 100}% 70%`, backgroundPosition: '0 70%', fontWeight: s.bold ? 700 : undefined}}>{s.t}</span>;
  }
  return <span style={{fontWeight: s.bold ? 700 : undefined}}>{s.t}</span>;
};

export const Paper: React.FC<{w: number; h: number; children: React.ReactNode; tint?: string; style?: React.CSSProperties}> = ({w, h, children, tint = C.paper, style}) => (
  <div style={{position: 'relative', width: w, height: h, background: `radial-gradient(ellipse at 30% 20%, #f3eddf 0%, ${tint} 55%, #cfc5ad 100%)`,
    boxShadow: '0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.25)', overflow: 'hidden', ...style}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundSize: '512px', opacity: 0.22, mixBlendMode: 'multiply'}} />
    <div style={{position: 'absolute', right: -80, bottom: -60, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,90,40,0.18), rgba(0,0,0,0) 70%)'}} />
    <div style={{position: 'relative', width: '100%', height: '100%'}}>{children}</div>
  </div>
);

export const Memo: React.FC<{head: [string, string][]; paras: Seg[][]; title?: string; font?: string; size?: number; w?: number; h?: number; stamp?: {text: string; at: number}}> = ({head, paras, title = 'MEMORANDUM', font = F.mono, size = 27, w = 1100, h = 1420, stamp}) => {
  const f = useCurrentFrame();
  return (
    <Paper w={w} h={h}>
      <div style={{padding: '90px 100px', fontFamily: font, color: '#1d1b17', fontSize: size, lineHeight: 1.62}}>
        <div style={{fontFamily: F.sans, fontWeight: 800, letterSpacing: 14, fontSize: 30, color: '#2a261f', marginBottom: 34}}>{title}</div>
        {head.map(([k, v], i) => (
          <div key={i} style={{display: 'flex', fontSize: size * 0.9}}><div style={{width: 160, opacity: 0.6}}>{k}</div><div>{v}</div></div>
        ))}
        <div style={{height: 2, background: '#2a261f', opacity: 0.6, margin: '28px 0 36px'}} />
        {paras.map((p, i) => (
          <p key={i} style={{margin: '0 0 30px'}}>{p.map((s, j) => <Mark key={j} s={s} />)}</p>
        ))}
      </div>
      {stamp && f >= stamp.at && (
        <div style={{position: 'absolute', right: 110, top: 120, transform: `rotate(-12deg) scale(${1.6 - 0.6 * prog(f, stamp.at, stamp.at + 8, easeOut)})`,
          opacity: prog(f, stamp.at, stamp.at + 6), border: `6px solid ${C.crimson}`, color: C.crimson, fontFamily: F.sans, fontWeight: 900, fontSize: 54,
          letterSpacing: 8, padding: '8px 26px', mixBlendMode: 'multiply'}}>{stamp.text}</div>
      )}
    </Paper>
  );
};

const FILL = 'The company said in a statement that it would continue operations while it reorganized. Analysts said the collapse would ripple through energy markets for months. Investors who had held the shares through the autumn saw their savings disappear in a matter of weeks. Employees gathered outside the building on Smith Street as the news spread. Regulators said they would review the accounting of the partnerships. ';
export const Newspaper: React.FC<{headline: string; sub: string; date: string; w?: number; h?: number; hlAt?: number}> = ({headline, sub, date, w = 1200, h = 1500}) => (
  <Paper w={w} h={h} tint="#ddd5c2">
    <div style={{padding: '60px 70px', color: '#151412'}}>
      <div style={{textAlign: 'center', fontFamily: F.news, fontWeight: 700, fontSize: 92, letterSpacing: 2}}>The Houston Ledger</div>
      <div style={{display: 'flex', justifyContent: 'space-between', borderTop: '3px solid #151412', borderBottom: '1px solid #151412', padding: '8px 0', marginTop: 10,
        fontFamily: F.sans, fontSize: 18, fontWeight: 600, letterSpacing: 3}}><span>{date}</span><span>FINAL EDITION</span><span>50 CENTS</span></div>
      <div style={{fontFamily: F.news, fontWeight: 700, fontSize: 118, lineHeight: 0.98, marginTop: 34, textAlign: 'center', textTransform: 'uppercase'}}>{headline}</div>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 38, textAlign: 'center', marginTop: 22, opacity: 0.85}}>{sub}</div>
      <div style={{columnCount: 4, columnGap: 34, marginTop: 40, fontFamily: F.serif, fontSize: 17, lineHeight: 1.45, textAlign: 'justify', opacity: 0.78}}>
        {FILL.repeat(9)}
      </div>
    </div>
  </Paper>
);
