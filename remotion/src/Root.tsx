import React from 'react';
import {Composition} from 'remotion';
import {TL} from './lib/timeline';
import {ensureFonts} from './lib/fonts';
import {VariantA} from './a/VariantA';
import {VariantB} from './b/VariantB';
ensureFonts();
export const Root: React.FC = () => (
  <>
    <Composition id="VariantA" component={VariantA} durationInFrames={TL.total} fps={30} width={1920} height={1080} />
    <Composition id="VariantB" component={VariantB} durationInFrames={TL.total} fps={30} width={1920} height={1080} />
  </>
);
