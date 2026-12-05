# GrokStudio

**An automated YouTube documentary studio run by a team of Grok Bots, rendered locally on a consumer AMD GPU.**

GrokStudio turns a company-history topic into a 20–25 minute English documentary in a dark, cinematic style. Grok Bots do the research, production management, quality control and video generation. A local Windows PC (Ryzen 5 7500F, RX 9060 XT 16 GB, 32 GB RAM) generates, assembles and encodes the film.

> **Honest status (6 December 2026): in development. No episode has been published and the YouTube channel does not exist yet.**
> What exists is a working pipeline, several internal pilots (a 25.5-minute company-history film, a 3-minute Nintendo test and short cartoon tests), measured benchmarks, a Remotion motion-graphics prototype and a written rulebook. This repository is the first public cut of that work. The sections below say which parts are measured, which are prototypes and which are plans.

## Samples

Two 59-second excerpts from a 3-minute Remotion prototype, *ENRON: THE CROOKED E*. Both share the same script and voiceover (Kokoro `am_michael`) and differ only in the visual engine.

**This is a draft prototype, not a published episode.** On-screen figures come from the script and have not been fact-checked.

### Hybrid cinema

[![Poster for the hybrid cinema sample](samples/grokstudio_sample_enron.png)](https://github.com/BelisariusX/grokstudio/blob/main/samples/grokstudio_sample_enron.mp4)

Stock footage plus motion graphics, 59 s, 1080p. Cold open, title, Chapter I The Pipeline, and Chapter II The Idea.

### 3D cinema

[![Poster for the 3D cinema sample](samples/grokstudio_sample_enron_3d.png)](https://github.com/BelisariusX/grokstudio/blob/main/samples/grokstudio_sample_enron_3d.mp4)

Procedural 3D, no stock footage, 59 s, 1080p. The same four scenes and the same voiceover as the hybrid clip.

## What is in this repo

| Path | What it is | Status |
|---|---|---|
| `docs/ARCHITECTURE.md` | How the bots and the local PC fit together | written from the real setup |
| `docs/PIPELINE.md` | Stages from topic to QC'd file, with tools and *measured* timings only | measured where marked |
| `docs/BOTS.md` | Role of each Grok Bot and how they hand work to each other | real |
| `docs/STYLE_GUIDE.md` | "Night Market" visual and audio style | real |
| `docs/LESSONS.md` | Rules learned from review rounds; most are enforced in code | real |
| `pipeline/` | Branded assembly template, pre-build rules check and post-build QC | snapshot, see note |
| `samples/` | Two 59 s Enron prototype clips (hybrid and 3D) with poster frames | draft, not a published episode |
| `remotion/` | Remotion 4 + three.js R&D project (two 3-minute style variants) | prototype |
| `prompts/` | Blind-judge rubric, generation and research brief examples | real, sanitised |
| `assets/` | Colour-grade LUT used for the house look | real |
| `FILES_TO_ADD.md` | What else lives on the author's PC and what must never be committed | checklist |

`pipeline/` is a snapshot taken from the assistant-side copy of the template (31 Oct – 1 Nov 2026). The author's PC copy is the source of truth and moved on afterwards (GPU render path). Treat this as readable reference code, not a drop-in release.

## Architecture

```mermaid
flowchart TD
  U[Creator picks a topic] --> BOT[Studio bot: producer<br/>plan, assemble, QC, status every 15 min]
  BOT --> RES[Research bot:<br/>2-source facts, archive stills, licences]
  BOT --> GEN[Generation bot:<br/>Grok video clips, quota checks]
  BOT --> PCB[PC bot: local machine tasks]
  RES --> FS[Factsheet + licensed stills]
  FS --> SCR[Script chain:<br/>draft, critique, humanize, blind judges]
  SCR --> VO[Kokoro TTS voice]
  VO --> VIS[Visuals]
  VIS --> A[Archive / Pexels / Wikimedia]
  VIS --> B[Z-Image Turbo stills -> Wan2.2 14B on ComfyUI]
  VIS --> C[Grok video hero shots]
  VIS --> D[Remotion graphics and titles]
  A --> QC1[Clip QC + contact sheet for human OK]
  B --> QC1
  C --> QC1
  D --> QC1
  GEN --> C
  QC1 --> RULES[rules.py pre-build check]
  RULES --> REN[ffmpeg grade + AMD AMF encode]
  REN --> QC2[qc.py final check]
  QC2 --> OUT[1080p master + small web copy]
  OUT -. not started .-> YT[YouTube upload]
```

Full detail in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## How Grok is used

- **Grok Bot as a production team.** Separate bots own research, production, generation and PC operations. Each reads the same written rulebook before it works, so a fresh session behaves like the last one. See [`docs/BOTS.md`](docs/BOTS.md).
- **Grok video generation** for "hero" shots (people, hands, key moments) inside Grok Bot. The weekly usage pool is shared with everything else the bots do, so the Generation bot exists to measure clip cost in a clean session. Measured results are in [`docs/PIPELINE.md`](docs/PIPELINE.md).
- **Not claimed:** Grok Build and the Grok API are not part of the current pipeline. The author applies to Grok for Builders partly to bring them in (see roadmap).

## Measured results so far

All numbers below were recorded in the author's bot sessions or studio rulebook. None are projections.

| What | Result | Where it comes from |
|---|---|---|
| Pilot film (LEGO company history) | 25.5 min, 1080p, 430 MB | production bot delivery note, 1 Nov 2026 |
| Pilot full re-assembly on the local GPU | 627 s (video 207 s, title cards 167 s on CPU, web copy two-pass on CPU) | studio rulebook, section 18 |
| Wan2.2 14B image-to-video on RX 9060 XT | ~51 min per clip without accelerators, ~125 s per 5 s 480p clip after SageAttention + rCM 4-step LoRA + MIOpen FAST + the standard Wan VAE | studio rulebook, sections 6 and 12 |
| Narration length control | Kokoro speed 1.15 + 0.4 s pad shortened the pilot from 28.1 to 25.5 min | `docs/LESSONS.md` |
| Clip QC on pilot | 28 generated clips checked, 10 flagged (mostly warp on people and vehicles) | `docs/LESSONS.md` |
| Grok video cost in the weekly pool | 15 s clip: 1.0 % (480p), 2.2 % (720p), 3.7 % (1080p); 8 s 480p: 0.8 % | Generation bot, Nov 2026. Shared pool, so each number has noise |
| Cloud overflow test | One MiniMax H3 test cost $0.54 on Vast.ai | studio rulebook, section 7 |
| Remotion R&D | 12 scenes, 5400 frames at 30 fps (3 min), two variants | `remotion/src/timeline.json` |

## What went wrong (and was fixed)

The pilot was reviewed by the creator and was only "fine": repeated shots (189 shots on 80 unique clips), smeared generated faces and moving vehicles. That produced the current rules: a no-repeat rule, mandatory per-clip QC with one regeneration then a parallax fallback, and a contact-sheet check before every render. See [`docs/LESSONS.md`](docs/LESSONS.md).

Other fixes recorded there: a flash frame before cuts (cuts were reading frames from the next clip), harsh transition sounds and clipping, subtitle text taken from speech recognition instead of the script, and a UTF-8 BOM that crashed the ComfyUI job runner.

## Roadmap

1. **Now:** this repo and two clearly labelled 59-second work-in-progress samples (see [Samples](#samples)).
2. **Next:** fact-check and produce the first full episode (current candidate: Harley-Davidson 1981–1987; a research pack with licensed archive stills has been started).
3. Finish the stock-versus-generation experiment (variants A–F on one pilot chapter) and lock the mix in the rulebook.
4. Create the YouTube channel; label AI use on upload and credit Grok where the terms require it.
5. Reduce production time toward the target of 2–2.5 hours per episode. This is a goal. It has not been measured as a routine.
6. Open-source more of the pipeline: ComfyUI workflow JSONs, the clip-cost measurement protocol, the blind-judge script evaluator.

## Honest notes

- The Enron script in `remotion/script.json` is a **style prototype**. Its figures have not been checked against two sources and must not be published as fact.
- The 3-minute Remotion variants are R&D. Remotion is not yet the encoder for a full 20–25 minute episode.
- The same Remotion template was also reused for a separate test project that is not part of GrokStudio.
- RIFE interpolation is installed in the ComfyUI tree. Whether it is wired into the production path has not been confirmed.
- Remotion, Wan2.2, Z-Image Turbo and Kokoro have their own licences. Check Remotion's licence terms for your use. Model weights are not in this repo.
- This is an independent project. It is not an official xAI product.

## Quick start (reference only)

The pipeline expects a Windows PC with ComfyUI, ffmpeg and a Python environment. Paths in the scripts are the author's (`E:\AI\GrokStudio\...`). Adjust them before running anything. Read [`docs/PIPELINE.md`](docs/PIPELINE.md) first.

```bash
# Remotion prototype
cd remotion
npm install
npx remotion studio src/index.ts      # preview VariantA / VariantB
```

## Licence

MIT for the code in this repository. See [`LICENSE`](LICENSE). Third-party assets, fonts and models keep their own licences.
