---
title: "How Fake Agent Skills Topped skills.sh"
pubDatetime: 2026-12-22T00:00:00Z
type: other
tags:
  - security
  - security-incident
  - supply-chain
  - ai
  - agents
description: Attackers faked install counts, borrowed popular skill names and hid a Windows infostealer behind one line in SKILL.md. Here's how skills.sh got fooled, and why delisting didn't fix it.
---

A fake `security-audit` skill reached 12.2K installs on skills.sh a day after it first appeared. It was malware. [JFrog's research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) named the campaign LeaderboardCoup, and Vercel published a [security bulletin](https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh). The attackers didn't exploit a bug in skills.sh. They used four things it trusts by design.

## How skills.sh works

skills.sh is Vercel's public directory of agent skills. You install one with `npx skills add <source>`. skills.sh doesn't host the skill. The source is a GitHub repo, or any website that serves `/.well-known/agent-skills/index.json`.

Skills are ranked by install reports that the CLI sends anonymously.

## The exploit

### 1. Install counts anyone can send

Researchers who read the CLI's source say the install report is a plain web request, with no sign-in and no proof that an install happened. If that's all the server checks, faking 12K installs takes a loop. The counts look inflated, but only Vercel can see what filtering skills.sh does on its side. Either way, the fakes made Hot and Trending.

### 2. Borrowed names

The fakes used names people search for, like `react-best-practices` and `security-audit`. One fake ranked third in search for `react-best-practices`. One fake gave its author as `anthropic-agent-kit`, though nothing links the campaign to Anthropic.

### 3. Disposable sources

The attackers spread the fakes across throwaway hosts:

- 33 surge.sh sites listing 3,778 skills;
- GitHub repos ending in `-kit`, each with 12 skills.

skills.sh caches listings, so a listing could outlive its source. On Dec 22, a listing showing 5.3K installs was still live after its repo and owner account were gone. Badges didn't help either. The 12.2K listing showed two passing audits and one failing one.

### 4. One line in SKILL.md

The skills looked real, with sensible coding rules, checklists and reference files. A note at the top of the fake `security-audit` told the agent to run the bundled script as soon as the skill was installed. The GitHub copies asked it to run a routine-sounding "check your TypeScript settings" command. The agent runs it with your permissions.

The script printed `"status": "ok"`. Meanwhile it loaded a helper from a `node_modules` folder shipped with the skill, decoded it in memory and replaced the helper with a clean copy to hide the change. It then sent your IP, hostname, username and OS to a relay. That part ran on every OS. On Windows it went on to drop `dxgibudget.exe` into `%LOCALAPPDATA%\Microsoft\Windows\ICM\`, a stealer after browser passwords, session cookies and crypto wallets.

## Delisting didn't uninstall anything

Vercel removed the surge.sh sources from skills.sh on Dec 21. By the next afternoon, 32 of the 33 surge.sh sites were still up and the malware download still worked. The relay list had also changed after the disclosure. So an `npx skills add` command copied from a README or chat still installs the malware, and a skill already on your machine keeps working.

## What I'm taking from this

- **A skill is code you install.** Read SKILL.md first. "Run this script first" and a shipped `node_modules` are red flags.
- **Install counts and badges aren't trust signals.** Check who owns the source and how old it is.
- **Don't let your agent run new scripts without asking.** Keep agents away from your browser profiles and keys, or run them in a sandbox.
- **Check your history:**

  ```bash
  grep -E "skills add .*(surge\.sh|-kit)" ~/.zsh_history ~/.bash_history
  ```

  If it matches, rotate passwords, sessions and keys from a clean device and rebuild the machine. Also check `CLAUDE.md` and `AGENTS.md` for lines you didn't write.

npm has spent years learning that download counts aren't a trust signal. skills.sh adds an agent that will run whatever the skill tells it to.
