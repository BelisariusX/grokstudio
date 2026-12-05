# GrokStudio — LESSONS (enforced on every build)

`pipeline.py` reads this file at start. Rules tagged **[auto]** are enforced in code by `rules.py` (before the build) or `qc.py` (after the build).
If a build fails these rules, it is NOT sent to the user. Add a new rule here after every review round.

## R1. Cuts & source footage (round 4: flash before every cut)
- [auto] A shot may use frames ONLY from one clean window of the source (`source_index.py`): skip 0.1 s after a cut and drop the last 0.35 s before the next cut or spike. Never cut a concatenated clip by narration time.
- [auto] A scene longer than its window is stretched (max 1.6×) and then holds the last frame. Foreign frames are never allowed.
- [auto] No white or black "flash" effects at cuts. No shot is shorter than 0.3 s. qc.py fails the build on scene-change spikes that do not land on a planned cut.
- [auto] Source segments without a clean window (for example glitchy generations) cannot be used.

## R2. Sound (round 4: harsh transition whoosh)
- [auto] No noise whooshes on transitions. The only allowed transition sound is a soft low-passed swell at about −30 dB. Ticks are low-passed (<2 kHz) and at about −30 dB. Booms and stingers stay at −20 dB or lower and are soft.
- [auto] Final audio: AAC, stereo, 48 kHz, loudness −14 LUFS (allowed range −16…−12), true peak ≤ −1 dBTP, no clipping, no harsh high-frequency transients (5 kHz+ jump > 12 dB).

## R3. Visual = narration (round 4: barrels shown under the carpenter line)
- [auto] Every footage shot declares `shows` (a literal description of what is in the frame). qc.py checks it with CLIP: the frame must rank its own `shows` in the top 2 (otherwise error) and its narration in the top 5 (otherwise warning).
- If the footage cannot literally show what the narration says (a specific person, game or event we do not have footage of), use a branded card (bignumber, quote, map or chart) or archival or stock footage. Never use "close enough" footage.
- Named people get a lower third only when the shot is about that person.

## R4. Generation prompts
- [auto] Every generated shot has a detailed per-shot prompt (≥ 25 words) covering subject, action, setting, era, lens or camera move, and lighting.
- [auto] Few people: at most 3 people in a shot. No crowds, audiences, paparazzi or "people with cameras" (forbidden words: crowd, audience, paparazzi, photographers, cameras flashing, spectators).
- No readable text or logos in generations. Text is added by the brand templates.

## R5. Facts & numbers
- [auto] Every on-screen number (bignumber, chart, quote) has ≥ 2 sources in `sources`. A single-source number is allowed only when the source is the company's official IR page, and it is then flagged as a warning in the report.
- Never fake or "approximate" a number. Without verified data there is no chart.
- Unverified quotes are removed.

## R6. Subtitles
- [auto] Subtitle text is always the script text. Whisper is only used for timing (difflib alignment), so ASR artifacts like "short -stay" cannot appear.
- [auto] Lines are ≤ 40 characters, fit inside W − 4M, do not overlap, and stay inside their scene's voice window.

## R7. Layout
- [auto] All burned-in text stays inside the safe area (x: M/2 … W − M/2; y: 8 … H − 24). bignumber values auto-shrink to fit.

## R8. Output
- [auto] Exactly one final file per version: `<project>_1080p.mp4` plus a `<project>_web.mp4` under 20 MB. H.264 yuv420p, AAC stereo 48 kHz, `+faststart` (moov before mdat).
- qc.py must pass (exit 0) before anything is sent. The QC report path is always included in the delivery message.

## Root cause: flash frame before cuts (round 4, 31.10.2026)
1. The old `build.py` cut shots out of the concatenated pilot (`nintendo_pilot_web.mp4`, 29 clips) by narration time (`src_t` plus the scene duration). When a scene was longer than its source clip, its last 0.1–0.5 s came from the NEXT clip. qc.py on the old file found 12 such spikes, 0.13–0.46 s before a cut.
2. The crisis option `flash=True` blended white over the first 2 frames of each shot and produced 0.08 s shots (96.7 / 99.7 / 102.7 / 105.7 s).
3. Some source clips have generation glitches inside them (15.8–17.2, 92–93.8, 158.8–162.8, 175.5 s).

Fix in the template:
- `source_index.py` builds clean windows.
- `gsbrand.footage_frames(..., avail=)` decodes only the window, then stretches up to 1.6× and holds the last frame.
- `flash` was removed.
- `rules.py` rejects segments without a clean window and rejects `flash`.

## Root cause: harsh transitions (round 4)
- The old mix put band-limited white noise on EVERY cut (a 0.35 s whoosh at 0.18 amplitude), plus a 1800 Hz tick at 0.25 and a 55 Hz boom at 0.45. The result also clipped: 34,040 clipped samples, TP −0.3 dBTP.
- pipeline.py now uses a 110 Hz low-passed swell at −30 dB on chapter cards only, a tick low-passed below 1.5 kHz at −30 dB, a boom at −22 dB with a soft attack, and an intro chord at −24 dB.

## Root cause: "short -stay" in subtitles
- The old build used whisper's text when the word count differed. pipeline.py now always uses the script text and only takes timing from whisper.

## Per-clip QC for generated footage (31.10.2026, LEGO pilot)
- `python3 qc.py --clips DIR [--ocr]` (qc_clips.py) runs on CPU (opencv-headless): frozen run (frame diff <0.03 for ≥12 frames), black frames (luma<12 >8%), blur (median Laplacian var <25), flicker (luma jump >18), warp (Farneback flow p95 >9.5 px per 2 frames, or flow divergence p99 >9), optional OCR (pytesseract) for text that leaked into the frame. Writes DIR/clip_qc.json.
- Calibration on the first 7 Wan clips: the detector caught `duck` (a hand or red object slides into frame) and `workshop` (a man walks in mid-clip). Those are real foreign-object or person entries. Lower thresholds (9.0 / 7.2) also flagged good clips (fire motion, sanding hands), so they were raised.
- Policy: a flagged Wan clip gets ONE regeneration with a new seed and a prompt that tightens static camera / no hands / nobody enters. If it is flagged again, replace it with a Depthflow-style parallax clip of the same still.
- When the GPU is busy with Wan, the parallax clips are rendered on the box CPU: Depth-Anything-V2-Base (≈1 s/still), then cv2.remap parallax with a feathered depth (dilate 9 + blur 5) at 1280x720@25, 12 s, ≈4 s per clip. This needs no GPU contention.
- A/B `--disable-pinned-memory`: warm 132 s vs 133.5 s per clip (832x480, 81 frames, 4 steps). That is no measurable gain, so the default (pinned on) is kept.
- LEGO pilot result: 28 Wan clips QC'd, 10 flagged (mostly warp/fast motion on people and moving objects: child, train, tower, sketch, factory, minifig, castle; click = black 30%). Only duck/workshop had the pre-planned regen: duck_r2 passed, workshop_r2 flagged again -> DF. The other 8 went straight to DF to save time (deviation from the one-regen policy, logged). Lesson: Wan I2V at 4 steps warps whenever the prompt implies motion of people or vehicles; prefer static-camera, slow ambient-motion prompts (smoke, light, water) and use DF for anything with figures.
- Jobs JSON written by PowerShell Set-Content has a UTF-8 BOM, which crashes run_wan.py. Write with UTF8Encoding($false) or read with utf-8-sig.
- Length control: Kokoro speed 1.15 + pad 0.4 s took the LEGO plan from 28.1 to 25.5 min without cutting script text.
