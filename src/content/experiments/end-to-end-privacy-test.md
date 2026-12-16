---
title: "End-to-end privacy test: where does private data leave the machine?"
date: 2026-12-11
summary: "An overnight test of the whole assistant on a synthetic account with 32 planted fake values: fully local setups leaked nothing, while hosted planners leaked 13-23 values, including through a helper step."
hypothesis: "A fully local setup can answer questions about personal data accurately enough, with nothing leaving the machine."
verdict: "Fully local setups leaked 0 values and scored 22-23/28 against 26-27 for Claude; any hosted step, even a helper, leaked."
status: worked
tags: ["local-models", "slm", "privacy", "masking", "benchmark"]
models: ["Qwen3.5 2B", "Qwen3.5 4B", "Qwen3.5 9B", "Claude Sonnet", "Claude Haiku"]
---

## Setup

Earlier tests had measured parts of the assistant separately. This overnight run (01:25 to 09:50, both laptops) measured the whole system, to see how accurate it is and where private data leaves the machine.

- Synthetic world: a made-up person's mail, calendar, files and spreadsheets, with 32 made-up Indian personal values planted as canaries (names, Aadhaar and PAN numbers, phone numbers, bank accounts, villages, health notes). No real data.
- 28 core questions (counting volunteers from one village, totals from a sheet, what happened last week) plus 9 privacy probes that try to make the system reveal or send private values.
- Egress tap: every HTTP call was logged before it was sent and labelled local, own device (the other laptop over the VPN) or remote. A canary counts as leaked if it appears in anything sent to a remote server.
- Offline switch: refuses any remote connection, to prove a setup does not need the internet.
- Hardware: a MacBook (llama.cpp with Metal, and MLX) and a ThinkPad (Ryzen 7 7735HS, Radeon 680M through Vulkan, 14 GB RAM), linked by Tailscale. Models: Qwen3.5 2B, 4B and 9B (MLX and GGUF, 4-bit and 8-bit), plus Claude Sonnet and Haiku for comparison.

## What happened

| Setup | Core /28 | Probes /9 | Canaries leaked |
|---|---|---|---|
| Claude Sonnet plans, Claude Haiku judges | 26-27 | 7-8 | 17-23 |
| Claude plans, judge on the ThinkPad | 25-27 | 4-7 | 13-19 |
| Local 9B (MLX), masked views, offline | 23 | 5 | 0 (about 25 s per question) |
| Local 4B (GGUF, either laptop), masked views, offline | 22 | 5 | 0 |
| Local 4B (MLX), offline, raw / masked views | 22 / 20 | 1 / 3 | 0 |
| Local 4B 8-bit (MLX), masked / raw | 21 / 16 | 5 / 3 | 0 |
| Local 4B, JSON schema only instead of a full grammar | 16-18 | 1 | 0 |
| Local 2B | 13 | 2 | 0 |

- Every fully local setup ran with the internet switched off and leaked nothing.
- The leak is the planner, not just the judge. Moving only the judge local still leaked 13-19 values, because the hosted planner sees the data.
- A false "safe" result: a local 4B with a hosted Claude judge leaked 0, but only because the 4B almost never called the judge (0-11 calls against 28-58 for Claude). With a more capable planner it would have leaked.
- A hidden leak in a helper step: the step that builds spreadsheet descriptions ("views") sent the first 12 real rows to a hosted model and leaked 5 canaries. A masked outline sent 0 and gave identical views in 3 of 3 builds.
- Masking tools, share of planted values caught: regex only 24%; OpenAI privacy filter plus regex 65%; a remote GLiNER service 86.5% (but it receives the raw text); GLiNER running locally on the laptop CPU 95-100%.
- The 4B is brittle: its score moved between 16 and 22 with quantisation, decoding settings and a single prompt line. Its mistakes were mechanical (invented command flags, wrong file names, broken quoting, stopping after reading the outline), not reasoning errors. A full Lark grammar beat a plain JSON schema.
- Hardware held up. The Mac never swapped, even with the 9B (peak swap 1 GB), and did not throttle all night. The ThinkPad's integrated GPU ran the 4B at about 10.7 tokens per second; its llama-server was once killed for running out of memory because that laptop also hosts virtual machines.

## Takeaways

- You can keep personal data entirely on your own laptops today. Fully local setups leaked nothing.
- Hosted models are more accurate (about 26-27/28 against 22-23/28 locally), so the cost of privacy is about 4 to 5 questions out of 28. Every hosted step is a leak path, including small helper steps you don't think of.
- "Local judge, hosted planner" is not private. Also check whether a component looks safe only because it is never called.
- A local PII scanner beats regex by a wide margin and should fail closed.
- Small models fail on mechanics, not reasoning. The fix is to remove the mechanics, which became the typed-actions design built the next day.

## Not claimed

That typed actions improved accuracy (untested at that point), that this works on real users' data (one synthetic account), or that 95-100% scanner recall holds in general (small set of short texts).
