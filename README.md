# llm.abhiramnj.com

A lab notebook for LLM experiments, built with Astro. Static, dark by default (light toggle in the nav), RSS at `/rss.xml`.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
```

## Add an entry

Give your coding agent the raw text and say "add this as today's note" or "add this as an experiment". It follows `AGENTS.md`.
Or by hand:

```bash
npm run note -- --tags claude-code --models "Claude Code" --body "### Tried\n...\n### Saw\n...\n### Next\n..."
npm run experiment -- --title "..." --summary "..." --hypothesis "..."
```

## Deploy

It is a static site (`dist/`). On Vercel or Cloudflare Pages: build command `npm run build`, output `dist`, then add the domain `llm.abhiramnj.com`.
