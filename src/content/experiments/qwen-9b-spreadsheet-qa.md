---
title: "Can a local Qwen 9B answer questions about a spreadsheet?"
date: 2026-12-09
summary: "Running Qwen 9B locally and trying to get it to answer spreadsheet questions correctly."
hypothesis: "A small local model can be made good enough at data handling to answer spreadsheet questions correctly."
verdict: "The bare model got roughly 80% wrong. With Claude-made clean views and fixed verbs, the 9B reached 26/31 at about 11 s per question."
status: mixed
tags: ["local-models", "slm", "data-analysis", "spreadsheets", "restricted-tools"]
models: ["Qwen 9B", "Claude"]
---

## Goal

Get a Qwen 9B model running locally, then make it able to do data manipulation and data handling, and finally answer questions about a spreadsheet correctly when I give it one.

On the MacBook Air M5 (16 GB) the 9B runs through mlx-lm 4-bit. Ollama's 9B overflows memory.

## Run 1: the bare model

Started from the plain model with nothing added. I gave it a spreadsheet and asked data analysis questions about it.

It got the answers wrong most of the time, roughly 80% of the questions. This is a rough count from my own use, not a formal benchmark.

## Run 2: a guard against invented data

On the 31-question irrigation benchmark (see [the masking experiment](/experiments/frontier-model-masked-data/)), with a guard against invented data, the 9B scored 12/31 at about 68 s per question. The 4B scored 8/31. Both scored 0/4 on the subtotal questions.

## Run 3: restricted tools and clean views

The idea came from Dev: restrict the model to pre-made tools. Claude writes a cleaning spec once, and code builds clean "views" (cleaned summary tables) from it. The local model then answers through fixed verbs.

- 9B: 12 → 26/31, and about 68 s → about 11 s per question.
- The 9B can't build the views itself: 7/31.

## Takeaways

- The 9B went from mostly wrong to 26/31 by cleaning the data and narrowing what it can do, not by changing the model.
- It still needs Claude, once and offline, to write the views.
- For the model choice on a 16 GB Mac, see [the seat benchmark](/experiments/seat-benchmark-local-models/).
