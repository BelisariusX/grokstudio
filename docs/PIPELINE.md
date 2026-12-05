# Pipeline

Stages from topic to a QC-checked file. Timings appear **only where they were measured** in the author's sessions or the studio rulebook. "n/m" means not measured. This is not a "one command" pipeline: bots and scripts chain the stages, and a human approves clips before render.

| # | Stage | Tools | Measured timing / result |
|---|---|---|---|
| 1 | **Topic and market check** | Research bot; yt-dlp metadata of competitor videos (views, length) | n/m. Note: a first channel-analysis run was blocked by YouTube's bot check on the assistant side and re-run from the PC |
| 2 | **Research** | Research bot; Wikimedia API licence checks | Harley-Davidson 1981–1987 pack: 50 archive stills each checked by eye, 14 unsuitable dropped (licences: CC BY-SA, CC BY, CC0, public domain) |
| 3 | **Script** | Codex CLI chain: factsheet, human scenes, hook variants, part A/B, critique, humanize, final critique; two self-critique rounds | n/m for wall time. The chain exhausted a 5-hour ChatGPT quota in about 5 minutes on the heaviest settings, so heavy models are limited to the draft |
| 4 | **Script evaluation** | `eval.py` metrics (167 wpm, 20–23 min target) + three blind judges (absolute and pairwise, both orders, median and spread) | Judges' rubric in `prompts/judge_rubric.txt`. A spread above 1.5 means "do not trust" |
| 5 | **Voice** | Kokoro `am_michael`, speed 1.15, 0.4 s pad, CPU | About 1.5x realtime. Pilot narration cut from 28.1 to 25.5 min without cutting text |
| 6 | **Stills** | Z-Image Turbo in ComfyUI | n/m in this repo |
| 7 | **Video generation (local)** | Wan2.2 14B I2V, SageAttention (RDNA4 build), rCM 4-step LoRA, MIOpen FAST, standard Wan VAE | ~125 s per 5 s 480p clip; Real-ESRGAN x2 adds ~8 s. Without accelerators the same model took ~51 min per clip |
| 8 | **Video generation (cloud)** | Grok video inside Grok Bot (hero shots); capped MiniMax H3 tests on rented GPUs | Grok: weekly-pool cost per clip measured (table below). H3 on RTX PRO 5000: 5 s 1280x704 in ~88 s (fast variant) or ~5 min 15 s (full); test total $0.54 |
| 9 | **Parallax fallback** | Depth Anything + Depthflow, soft presets only | CPU-only variant on the assistant side: ~1 s per still for depth, ~4 s per 12 s clip |
| 10 | **Clip QC** | `qc_clips.py` (frozen, black, blur, flicker, warp, optional OCR), CLIP match, Qwen2.5-VL judge | Pilot: 28 Wan clips checked, 10 flagged. Policy: one regeneration with a new seed, then parallax |
| 11 | **Human gate** | Contact sheet of every clip to the creator | Required before render |
| 12 | **Subtitles** | Script text; Whisper only for timing | Lines up to 40 chars, inside safe area |
| 13 | **Mix** | ffmpeg loudness: -14 LUFS (range -16..-12), TP <= -1 dBTP; music bed -22 LUFS ducked | Music only from sources with a licence that allows monetisation; source recorded per track |
| 14 | **Rules check** | `rules.py` | Repeats, sources, SFX, people count, prompts >= 25 words, safe area |
| 15 | **Render** | ffmpeg d3d11va + libplacebo grade + `h264_amf`, 6 segments in parallel; `GS_RENDER=cpu` fallback | Pilot (25.5 min): 627 s total (video 207 s; title PNGs 167 s on CPU; web copy 2-pass x264 on CPU) |
| 16 | **Final QC** | `qc.py` | Loudness, flashes, foreign frames at cuts, safe area. Failed file is not delivered silently |
| 17 | **Delivery** | `<project>_1080p.mp4` + `<project>_web.mp4` (<20 MB), +faststart | Local drive, shared via Drive |
| 18 | **Upload** | manual | Not started. Channel does not exist yet |

## Grok video: cost of a clip in the weekly pool

Measured in a dedicated Generation bot session, checking the usage percentage before and after each clip. The pool is shared with all bot activity, so treat numbers as indicative.

| Clip | Length | Resolution | Pool before % | Pool after % | Cost % |
|---|---|---|---|---|---|
| Forest at dawn | 15 s | 480p | 4.2 | 5.2 | 1.0 |
| Forest at dawn | 15 s | 720p | 5.5 | 7.7 | 2.2 |
| Forest at dawn | 15 s | 1080p | 7.8 | 11.5 | 3.7 |
| 1940s workshop | 8 s | 480p | 14.5 | 15.3 | 0.8 |

Observed: resolution moves cost more than expected; a 5 s 720p clip first read at about 0.2 % in a noisy session. Because the pool is limited, Grok clips are reserved for hero shots and the bulk comes from local generation, archive footage and stills.

## Pilots and experiments

| Item | What it showed |
|---|---|
| LEGO company-history pilot, 25.5 min | The whole chain works end to end. Review: repeats noticed within 2 minutes; smeared faces and vehicles. Led to the no-repeat rule and clip QC |
| Nintendo pilot, 3 min 6 s | Template and QC calibration reference. Assembled in 46.6 min |
| Stock-versus-generation experiment | One 2 min 52 s chapter (23 shots) built in variants A–F with different stock/generation mixes for blind review. Results are not yet recorded in the rulebook |
| Wan 5B vs 14B, standard vs accelerated | The accelerated 14B preset replaced 5B for the bulk of shots; the 2-step preset smeared faces and is kept for wide shots only |
| Remotion R&D | Two 3-minute Night Market variants (A: 3D cinema, B: hybrid with stock) of an Enron short. Prototype; script figures unverified |

## Not yet done

- A full-length episode that passes every rule and the creator's review.
- Measured production hours per episode.
- A frozen stock/generation mix.
