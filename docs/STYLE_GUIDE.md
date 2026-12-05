# GrokStudio Style Guide v1 ("Night Market")
Working brand name: **Night Market**. The channel name is still a placeholder. Code: `pipeline/gsbrand.py`. Colour-grade LUT: `assets/grokstudio_nightmarket.cube`.

> Safe public excerpt of the internal style guide. Section 8 is the target video structure. Some details (for example sound cues in section 7) were later tightened in `docs/LESSONS.md`; where they differ, LESSONS wins.

## 1. Palette
| Role | HEX | Use |
|---|---|---|
| Background | `#0B0F1A` | all cards, bars, subtitle box |
| Background 2 | `#141A2A` | panels, lesson cards, map land |
| Lines / grid | `#26304A` | grid 120 px, axes, inactive timeline |
| White | `#F5F7FA` | main text |
| Muted | `#8A94A8` | secondary text, sources |
| **Amber** | `#FFC23D` | accent: numbers, current word, active chapter, chart line |
| **Teal** | `#00C2A8` | secondary: subtitles under titles, past chapters, map country, bars |
| **Crisis red** | `#FF4D4D` | crisis chapter, negative numbers, "EXAMPLE" tag |
| Crisis bg | `#1A0B0F` | crisis chapter card background |
Rules: at most one accent per frame. Amber means growth or "now", red means loss or crisis, teal means context.

## 2. Fonts (OFL, free for commercial use)
- **Bebas Neue**: headings and numbers. Big number 320 px, chapter years 200 px, titles 96–110 px, lower-third name 72 px.
- **Inter** (variable, wght 500–700): body 30–36 px, subtitles 54 px Bold, labels 20–28 px.
- Headings are always UPPERCASE. Numbers use thousands separators.

## 3. Grid and margins (1920×1080)
- Title-safe margin is 96 px (5%); action-safe is 48 px. Text never goes beyond 96 px from the edge.
- 120 px grid (16×9 cells) drawn at 24% opacity on cards.
- Zones:
  - top 0–64 px: timeline bar;
  - top left (96, 110): date and place stamp;
  - bottom left (96, H−330): lower third;
  - bottom centre, MarginV 96: subtitles;
  - bottom right: source / EXAMPLE tag.

## 4. Motion
- Easing: easeOutCubic for entrances, smoothstep for camera moves. No bounce or elastic.
- Transitions: a 0.2–0.3 s fade through the background colour. Hard cut inside one scene. In the crisis chapter, hard cuts (the original 2-frame white flash was removed: LESSONS R1).
- Text enters with a 40 px slide plus fade in 0.4 s and exits with a 0.3 s fade.
- Big number: counts up over 1.2 s, the label appears at 0.6 s and the question at 1.6 s.
- Charts: draw-on over about 55% of the scene, the callout appears when the line reaches the key point, and the scene holds for at least 2 s after.
- Footage: a slow push-in of 6% per shot (Ken Burns). Shots last 3–5 s, or 1–1.5 s in the crisis chapter.
- **Timeline bar**: always on over footage. Chapter segments; past chapters teal, the current one fills amber (red in the crisis chapter), with the year and name of the current chapter.

## 5. Footage grade (stock and generated footage are graded the same way)
ffmpeg filter `GRADE`: saturation 0.82, contrast 1.06, brightness −0.03, teal shadows / amber highlights (colorbalance), vignette PI/4.5.
Crisis: `CRISIS_GRADE` (saturation 0.6, red shadows, a stronger vignette).
The same grade is also available as a LUT: `assets/grokstudio_nightmarket.cube` (`lut3d=`).

## 6. Subtitles
ASS, Inter Bold 54, white on a dark plate `#0B0F1A` (75% opacity), bottom centre. The **current word is amber**.
Word timings: for now spread evenly across the line. In production take them from faster-whisper `word_timestamps=True` (passed in `words`).

## 7. Sound cues
- soft low-passed swell (about -30 dB) on chapter cards only; no noise whooshes (LESSONS R2 supersedes the original whoosh);
- low-passed tick at about -30 dB on chapter cards and the timeline;
- low boom at the big number, never louder than -20 dB, soft attack;
- a two-tone chord on the intro;
- music bed at −22 LUFS, ducked under the voice;
- voice at −14 LUFS integrated.

## 8. Video structure (20–25 min)
1. **Hook (0–25 s):** a big number on footage plus a question.
2. **Intro sting:** 3.5–5 s.
3. **Timeline map:** 7 chapters, the crisis one in red.
4. **7 chapters of about 2.5 min each:** chapter card → context (date stamp plus map) → hero (lower third) → event (footage) → number (chart or big number) → bridge (a question into the next chapter).
5. **Crisis chapter:** red accent, crisis grade, fast cuts, red numbers.
6. **"Today":** summary chart.
7. **3 lesson cards.**
8. **End screen:** a question for the comments plus the next company (two empty YouTube end-screen slots).

Pacing: 1 graphic per 20–30 s, about 6–9 cuts per minute (from the internal competitor analysis).

## 9. Data honesty
Every chart has a `Source:` line. Unchecked numbers carry the red tag **EXAMPLE DATA — NOT SOURCED** (`"example": true`). Quotes must be verified.

## 10. Production budget
CPU render of the templates: 77.6 s of 1080p video in about 1 min 07 s on the assistant's computer. For 22 min that is about 15–20 min CPU, which can run in parallel with the GPU.
