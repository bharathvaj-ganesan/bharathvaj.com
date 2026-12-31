---
title: "Your GitHub Secrets Are the Weakest Point"
pubDatetime: 2026-12-17T00:00:00Z
type: other
tags:
  - security
  - security-incident
  - supply-chain
  - oidc
  - GitHub Actions
description: Redis was hit by the same trick as HashiCorp, nine days later. Repo secrets can't be limited to a branch, so move your cloud keys to OIDC.
---

If your GitHub secrets hold a long-lived cloud key, anyone who can push a branch can probably steal it. It happened to [HashiCorp](/posts/hcp-terraform-breach-takeaways/) on Dec 5. Nine days later, it was Redis.

## What happened

On Dec 14, an attacker used [compromised GitHub tokens](https://redis.io/blog/security-incident-redis-development-systems-122026/) to push malicious workflows to Redis repos. StepSecurity [counted 27 workflows across nine public repos in 15 minutes](https://www.stepsecurity.io/blog/redis-ci-account-compromise-timeline), pushed from two engineers' accounts. All but one were built to dump every secret the job could read.

- **Confirmed:** Redis says the workflows ran in its internal repos and exposed a limited number of credentials. A day earlier, the attacker had also used a compromised access key to read stored credentials. Backup data from 26 entry-level databases was taken.
- **Not confirmed:** whether secrets leaked from the public repos, and how the attacker first got in. Redis has found no tampered packages so far, but its review is still going.

If you install Redis from its APT or RPM repos, the signing key has been replaced. Follow [Redis's instructions](https://redis.io/blog/security-incident-redis-development-systems-122026/) before your next update.

## Same hole as HashiCorp

HashiCorp's attacker used bot accounts and Redis's used engineers' accounts. The rest is the same: push a throwaway branch with a new workflow, and GitHub runs it with the repo's secrets. Nothing has to be merged, so your review on `main` never sees it.

Repo and org secrets have no setting that says "only workflows from `main` can read this". [Environment secrets](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) do, but you have to move the secret into an environment and add the branch rule yourself. One Redis repo had an environment called `Build` with no branch rule and no reviewers, so any branch could ask for it.

GitHub put branch-scoped secrets on its [2026 security roadmap](https://github.blog/news-insights/product-news/whats-coming-to-our-github-actions-2026-security-roadmap/) in March. I couldn't find a release announcement yet.

## Use OIDC until then

With OIDC there is no stored key. The workflow asks GitHub for a signed token that says which repo and branch it's running from, and your cloud swaps it for credentials that expire. You write the branch rule in the cloud, where a pushed workflow can't change it.

I've written up [how to create the AWS role](/posts/create-iam-role-with-github-web-identity-provider/). For its trust policy, use this condition so only `main` gets in:

```json
"Condition": {
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:my-org/my-repo:ref:refs/heads/main"
  }
}
```

A job on any other branch gets no credentials. Two things to get right:

- **Don't use `repo:my-org/my-repo:*`.** It lets every branch assume the role, which is the same hole again.
- **Check your `sub` format.** Repos created after July 15, 2026 [include IDs by default](https://docs.github.com/en/actions/reference/security/oidc), like `repo:my-org@123456/my-repo@456789:ref:refs/heads/main`. Jobs that use an environment send the environment name instead of the branch.

OIDC won't save you if the attacker can push straight to `main`, so protect that branch too.

## What to do this week

1. List every long-lived key in your repo and org secrets.
2. Move cloud access to OIDC, pinned to a branch. Then delete the old key from GitHub and revoke it in the cloud.
3. If a service doesn't support OIDC, put its key in an environment that only `main` can use, and rotate it often.

Two companies lost secrets this way in nine days. A key that isn't stored in GitHub can't be dumped from it.
