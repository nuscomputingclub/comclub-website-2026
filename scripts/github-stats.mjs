// Refreshes the numbers in the home page's GitHub window. Runs before each build on Render and
// GitHub Actions. Local builds skip it, so they don't leave a changed file behind.
// If GitHub can't be reached, the build carries on with the numbers already in the repo.
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

const FILE = 'src/pages/home/githubStats.json';
const API = 'https://api.github.com/repos/nuscomputingclub/comclub-website-2026';

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return response;
}

async function refresh() {
  const [contributors, commits] = await Promise.all([
    get(`${API}/contributors?per_page=100`).then((response) => response.json()),
    get(`${API}/commits?per_page=1`),
  ]);

  // One commit per page, so the number of the last page is the number of commits.
  const lastPage = commits.headers.get('link')?.match(/[?&]page=(\d+)>; rel="last"/)?.[1];
  const [latest] = await commits.json();

  return {
    commits: Number(lastPage ?? 1),
    lastCommit: latest.commit.committer.date,
    people: contributors
      .filter(({ type }) => type === 'User')
      .map(({ login, id }) => ({ name: login, id })),
  };
}

if (process.env.RENDER || process.env.CI) {
  try {
    writeFileSync(FILE, `${JSON.stringify(await refresh(), null, 2)}\n`);
    console.log('Refreshed the GitHub numbers');
  } catch (error) {
    const { commits } = JSON.parse(readFileSync(FILE, 'utf8'));
    console.warn(`Kept the saved GitHub numbers (${commits} commits): ${error.message}`);
  }
}
