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

Claude Desktop had a hidden, encrypted module called Umber Finch that could fingerprint your computer after you signed in. Anthropic says it was a test and it's now turned off. I came across it through [Ashik's TIL](https://aiengineerguide.com/til/anthropic-secret-fraud-detection-umber-finch/).

<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/dTZuvkFCDME" title="Umber Finch in Claude Desktop, by AICodeKing" style="width:100%;height:auto;aspect-ratio:16/9;border:0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

This was in Claude **Desktop**. The developers who looked didn't find it in the Claude Code versions they checked.

## How it worked

The app shipped with an encrypted file, `umber-finch.bin`. About 30 seconds after you signed in, the app called Anthropic. If your account was picked, the server sent back a key and a list of things to check. The report was encrypted too, so only Anthropic could read it. You got no prompt, and there was no switch for it in settings.

A developer took the app apart and [published the details](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md) (in Chinese). On Windows, it could look at:

- the machine ID and your security chip's public keys, which you can't clear like a cookie
- hardware specs, usernames, antivirus and disk encryption status
- open network ports, where anything on 7890 gets labelled as the proxy app Clash
- how many key presses and mouse events happened in five seconds

It counted key presses but didn't record which keys, and nobody found it reading chats.

## What Anthropic said

Addy Osmani, who works on Claude Code, [replied on X](https://x.com/addyosmani/status/2137276318526148657) that it was a test on some accounts to catch account farms and people reselling access. The reply doesn't say how many accounts were in it, what was kept, or for how long.

## What to do

**Upgrade to the latest version of Claude Desktop.** Older builds can still have the file.

If you'd rather not think about it, use Claude in the browser, which can't read your machine ID.

## My take

I get why they're doing it. Resellers are a real problem, and plenty of companies check devices for fraud. But [the privacy policy](https://www.anthropic.com/legal/privacy) only covers device information in general terms, and explaining this only after someone found it feels shady. One page saying what it reads and how long they keep it would have been enough.
