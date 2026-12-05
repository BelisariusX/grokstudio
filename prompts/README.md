# Prompts

Real prompts and briefs from the studio, sanitised (no keys, IDs or private paths). They show how work is specified for each bot and for the generation step.

| File | Used for | Origin |
|---|---|---|
| `judge_rubric.txt` | Blind judge rubric for scoring a 20-minute company-history narration | unchanged from the evaluation packet |
| `generation_prompt_example.md` | One Grok video generation prompt and the rules it follows | real prompt, 3 Nov 2026 |
| `generation_quota_brief.md` | Brief given to the Generation bot to measure clip cost | translated from the real brief, 1 Nov 2026 |
| `research_brief_template.md` | Brief given to the Research bot for a topic | adapted from the real Harley-Davidson brief |
| `handoff_template.md` | How production is handed from one bot to the next | adapted from the real 1 Nov 2026 handoff |

Rules that every generation prompt follows are in `docs/LESSONS.md` (R3, R4): at least 25 words, subject, action, setting, era, camera and lighting; at most 3 people; no crowds or camera operators; no readable text or logos.
