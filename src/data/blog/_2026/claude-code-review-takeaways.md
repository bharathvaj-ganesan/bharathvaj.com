---
title: "TL;DR: How Anthropic Taught an Agent to Review Code"
pubDatetime: 2026-12-11T00:00:00Z
type: other
tags:
  - ai
  - claude-code
  - developer-experience
description: The takeaways from Anthropic's "Claude Code Review, explained" video - what a good review is, how they measured it, and three numbers you can track for your own review system.
---

Agents write code faster than anyone can read it, so a 1,000-line PR often gets a skim and an "LGTM". In [Claude Code Review, explained](https://www.youtube.com/watch?v=ghg9q7ptPtg), the leads of Anthropic's Code Review team share how they built an agent reviewer you can trust. All frames below are from the video.

<iframe style="width: 100%; aspect-ratio: 16 / 9;" src="https://www.youtube-nocookie.com/embed/ghg9q7ptPtg" title="Claude Code Review, explained" frameborder="0" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen="true"></iframe>

## TL;DR

1. **Flag what people would act on, not everything you can find.** Bugs come first and nits last.
2. **Measure three things:** bugs from past incidents caught, findings acted on, and rounds until a PR passes.
3. **Stop the agent ping-pong.** After a fix, review only what changed, and fix every bug of the same kind in one go.
4. **Verify before you post.** Finder agents propose issues, and verifier agents vote on whether each one is real.
5. **Put repo-specific rules in `REVIEW.md`,** not in the base reviewer.

## Why they built it

![Changes merged per day in Anthropic's monorepo: about 2,500 in May, over 30,000 by September](@/assets/images/claude-code-review-monorepo-changes.jpg)
_Frame from [the video, 1:09](https://youtu.be/ghg9q7ptPtg?t=69)._

Changes merged per day in Anthropic's monorepo went from **~2,500 in May to 30,000+ in September**. Humans couldn't keep up, and homegrown review bots piled up. Some PRs had up to **ten bots** on them, contradicting each other.

## What a good review checks

![Claude review: "Found 5 candidates, confirmed 3". A red bug, "Yen has no cents: ¥500 becomes ¥50,000", sits above a yellow nit, "Prefer a for loop here"](@/assets/images/claude-code-review-findings-ranked.jpg)
_Ranked by severity. Frame from [the video, 0:30](https://youtu.be/ghg9q7ptPtg?t=30)._

It checks for code that:

- breaks an existing feature
- opens a security hole
- doesn't do what the PR says it does
- breaks your team's standards

It reads the code around the diff, not just the diff, and ranks findings so real bugs aren't buried under nits. Each finding is labelled as a bug, a nit or a pre-existing issue.

## The three numbers they tuned against

**1. Incident bugs caught.** The team built an eval from past PRs whose bugs caused incidents. Incidents are what really cost a team: everyone scrambles to fix the problem and stop it happening again.

**2. Findings acted on.** A reviewer can ace the eval by flagging everything. So they tracked what engineers did with each finding: *fixed it*, *said it was wrong*, or *decided it didn't matter*. AI can produce endless nits, but nits rarely change outcomes.

**3. Rounds to pass.**

![An Author and a Reviewer trading Fix and Flag, with the loops getting tighter](@/assets/images/claude-code-review-ping-pong-rounds.jpg)
_Frame from [the video, 3:47](https://youtu.be/ghg9q7ptPtg?t=227)._

An agent author fixes whatever gets flagged, and each fix triggers another review. Some PRs went **up to 50 rounds**, drifting far from what they originally set out to do. Most repeat flags were for code that had been there since round one. The fixes:

- After a fix, **review only what changed**.
- When you find a bug, **look for more like it** across the PR, so they can be fixed together.

![Internal PRs passing after one round: 65% before, 78% after](@/assets/images/claude-code-review-one-round-pass.jpg)
_Frame from [the video, 4:29](https://youtu.be/ghg9q7ptPtg?t=269)._

PRs passing in one round went from **65% to 78%**.

## Why you can trust it: finders and verifiers

![Three verifiers vote on two findings: "total can be null" gets one tick and two crosses, "Yen has no cents" gets three ticks](@/assets/images/claude-code-review-verifiers-vote.jpg)
_Frame from [the video, 5:00](https://youtu.be/ghg9q7ptPtg?t=300)._

1. **Finder agents** scan the code through different lenses.
2. **Verifier agents** check each finding. Is it real? Does it matter? Is it a nit? Was it already there before this PR?

A finding is kept only if **enough verifiers agree**. That's the "5 candidates, confirmed 3" in the earlier screenshot.

![Claude Code's codebase: merged PRs more than double from June to September while the share reverted drops](@/assets/images/claude-code-review-reverts-dropped.jpg)
_Frame from [the video, 5:16](https://youtu.be/ghg9q7ptPtg?t=316)._

The results:

- **<1%** of findings were marked incorrect by engineers (as of March).
- From June to September in Claude Code's codebase, merged PRs **more than doubled** while the share reverted **fell by over 40%**.

## Repo rules go in REVIEW.md

To avoid overfitting to Anthropic's code, rules that only apply to one repo stay out of the base reviewer and go into that repo's `REVIEW.md`:

![Prompt: "Add a REVIEW.md with our team rules", followed by three example rules](@/assets/images/claude-code-review-review-md.jpg)
_Frame from [the video, 6:46](https://youtu.be/ghg9q7ptPtg?t=406)._

```md
- New API routes need an integration test
- Treat migrations and CLAUDE.md violations as Important
- Skip lockfiles and lint, CI covers those
```

## Apply it to your own reviewer

1. Build an eval from the bugs behind your **past incidents** and count how many your reviewer catches.
2. Track the **share of findings acted on** and the **rounds per PR**.
3. Change **one thing at a time**, and keep a change only if it improves those numbers.

**To try Code Review:** enable it on one repo. By default it looks for bugs that would break production. Add your `REVIEW.md`, and add more repos once you trust it. It's available on Claude Team and Enterprise plans.

## Credits

[Claude Code Review, explained](https://www.youtube.com/watch?v=ghg9q7ptPtg) by Anthropic, published December 10, 2026. All figures and images come from the video.
