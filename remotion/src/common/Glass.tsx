import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, easeOut, prog} from '../lib/anim';
export const glass: React.CSSProperties = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.11), rgba(255,255,255,0.025))', border: '1px solid rgba(255,255,255,0.16)',
  backdropFilter: 'blur(22px) saturate(1.25)', WebkitBackdropFilter: 'blur(22px) saturate(1.25)', borderRadius: 18,
  boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
};
export const GlassCard: React.FC<{start: number; out?: number; style?: React.CSSProperties; children: React.ReactNode; from?: 'up' | 'left' | 'right'; plain?: boolean}> = ({start, out, style, children, from = 'up', plain}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = prog(f, start, start + 24, easeOut);
  const o = out !== undefined ? interpolate(f, [out, out + 14], [1, 0], clamp) : 1;
  const d = (1 - p) * 40;
  const tr = from === 'up' ? `translateY(${d}px)` : from === 'left' ? `translateX(${-d * 2}px)` : `translateX(${d * 2}px)`;
  return <div style={{position: 'absolute', ...(plain ? {} : glass), padding: plain ? 0 : '28px 36px', opacity: p * o, transform: tr, filter: `blur(${(1 - p) * 6}px)`, ...style}}>{children}</div>;
};
