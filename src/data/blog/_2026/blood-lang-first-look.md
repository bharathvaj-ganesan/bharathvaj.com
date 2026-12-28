---
title: "Fresh Blood: The Language That Never Asks for a Lifetime"
pubDatetime: 2026-12-27T00:00:00Z
type: other
tags:
  - programming-languages
  - compilers
  - tooling
  - agents
description: What Blood is, why its developers built it, what you can make with it, and how to point your coding agent at it.
---

## So what is it?

So there's a new language called [Blood](https://blood-lang.org/), and my timeline won't shut up about it. It comes from Anomaly, the OpenCode folks. It compiles to native code and WebAssembly, there's no garbage collector, and it checks ownership like Rust does, except you never write a lifetime. It went public on December 23 and blew past 16,000 stars in a few days. Code's on GitHub at [anomalyco/blood](https://github.com/anomalyco/blood).

Its creator, Kit Langton, had been teasing it since November:

<blockquote class="twitter-tweet" data-dnt="true"><p>I'm making a programming language called blood.</p>&mdash; <a href="https://x.com/kitlangton/status/2119137520529375499">View on X</a></blockquote>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>

## Why did they build it?

Basically, the developers behind it wanted one language for all their stuff. Here's dax from the team, who says they needed it for the things they want to build next:

<blockquote class="twitter-tweet" data-dnt="true"><p>Anomaly's CLIs, services, games and apps will now be written in Blood.</p>&mdash; <a href="https://x.com/thdxr/status/2135473786283495887">View on X</a></blockquote>

The other big reason is coding agents. If you've watched one work, you know it goes edit, check, test, over and over, and a slow compiler makes every lap painful. Blood remembers earlier check results and only reruns tests that could've changed. Their README says checking a one-line change in Blood's own 3.6 million lines takes about 0.2 seconds, which is pretty wild.

Does that mean you're supposed to write it by hand? [According to Langton](https://x.com/mark_k/status/2136865662119170261), "Dear god no!" The old tagline said "a programming language for humans", but that was about your experience as the human. As for the agents: "I don't care what the agents want, as long as they're effective."

## The fun parts

### No lifetimes

If your function hands back a borrowed string, you just say `view`:

```
fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}
```

Now try moving `name` while you're still holding the result:

```
let best = longer(name, "sun")
let _ = move name
assert best.len() == 5
```

The compiler stops you, because `best` is still borrowing `name`. You didn't have to write a single `'a` to get that.

### Functions have to admit what they touch

This one's my favourite. A function lists what it uses under `needs` and how it can blow up under `fails`:

```
fn save_note(path: str, body: [u8]) -> u64
    needs { std.sys.Fs, std.sys.Clock }
    fails { std.sys.IoError } {
```

Whoever calls it picks the real thing with `provide`. In a test you can swap the disk for an in-memory one (`std.sys.MemFs`), freeze the clock with `std.sys.Clock.Fixed`, or make the disk throw errors and see what your code does. No mocking library needed.

## What can you build?

Pretty much anything, at least on paper. There are libraries in the repo for native UI, SQL, HTTP, JSON and a bunch more, and the same UI code runs on macOS, Linux and in the browser.

People didn't waste any time either. In week one there was already [a headless browser](https://x.com/breckyunits/status/2136650215147049396), [an office suite](https://x.com/saborsarem/status/2137337870331359688) under 5 MB, [a local LLM inference engine](https://x.com/Alacritic_Super/status/2136694409882403092) and [a Solana library](https://x.com/emberet/status/2136932972473561512). I haven't run any of them, so the size and speed numbers are whatever their authors say they are.

## Getting your coding agent on it

You don't even need to learn the syntax. Drop this into Claude Code, Codex, OpenCode or whatever you use:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

The important bit is the [skill](https://github.com/anomalyco/blood/blob/dev/skills/blood/SKILL.md). It's a cheat sheet for agents with the syntax, the standard library and how to work in a Blood project. Your model has probably never seen this language, so make sure it reads that first or it'll start making things up. The routine it asks for is simple:

- `blood test` after each edit
- `blood check` and `blood lint` once at the end
- `blood guide` when it forgets the syntax, `blood guide std` for the standard library

Start it off with something small, like "write a CLI that counts words in a file, and test it with an in-memory file system". And do read what it wants to run before you hit approve, installer included.

## Or try it yourself

On macOS or Linux, grab the install script, give it a read, then run it:

```bash
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
less install.sh
sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood new hello && cd hello && blood test && blood run
```

Windows works too, but it's experimental.

## About those benchmarks

The homepage goes big on speed: 2.37× faster than ripgrep on a regex search, 15× faster than jq. I'd peek at the [benchmark repo](https://github.com/anomalyco/blood-benchmarks) before repeating those. When I looked, the grep suite was still marked pending and I couldn't find a jq one at all. The published results are also from an older compiler (v0.0.17) on a shared VM, and the repo itself calls them exploratory.

To be fair to them, the repo also shows where Blood loses. LZ4 block decompression runs at 0.94× the speed of liblz4, and a cold release build of a million lines takes about 1.5 times as long as Cargo.

Not everyone's sold. One developer [rebuilt the showcase tools in Odin](https://x.com/Hal_Wayland/status/2135537132055978178) and argued the speed comes from smarter algorithms and data layout, which you can do in other languages too.

## Before you go all in

It's very early, and the [README](https://github.com/anomalyco/blood) says so loudly. The ownership checker still lets some unsafe programs through, nobody has audited the crypto or TLS code, and anything can change before 1.0. So please don't ship it to production yet.

Also, keep an eye on your disk. At least one person [says the build cache filled up their drive](https://x.com/beginbot/status/2137338164838899931). It lives in `~/.cache/blood`, and [the docs show how to limit or clear it](https://github.com/anomalyco/blood/blob/dev/docs/compiler-workflow.md#the-cache).

If you only try one thing, write a test that breaks the disk with `provide`. It's a neat idea even if you never touch Blood again.
