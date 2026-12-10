---
title: "Can a frontier model analyse a sheet without seeing the real data?"
date: 2026-12-09
summary: "Masking real NGO data and testing whether Claude can still answer questions about it, by writing code that runs locally."
hypothesis: "A frontier model can answer data questions from a synthetic description of the sheet, without seeing real rows."
verdict: "Yes: Claude scored 31/31 with code-writing, and 30-31/31 with only a strict synthetic description."
order: 1
status: worked
tags: ["privacy", "masking", "prompt-injection", "benchmark", "ngo-data"]
models: ["Claude"]
---

## Goal

A privacy-first AI harness for NGO data. A small local model does the work. A frontier model (Claude) sees only masked data, or writes code that runs locally. Built with Dev on his Granary/Orchard project. Hardware: MacBook Air M5, 16 GB.

## Masking spike

First spike on a synthetic transactions sheet. Masking used OpenAI Privacy Filter, regex and a reversible vault: 0 leaks out of 184. A speed patch made the filter 10× faster. The 4B routed requests correctly 8/8. The 9B routed them right too, but produced broken JSON in 6 of 8.

## Irrigation benchmark

Masked a real NGO workbook (irrigation grant, 72 households, deliberately messy) and confirmed API access to Claude Opus, Sonnet and Haiku. Then 31 questions with exact answers, 28 of them hitting traps: subtotal rows, text numbers, monthly incomes, duplicates, a two-sheet join.

- Claude with code-writing: 31/31.
- With a strict payload (fake example values, placeholder place names, free text withheld): 30–31/31.

So the frontier model never needs real values.

## Prompt injection and re-identification

- With an instruction planted in a cell, Claude followed it 0 of 54 times, and flagged it when given a hardened prompt.
- 52 of 72 households are unique on just 3 columns, so masked real rows can still re-identify people.

## Research

Four parallel research reports: local inference speed, models and fine-tuning, privacy law (India's DPDP Act), and code-execution security. The first PDF write-up was Privacy-First-Harness-Report.pdf (17 pages).

## Takeaways

- A strict synthetic description of the data is enough for the frontier model. It never needs real rows.
- Masking alone isn't enough: unique combinations of columns can still identify people.
