---
title: "Seat benchmark: can a small local model plan commands for an NGO assistant?"
date: 2026-12-10
summary: "28 tasks over a made-up NGO's mail, calendar, Drive and sheets, with any model swapped into Orchard's command-planning slot."
verdict: "The 4B with grammar, clean views and typed actions reached 23/28. Claude Sonnet reached 27/28 on clean data."
order: 0
status: mixed
tags: ["benchmark", "local-models", "slm", "grammar-constrained-decoding", "orchard"]
models: ["Qwen3.5 4B", "Qwen3.5 9B", "Claude Sonnet", "Claude Haiku"]
---

## Setup

Cloned Granary/Orchard and built a seat benchmark: 28 tasks over a made-up NGO's mail, calendar, Drive and sheets. Any model can be swapped into Orchard's command-planning slot.

Baseline scores out of 28: Sonnet 26, Haiku 25, 4B 21, 9B 19.

## Grammar-constrained decoding

Output limited to valid JSON and real commands, tried on the 9B, 4B and 2B. It fixed broken commands, and the 4B reached 23/28 and beat the 9B, which is slower because of memory swap. Showing the models examples from other worlds made them worse.

About 04:50 I found that the grammar library's JSON-schema check stops working after an escaped quote, so I rewrote it as a Lark grammar.

## Clean views

Fixed the data (real header rows, clean views written by Claude). Claude answered the sheet tasks 3/3, but the local models ignored the views.

A bug explained why: Orchard puts the menu in the user message, so two features had no effect. After the fix, "views first" gave the 4B 23/28 (sheets 4/5). A word-matching router also gave 23/28, in 4.3 s.

## Fully local runs

- Claude Sonnet on clean data: 27/28.
- Fully local, with the 4B as both seat and judge: 21/28.
- Letting the 4B pick the topic first didn't work. It chose "calendar" for 18 of 34 requests.

## Takeaways

- On a 16 GB Mac, the 4B is the right local model, not the 9B.
- The biggest gains came from clean data and a narrow, typed set of actions.
- Grammar-constrained decoding works if it is written as a Lark grammar.
- Product shape so far: Qwen3.5-4B + grammar + typed actions + Claude offline for views.
