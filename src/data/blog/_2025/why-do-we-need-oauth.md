---
title: "Why Do We Need OAuth? The Dropbox Password Problem"
slug: why-do-we-need-oauth
draft: false
pubDatetime: 2025-04-19T11:00:00.000Z
description: OAuth lets an app do one job in your account without seeing your password. See why that matters, and run the whole flow in one small Node.js file.
tags:
  - authentication
  - oauth
  - sso
  - oidc
  - security
---

We need [OAuth](https://oauth.net/2/) so an app can do one job in your account without getting your password. You approve the job, the app gets a token that can do only that, and you can cancel it whenever you like.

## The problem: an app wants your password

Say you're using a PDF editor. You finish signing a document and it asks:

> **Enter your Dropbox email and password to upload the file.**

You wanted to upload one PDF. Here's what you'd really be handing over:

- **Everything in your Dropbox.** Tax documents, family photos, all of it. A password has no "upload only" mode.
- **A copy of your password.** If the PDF app gets hacked, your Dropbox goes with it.
- **No clean way out.** To cut the app off, you have to change your password everywhere you use it.

It's bad for Dropbox too. Every request arrives with your password, so Dropbox can't tell whether you deleted that folder or the PDF app did. With OAuth, each token belongs to one app, so Dropbox can see who did what and block one app without touching the rest.

## How OAuth fixes it

1. The PDF app sends you to **Dropbox's own website**.
2. You log in there, and Dropbox asks if the app may upload files.
3. You say yes. Dropbox sends you back to the app with a short-lived **code**.
4. The app swaps that code for an **access token**, which can upload files and nothing else.

The PDF app never sees your password.

Why the extra step with a code? The code travels through your browser, where it could leak from the history or a bad extension. So the app also has to prove it's the one that started the login. That proof is called **PKCE** (say "pixy"), and without it a leaked code is useless.

## See it work

This file plays both sides: a tiny "Dropbox" and the PDF app. It has no dependencies, so save it as `oauth-demo.mjs` and run `node oauth-demo.mjs`. It's for learning, not for production.

```js
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";

const codes = new Map(); // code -> what the user approved
const tokens = new Map(); // access token -> what it can do
const random = () => randomBytes(16).toString("hex");
const sha256 = text => createHash("sha256").update(text).digest("base64url");

// "Dropbox": the login page, the token endpoint and the API in one server
const server = http.createServer((req, res) => {
  const { pathname, searchParams: q } = new URL(req.url, "http://localhost");
  const send = (status, body) =>
    res.writeHead(status).end(JSON.stringify(body));

  if (pathname === "/authorize") {
    // A real server shows the login and "Allow this app?" page here
    const code = random();
    codes.set(code, {
      app: q.get("client_id"),
      scope: q.get("scope"),
      challenge: q.get("code_challenge"),
    });
    return send(200, { code, state: q.get("state") });
  }

  if (pathname === "/token") {
    const grant = codes.get(q.get("code"));
    codes.delete(q.get("code")); // a code works once
    if (!grant || sha256(q.get("code_verifier")) !== grant.challenge)
      return send(400, { error: "invalid_grant" });
    const access_token = random();
    tokens.set(access_token, {
      user: "you",
      app: grant.app,
      scope: grant.scope,
    });
    return send(200, { access_token, scope: grant.scope });
  }

  const token = tokens.get(req.headers.authorization?.replace("Bearer ", ""));
  if (!token) return send(401, { error: "invalid_token" });
  const needed = pathname === "/upload" ? "files.write" : "files.read";
  if (token.scope !== needed) return send(403, { error: "insufficient_scope" });
  console.log(`  [dropbox] ${token.app} uploaded a file for ${token.user}`);
  send(200, { ok: true });
});

await new Promise(done => server.listen(0, done));
const base = `http://localhost:${server.address().port}`;
const get = async (path, params, token) => {
  const res = await fetch(`${base}${path}?${new URLSearchParams(params)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return { status: res.status, ...(await res.json()) };
};

// The PDF app
const verifier = random(); // stays in the app
const state = random();
const approval = await get("/authorize", {
  client_id: "pdf-app",
  scope: "files.write",
  state,
  code_challenge: sha256(verifier),
});
console.log("state matches: ", approval.state === state);

const { code } = approval;
const { access_token } = await get("/token", { code, code_verifier: verifier });
console.log("upload:        ", (await get("/upload", {}, access_token)).status);
console.log("read all files:", await get("/files", {}, access_token));
console.log(
  "reuse the code:",
  await get("/token", { code, code_verifier: verifier })
);

// Someone steals the next code, but doesn't have the verifier
const second = await get("/authorize", {
  client_id: "pdf-app",
  scope: "files.write",
  state,
  code_challenge: sha256(verifier),
});
console.log(
  "stolen code:   ",
  await get("/token", { code: second.code, code_verifier: "a-guess" })
);

tokens.delete(access_token); // you click "Disconnect" in Dropbox
console.log("after revoke:  ", await get("/upload", {}, access_token));
server.close();
```

Here's what I got:

```text
state matches:  true
  [dropbox] pdf-app uploaded a file for you
upload:         200
read all files: { status: 403, error: 'insufficient_scope' }
reuse the code: { status: 400, error: 'invalid_grant' }
stolen code:    { status: 400, error: 'invalid_grant' }
after revoke:   { status: 401, error: 'invalid_token' }
```

Each line is something a shared password can't give you:

- **Upload works, reading doesn't.** The token was approved for `files.write`, so reading gets a `403`.
- **A code works once.** Using it again fails.
- **A stolen code is useless.** Without the verifier that stayed in the app, there's no token.
- **Disconnecting is instant.** The token stops working, and your password hasn't changed.

## If you're building it

Don't write your own OAuth server. Use a provider or a well-tested library, and check it against the current [security guidance, RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html):

- **Use the authorization code flow with PKCE.** PKCE is required for mobile and browser apps, and recommended for server apps.
- **Skip the implicit flow.** It sends the token through the browser, and the RFC advises against it.
- **Never use the password grant.** It's the PDF app problem all over again, and the RFC bans it.
- **Check `state` when the user comes back.** It confirms the response belongs to the login you started.
- **Ask for the smallest scope.** If you only upload, don't ask to read.

## OAuth isn't login

OAuth answers "what may this app do?" It doesn't answer "who is this person?" The "Sign in with Google" button uses OpenID Connect, a layer on top of OAuth. I've covered that in [SSO vs OAuth vs OpenID Connect](/posts/sso-vs-oauth/).

Machines can skip passwords too. You can let GitHub Actions [assume an AWS role](/posts/create-iam-role-with-github-web-identity-provider/) with a short-lived token, so there's no AWS key sitting in your repo.

So next time an app asks for your Dropbox password, close the tab.
