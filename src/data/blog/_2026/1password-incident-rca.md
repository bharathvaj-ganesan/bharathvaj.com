---
title: "1Password's Incident RCA: From a Fake Job to Prod"
pubDatetime: 2026-12-18T00:00:00Z
type: other
tags:
  - security
  - security-incident
  - supply-chain
  - GitHub Actions
description: A fake coding challenge on a personal laptop ended with customer metadata leaving through 1Password's own CDN. The attack chain in eight steps, and the gaps it went through.
---

1Password published its [technical analysis](https://1password.com/blog/security-incident-technical-analysis-nov-2026) of the November incident I [wrote about earlier](/til/1password-nov-2026-incident/). It's one of the most honest RCAs I've read. Each step in the chain went through an ordinary gap, the kind most companies have today.

<blockquote class="twitter-tweet" data-dnt="true"><p>A TLDR of 1Password's root cause analysis: fake job, malicious coding challenge, pivot to a work device, stolen GitHub token, malicious release to prod.</p>&mdash; <a href="https://x.com/GrahamHelton3/status/2133634107728957557">View on X</a></blockquote>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>

## The chain

1. **Fake job.** A "recruiter" on LinkedIn sent a developer a coding challenge. They ran it on their **personal** computer on Nov 14.
2. **Pivot.** The attacker used an existing SSH session from that machine to reach the developer's Linux work device, which had only partial security tooling.
3. **Token.** They copied the developer's GitHub CLI OAuth token, with `repo` and `workflow` scopes. It worked from any network.
4. **Recon.** They cloned private repos and read secret names and rulesets across the infra repos.
5. **Secrets.** On a new unprotected branch they rewrote a workflow so it printed repo secrets in **encoded** form, which GitHub's log masking missed. That gave them three GitHub App private keys.
6. **Prod.** A misconfigured tag rule let them tag their own unreviewed commit as `release/...`, and the pipeline deployed it to US production on Nov 19.
7. **Exfiltration.** The malicious backend ran `SELECT *` with the service's own DB credentials, staged rows in the attachments bucket, and returned 24-hour signed links from an existing API. The attacker downloaded the files through 1Password's CDN.
8. **Rollback.** The release was rolled back 24 minutes after going live. Retries with the stolen App keys were blocked, and the last activity was on Nov 26.

**What leaked:** names, emails, SRP verifiers, some invitation and recovery tokens, and file-reference metadata for a subset of US users. **What didn't:** vault data and the keys that protect it. Account passwords and Secret Keys never reach 1Password's servers.

1Password also says user agents and commit style suggest the attacker used AI help.

## The gaps

| Gap | Fix 1Password shipped |
| --- | --- |
| Work devices accepted inbound remote sessions | A technical control blocks inbound remote access |
| A Linux device ran with partial tooling | Sensitive resources need the full tooling stack |
| A copied CLI token worked from anywhere | Less maintainer access, and classic PATs blocked in every org |
| Workflows on any branch could read repo secrets, and masking missed encoded ones | Release tokens live in protected environments, and CI issues per-job credentials only to reviewed code |
| Tag rules were per repo, and write access could create tags | An org-wide rule reserves `release/` tags for approved automation |

## Takeaways

- **A personal laptop is in scope** the moment it has an open session to a work machine.
- **Developer tokens are prod credentials.** Your `gh` token can probably push a release. Check `gh auth status` and the scopes it lists.
- **Branch protection isn't tag protection.** If a tag can trigger a deploy, protect tags across the org.
- **Don't give every branch your secrets.** Put deploy secrets in environments that only protected refs can use.
- **Zero-knowledge design held.** The attacker ran code in production and still couldn't read a single vault.
