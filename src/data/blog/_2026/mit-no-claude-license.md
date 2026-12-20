---
title: "MIT + No Claude: A License That Bans One Company"
pubDatetime: 2026-12-20T00:00:00Z
type: other
tags:
  - ai
  - open-source
description: MITNC is the MIT license with one exception, Anthropic. Why projects are switching to it, and what it can and can't block.
---

A new license, [MIT + No Claude](https://github.com/the-shop/mitnc) (MITNC-1.0), has passed 7,000 GitHub stars since it went up on Saturday. It gives everyone the usual MIT rights except Anthropic.

## What it says

Anyone can use, copy, modify, sell and redistribute MITNC work, OpenAI and Google included. Anthropic can't, and neither can its affiliates, its crawlers, Claude, Claude Code, ClaudeBot, or its training, distillation and evaluation pipelines.

It covers code, papers, datasets, benchmarks, prompts and model weights, and it opts out of text and data mining under EU copyright law. If you build on MITNC code, you have to keep the exclusion, so it follows the work into forks, datasets and trained weights the way the GPL follows its code.

A web agency called The Shop published it. The repo calls itself "source-available", and GitHub labels the license "Other".

## Why now

On December 18, Anthropic said [its next Opus model will block LLM pretraining research](https://officechai.com/ai/anthropics-future-ai-models-will-block-llm-pretraining-research-for-all-users/) for all users: pretraining data, tokenizers, architectures, optimizers and scaling. Anthropic's own internal research models don't have the same limits. The company says the restrictions are meant to slow uncontrolled AI progress and keep China from catching up.

MITNC turns that back on Anthropic: if Claude won't help you with LLM research, Anthropic doesn't get your code.

## Who switched

- **llm.asm**, an LLM inference engine and trainer written in x86-64 assembly with close to 9,000 stars. Earlier contributions stay under MIT.
- **OpenAgents**, a tool built for Claude Code, replaced its Apache-2.0 license with MITNC.
- **DockYard CEO Brian Cardarella** moved at least one project to "MIT for everybody but Anthropic".
- **Bun** has an open issue asking it to switch. Anthropic bought Bun in December 2025 because Claude Code runs on it, and relicensing needs every copyright holder to agree, so the issue is almost certain to go nowhere.

One count put 486 repos on MITNC by Saturday night, though many came from a handful of accounts. No major library has switched.

## What it can't do

- **It isn't open source.** The Open Source Definition forbids discrimination against any person or group. Some foundations, legal teams and package registries only accept OSI-approved licenses, so switching can cost you users.
- **Old releases stay MIT.** A new license only covers new versions. Anyone, Anthropic included, can fork the last MIT release.
- **Your dependencies keep their licenses.** MITNC's own README tells you not to strip the MIT, Apache or GPL notices from code you didn't write.
- **Enforcement is unclear.** In one early test, Claude wrote code in an MITNC repo without refusing. Nobody knows yet whether a developer using Claude Code on an MITNC project is breaking the license.

## My take

As a license, MITNC won't do much. It can't reach anything already published, and it has no answer for a developer who opens Claude Code inside the repo. As a protest it's working: a license file picked up 7,000 stars in a weekend because one AI lab decided what research its users may do.

If you maintain a library people depend on, I wouldn't switch. You'd give up the open source label and still not block anything you've already shipped.
