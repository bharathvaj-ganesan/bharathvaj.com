---
title: "ACP: The LSP Moment for Coding Agents"
pubDatetime: 2026-12-09T00:00:00Z
type: til
draft: false
tags:
  - ai
  - agents
  - acp
description: A quick look at the Agent Client Protocol - what it is, the problem it solves, and where it stands today.
---

If you build coding agents, you know the annoying part isn't the coding agent. It's getting it in front of people. Every editor wants its own integration, so you end up writing glue code instead of agent code. The [Agent Client Protocol (ACP)](https://agentclientprotocol.com/) is trying to fix exactly that.

## What it is

ACP is an open standard for how **code editors talk to coding agents**. If you remember how the [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) let one language server work in every editor, this is the same idea for coding agents.

How it works:

- **Local coding agents** run as a subprocess of the editor and talk **JSON-RPC over stdio**.
- **Remote coding agents** can live in the cloud and talk over **HTTP or WebSocket**.
- It reuses MCP's JSON types where it can, and adds what coding UX needs, like showing **diffs**. Text is plain Markdown, so the editor doesn't need to render HTML.

The mental model: you stay in your editor and call out to a coding agent for a task. The editor is the client, the coding agent does the work, and ACP is the contract between them.

## The problem it solves

Without a standard, it's an N×M mess:

- **Integration overhead.** Every new coding agent-editor pair is custom work.
- **Limited reach.** Your coding agent only works in the editors you had time to support.
- **Lock-in.** Users pick a coding agent and get stuck with its UI.

With ACP, I implement the protocol once and my coding agent works in any ACP-compatible client. Editors get the whole ecosystem for free. Each side can move fast without waiting on the other.

## Current state

It's moving fast:

- **Spec:** the repo started in June 2025 and has [~4.9k GitHub stars](https://github.com/agentclientprotocol/agent-client-protocol). The latest schema release is **v1.38.0** (11 Dec 2026).
- **Agents:** the [agents list](https://agentclientprotocol.com/get-started/agents) is long. It includes Gemini CLI (`gemini --acp`), GitHub Copilot CLI (public preview), Cursor, Junie by JetBrains, Goose, OpenCode, Kiro CLI, Qwen Code, Mistral Vibe, plus adapters for Claude Agent SDK and Codex CLI.
- **Clients:** Zed, JetBrains IDEs, Neovim and Emacs show up in the [clients list](https://agentclientprotocol.com/get-started/clients), along with a wave of desktop and web apps for running several coding agents side by side.
- There's also an **ACP Registry**, so clients can install coding agents directly.

## How today's AI tools are built on it

The interesting shift: a new wave of tools doesn't build its own coding agent at all. They build the **UI and orchestration layer** and plug in the coding agents you already use.

- **[T3 Code](https://github.com/pingdotgg/t3code)** calls itself "the open-source control plane for coding agents". It runs Claude Code, Codex, OpenCode and others on your machine behind one interface, and works with any ACP coding agent. Start a thread at your desk, approve the next step from your phone.
- **[Orca](https://github.com/stablyai/orca)** runs a fleet of coding agents with your own subscriptions (Claude Code, Codex and more). It's in ACP's [clients list](https://agentclientprotocol.com/get-started/clients) for coordinating coding agents across Git worktrees and reviewing their diffs, on desktop, mobile and a CLI.

The pattern is clear: **the coding agent is the engine, the client is the cockpit**. ACP is what lets you swap engines without rebuilding the cockpit.

## My take

If I'm building a coding agent today, ACP is the cheapest way to show up in a lot of places at once. Speak the protocol, and distribution is mostly solved. MCP gave coding agents a standard way to reach **tools**. ACP gives them a standard way to reach **users**.
