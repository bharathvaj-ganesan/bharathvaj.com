---
title: "9 Places to Host Your Site for Free, No Domain Needed"
pubDatetime: 2026-12-31T00:00:00Z
type: til
tags:
  - hosting
  - Web Development
description: Nine hosts that put your site online for free with a subdomain included, and the one catch to know about each.
---

You don't need to buy a domain to put something online. These hosts give you a free subdomain like `yourapp.pages.dev`, so you can deploy and share the link today.

| Host                                                                        | Good for                     | The catch on free                                               |
| --------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------- |
| [Cloudflare Pages](https://pages.cloudflare.com)<br>pages.dev               | Static sites and small APIs  | 500 builds a month                                              |
| [Vercel](https://vercel.com)<br>vercel.app                                  | Next.js and frontend apps    | Personal, non-commercial use only                               |
| [Netlify](https://www.netlify.com)<br>netlify.app                           | Static sites with functions  | 300 credits, and each GB of traffic uses 20                     |
| [GitHub Pages](https://pages.github.com)<br>github.io                       | Docs and portfolios          | 1 GB site, and not for running an online business               |
| [Firebase Hosting](https://firebase.google.com/products/hosting)<br>web.app | Frontends that use Firebase  | 360 MB of traffic a day                                         |
| [Render](https://render.com)<br>onrender.com                                | Backends                     | Sleeps after 15 idle minutes, then takes about a minute to wake |
| [Surge](https://surge.sh)<br>surge.sh                                       | Publishing from the terminal | 450 MB per project                                              |
| [Neocities](https://neocities.org)<br>neocities.org                         | Handmade HTML pages          | 1 GB storage                                                    |
| [Tiiny Host](https://tiiny.host)<br>tiiny.site                              | Drag and drop, no code       | Check the current free limits before you rely on it             |

## Which one to pick

- **Static site or blog:** Cloudflare Pages.
- **Next.js side project:** Vercel.
- **Needs a server:** Render, if you can live with the slow first load.
- **Just want a link in a minute:** Surge. Run `npx surge` in your build folder. I've also written about [deploying Next.js to Surge](/posts/nextjs-surge/).

Many lists still include Deno Deploy, but it's [shutting down in April 2027](https://deno.com/deploy/pricing), so don't start anything new there.

I checked these limits on December 31, 2026. Free plans change often, so look at the pricing page before you build on one. And buy your own domain once people start using the thing, because you can't take a subdomain with you when you switch hosts.
