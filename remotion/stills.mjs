// Usage: node stills.mjs VariantA out_dir [fractions]  — renders stills at given fractions of each scene with one bundle
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [,, comp, outDir, fr = '0.35,0.8', only = ''] = process.argv;
const tl = JSON.parse(fs.readFileSync('src/timeline.json', 'utf8'));
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, chromiumOptions: {gl: 'angle'}});
const fracs = fr.split(',').map(Number);
const t0 = Date.now();
for (const s of tl.scenes) {
  if (only && !only.split(',').includes(s.id)) continue;
  for (const q of fracs) {
    const frame = Math.min(tl.total - 1, s.start + Math.round(s.frames * q));
    const out = path.join(outDir, `${comp}_${String(frame).padStart(5, '0')}_${s.id}.jpg`);
    await renderStill({serveUrl, composition, frame, output: out, imageFormat: 'jpeg', jpegQuality: 88, chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 120000});
    console.log('still', frame, s.id);
  }
}
console.log('done', (Date.now() - t0) / 1000, 's');
