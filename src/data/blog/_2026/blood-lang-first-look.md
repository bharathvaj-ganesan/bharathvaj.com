---
title: "Build in BLOOD"
pubDatetime: 2026-12-27T00:00:00Z
type: other
tags:
  - programming-languages
  - compilers
  - tooling
  - agents
description: What Blood is, why its developers built it, what you can make with it, and how to point your coding agent at it.
---

So there's a new language called [Blood](https://blood-lang.org/), and my timeline won't shut up about it. It comes from Anomaly, the OpenCode folks. It compiles to native code and WebAssembly, and it's memory-safe without a garbage collector. It went public on December 23 and blew past 16,000 stars in a few days. Code's on GitHub at [anomalyco/blood](https://github.com/anomalyco/blood).

Its creator, Kit Langton, had been teasing it since November:

<blockquote class="twitter-tweet" data-dnt="true"><p>I'm making a programming language called blood.</p>&mdash; <a href="https://x.com/kitlangton/status/2119137520529375499">View on X</a></blockquote>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>

## Why did they build it?

The developers behind it wanted one language for all their stuff: CLIs, services, games, desktop apps. [dax from the team says](https://x.com/thdxr/status/2135473786283495887) everything they're building will now be written in Blood.

The other big reason is coding agents. If you've watched one work, you know it goes edit, check, test, over and over, and a slow compiler makes every lap painful.

Are you supposed to write it by hand? [Langton's answer](https://x.com/mark_k/status/2136865662119170261) was "Dear god no!"

## What stands out

- It feels like Rust with less typing. You still get ownership checks, but you never write a lifetime.
- Functions have to admit what they touch. If one reads a file or checks the clock, it says so in its signature, and your tests can swap in a fake disk or a frozen clock. This one's my favourite.
- Checks are quick. Blood remembers earlier results and only reruns tests that could've changed. Their README says checking a one-line change in Blood's own 3.6 million lines takes about 0.2 seconds.
- Agents don't have to guess. The compiler can print its own syntax guide and standard library signatures, and the repo comes with a skill for agents to read first.
- Native UI comes with it. The same UI code runs on macOS, Linux and in the browser.

[Mark Kretschmann built a desktop calculator with it](https://x.com/mark_k/status/2136807127435948432) and came away impressed, mostly by the UI. The annoying part was setup, which took longer than the calculator itself.

## What are people making?

All sorts. In week one there was already [a headless browser](https://x.com/breckyunits/status/2136650215147049396), [an office suite](https://x.com/saborsarem/status/2137337870331359688) under 5 MB, [a local LLM inference engine](https://x.com/Alacritic_Super/status/2136694409882403092) and [a Solana library](https://x.com/emberet/status/2136932972473561512). I haven't run any of them, so the size and speed numbers are whatever their authors say they are.

## Getting your coding agent on it

Tell Claude Code, Codex, OpenCode or whatever you use to set up Blood from the GitHub repo and read its [skill](https://github.com/anomalyco/blood/blob/dev/skills/blood/SKILL.md). Don't skip the skill. Your model has probably never seen this language, and it'll start making things up without it.

Start with something small, like a word counter with tests. And do read what it wants to run before you hit approve, installer included. If you'd rather set it up yourself, the [README](https://github.com/anomalyco/blood#get-started) has the steps.

## The rough edges

It's very early, and the README says so loudly. The ownership checker still lets some unsafe programs through, nobody has audited the crypto or TLS code, and anything can change before 1.0. So please don't ship it to production yet.

I'd also take the homepage speed claims with a pinch of salt. It says 2.37× faster than ripgrep and 15× faster than jq, but when I looked at the [benchmark repo](https://github.com/anomalyco/blood-benchmarks), the grep suite was still marked pending and I couldn't find a jq one at all. The repo calls its own published results exploratory. One developer also [rebuilt the showcase tools in Odin](https://x.com/Hal_Wayland/status/2135537132055978178) and argued the speed comes from smarter algorithms, which you can write in other languages too.

And keep an eye on your disk. At least one person [says the build cache filled up their drive](https://x.com/beginbot/status/2137338164838899931). The docs show [how to limit or clear it](https://github.com/anomalyco/blood/blob/dev/docs/compiler-workflow.md#the-cache).

I wouldn't bet a product on it today, but it's a fun one to hand to your agent over a weekend.
