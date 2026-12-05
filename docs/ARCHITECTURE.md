# Architecture

GrokStudio has two halves: **Grok Bots** that plan, research, check and generate, and a **local PC** that holds all files and does the heavy rendering.

```mermaid
flowchart LR
  subgraph Cloud[Grok Bot team]
    P[Producer bot]
    R[Research bot]
    G[Generation bot]
    C[PC-ops bot]
  end
  subgraph PC[Local Windows PC, AMD RX 9060 XT 16 GB]
    CF[ComfyUI: Z-Image Turbo + Wan2.2 14B]
    TTS[Kokoro TTS]
    REM[Remotion 4]
    FF[ffmpeg + AMF encode]
    QC[rules.py + qc.py]
    DISK[(Studio folder on a data drive)]
  end
  GD[(Google Drive folder for sharing)]
  VAST[(Optional cloud GPU, small capped tests)]
  R -->|factsheet, licensed stills| P
  P -->|jobs| PC
  G -->|Grok video clips| P
  C -->|machine tasks| PC
  PC <--> DISK
  DISK <--> GD
  P -. capped test .-> VAST
```

## Principles

1. **Everything lives on the PC's data drive.** Generation, assembly, render and final files stay there. Large files are shared through a Google Drive folder. The assistant's own computer is never used for the final render. (A pilot was once built there by mistake, took ~40 min on CPU, and this rule was written afterwards.)
2. **One written rulebook.** `STUDIO_RULES.md` is the source of truth. Every bot reads it before work. When a rule changes it is dated and copied to the skill file the bots load.
3. **Rules are code where possible.** `pipeline/rules.py` checks the build plan before rendering; `pipeline/qc.py` checks the finished file. A film that fails QC is not delivered without telling the creator.
4. **Human gate before render.** Every generated clip gets an automatic frame check. After that the creator sees a contact sheet of all clips and approves it or replaces rejects.
5. **Facts need two sources.** Any number shown on screen carries at least two sources. A single source is allowed only for a company's official investor-relations page, and the report flags it as a warning. Unverified data is tagged `EXAMPLE DATA`.
6. **Budget discipline.** Target budget is $0–20 per month. Cloud GPU tests are capped (test limit $2, server deleted after the run).
7. **No secrets in bot chat or in the repo.** Keys sit in a separate key folder on the PC and are never printed.

## Components

| Layer | Tool | Role |
|---|---|---|
| Orchestration | Grok Bots (see `BOTS.md`) | planning, research, QC, status reports |
| Script chain | Codex CLI with its own home folder | draft, critique, humanize, final critique |
| Script evaluation | Python metrics + three blind judges | catch weak scripts before voice and render |
| Voice | Kokoro TTS, voice `am_michael`, speed 1.15 | English narration on CPU, about 1.5x realtime |
| Stills | Z-Image Turbo in ComfyUI | start frames for image-to-video |
| Video generation | Wan2.2 14B I2V (local), Grok video (cloud, hero shots), MiniMax H3 (capped cloud tests) | moving shots |
| Parallax | Depthflow with Depth Anything | animate still photos; fallback for failed clips |
| Upscale / interpolation | Real-ESRGAN ncnn (Vulkan), RIFE in ComfyUI | RIFE wiring into production is unconfirmed |
| Graphics | Remotion 4 + three.js (prototype) and Python/ffmpeg brand template | titles, charts, timelines |
| Clip QC | OpenCV checks, CLIP match, Qwen2.5-VL judge on llama.cpp (Vulkan) | smeared faces, warp, text leaks, wrong picture |
| Render | ffmpeg: d3d11va decode, libplacebo grade, `h264_amf` encode, 6 parallel segments | 1080p master; CPU fallback available |
| Safety | GPU temperature watchdog (Libre Hardware Monitor) | stops generation if hotspot stays above 100 C for 20 s |

## Data flow for one episode

1. Topic chosen. Research bot builds a factsheet and a list of licensed archive stills (licence checked per image through the Wikimedia API; non-commercial and no-derivatives licences dropped).
2. Script chain writes about 3,500–3,700 words to the style guide. Metrics and blind judges score it.
3. Kokoro renders narration; Whisper provides only word timing for subtitles (the text always comes from the script).
4. Each shot declares what it `shows`. Visuals come from archive, stock, local generation, Grok clips or brand cards. A shot with nothing literal to show becomes a branded card, never a "close enough" clip.
5. Per-clip QC, one regeneration, then parallax fallback. Contact sheet goes to the creator.
6. `rules.py` checks repeats, sources, sound-effect levels, people count and safe area. The build renders, then `qc.py` checks loudness, flashes, foreign frames at cuts and layout.
7. Output: `<project>_1080p.mp4` and a web copy under 20 MB, plus a QC report with per-stage timings.

## What is not built

- YouTube upload and channel (not created).
- A one-command "topic in, video out" run. Stages are chained by bots and scripts, with human review gates.
- Measured episode-level production time. The 2–2.5 hour target is a goal.
