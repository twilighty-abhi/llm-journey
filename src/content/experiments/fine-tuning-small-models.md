---
title: "Does fine-tuning help small models plan commands?"
date: 2026-12-10
summary: "LoRA fine-tuning of a 2B and a 4B on Claude-written example answers, checked against the 28-task seat benchmark."
verdict: "Helped the 2B (12 to 16/28, latency halved) but made the 4B worse (14-16/28)."
order: 1
status: mixed
tags: ["fine-tuning", "lora", "local-models", "slm", "benchmark"]
models: ["Qwen3.5 2B", "Qwen3.5 4B", "Claude"]
---

## Setup

Claude acted as teacher and wrote 717 example answers across 8 synthetic NGO worlds. Each fine-tune was scored on the 28-task seat benchmark (see [the seat benchmark](/experiments/seat-benchmark-local-models/)).

## What happened

- **2B, LoRA:** 12 → 16/28, and latency halved.
- **4B, 779 examples:** it got worse, 14–16/28. Better on sheets, worse on mail and calendar. An early checkpoint held level at 22.
- **4B, smaller dataset:** 18/28. The first attempt had crashed out of memory because a test ran alongside it.

## Takeaways

- Fine-tuning has to be checked against a benchmark. Done carelessly, it made the 4B worse.
- Clean data and typed actions gave bigger gains than fine-tuning.
- No custom model trained from scratch.
