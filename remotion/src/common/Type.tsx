import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {clamp, easeOut, prog} from '../lib/anim';

type RT = {text: string; start: number; size: number; font?: string; weight?: number; color?: string; stagger?: number;
  italic?: boolean; tracking?: number; align?: 'left' | 'center' | 'right'; lineHeight?: number; style?: React.CSSProperties; dur?: number; out?: number; upper?: boolean; glow?: string};
/** Editorial word-by-word mask reveal (slide up from clip + de-blur). out = frame to start fading */
export const RevealText: React.FC<RT> = ({text, start, size, font = F.serif, weight = 600, color = C.white, stagger = 4, italic, tracking = 0,
  align = 'left', lineHeight = 1.08, style, dur = 22, out, upper, glow}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const o = out !== undefined ? interpolate(f, [out, out + 14], [1, 0], clamp) : 1;
  return (
    <div style={{fontFamily: font, fontSize: size, fontWeight: weight, color, fontStyle: italic ? 'italic' : 'normal', letterSpacing: tracking,
      textAlign: align, lineHeight, opacity: o, textTransform: upper ? 'uppercase' : 'none', textShadow: glow, ...style}}>
      {words.map((w, i) => {
        const p = prog(f, start + i * stagger, start + i * stagger + dur, easeOut);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: size * 0.12, marginBottom: -size * 0.12}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`, filter: `blur(${(1 - p) * 8}px)`, opacity: p}}>
              {w}{i < words.length - 1 ? '\u00A0' : ''}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const Kicker: React.FC<{text: string; start: number; color?: string; size?: number; out?: number; line?: boolean}> = ({text, start, color = C.amber, size = 22, out, line = true}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, start + 24, easeOut);
  const o = out !== undefined ? interpolate(f, [out, out + 12], [1, 0], clamp) : 1;
  const chars = Math.floor(text.length * prog(f, start + 4, start + 4 + text.length * 1.2, (x) => x));
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: o}}>
      {line && <div style={{width: 64 * p, height: 2, background: color, boxShadow: `0 0 12px ${color}`}} />}
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: size, letterSpacing: size * 0.32, color, textTransform: 'uppercase', whiteSpace: 'pre'}}>
        {text.slice(0, chars)}<span style={{opacity: 0}}>{text.slice(chars)}</span>
      </div>
    </div>
  );
};

export const Counter: React.FC<{from: number; to: number; start: number; dur: number; fmt?: (n: number) => string; style?: React.CSSProperties}> = ({from, to, start, dur, fmt = (n) => Math.round(n).toLocaleString('en-US'), style}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [start, start + dur], [from, to], {...clamp, easing: easeOut});
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{fmt(v)}</span>;
};

export const LowerThird: React.FC<{name: string; role: string; start: number; dur?: number; color?: string; x?: number; y?: number}> = ({name, role, start, dur = 120, color = C.amber, x = 120, y = 800}) => {
  const f = useCurrentFrame();
  const p = prog(f, start, start + 26, easeOut);
  const o = interpolate(f, [start + dur - 14, start + dur], [1, 0], clamp);
  if (f < start - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      <div style={{height: 2, width: 520 * p, background: `linear-gradient(90deg, ${color}, rgba(255,194,61,0))`}} />
      <div style={{overflow: 'hidden', marginTop: 14}}>
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 46, color: C.white, transform: `translateY(${(1 - p) * 100}%)`}}>{name}</div>
      </div>
      <div style={{overflow: 'hidden', marginTop: 4}}>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 20, letterSpacing: 5, color, textTransform: 'uppercase',
          transform: `translateY(${(1 - prog(f, start + 8, start + 34, easeOut)) * 100}%)`}}>{role}</div>
      </div>
    </div>
  );
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/** Chapter card overlay: outlined roman numeral + title. Appears at start, holds, exits. */
export const ChapterCard: React.FC<{n: number; title: string; start: number; dur?: number; color?: string}> = ({n, title, start, dur = 75, color = C.amber}) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur + 16) return null;
  const p = prog(f, start, start + 30, easeOut);
  const o = interpolate(f, [start + dur, start + dur + 16], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 120, top: 130, opacity: o}}>
      <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 150, lineHeight: 1, color: 'transparent', WebkitTextStroke: `1.5px ${color}`,
        opacity: 0.9 * p, transform: `translateX(${(1 - p) * -40}px)`, letterSpacing: 8}}>{ROMAN[n]}</div>
      <div style={{marginTop: 8}}><Kicker text={`Chapter ${ROMAN[n]}`} start={start + 6} color={color} size={18} /></div>
      <div style={{marginTop: 10}}><RevealText text={title} start={start + 10} size={64} font={F.display} weight={400} tracking={4} /></div>
    </div>
  );
};

/** Typewriter text */
export const TypeOn: React.FC<{text: string; start: number; cps?: number; style?: React.CSSProperties; cursor?: boolean}> = ({text, start, cps = 30, style, cursor = true}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((f - start) / 30) * cps)));
  const blink = Math.floor(f / 15) % 2 === 0;
  return <span style={style}>{text.slice(0, n)}{cursor && n < text.length && f >= start ? <span style={{opacity: blink ? 1 : 0}}>▌</span> : null}</span>;
};
