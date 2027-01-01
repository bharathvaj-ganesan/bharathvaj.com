---
title: "When Software Is Faster to Build Than to Plan"
pubDatetime: 2027-01-01T01:00:00Z
type: til
tags:
  - ai
  - agents
  - claude-code
description: My takeaways from Boris Cherny's "software singularity" post. Coding is getting cheap, so the work moves to deciding what to build and checking that it's right.
---

Today I learned a new term from Boris Cherny, who started the Claude Code team at Anthropic. In [We are entering the software singularity](https://borischerny.com/ai/2026/12/21/software-singularity.html), he defines it as:

> the point at which software becomes faster to build than to plan

It doesn't need machines smarter than us. They only have to turn an idea into working software faster than we can decide what comes next.

## Why call it a singularity?

In physics, a singularity is the point in a black hole where the known rules break down. In tech, the word usually means the moment machines become smarter than humans and improve themselves so fast that nobody can predict what comes after.

Boris keeps the "you can't see past this point" part and applies it only to software:

- **Before:** building was slow, so you could plan six months ahead and the plan still held.
- **Now:** building is so fast that the plan is out of date before you finish it.

In his words, "by the time we can imagine it, we can simply build it." He calls this a narrower idea than the classic singularity, and only "perhaps" the first evidence of that bigger one.

## The idea in one minute

Boris looks at software history through friction: the overhead between what a person wants and a machine doing it.

| Era                       | Years        | What you write            |
| ------------------------- | ------------ | ------------------------- |
| Machine code and assembly | 1948–1957    | Instructions for the chip |
| High-level languages      | 1957–2024    | Code for a compiler       |
| Prompting AI              | 2024–present | What you want, in English |

Each move cut friction by about ten times. The first one brought in many more programmers and much more software. He sees the same thing happening again, this time with people who aren't engineers.

## What stood out

- **Roadmaps stopped working.** The Claude Code team's first six-month roadmap took 4–6 months to finish. The next took 2–3 months, then one month. After that they gave up on long-term roadmaps.
- **Tasks got longer.** In March 2025, a model could finish about 50 minutes of skilled human work on its own. He puts it at 30 to 40 hours now.
- **Reviews still miss things.** In March he shipped a bug that made Claude forgetful for two weeks. It got past every human and automated check.
- **Coordination is the slow part.** When projects still drag, he says it's mostly because of other teams and company processes.

## My takeaways

1. **Write the problem down before prompting.** Boris says most of the work is now articulating the product problem, the high-level design and how to verify assumptions. If I can't state those three clearly, a faster agent only gets me to the wrong thing sooner.
2. **Turn every miss into a check.** He treats each failure as a test case and automates the fix so it doesn't happen again. A test or a lint rule outlasts a promise to be more careful.
3. **Look for the next bottleneck.** Once coding is fast, the wait moves to review, security checks, permissions and merging. Speeding up code generation again won't help if a pull request sits for two days.
4. **Plan in shorter steps.** Keep the goal fixed and let the route change. When a prototype takes an afternoon, it can answer a question that a planning meeting would only debate.

The line I'm keeping from it: "the limit is no longer the code – it is my own ability to imagine what's next."
