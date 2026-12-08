---
title: "How Is \"Read Aloud\" Implemented in AI Chat?"
pubDatetime: 2026-12-08T00:00:00Z
type: til
tags:
  - ai
  - tts
  - Browser APIs
description: Three ways to add a "read aloud" button to agent chat messages (the browser's built-in speech, a small open model like Kokoro, or OpenAI's Realtime API) and when each one makes sense.
---

You want a speaker icon next to each agent reply, like the one in claude.ai, that reads the message out loud. There are three ways to build it, and each costs something different.

## Option 1: The browser's built-in speech

The [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) is already in every browser. It's free, needs no download and works offline.

```js
const utterance = new SpeechSynthesisUtterance(text);
utterance.voice = speechSynthesis
  .getVoices()
  .find((v) => v.name.includes("Samantha") || v.name.includes("Google US English"));
utterance.rate = 1.0;
utterance.pitch = 1.0;
speechSynthesis.speak(utterance);
```

The catch: **it sounds like an alien bot** with the default voice. Voices differ by OS and browser, so the same code sounds fine on a Mac and robotic on Windows.

I asked Claude to make it sound "just like claude.ai". A 100% delusional prompt (thanks, potato engineer from SpaceXAI), and it still got somewhere: it picked better voices, tuned rate and pitch, and split long replies into sentences. The result was clearly better, but it still didn't sound natural. Config can only pick the best voice the OS ships with. It can't make that voice any better.

## Option 2: A small open model (Kokoro)

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) is an open-weight TTS model (Apache 2.0) that sounds much closer to a real voice. With [kokoro-js](https://www.npmjs.com/package/kokoro-js) it runs fully in the browser on WebGPU or WASM. The quantized model is **about 90 MB**.

```js
import { KokoroTTS } from "kokoro-js";

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
});
const audio = await tts.generate(text, { voice: "af_heart" });
```

Good for personal projects. At company scale it's harder:

- **In the browser**, every user downloads 90 MB, and speed depends on their hardware.
- **On a backend**, you now run and scale an inference service (GPUs, queues, latency) just for a read-aloud button.

## Option 3: OpenAI's Realtime API

This gives the best voices, but it costs the most, and it's no longer optional if you want OpenAI's voices. OpenAI is [shutting down `tts-1`, `tts-1-hd` and `gpt-4o-mini-tts` on January 6, 2027](https://developers.openai.com/api/docs/deprecations). The suggested replacement, `gpt-realtime-2.1-mini`, runs only on the Realtime API, not on `/v1/audio/speech`. So "send text, get an MP3 back" is gone, and you pay realtime prices for something that's often one-way playback.

## Which to pick

| Option | Cost | Quality | Good for |
| --- | --- | --- | --- |
| Browser speech | Free | Robotic, varies by OS | Prototypes, accessibility fallback |
| Kokoro | Free model, your compute | Good | Personal or small apps |
| OpenAI Realtime | Paid per use | Best | Production, if the budget allows |

**TIL:** read aloud looks like a button, but it's really a choice about who pays for the voice: the browser, your servers or an API bill.
