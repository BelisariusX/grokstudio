# Bots

Each bot is a separate Grok Bot with its own chat, memory and persistent computer. They split by role so one long session does not carry everything.

| Bot | Role | Reads / writes |
|---|---|---|
| **Producer** ("Studio") | Plans the episode, writes prompts and code, runs assembly and render on the PC, runs QC, reports status | Studio rulebook, PC folders, QC reports |
| **Research** | Finds and checks facts (two sources per figure), collects licensed archive stills, reviews models and licences for monetised YouTube and AMD 16 GB fit | factsheets, `photos.csv` with licences, model reports |
| **Generation** | A clean chat used only for Grok video clips and for measuring how much of the weekly usage pool each clip costs | clips, a table of limit before/after |
| **PC ops** | Local machine tasks that the producer should not run itself | the user's PC |
| **Original builder** ("New Bot") | Built the first template and pilots, then handed production to the Producer on 1 Nov 2026 | handoff note, skill file |
| **Router** ("Grok Bot") | The primary bot; routes requests to the right bot | all of the above |

## Handoffs

- Producer to Research: a brief with the topic, the criteria and the output format (factsheet, licensed stills with author and licence).
- Producer to Generation: a measurement brief with the exact series of clips and the format of the result table. See `prompts/`.
- Producer to PC: a job with the paths on the PC. Secrets are never put in a message.
- Original builder to Producer: a handoff that says to load the studio skill, then read the rulebook and its dated sections before doing anything.

## Operating rules

- Load the studio skill and read the rulebook before any studio work.
- Check every long job about every 15 minutes, restart stalls from the same step, and report stage timings.
- Report deviations from the scheme to the creator immediately.
- One episode is one task started from a clean session.
- Never show or print secrets.

## Known friction (useful feedback for the platform)

- The cost of one generated clip is visible only as a change in the shared weekly percentage. There is no per-generation meter, so measurements have noise.
- When the weekly pool ran out on 2 Nov 2026, a background audit stopped until the reset.
