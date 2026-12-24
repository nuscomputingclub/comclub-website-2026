# NUS Students' Computing Club website

The code behind [nuscomputing.com](https://nuscomputing.com), looked after by the club's tech team. Built with React, Vite and Tailwind.

## Run it on your laptop

You need [git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) (LTS).

```bash
git clone https://github.com/nuscomputingclub/comclub-website-2026.git
cd comclub-website-2026
npm install
npm run dev
```

Then open the link it prints, usually `http://localhost:5173`.

## How we work

1. Pick an [issue](https://github.com/nuscomputingclub/comclub-website-2026/issues) and comment on it, so nobody else starts the same thing.
2. Pull the latest `main` and make a branch for that one task.
3. Run `npm run lint` and `npm run build` before you push.
4. Open a pull request with `closes #number` in it, plus a screenshot if anything looks different.
5. Get someone else to look at it, then merge.

This repo is public, so never commit passwords, API keys or anyone's personal details.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/pages` | One folder per page |
| `src/components` | Shared pieces used across pages |
| `src/layout` | The frame around every page |
| `public` | Images and other static files |
| `scripts` | Build and data scripts |

## Change something on the site

| To change | Edit |
| --- | --- |
| Events and announcements | `src/pages/events/articles.json`, with pictures in `public/announcements` |
| Committee members | `src/pages/about/roles.json`, and `profiles.json` next to it for bios and socials |
| Photo gallery | `src/pages/home/flickrAlbums.json`, which points at albums on the club's Flickr |
| Merch text | `src/pages/merch/merch.json` |
| Merch prices and stock | `src/pages/merch/stock.json`. The steps are at the top of `scripts/merch-snapshot.js` |
| Elections | The files in `src/pages/elections`, with forms in `public/elections` |
| Turning the merch shop on or off | `src/lib/features.ts` |

## Where it all runs

| What | Where |
| --- | --- |
| Code | This repo. `main` is what's live |
| Hosting | [Render](https://dashboard.render.com), as a static site called `nuscomputing-website` |
| Domain and DNS | [Cloudflare](https://dash.cloudflare.com) |

**Putting changes live.** Merging to `main` is all it takes. Render builds the site (`npm run build`, then it publishes the `dist` folder) and the change is up a few minutes later. If something breaks, revert the pull request on GitHub, or open the site on Render, go to Events and roll back to an earlier deploy.

**Renewing the domain.** nuscomputing.com is registered with Cloudflare and expires on 23 September every year. The Tech Lead pays for it in early September, about US$12, and claims it back from finance. If it lapses, the website, every subdomain and every @nuscomputing.com email stop working, so check in August that the card on Cloudflare still works. You can look up the current expiry date on [ICANN's site](https://lookup.icann.org/en/lookup?name=nuscomputing.com).

**Adding a subdomain.** Add the address in the Render project under Settings, then Custom Domains. Render shows you a DNS record to copy into Cloudflare. Set it to "DNS only" (the grey cloud), or the page can get stuck redirecting. Leave the email (MX) records alone.

**Who can get in.** The Tech Lead has the Render and Cloudflare logins and passes them on at handover. They're never written in this repo.

## Need help?

Email techlead@nuscomputing.com.
