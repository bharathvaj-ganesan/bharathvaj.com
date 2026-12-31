---
title: "JSON-RPC Explained, With the Messages MCP Sends"
slug: json-rpc-uncovered
draft: false
pubDatetime: 2025-04-20T01:00:00.000Z
description: JSON-RPC is a tiny format for calling a function on another machine, and MCP runs on it. See the messages, then build a server two ways in Node.js.
tags:
  - json-rpc
  - rpc
  - nodejs
  - agents
---

While tinkering with [MCP servers](https://modelcontextprotocol.io/) at work, I ran into JSON-RPC. It turns out every message between an AI agent and an MCP server is JSON-RPC, so once you can read one, you can debug the other.

## What's JSON-RPC?

It's like texting your server to run a function. You send the function's name and its inputs as JSON:

```json
{ "jsonrpc": "2.0", "id": 1, "method": "add", "params": [5, 3] }
```

And you get the answer back:

```json
{ "jsonrpc": "2.0", "id": 1, "result": 8 }
```

That's nearly all of it. The [whole spec](https://www.jsonrpc.org/specification) is one short page:

- **`id` links an answer to its question.** Answers can come back in any order, so you match them by `id`.
- **`params` can be a list or an object.** Both `[5, 3]` and `{ "a": 5, "b": 3 }` are fine.
- **No `id` means no reply.** That's a **notification**, and the server must not answer it, even if it fails.
- **You get `result` or `error`, never both.**

It doesn't care how the message travels. HTTP, WebSocket and plain stdin/stdout all work.

### The error codes

| Code     | Meaning          | Usual cause                            |
| -------- | ---------------- | -------------------------------------- |
| `-32700` | Parse error      | The message isn't valid JSON           |
| `-32600` | Invalid request  | Valid JSON, but not a JSON-RPC message |
| `-32601` | Method not found | A typo, or the server doesn't have it  |
| `-32602` | Invalid params   | Wrong or missing inputs                |
| `-32603` | Internal error   | Something broke on the server          |

Codes from `-32000` to `-32099` are for the server's own errors.

## What MCP does with it

When your agent wants to know what an MCP server can do, it calls a method named `tools/list`. To use a tool, it calls `tools/call`. You can see this with a toy server that talks over stdin and stdout, like local MCP servers do. Save it as `server.mjs`:

```js
import { createInterface } from "node:readline";

const tools = [
  {
    name: "add",
    description: "Add two numbers",
    inputSchema: {
      type: "object",
      properties: { a: { type: "number" }, b: { type: "number" } },
      required: ["a", "b"],
    },
  },
];

const methods = {
  "tools/list": () => ({ resultType: "complete", tools }),
  "tools/call": ({ name, arguments: args }) => {
    if (name !== "add")
      throw { code: -32602, message: `Unknown tool: ${name}` };
    return {
      resultType: "complete",
      content: [{ type: "text", text: String(args.a + args.b) }],
    };
  },
};

const reply = message =>
  console.log(JSON.stringify({ jsonrpc: "2.0", ...message }));

for await (const line of createInterface({ input: process.stdin })) {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    reply({ id: null, error: { code: -32700, message: "Parse error" } });
    continue;
  }
  const { id, method, params } = request;
  if (id === undefined) continue; // a notification: never reply

  try {
    if (!methods[method]) throw { code: -32601, message: "Method not found" };
    reply({ id, result: methods[method](params) });
  } catch ({ code = -32603, message }) {
    reply({ id, error: { code, message } });
  }
}
```

Now play the agent. Put these messages in `messages.txt`:

```text
{"jsonrpc":"2.0","id":1,"method":"tools/list"}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"add","arguments":{"a":5,"b":3}}}
{"jsonrpc":"2.0","method":"notifications/cancelled","params":{"requestId":2}}
{"jsonrpc":"2.0","id":3,"method":"tools/delete"}
not json
```

Then run `node server.mjs < messages.txt`:

```text
{"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","tools":[{"name":"add","description":"Add two numbers","inputSchema":{"type":"object","properties":{"a":{"type":"number"},"b":{"type":"number"}},"required":["a","b"]}}]}}
{"jsonrpc":"2.0","id":2,"result":{"resultType":"complete","content":[{"type":"text","text":"8"}]}}
{"jsonrpc":"2.0","id":3,"error":{"code":-32601,"message":"Method not found"}}
{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Parse error"}}
```

Five messages went in and four came out. The missing one is the notification, which is exactly right.

This is a toy, so don't expect a real client to work with it. A real server also has to answer `server/discover` and check the protocol version on each request, so use an official SDK for that. Two things to know if you're reading older MCP guides:

- **The `initialize` handshake is gone** in the [2026-07-28 version](https://modelcontextprotocol.io/specification/2026-07-28/changelog). Each request now carries its own version instead. Older servers still expect the handshake.
- **You can't send a batch.** JSON-RPC lets you send a list of requests at once, but MCP [dropped that](https://modelcontextprotocol.io/specification/2025-06-18/changelog) in its 2025-06-18 version.

One tip for local servers: don't debug with `console.log`. Stdout is where the messages go, so a stray log line can confuse the client. Use `console.error` instead.

## Build one over HTTP

The same idea works as a normal web API. This server has three methods: `add`, `greet`, and `log`, which is a notification.

### 1. Set up the project

```bash
mkdir json-rpc-jam
cd json-rpc-jam
npm init -y
npm install express body-parser jsonrpc-lite
```

### 2. Create the client and server

**client.js**

```js
const jsonrpc = require("jsonrpc-lite");

async function sendRpcRequest(body, skipResponse = false) {
  const res = await fetch("http://localhost:3000/rpc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (skipResponse) {
    return res.status;
  }
  return await res.json();
}

async function test() {
  console.log(
    "add([5, 3]):",
    await sendRpcRequest(jsonrpc.request(1, "add", [5, 3]))
  );
  console.log(
    "greet({ name: 'Alice' }):",
    await sendRpcRequest(jsonrpc.request(2, "greet", { name: "Alice" }))
  );
  console.log(
    "notification:",
    await sendRpcRequest(
      jsonrpc.notification("log", {
        message: "Hello",
      }),
      true
    )
  );
  console.log(
    "bogus method:",
    await sendRpcRequest(jsonrpc.request(3, "not-a-method", [5, 3]))
  );
}

test();
```

**server.js**

```js
const express = require("express");
const jsonrpc = require("jsonrpc-lite");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const methods = {
  add: params => {
    if (!Array.isArray(params) || params.length !== 2)
      throw jsonrpc.JsonRpcError.invalidParams("Bad params, no sum!");
    return params[0] + params[1];
  },
  greet: params => {
    if (!params?.name)
      throw jsonrpc.JsonRpcError.invalidParams("No name, no fame!");
    return `Yo, ${params.name}, what’s good?`;
  },
  log: params => {
    if (!params?.message)
      throw jsonrpc.JsonRpcError.invalidParams("No message to log!");
    console.log(`Notification: ${params.message}`);
    return null;
  },
};

app.post("/rpc", (req, res) => {
  // Parse incoming request with jsonrpc-lite
  const parsed = jsonrpc.parseObject(req.body);
  console.log(parsed);

  // Handle invalid JSON-RPC
  if (parsed.type === "invalid") {
    return res
      .status(400)
      .json(jsonrpc.error(null, jsonrpc.JsonRpcError.invalidRequest()));
  }

  const { type, payload } = parsed;

  // Handle notifications (no ID)
  if (type === "notification") {
    try {
      if (!methods[payload.method]) throw jsonrpc.JsonRpcError.methodNotFound();
      methods[payload.method](payload.params);
      return res.status(204).send();
    } catch (error) {
      return res.status(204).send(); // Silent for notifications
    }
  }

  // Handle requests
  if (type === "request") {
    try {
      if (!methods[payload.method]) throw jsonrpc.JsonRpcError.methodNotFound();
      const result = methods[payload.method](payload.params);
      res.json(jsonrpc.success(payload.id, result));
    } catch (error) {
      res.status(400).json(jsonrpc.error(payload.id, error));
    }
  }
});

app.listen(3000, () =>
  console.log("Server’s JSON-RPC at http://localhost:3000")
);
```

### 3. Run both

```bash
node server.js

# In a different terminal
node client.js
```

The client prints:

```text
add([5, 3]): { jsonrpc: '2.0', id: 1, result: 8 }
greet({ name: 'Alice' }): { jsonrpc: '2.0', id: 2, result: 'Yo, Alice, what’s good?' }
notification: 204
bogus method: {
  jsonrpc: '2.0',
  id: 3,
  error: { message: 'Method not found', code: -32601 }
}
```

## When to use it

Pick JSON-RPC when you're calling **actions**, like "run this tool" or "restart that job", or when both sides need to send messages over one connection. Editors use it to talk to language servers, and the [Agent Client Protocol](/til/agent-client-protocol/) uses it for coding agents.

Stick with REST when you're mostly reading and updating **things**, like users and orders. You get HTTP caching, status codes and URLs you can open in a browser. With JSON-RPC over HTTP, everything is usually a `POST` to one address.
