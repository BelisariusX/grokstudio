# Files to add from the author's PC, and what must never be committed

This repo already contains: the doc set, a snapshot of `pipeline/`, the Remotion prototype under `remotion/`, sanitised prompts, the colour-grade LUT and the lessons file. The PC holds more and newer versions. The author's PC is the source of truth.

Study folder on the PC: `E:\AI\GrokStudio\`

## Add (review each file first)

| PC path | Why | Check before committing |
|---|---|---|
| `E:\AI\GrokStudio\STUDIO_RULES.md` | The rulebook that every bot reads | **Publish a redacted copy.** Remove the monetisation/account section, key-folder paths, cloud-account details and any private personal remarks |
| `E:\AI\GrokStudio\brand\pipeline.py`, `gsbrand.py`, `rules.py`, `qc.py`, `qc_clips.py`, `source_index.py` | Newer than the snapshot in `pipeline/` | Replace the snapshot copies; scan for keys and absolute paths |
| `E:\AI\GrokStudio\brand\gpurender.py`, `gradeshader.py`, `tpl_check.py` | GPU render path (d3d11va + libplacebo + AMF) and template check | Not in the snapshot; add |
| `E:\AI\GrokStudio\brand\STYLE_GUIDE.md`, `LESSONS.md` | Latest style and lessons | Replace `docs/` copies if newer |
| `E:\AI\GrokStudio\remotion_rd\proj\src\`, `package.json`, `remotion.config.ts` | Latest Remotion template | Do not add `node_modules`, `output`, `work`, `.npm-cache`, `.tmp` or `public\stock` |
| `E:\AI\GrokStudio\remotion_rd\output\` | Full Remotion variants (`variant_a_3d_cinema.mp4`, `variant_b_hybrid_cinema.mp4`) | **Do not commit the full 3-minute masters.** Short reviewed excerpts already live in `samples/`. Add further excerpts only after a review |
| `E:\AI\GrokStudio\remotion_rd\qc\` | QC contact sheets (stills) | Small JPGs are fine in `docs/img/` |
| `E:\AI\GrokStudio\codex_prompts\` (`write_script.ps1`, `01…06 *.md`, `STYLE_GUIDE.md`, `EVAL.md`, `RUBRIC.txt`, `eval.py`, `FEWSHOT.md`) | The script chain and its evaluator | Remove any reference text copied from other people's scripts; keep only your own few-shot examples |
| `E:\AI\GrokStudio\comfyui\` workflow JSON files, `run_wan.py`, `queue*.ps1`, `upscale.ps1`, `start_srv.ps1` | Local generation setup | JSON and scripts only. No models, no checkpoints |
| `E:\AI\GrokStudio\experiments\stock_ratio_lego\` (`gs_compare.py`, `build_variants.py`, `build_F.py`, `gen_exp.py`, `prep_clips.py`, `df_fallback.py`, `render_all.ps1`, `review.html`) and `experiments\metrics_history.csv` | The stock-versus-generation experiment | Scripts and the metrics CSV only, no media |
| `E:\AI\GrokStudio\docs\` (`HANDOFF.md`, `INVENTORY_REPORT.md`, guides) | Inventory and handoff | Remove private remarks |
| `E:\AI\GrokStudio\yt_analyzer\REPORT.md` | Pacing statistics from competitor channels | Statistics only; do not republish other channels' transcripts |
| `E:\AI\GrokStudio\tests\` (`test_pipeline`, `test_qc`, `test_release`, `test_rights`) | Pytest suite | Check that tests pass before listing them as passing |
| `research\harley\photos.csv` (assistant side) | Licence-checked archive stills index for the next episode | Fine to publish the table; do not commit the photos unless the credit lines are included |

## Never commit

- `E:\AI\GrokStudio\keys\` and anything inside it (cloud-GPU and stock-footage keys).
- Any `.env`, token, password manager export, login file or `~/.config/*.env`.
- `~/.codex` and the studio's own Codex home under `tools\codex`; `E:\AI\Hermes` and its data.
- Model weights, voices and checkpoints (`models\`, `comfyui\ComfyUI\models\`, `hf\`, `*.safetensors`, `*.gguf`, `*.onnx`).
- Virtual environments (`venv`, `venv_brand`, `venv_sage`, `venv_depthflow`) and caches (`cache\`, `_cache\`).
- Binaries in `tools\` (ffmpeg, llama.cpp, Libre Hardware Monitor, Real-ESRGAN).
- Rendered video and audio (`pilots\`, `nintendo_pilot\`, `cartoon_kodak\`, `*.mp4`, `*.wav`), except the short reviewed excerpts already in `samples/`.
- Private Google Drive links, review pages with private share links, screenshots of accounts.
- Stock clips, film clips, trailers, posters or any file whose licence you cannot show.
- Personal documents, addresses, phone numbers, bank or payment details, and anything about other people.
- Anything marked `EXAMPLE DATA` presented as fact.

## Before the first public commit

1. Run a secret scan over the whole folder (search for `key`, `token`, `secret`, `password`, `Bearer`, `sk-`, your user folder name).
2. Replace `[AUTHOR NAME]` in `LICENSE`.
3. Read `README.md` once more and confirm that every status line is still true on the day you publish.
4. Commit in small steps so the history looks like real work.
