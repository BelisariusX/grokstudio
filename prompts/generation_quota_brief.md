# Brief: measure the cost of Grok video clips (to the Generation bot)

Translated from the real brief of 1 Nov 2026. Purpose: a clean measurement of how much of the weekly usage pool each generated clip costs.

```text
Task: a clean measurement of how much of the weekly pool Grok video generation uses.

Order of work:
1. Check subscription usage.
2. Generate one clip at a time (16:9, dark documentary style, 1980s Harley-Davidson subject, no text, no logos).
3. After every clip, immediately check usage again. Do no other work between measurements.

Series: 480p 5 s, 720p 5 s, 1080p 5 s, 720p 10 s, 720p 15 s, and 720p 5 s once more to check repeatability.
If a step reads 0 %, make a second identical clip and average.

Report to the user in your own chat: the clips and a table (clip, resolution, length, % before, % after, difference), plus how many such clips fit in 100 % of the weekly pool.
Short. Do not invent numbers.
```

Result: not every planned row was run. The measured rows are in `docs/PIPELINE.md`.
