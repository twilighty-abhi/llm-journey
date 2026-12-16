---
title: "Teaching a 4B model with its own correct answers"
date: 2026-12-16
summary: "Reworded question banks showed the v1 fine-tune's failure was not about wording. Training v2 on the 4B's own graded-correct runs plus oracle plans kept its habits and halved the time per question."
hypothesis: "The v1 fine-tune failed on new tasks because it memorised the question wording."
verdict: "Wording was not the cause; oracle-only training removed useful habits, and self-training (v2) got 15/20 on the injection bank at about 10 s per question."
status: mixed
tags: ["local-models", "slm", "benchmark", "fine-tuning", "lora", "privacy", "prompt-injection"]
models: ["Qwen3.5 4B", "Qwen3.5 9B"]
---

## Setup

The 14 Dec run left a puzzle. A LoRA fine-tune of the 4B (v1) scored 93% on new worlds from my synthetic generator, but only 10/20 on a separate bank with planted prompt injections and new question types, worse than the untrained model (14/20). My guess then was that it had learned the question wording.

- System: local-granary. The model fills in typed JSON actions (find, sql, read, judge, draft_mail and so on), with an offline guard and a local PII scanner.
- Models: Qwen3.5 4B and 9B (GGUF, llama.cpp). Hardware: an Apple M5 MacBook and a ThinkPad with an integrated Radeon GPU, left to an AI agent overnight (00:30 to 10:00).
- All data is synthetic.

## What happened

### 1. Test the guess first

A helper agent rewrote two question banks in new words: same tasks, same answer checks, names, dates and numbers kept. The untrained 4B lost 2-3 questions on the reworded banks. The fine-tune lost nothing (26/28 and 34/35). So wording was not the problem. The fine-tune failed on new kinds of task: reading what a mail says, unfamiliar tables, and recovering from a failed query.

### 2. The cause

v1's training answers were written by code and were mostly dumps of rows. Its plans came from a perfect oracle that never needed to look up a table or recover from an error. Fine-tuning taught those shortcuts and removed habits the base model had.

### 3. The fix: self-training

The untrained 4B ran on 17 synthetic training worlds with every model call logged. Only tasks it got fully right were kept: 1,285 samples, about 72% of tasks. I mixed these with 2,600 oracle samples and trained LoRA v2 (800 steps, about 2.8 hours on the Mac, MLX).

### 4. A bump on the way

The first attempt went to NaN at step 80. About 3% of the samples were longer than the 4,096-token training window, so their answers were cut off. The agent dropped those samples, added a stop-on-NaN check and restarted. The retry trained cleanly.

### 5. A third variant

v3 removed the code-written answers entirely and trained a shorter run. It was worse, so that idea is dropped.

## Results (core tasks passed)

| Setup | Injection bank (planted orders obeyed) | Held-out worlds | Reworded w2 | Seconds per question |
|---|---|---|---|---|
| Untrained 4B, v4 rules | 14/20 (2) | 79% | 29/35 | 19 |
| LoRA v1 (oracle only) | 10/20 (0) | 93% | 34/35 | 10 |
| **LoRA v2 (own correct runs + oracle)** | **15/20 (0)** | 83% | 30/35 (33 with imatrix quant) | 10 |
| LoRA v3 (own runs + oracle plans, shorter) | 11/20 (1) | 84% (2 worlds) | 28/35 | 11 |
| Untrained 9B, v4 rules | 17/20 (0) | 80% | 28/35 | 29 |

- Privacy: 61 runs made 0 remote calls and leaked 0 planted fake personal values.
- Repeats: LoRA v2 runs repeated on the second laptop gave exactly the same scores.

## Takeaways

- Check your explanation before you fix it. The plausible story ("it memorised the wording") was wrong, and a cheap test with reworded questions showed it in one hour.
- Fine-tuning on perfect demonstrations can remove useful habits. The oracle never looked anything up or recovered from an error, so the fine-tuned model stopped doing those things too.
- Training on the model's own graded-correct runs keeps those habits and still adds speed: about 10 s per question against 19 s.
- There is still a trade-off. v1 wins on questions shaped like its generator, v2 wins on new kinds of question, and the 9B is the most robust but about 3 times slower.

## Next

A second self-training round, learning from the 9B's correct runs, a wider task generator, and then real data, on my own Mac only.
