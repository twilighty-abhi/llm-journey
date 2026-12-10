# Adding entries to llm.abhiramnj.com

This is an Astro static site: a lab notebook of LLM experiments. Content is plain markdown in `src/content/`. **Adding an entry never requires touching code.** The owner gives you raw text; you turn it into an entry.

## Two kinds of entry

1. **Daily note** — `src/content/notes/YYYY-MM-DD.md`. One file per day. The date comes from the filename.
2. **Experiment** — `src/content/experiments/<slug>.md`. A longer write-up of one thing tried, with a hypothesis and a verdict.

Use a daily note for "here's what I did today". Add an experiment when something deserves its own page (a test with a clear question and an outcome). Often do both: a note for the day, and an experiment it links to.

## Workflow when the user gives you text

1. Decide: note, experiment, or both. If unclear, default to a daily note.
2. Use the CLI (it handles filenames, frontmatter and appending):
   - `npm run note -- --date 2026-12-11 --tags claude-code,agents --models "Claude Code" --body-file /tmp/body.md`
   - `npm run experiment -- --title "..." --summary "..." --hypothesis "..." --verdict "..." --status mixed --tags a,b --models x --body-file /tmp/body.md`
   If a note for that date exists, the CLI **appends** to it. Never overwrite an existing day.
3. Run `npm run build` to confirm it still builds. A bad filename, status or date fails the build.
4. Show the user the files changed. Commit only if asked.

## Writing rules (keep the voice the user's, not yours)

- Keep the user's own words and ideas. Light edits only: fix typos, split into the structure below. Do **not** invent results, numbers, model names or conclusions. If something is missing (e.g. no verdict yet), leave it out or set `status: running`.
- Daily note body uses three `###` headings: **Tried**, **Saw**, **Next**. Omit one if empty. Failures and dead ends are as welcome as wins.
- Experiment body uses `##` headings, typically **Setup**, **What happened**, **Takeaways**. Be free to add more.
- `title` on a note is optional (only a short headline if the user gave one).
- Every note gets a `summary` (1-2 plain sentences, built only from what the user wrote). Lists show the summary; the full note opens on its own page. Pass `--summary` to the CLI.
- Tags: lowercase, hyphenated, reuse existing ones (`grep -h "^tags" src/content -r`). Models: names as the user wrote them.
- Experiment `status`: `running` (still going), `worked`, `mixed`, `failed`. `verdict` is one line.
- Images: put files in `public/img/` and reference as `![alt](/img/name.png)`. Code blocks need a language fence.

## Automatic on every build (no action needed when adding entries)

- Social share card (`/og/...png`), Open Graph/Twitter tags, JSON-LD, sitemap, `robots.txt`, `llms.txt` and `llms-full.txt` are all generated from the content. A new entry gets its own card and sitemap entry automatically.
- Keep `summary` (experiments and notes) meaningful: they become the search/social description.

## Frontmatter reference

Note:
```yaml
---
title: "optional headline"
summary: "1-2 sentence brief shown in lists"
tags: ["claude-code"]
models: ["Claude Code"]
---
```
Experiment:
```yaml
---
title: "required"
date: 2026-12-11
summary: required one-liner
hypothesis: what I expected
verdict: one-line result
status: running | worked | mixed | failed
tags: []
models: []
link: https://optional
draft: false   # true hides it
---
```

## Project layout

- `src/content.config.ts` — schemas (source of truth for fields)
- `src/lib/log.ts` — helpers (streak, heatmap, numbering) and site title/description
- `src/pages/` — routes; `src/components/` — pieces; `src/styles/global.css` — all styling
- Deploy target: `llm.abhiramnj.com` (static output in `dist/`). Git commits must use abhiramnj@gmail.com.
