---
title: "1Password's Nov 2026 Security Incident"
pubDatetime: 2026-11-28T00:00:00Z
type: til
tags:
  - security
  - security-incident
  - supply-chain
description: A compromised employee GitHub account let an attacker push code to 1Password's backend, but vaults were not affected.
---

1Password [disclosed a security incident](https://1password.com/blog/update-on-nov-2026-security-incident) after an attacker got into an employee's corporate GitHub account.

- The attacker used it to read private source code and push malicious code to backend services, which then pulled administrative account data (names, emails, IDs, public keys, and some tokens from invitation and recovery emails) for a subset of users.
- Vault data, items and the keys protecting them were not touched. 1Password never has access to account passwords or Secret Keys.
- They revoked the access, rotated credentials, and lengthened email codes from 6 digits to 10 alphanumeric characters. Customers don't need to change anything, but should watch for phishing.

My takeaway: one developer account was enough to reach backend code and CI/CD secrets. Zero-knowledge design is what kept the vaults safe.
