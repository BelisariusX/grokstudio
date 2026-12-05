import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
const fonts: [string, string, string, string?][] = [
  ['Playfair', 'fonts/PlayfairDisplay.ttf', '400 900'],
  ['Playfair', 'fonts/PlayfairDisplay-Italic.ttf', '400 900', 'italic'],
  ['Inter', 'fonts/Inter.ttf', '100 900'],
  ['Bebas', 'fonts/BebasNeue-Regular.ttf', '400'],
  ['PlexMono', 'fonts/IBMPlexMono-Regular.ttf', '400'],
  ['PlexMono', 'fonts/IBMPlexMono-Medium.ttf', '500'],
  ['SpecialElite', 'fonts/SpecialElite-Regular.ttf', '400'],
  ['OldStandard', 'fonts/OldStandard-Bold.ttf', '700'],
];
let loaded = false;
export const ensureFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const [family, url, weight, style] of fonts) {
    loadFont({family, url: staticFile(url), weight, style: style ?? 'normal'});
  }
};
