import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, random} from 'remotion';

/** Animated film grain: one tiled noise PNG, jittered every frame (deterministic). */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const f = useCurrentFrame();
  const x = Math.floor(random(`gx${f}`) * 1024), y = Math.floor(random(`gy${f}`) * 1024);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay',
      backgroundImage: `url(${staticFile('fx/grain.png')})`, backgroundPosition: `${x}px ${y}px`, backgroundSize: '1024px 1024px'}} />
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{pointerEvents: 'none',
    background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength * 0.55}) 78%, rgba(0,0,0,${strength}) 100%)`}} />
);

export const Letterbox: React.FC<{h?: number}> = ({h = 68}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: h, background: '#000'}} />
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: '#000'}} />
  </AbsoluteFill>
);

/** Slow drifting warm light leak (screen blend) */
export const LightLeak: React.FC<{color?: string; opacity?: number; seed?: number}> = ({color = '255,170,60', opacity = 0.22, seed = 1}) => {
  const f = useCurrentFrame();
  const x = 30 + 40 * Math.sin(f / 140 + seed), y = 20 + 30 * Math.cos(f / 190 + seed * 2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity,
      background: `radial-gradient(circle at ${x}% ${y}%, rgba(${color},0.55) 0%, rgba(${color},0.12) 25%, rgba(0,0,0,0) 55%)`}} />
  );
};

/** Gentle exposure flicker like a projector / practical light */
export const useFlicker = (amount = 0.03) => {
  const f = useCurrentFrame();
  return 1 - amount * (0.5 + 0.5 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1.3)) - amount * random(`fl${Math.floor(f / 2)}`) * 0.5;
};

export const DipToBlack: React.FC<{dur: number; inF?: number; outF?: number}> = ({dur, inF = 14, outF = 12}) => {
  const f = useCurrentFrame();
  const o = Math.max(f < inF ? 1 - f / inF : 0, f > dur - outF ? (f - (dur - outF)) / outF : 0);
  return <AbsoluteFill style={{background: '#000', opacity: Math.min(1, o), pointerEvents: 'none'}} />;
};

export const Footage: React.FC<{src: string}> = ({src}) => <Img src={staticFile(src)} />;
