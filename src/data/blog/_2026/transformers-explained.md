---
title: "What the T in ChatGPT Actually Means"
pubDatetime: 2026-12-06T00:00:00Z
type: til
draft: false
tags:
  - ai
  - transformers
  - llm
description: A plain-English walk through how a Transformer works - tokens, embeddings, attention, and why it beat everything before it.
---

I have typed "ChatGPT" a thousand times and never stopped to ask what the **T** stands for. It stands for **Transformer**, the engine inside ChatGPT, Claude, Gemini and almost every model I use. I watched [Transformers explained in 12 minutes](https://youtu.be/Pj70LdIwEpo) and wrote down the mental model I took away.

## What the model actually does

It reads the text so far, predicts the **next token**, appends it, and predicts again. Every answer I have ever got was written one token at a time. A token is a short word or a piece of a longer one, and an English word is a little over one token. So when a model says it reads 200,000 tokens at once, that is the unit.

The whole game is how good that prediction is.

## The problem before 2017

Before the Transformer, the standard design was the **RNN**. It read in order, one token after another, and kept a small running summary. Two problems:

1. **It forgot.** Take "I sat at the bank after crossing the river". You only know "bank" means riverbank at the last word. An RNN had to carry that across every token in between, like a message whispered down a row of people.
2. **It was slow.** Token 10 waits for token 9. GPUs are built to do thousands of things at once, and reading in a line wasted them.

The 2017 paper, [Attention Is All You Need](https://arxiv.org/abs/1706.03762), asked: what if the model looked at every token at the same time?

## Tokens become numbers

A Transformer never sees text, only vectors. Each token becomes a list of numbers (512 in the original paper) called an **embedding**. Think of it as coordinates in a space of meaning, where "cat" sits near "dog" and "Paris" near "France".

The catch: "bank" starts with the same embedding in every sentence. The Transformer's job is to **move each embedding** until it matches what the token means in this sentence. The mechanism that moves it is **attention**.

Since nothing is read in order any more, each embedding also gets a **positional encoding** added, so the model knows where each token sits.

## Attention in three steps

The video uses Google's own example:

> The animal didn't cross the street because **it** was too tired.

I know instantly that "it" is the animal. Change "tired" to "wide" and "it" is the street. Here is how the model works that out:

1. Every token makes a **query**, like a question. "it" asks: who am I talking about?
2. Every token makes a **key**, like a label. "animal" says: I'm a living thing, I can get tired. "street" says: I'm a place.
3. Compare the query from "it" with every key and score the matches. **Softmax** turns the scores into percentages that add up to 100, say 75% animal, 17% street, a sliver for the rest.

That is the **attention pattern**. Each token then pulls in a **value** from the others in those proportions, so "it" ends up sitting next to "animal" in meaning space. Swap "tired" for "wide" and the scores flip.

What surprised me: nobody wrote those queries and keys. The model learned them by predicting the next token billions of times and being corrected each time it was wrong. Training is just nudging the parameters a little at a time.

## Heads, layers, and the missing piece

- A real Transformer runs several attention rounds in parallel, called **heads**. The original used eight. One might track who did what, another which adjective belongs to which noun.
- Then it stacks layers. The original had six, GPT-3 had 96.
- Attention only **moves** information between tokens. It can't add what isn't in the text. More on that next.

## The MLP: where the model keeps what it knows

Take "The Eiffel Tower is in". The word "Paris" appears nowhere in that sentence, so attention has nothing to copy. The answer has to come from the model's own memory, and that memory lives in a second component.

After every round of attention, each embedding passes **on its own** through a block called a **multilayer perceptron (MLP)**. It is a small neural network, and it looks at one token at a time. No token talks to another here.

- **Attention** is the group chat: tokens share context with each other.
- **MLP** is the private memory lookup: each token goes off alone and comes back with extra knowledge. If the embedding says "Eiffel Tower", the MLP adds "Paris" to it.

Researchers think this is where much of the model's knowledge is stored. In GPT-3, about two-thirds of the parameters sit in these blocks. So a layer is really two steps, **attention gathers context, then the MLP adds what the model knows**, repeated again and again.

## Why it won: parallelism

Not because it was smarter, because it was **parallel**. No token waits for the one before it, which is exactly what GPUs are built for. The paper's biggest model trained in three and a half days on eight NVIDIA GPUs and set a new record for English-to-German translation.

A design that runs in parallel is a design you can make bigger.

## Encoder and decoder: the two halves

The 2017 paper was about translation, so the original Transformer had **two halves**:

- The **encoder** reads the whole English sentence and turns it into rich embeddings that capture its meaning.
- The **decoder** writes the German sentence one token at a time, looking back at what the encoder understood.

Both halves are built from the same pieces: attention, then an MLP, stacked in layers.

OpenAI kept only the **decoder**, the half that writes, and trained it on thousands of books to do one thing: predict the next token. In 2018 they published the result and called it a **generative pre-trained transformer**, or **GPT**. That is the family ChatGPT belongs to. The 2017 Transformer had about 200 million parameters, and GPT-3 had 175 billion, the same idea about 800 times bigger.

## The price

If every token looks at every other token, doubling the text means **four times** the work. That is why every model has a context window. The Transformer's biggest strength is also its bill.

## Takeaway

A Transformer turns tokens into embeddings, lets every token decide which others to listen to, repeats that layer after layer, then predicts the next token. And the famous title started as a joke: Llion Jones borrowed it from the Beatles' "All You Need Is Love".

_Numbers and anecdotes above are from the video; the paper link is for the original source. I have not yet checked each figure against the paper._
