---
title: "Why Hack the Server When You Can Trick an Employee?"
pubDatetime: 2026-12-31T00:00:00Z
type: other
tags:
  - security
  - security-incident
  - ai
description: Zoho lost customer records after two employees were tricked into handing over their logins. A day earlier, Google said Gemini 4 code was stolen using an employee credential. What happened, and what to do about it.
---

Two big security notices landed this week, a day apart. Zoho lost customer records, and Google lost Gemini 4 code. In both, the way in ran through an employee's access.

That's what I keep noticing lately. Why spend weeks hunting for a bug in the product when you can just trick someone who already has a login?

## Zoho: two people got tricked

[Zoho's notice](https://www.zoho.com/blog/general/security-notice.html) is refreshingly direct about it. Two employees in the US, both in customer-facing roles, "fell victim to a social engineering attack and were tricked into giving an adversary their Zoho login credentials".

The attacker used that access to copy Zoho's own records about its customers. That can include:

- your name, job title, email, phone number and company address
- your subscription, renewals, invoices, payments and contracts
- your conversations with their sales and support teams

Zoho says the data inside your Zoho apps, your passwords and tokens, and card and bank account numbers were not exposed. ManageEngine customers aren't affected either.

We don't know yet how the two were tricked, when it happened, or how many customers are on the list.

**If you're a Zoho customer,** watch out for the next scam. Someone who knows your plan, your renewal and your last invoice can write a very convincing email. Zoho's advice is to ignore any message or call asking you to pay into a different bank account, and it says it will never ask for your password or a one-time code. Send the notice to whoever pays the bills at your company.

## Google: an employee credential, and not much else

[Google says](https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/) someone got into a testing environment on December 24 and 25 and copied code from versions of Gemini 4 Hydrogen and Gemini 4 Carbon. The way in was "a vulnerability involving an employee credential".

That could mean a phished password, a leaked token or something else entirely. Google hasn't said, so I can't tell you a person was tricked here. It does say there are no signs of insider involvement, or of access to customer, user or training data.

It also only ever says "code". Neither the post nor [Alphabet's SEC filing](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000091/goog-20261224.htm) mentions the model weights, which is the first thing I wanted to know. And that screenshot of a 5 TB Gemini torrent going around? [MindStudio checked](https://www.mindstudio.ai/blog/gemini-4-weights-leak-fact-check), and the screenshot is the only evidence for it.

## It's not just these two

Remember [1Password in November](/posts/1password-incident-rca/)? That one started with a fake recruiter on LinkedIn and a coding challenge. The developer ran it on their personal laptop, and it ended with malicious code in production.

None of this is new. People have been getting conned out of passwords forever. But look at who got hit: a password manager company and a huge business software company. They have security teams, and it still worked.

## My take

I don't think the answer is telling people to "be more careful". Support and sales folks talk to strangers all day, because that's the job. Someone will have a bad day and fall for something. So plan for that:

- **Use passkeys or hardware keys.** They only work on the real site, so there's no password or code to hand over to a fake one.
- **Give each login less to reach.** Ask what an attacker would get with one support person's account. If it's every customer record, fix that first.
- **Alert on bulk copying.** Nobody in support needs to read thousands of customer records in an afternoon.
- **Verify on a second channel.** If "IT" calls, hang up and call them back on a number you already have.
- **Make it safe to own up.** The person who says "I think I just messed up" within five minutes is saving you days. Don't punish them for it.
- **Lock down test environments too.** If it holds a copy of the real thing, it needs the same locks as prod.

We patch servers every week. The people with the logins deserve that much attention too.
