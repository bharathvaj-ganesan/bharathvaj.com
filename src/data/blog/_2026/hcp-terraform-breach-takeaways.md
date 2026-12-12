---
title: "HCP Terraform Is Down: Takeaways from the HashiCorp Breach"
pubDatetime: 2026-12-12T00:00:00Z
type: other
tags:
  - security
  - security-incident
  - supply-chain
  - terraform
  - GitHub Actions
description: A rogue workflow pushed by HashiCorp's own bot leaked secrets from 12 repos, and days later HCP Terraform is still switched off. What happened, why it matters, and what to check today.
---

On Wednesday morning I wanted to ship a feature to prod. It needed one infra change first, and at work every infra change goes through Terraform. That morning our cloud team had stopped applying any Terraform PRs until further notice, with no ETA.

I wanted to know what made a whole team freeze every infra change, so I dug in. Here's what I found and what I'm taking away from it.

## TL;DR

- **How it started.** On Dec 5, one of HashiCorp's own bot accounts pushed a branch whose workflow stole CI secrets. It hit 12 repos in a few hours.
- **How it escalated.** On Dec 9 HashiCorp found an attacker *inside* HCP Terraform and switched the whole service off.
- **What's not affected.** Self-managed Terraform and Vault, and the official releases. HashiCorp says its signing key wasn't taken.
- **What's unknown.** How the attacker got in, whether customer data was touched, and when the service comes back.
- **What to do.** List the credentials in your workspaces, search your state files, read your cloud audit logs, and move to short-lived credentials.

## What happened

<iframe width="100%" style="aspect-ratio: 16/9;" src="https://www.youtube-nocookie.com/embed/JQ9DVTD6fGw" title="The company that guards your secrets just lost its own... (Fireship)" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

**Dec 5 (Sat).** A HashiCorp bot account, active since 2021, pushed a branch to the Vault repo with a single workflow called `docs-check`. It had nothing to do with docs. It read eight repo secrets, wrote them to a file and sent that file to a remote server.

![The docs-check workflow file, triggered on push to a probe branch](@/assets/images/hashicorp-docs-check-workflow.jpg)
_The "docs-check" workflow ([1:01](https://www.youtube.com/watch?v=JQ9DVTD6fGw&t=61s))._

No one had to approve it. When you push a branch that contains a workflow, GitHub runs it with the repo's secrets. The branch was deleted two minutes later, and nothing was ever merged. The only odd detail was the bot's IBM email, and even that looked normal because IBM acquired HashiCorp.

Over the next few hours the same trick hit 11 more repos, including Packer and the Terraform providers for AWS, Google and Azure. When GitHub started holding runs for approval, the attacker switched tactics within minutes:

- They saved the secrets as a **build artifact** to download later, so the workflow made no network calls.
- They printed the rest into public logs as **hex**, so GitHub's secret masking didn't catch them.

![Diagram: the workflow can't reach the remote server, so it saves secrets to a build artifact the attacker downloads](@/assets/images/hashicorp-artifact-exfil.jpg)
_Plan B: build artifacts instead of network calls ([2:25](https://www.youtube.com/watch?v=JQ9DVTD6fGw&t=145s))._

According to Aikido Security, the haul included production release keys, a login for the internal signing service, a Terraform registry sync token and the Vercel token for HashiCorp's developer site.

![List of leaked secrets per repo: Azure certificate, AWS CI keys, Artifactory credentials, release keys and registry tokens](@/assets/images/hashicorp-leaked-secrets.jpg)
_Some of what left the build systems ([2:38](https://www.youtube.com/watch?v=JQ9DVTD6fGw&t=158s))._

**Dec 7 (Mon).** HashiCorp posted a bulletin, froze releases and told everyone to stop auto-upgrading.

**Dec 8 (Tue).** An update said the signing key wasn't taken and no published release had been tampered with.

**Dec 9 (Wed).** Another update said HashiCorp had found unauthorized access inside HCP Terraform and was suspending the service. It promised regular status updates. As of both videos, that was the last update.

![HashiCorp bulletin from Dec 9, 2026 announcing unauthorized access within HCP Terraform and suspended services](@/assets/images/hashicorp-hcp-terraform-suspended.jpg)
_The Dec 9 update ([3:08](https://www.youtube.com/watch?v=JQ9DVTD6fGw&t=188s))._

## Why a hosted Terraform breach is scary

<iframe width="100%" style="aspect-ratio: 16/9;" src="https://www.youtube-nocookie.com/embed/hkT_W573AqA?start=82" title="The Truth About the Terraform Cloud Breach (Bug Bounty & Beyond)" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

The second video calls HCP Terraform **the valet desk for your cloud**: to park the cars, it needs the keys. An attacker standing at that desk doesn't have to break into your cloud. They can walk in with your keys:

- **Workspace variables and variable sets** often hold cloud access keys, database passwords and API tokens.
- **State files** record everything Terraform built, and can store secrets in plain text, like a database's first password.
- **User, team, org and agent tokens**, plus the connection to your code repos.

![Fake state file with a plain-text production database password next to a two-year-old admin access key in a variable set](@/assets/images/hcp-terraform-state-secrets.jpg)
_Fake data, real pattern: "the whole risk on one screen" ([2:30](https://www.youtube.com/watch?v=hkT_W573AqA&t=150s))._

Nobody outside HashiCorp knows what was touched. Saying every Terraform user is compromised is a guess, and so is saying you're fine.

## Check these today

If your team runs plans and applies through HCP Terraform:

![Three checks: make the list, search your state, read your cloud audit logs](@/assets/images/hcp-terraform-three-checks.jpg)
_The three checks ([2:45](https://www.youtube.com/watch?v=hkT_W573AqA&t=165s))._

1. **Make the list.** Write down every credential in workspace variables and variable sets, who owns it and how fast you can rotate it.
2. **Search your state.** Look for passwords, tokens and private keys.
3. **Read your cloud audit logs.** In CloudTrail, the Azure Activity Log or Google Cloud Audit Logs, look for Terraform credentials used outside your own runs. Also check the indicators in HashiCorp's bulletin.

Then fix things in this order:

![The fix in order: rotation ready, dynamic provider credentials, break-glass deploy plan, lock files and paused auto-upgrades](@/assets/images/hcp-terraform-fixes.jpg)
_The fixes in order ([3:10](https://www.youtube.com/watch?v=hkT_W573AqA&t=190s))._

## My takeaways

- **Pushing a branch runs code with secrets.** A workflow on any branch runs with the repo's secrets unless you scope them. Keep release secrets in environments that only protected branches can use.
- **Bot accounts are identities too.** A long-lived bot with push access everywhere is as valuable to an attacker as an admin. Audit what your bots can do.
- **Treat state as a secret.** If a state file can hold a plain-text password, whoever can read your state can read your passwords.
- **Short-lived credentials beat rotation.** Dynamic provider credentials, where Terraform gets short-lived cloud access through a trust policy, leave no stored key to steal.
- **Have a deploy path that doesn't depend on one vendor.** That morning no infra change could ship. A reviewed break-glass path for running Terraform outside HCP would have unblocked the release.
- **Silence is part of the incident.** Days without an update left every team guessing. Your own runbook should spell out who tells customers what, and how often.

## Credits

- [The company that guards your secrets just lost its own...](https://www.youtube.com/watch?v=JQ9DVTD6fGw) by Fireship
- [The Truth About the Terraform Cloud Breach](https://www.youtube.com/watch?v=hkT_W573AqA) by Bug Bounty & Beyond
