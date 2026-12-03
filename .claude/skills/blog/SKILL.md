---
name: blog
description: Write, edit, preview and publish a post on bharathvaj.com. Use when asked to write a blog post, TIL, tutorial or article for this site, or to change an existing post.
---

# Writing a post for bharathvaj.com

The site is Astro (AstroPaper theme). Every post is one markdown file, and the
schema is in `src/content.config.ts`.

## 1. Where the file goes

`src/data/blog/_<year>/<slug>.md`, for example
`src/data/blog/_2026/ssh-post-quantum-check.md`.

- The filename is the slug. Use short, lowercase, hyphenated names.
- The `_<year>` folder doesn't appear in the URL.
- A `til` post is served at `/til/<slug>`. Every other type is served at `/posts/<slug>`.
  Use these paths when linking to other posts.

## 2. Frontmatter

```yaml
---
title: "Is Your SSH Connection Post-Quantum?"
pubDatetime: 2026-12-03T00:00:00Z
type: tutorial
tags:
  - security
  - ssh
description: One or two sentences saying what the reader gets. Shown in lists and previews.
---
```

- `type` is one of `til`, `tutorial`, `review` or `other`.
  - `til` is a short "today I learned" post.
  - `tutorial` gives step-by-step instructions.
- `pubDatetime` is today's date unless the user gives another one.
- `tags` are lowercase. Reuse existing tags (`grep -rh -A6 '^tags:' src/data/blog | sort | uniq -c`).
- Leave out `draft` unless the user wants a draft, which is `draft: true`.

## 3. Writing

- Read one or two recent posts in `src/data/blog/_<current year>/` and match their tone and length.
- Start with what the reader came for, like the command, the answer or the finding. Background comes after.
- Write to the reader ("you", "your connection"), not about the author's own setup ("my Mac", "my server").
- Credit a source by linking or embedding it. Don't make the post about who posted it unless the user asks for that.
- Put each alternative under its own heading (for example "Method 1: Apple's ssh" and "Method 2: Homebrew's ssh") so a reader can follow just one.
- Use placeholders like `<server>` or `user@server` for anything private, such as IPs, hostnames, emails or internal names.
- Show command output only if it came from a real run. If it didn't, say what output to expect instead of presenting it as captured.

### Embeds and images

Embed a tweet the same way the other posts do:

```html
<blockquote class="twitter-tweet" data-dnt="true"><p>One line saying what the tweet says</p>&mdash; <a href="https://x.com/<user>/status/<id>">View on X</a></blockquote>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>
```

Put images in `src/assets/images/` and reference them as
`![alt text that describes the image](@/assets/images/<file>)`.

## 4. Preview

Show the user every draft and every round of edits in the browser:

1. Start the dev server in the background: `pnpm dev --port 4321`.
2. Wait for its `Local  http://localhost:4321/` line.
3. Check that the page loads: `curl -s -o /dev/null -w '%{http_code}' http://localhost:4321/<posts|til>/<slug>` should print `200`.
   A 404 usually means a wrong path or bad frontmatter, so read the server output.
4. Open it with `open http://localhost:4321/<posts|til>/<slug>` and give the user the URL.

Edits reload by themselves while the server runs.

## 5. Stop the server when done

When the user is happy with the post, or once it's committed, stop the dev
server you started. Then check that it's gone:

```bash
lsof -iTCP:4321 -sTCP:LISTEN -P || echo "port 4321 free"
```

Don't leave a server running after the work is finished.

## 6. Commit and push (only when asked)

- Use Conventional Commits, as the repo does: `docs: add post on <topic>` or `docs: add TIL on <topic>`.
- Commit only the post and any images it uses.
- To backdate, set both dates, and change `pubDatetime` to match:

  ```bash
  D="2026-12-03T20:00:00+0530"
  GIT_AUTHOR_DATE="$D" GIT_COMMITTER_DATE="$D" git commit -m "docs: add post on <topic>"
  ```

  Pick a time later than the latest existing commit (`git log -1 --date=iso`) so history stays in order.
- Push to `main` with `git push origin main`.
