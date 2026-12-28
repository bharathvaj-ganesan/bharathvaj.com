---
title: "Umber Finch: The Hidden Device Check in Claude Desktop"
pubDatetime: 2026-12-28T00:00:00Z
type: other
tags:
  - ai
  - security
  - privacy
description: Claude Desktop shipped with an encrypted module that could fingerprint your machine. What it looked at, what it didn't, and what to do if you have the app installed.
---

Claude Desktop had a hidden, encrypted module called Umber Finch that could fingerprint your computer after you signed in. Anthropic says it was a test and it's now turned off. Update the app anyway, because older builds can still have the file.

I came across it through [Ashik's TIL](https://aiengineerguide.com/til/anthropic-secret-fraud-detection-umber-finch/), and this video covers the whole story well:

<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/dTZuvkFCDME" title="AICodeKing's video on Umber Finch" style="width:100%;height:auto;aspect-ratio:16/9;border:0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

The video's title says Claude Code, but this was in Claude **Desktop**. The developers who looked didn't find it in the Claude Code versions they checked.

## How it was found

According to the video, a developer on a paid plan got banned in the middle of a debugging session. The appeal failed, and a second account lasted three days. So they took the app apart, and [published what they found](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md) (it's in Chinese).

## How it worked

The app shipped with a file called `umber-finch.bin`. It's encrypted, so opening it tells you nothing.

About 30 seconds after you signed in, the app called Anthropic. If your account was picked, the server sent back a key and a list of things to check. The module ran in the background, then encrypted its report so only Anthropic could read it. You got no prompt, and there was no switch for it in settings.

## What it could look at

On Windows, the developer's offline run made 153 queries and produced a report with 136 fields. Some of them:

- the Windows machine ID and the public keys from your security chip, which you can't clear like a cookie
- CPU, GPU, disk and other specs
- antivirus and disk encryption status
- usernames on the machine
- whether you're in a VM or on a company domain
- which network ports are open
- how many key presses and mouse events happened in five seconds

The port check is a funny one. If anything is listening on 7890, it gets labelled as Clash, a popular proxy app. The developer had a different app on that port and it still said Clash.

## What it didn't do

Some of the posts going around are overblown:

- **It wasn't a keylogger.** It counted events, not which keys you pressed.
- **Nobody found it reading chats.** Anthropic says it didn't either, though the developers haven't decoded every command yet.
- **136 fields isn't what was taken from you.** That's what the module could report in a test run. In the one live session that was captured, the server asked for 26 checks.
- **Nobody has shown it caused the December bans.**

## What Anthropic said

I couldn't find an official post. The explanation came as [a reply on X](https://x.com/addyosmani/status/2137276318526148657) from Addy Osmani, who works on Claude Code. They said it was a test on some Claude Desktop accounts to catch account farms and people reselling access, and that it's off now. Anthropic would share more if it decides to make it part of its abuse prevention.

That leaves out how many accounts were in the test, what was kept, and for how long.

## What to do

- **Update Claude Desktop.** The video's author checked Anthropic's Linux builds. The file was there in the December 24 one and gone from the two released on December 28.
- **Use Claude in the browser** if you'd rather not think about it. A website can't read your machine ID.
- **Skip the plugins that promise to fake the answers.** You'd be giving a stranger deep access to your machine.

## My take

I get why they're doing it. Account farms and resellers are a real problem, and plenty of companies check devices for fraud. But [the privacy policy](https://www.anthropic.com/legal/privacy) only talks about device information in general terms. It doesn't mention open ports, security software or counting key presses.

One page saying what it reads and how long they keep it would have been enough. Hiding it and explaining only after someone found it is the part that feels shady.
