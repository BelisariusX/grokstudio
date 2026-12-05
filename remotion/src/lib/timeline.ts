import tl from '../timeline.json';
export type Scene = {id: string; start: number; frames: number; voStart: number; voFrames: number; text: string};
export const TL = tl as {fps: number; total: number; scenes: Scene[]};
export const scene = (id: string) => TL.scenes.find((s) => s.id === id)!;
/** frame (relative to scene start) where `phrase` is spoken, estimated from character position */
export const cue = (id: string, phrase: string, offset = 0) => {
  const s = scene(id);
  const i = s.text.indexOf(phrase);
  if (i < 0) throw new Error(`cue not found: ${id} / ${phrase}`);
  return Math.round(s.voStart - s.start + (s.voFrames * i) / s.text.length + offset);
};
