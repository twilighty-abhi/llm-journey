---
title: "Can a local Qwen 9B answer questions about a spreadsheet?"
date: 2026-12-09
summary: "Running Qwen 9B locally and trying to get it to answer spreadsheet questions correctly."
hypothesis: "A small local model can be made good enough at data handling to answer spreadsheet questions correctly."
verdict: "Run 1: the bare model got roughly 80% of the questions wrong."
status: running
tags: ["local-models", "slm", "data-analysis", "spreadsheets"]
models: ["Qwen 9B"]
---

## Goal

Get a Qwen 9B model running locally, then make it able to do data manipulation and data handling, and finally answer questions about a spreadsheet correctly when I give it one.

## Run 1: the bare model

Started from the plain model with nothing added. I gave it a spreadsheet and asked data analysis questions about it.

## What happened

It got the answers wrong most of the time, roughly 80% of the questions. This is a rough count from my own use, not a formal benchmark.

## Next

Get it from the bare model to correct spreadsheet answers, including data manipulation and data handling.
