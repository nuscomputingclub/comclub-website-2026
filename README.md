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

## Need help?

Email techlead@nuscomputing.com.
