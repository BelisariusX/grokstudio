import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {TL} from '../lib/timeline';
import {DipToBlack, FilmGrain, Letterbox, LightLeak, Vignette} from '../common/Overlays';
import {A0Cold, A1Title, A2Origin, A3Idea} from './ScenesA1';
import {A4Rise, A5Stock, A6Trading, A7Memo} from './ScenesA2';
import {A8Machine, A9Collapse, A10After, A11Epilogue} from './ScenesA3';

const MAP: Record<string, React.FC<{dur: number}>> = {
  cold: A0Cold, title: A1Title, origin: A2Origin, idea: A3Idea, rise: A4Rise, stock: A5Stock,
  trading: A6Trading, memo: A7Memo, machine: A8Machine, collapse: A9Collapse, aftermath: A10After, epilogue: A11Epilogue,
};
export const VariantA: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {TL.scenes.map((s, i) => {
      const Comp = MAP[s.id];
      return (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames} name={`A${i} ${s.id}`}>
          <Comp dur={s.frames} />
          <DipToBlack dur={s.frames} inF={i === 0 ? 30 : 12} outF={i === TL.scenes.length - 1 ? 30 : 10} />
        </Sequence>
      );
    })}
    <LightLeak opacity={0.12} />
    <Vignette strength={0.7} />
    <FilmGrain opacity={0.1} />
    <Letterbox h={66} />
  </AbsoluteFill>
);
