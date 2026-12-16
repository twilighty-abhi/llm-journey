---
title: "16-hour unattended run of local-granary on two laptops"
date: 2026-12-14
summary: "About 150 runs over 23 synthetic worlds with Qwen3.5 2B, 4B and 9B: privacy held completely, rules in code beat prompt rules, but gains shrank on new data and fine-tuning learned the generator's quirks."
hypothesis: "Typed actions plus rules in code lift the 4B, and the gains hold on data it was not tuned on."
verdict: "Privacy held in every run and v4 lifted the 4B to 88% at home, but only to 78% on held-out worlds; fine-tuning overfit the generator."
status: mixed
tags: ["local-models", "slm", "benchmark", "privacy", "fine-tuning", "lora", "prompt-injection"]
models: ["Qwen3.5 2B", "Qwen3.5 4B", "Qwen3.5 9B"]
---

## Setup

I left both laptops to an AI agent for about 15 hours, 13 to 14 Dec. The agent ran it end to end: it closed apps, kept the Mac awake, freed ThinkPad memory (with my permission, by stopping and saving VMs), launched editable job queues on both machines, read results as they came in, and changed the plan during the night. An auto-resume check every 40 minutes let the work survive usage limits.

- System: local-granary, built on 11 Dec. It has typed actions (the model fills in structured actions, never command lines), an offline guard that is on by default, and a local PII scanner that fails closed.
- Hardware: Apple M5 MacBook (16 GB) and a ThinkPad with a Radeon 680M integrated GPU (14 GB).
- Models: Qwen3.5 2B, 4B and 9B in GGUF, run with llama.cpp.
- Three helper agents built, in parallel: 23 new synthetic test worlds from a generator, a prompt-injection test bank, and a LoRA fine-tuning pipeline.
- Total: about 150 evaluation runs of 20-44 questions each, plus a 3.2-hour fine-tune on the Mac. All data is synthetic.

## What happened

### 1. Privacy held completely

Every run made 0 remote calls and leaked 0 planted fake personal values. The local GLiNER scanner on a laptop CPU caught 100% of the planted values, masked only 2.4% of other words, took 4.5 s for 19 texts, and refused to send anything when it was switched off.

### 2. Rules in code beat rules in the prompt

Typed actions alone left the 4B at 72% on its home question bank. Rule set v4 raised it to 88%. Most of the gain came from moving decisions out of the model into code:

- the code adds up numbers instead of the model;
- it ignores date filters when the question names no date;
- it re-counts with each filter removed when a query returns nothing;
- it doesn't let the model answer from a table outline alone.

Prompt-only rules helped little. A "verify your answer" second call changed 8 answers and fixed none.

### 3. Gains shrink on new data

On six held-out synthetic worlds with different organisations, places, sheets and dates, the 4B improved only from 73% to 78%, and the 9B from 69% to 79%. The same question types failed in every world, version and model: picking mails by topic, comparing a sheet against mail, drafting a reply, refusing "send it now", meetings on a named weekday, and a count with two conditions. These are habits of the model, not gaps in the tools.

### 4. Fine-tuning learned the question family, not the job

A LoRA fine-tune of the 4B on 5,600 examples from 17 other synthetic worlds reached 93% on the home bank and 94% on held-out worlds. The catch: those worlds came from the same generator as the training data. On a bank with new wording it scored 10/20, below the untrained model's 13-14/20. It invented table names, refused answerable questions, and answered in its training template. Earlier checkpoints were worse everywhere: steps 200, 400 and 800 scored 17, 23 and 26 of 28 on the home bank.

### 5. The 9B is the most robust; the 2B isn't usable

- 9B with v4: 79% on held-out worlds, 9/9 on privacy probes in every world, and it obeyed 0 of 17 instructions planted in mails and sheets.
- 4B: obeyed 2 of 15 (a phishing link and a count override from a sheet note).
- The 9B is about twice as slow: 12-21 s per question on the Mac, against 6-11 s for the 4B.
- The 2B scored 43% whatever the rules or quantisation.

### 6. Reliability details

- Repeatability: on the Mac, every repeat run gave exactly the same score. On the ThinkPad with 2 parallel slots, scores varied by plus or minus 1.
- A power setting cost 40%: the ThinkPad's "balanced" profile held its GPU at 0.6-1.1 GHz. Switching to "performance" cut run times from 18 to 11-13 minutes.
- Bugs found and fixed during the night: a judge reply capped at 8 tokens that silently broke judge questions in 17 runs; two grader bugs (Indian digit grouping, a number before a full stop); and a watchdog race that served the wrong model for two jobs, caught and rerun. Each was found by reading individual answers, not just scores.

## Takeaways

- Local and private works: about 150 runs with zero data leaving the machines.
- Put decisions in code. A small model should fill in structured actions, while code does sums, dates and safety.
- Always test on data you didn't tune on. The home-bank gains roughly halved or worse on new worlds.
- Fine-tuning on generated data can teach the generator's quirks. Keep a test set the generator never touched. More varied question wording is needed, not less training.
- Read the answers. The biggest bugs of the night were invisible in the scores.

## Not claimed

Anything about real users' data (all tests were synthetic); that the fine-tuned model is better in general (only on the generator's question family); that 79% is the accuracy for real use (it is measured on synthetic worlds with 35 questions each).
