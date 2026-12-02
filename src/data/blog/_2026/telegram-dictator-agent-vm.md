---
title: "Is Dictator Telegram's Grokbot Moment?"
pubDatetime: 2026-12-02T00:00:00Z
type: til
tags:
  - ai
  - security
  - macos
description: Dictator is Telegram's Mac app that runs Hermes Agent in a Linux VM and keeps the model key and the permission rules on the host.
---

Telegram published [Dictator](https://github.com/TelegramMessenger/Dictator), a Mac app that runs an AI agent ([Hermes Agent](https://github.com/NousResearch/hermes-agent)) in its own Linux VM and shows it in Telegram for macOS as a pinned **AI Assistant** chat.

## How it isolates the agent

- **The model key never enters the VM.** The VM holds a placeholder key and calls a proxy on the host, which adds the real key from the Keychain.
- **The proxy is the limiter.** It allows only a few endpoints, rewrites any model outside the allowed list, caps `max_tokens` and enforces a daily request limit.
- **The agent can ask, but it can't change the rules.** Each Telegram action is Allow, Ask or Never, and that policy lives on the Mac. By default reads are allowed and writes ask first. Secret chats are never available.
- **Mac scripts take values, not code.** The AppleScripts are fixed in the app, and the agent only supplies validated arguments.

The VM has internet by default. Turn it off and it has no network device at all.

It isn't a download yet. There are no releases, and it builds only inside a Telegram for macOS checkout.

## What else was announced

Dictator was one of several things Pavel Durov showed at Blockchain Life 2026 in Dubai. The full keynote is 51 minutes:

<iframe style="width: 100%; aspect-ratio: 16 / 9;" src="https://www.youtube-nocookie.com/embed/vkCIg_LinrI" title="Pavel Durov, Max Lagus, Steve Yun | Blockchain Life 2026 in Dubai" frameborder="0" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen="true">
</iframe>

This list is from recaps of the talk:

- **News Feed:** a News tab with a "For You" section, for Premium users first.
- **Dictator by voice:** hold Option (⌥), speak, and the agent does it.
- **Serverless:** free hosting for bots and Mini Apps through @BotFather.
- **AI translation:** outgoing messages in 100+ languages, running on Cocoon.
- **Telemarket:** a community-built prediction market on TON.
- **GRAM:** TON Foundation is now GRAM Foundation, and staking is live in Gram Wallet.
- **Speed:** opening groups is 8x faster, chat updates 5x, video downloads 4x.

My takeaway: give an agent's sandbox a fake key and a proxy URL, and keep the real key, the spend limit and the permission rules on the host.
