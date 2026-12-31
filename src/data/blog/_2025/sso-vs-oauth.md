---
title: "SSO vs OAuth vs OpenID Connect: What's the Difference?"
slug: sso-vs-oauth
draft: false
pubDatetime: 2025-04-18T10:00:00.000Z
description: SSO is the goal, OpenID Connect proves who you are, and OAuth grants access. How to tell them apart, and the login bug you get from mixing them up.
tags:
  - authentication
  - oauth
  - sso
  - oidc
  - security
---

They get mixed up because they often show up on the same login screen. The short version:

- **SSO** is what the user gets: log in once, use many apps.
- **OpenID Connect (OIDC)** proves **who you are**.
- **OAuth** grants **access** to something, like your Drive files.

SSO is a goal, and OIDC is one way to reach it. OAuth does a different job, but OIDC is built on top of it.

|       | Question it answers        | What the app gets       | Example                                 |
| ----- | -------------------------- | ----------------------- | --------------------------------------- |
| SSO   | Do I have to log in again? | Depends on the protocol | Log in to Gmail, and YouTube just works |
| OIDC  | Who is this person?        | An ID token             | "Sign in with Google"                   |
| OAuth | What may this app do?      | An access token         | A photo editor saving to your Drive     |

## One app, all three

Take a photo editor you use at work:

1. You click **Sign in with Google**. The app needs to know who you are, so that's **OIDC**.
2. You're already logged in to Google, so there's no password prompt. That's **SSO**.
3. You click **Save to Drive**, and Google asks if the app may add files. That's **OAuth**.

## How to spot which one you're looking at

Look at the `scope` in the login URL. If it includes `openid`, the app wants to know who you are, and it's OIDC. If it only lists things like Drive access, it's plain OAuth.

OIDC providers also publish a config file at a fixed address. Here's Google's:

```bash
curl -s https://accounts.google.com/.well-known/openid-configuration
```

Part of what came back when I ran it:

```json
{
  "issuer": "https://accounts.google.com",
  "authorization_endpoint": "https://accounts.google.com/o/oauth2/v2/auth",
  "token_endpoint": "https://oauth2.googleapis.com/token",
  "jwks_uri": "https://www.googleapis.com/oauth2/v3/certs",
  "scopes_supported": ["openid", "email", "profile"]
}
```

Your login library can read this to find everything it needs, including the public keys at `jwks_uri` for checking ID tokens. That address is one of the [well-known URIs](/posts/understanding-well-known-uris-rfc-8615/).

## The bug you get from mixing them up

An access token says "whoever holds this may do X". It isn't proof that someone just logged in to **your** app.

So imagine your backend takes any working Google access token as a login. Someone builds a free wallpaper app, you sign in to it, and it now holds a Google token for you. It sends that token to your backend, and it's logged in **as you**.

An ID token closes that hole because it names the app it was made for, in a field called `aud` (audience). Your app has to check it. This demo issues two ID tokens for the same person, one for your app and one for the wallpaper app. Save it as `id-token.mjs` and run `node id-token.mjs`:

```js
import { generateKeyPairSync, sign, verify } from "node:crypto";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const encode = value =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

// What the provider (Google, Okta...) does when someone logs in
const issueIdToken = clientId => {
  const claims = {
    iss: "https://login.example.com",
    sub: "user-42",
    aud: clientId, // which app this login is for
    email: "you@example.com",
    exp: Math.floor(Date.now() / 1000) + 300,
  };
  const body = `${encode({ alg: "RS256" })}.${encode(claims)}`;
  return `${body}.${sign("sha256", Buffer.from(body), privateKey).toString("base64url")}`;
};

// What your app must check before it trusts the login
const checkIdToken = (token, myClientId) => {
  const [header, claims, signature] = token.split(".");
  const body = Buffer.from(`${header}.${claims}`);
  if (!verify("sha256", body, publicKey, Buffer.from(signature, "base64url")))
    return "rejected: bad signature";
  const { iss, aud, exp, email } = JSON.parse(Buffer.from(claims, "base64url"));
  if (iss !== "https://login.example.com") return "rejected: wrong issuer";
  if (aud !== myClientId) return `rejected: this login was for ${aud}`;
  if (exp < Date.now() / 1000) return "rejected: expired";
  return `welcome ${email}`;
};

console.log(
  "own token:  ",
  checkIdToken(issueIdToken("photo-editor"), "photo-editor")
);
console.log(
  "other app's:",
  checkIdToken(issueIdToken("free-wallpapers"), "photo-editor")
);
```

```text
own token:   welcome you@example.com
other app's: rejected: this login was for free-wallpapers
```

Both tokens are real and correctly signed. Only the `aud` check tells them apart. In production, let a maintained library do this, and make sure you give it your client ID.

## Which one do you need?

- **"Sign in with Google" on your site:** OIDC.
- **Your app needs someone's files, calendar or repos:** OAuth.
- **Both:** one login request can cover both. Ask for `openid` plus the access you need.
- **Selling to companies that want SSO:** plan for OIDC and SAML. SAML is the older, XML-based way to do SSO, and plenty of companies still use it.
- **A CI job that needs cloud access:** OIDC works for machines too. I've written about [using it to get cloud keys out of GitHub secrets](/posts/redis-github-secrets-oidc/).

If OAuth itself is still fuzzy, start with [why we need OAuth](/posts/why-do-we-need-oauth/). It has a demo you can run.

## References

- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [OAuth 2.0](https://oauth.net/2/)
