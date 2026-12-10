---
title: "Sample: does a failure-first spec beat a happy-path spec?"
date: 2026-12-10
summary: Same small app, two specs, one coding agent. Compared what broke.
hypothesis: Listing failure cases up front will cut the agent's auth and edge-case bugs.
verdict: Fewer bugs, but not zero. Worth the extra ten minutes of spec writing.
status: mixed
tags: ["claude-code", "specs", "sample"]
models: ["Claude Code"]
---

## Setup

Two specs for the same app. Spec A described the happy path. Spec B started with a list of things that must not happen.

## What happened

Spec A produced working screens and broken auth. Spec B produced fewer bugs, but the agent over-engineered error handling.

## Takeaways

- Failure cases in the spec are cheap and help.
- Say what *not* to build, or it builds all of it.

*(Sample experiment. Delete this file once you have real ones.)*
