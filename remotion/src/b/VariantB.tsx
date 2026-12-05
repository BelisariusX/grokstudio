import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {TL} from '../lib/timeline';
import {DipToBlack, FilmGrain, LightLeak, Vignette} from '../common/Overlays';
import {Scrubber} from './Kit';
import {B0Cold, B1Title, B2Origin, B3Idea, B4Rise, B5Stock, B6Trading, B7Memo, B8Machine, B9Collapse, B10After, B11Epilogue} from './ScenesB';

const MAP: Record<string, React.FC<{dur: number}>> = {
  cold: B0Cold, title: B1Title, origin: B2Origin, idea: B3Idea, rise: B4Rise, stock: B5Stock,
  trading: B6Trading, memo: B7Memo, machine: B8Machine, collapse: B9Collapse, aftermath: B10After, epilogue: B11Epilogue,
};
/** Cross-dissolves between scenes (8-frame overlap handled by DipToBlack fades) */
export const VariantB: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {TL.scenes.map((s, i) => {
      const Comp = MAP[s.id];
      return (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames} name={`B${i} ${s.id}`}>
          <Comp dur={s.frames} />
          <DipToBlack dur={s.frames} inF={i === 0 ? 30 : 10} outF={i === TL.scenes.length - 1 ? 30 : 8} />
        </Sequence>
      );
    })}
    <Scrubber />
    <LightLeak opacity={0.1} seed={3} />
    <Vignette strength={0.6} />
    <FilmGrain opacity={0.06} />
  </AbsoluteFill>
);
