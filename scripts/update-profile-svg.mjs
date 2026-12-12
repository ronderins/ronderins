import fs from 'node:fs';

const USERNAME = 'ronderins';
const headers = {
  'User-Agent': 'ronderins-profile-updater',
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

const userRes = await fetch(`https://api.github.com/users/${USERNAME}`, { headers });
if (!userRes.ok) {
  throw new Error(`GitHub API error: ${userRes.status}`);
}
const user = await userRes.json();

const today = new Date().toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const updates = [
  {
    files: ['ommivo-logo-dark.svg', 'ommivo-logo-light.svg'],
    label: `Ommivo · ${user.public_repos} repos · Synced ${today}`,
  },
  {
    files: ['sonnod-logo-dark.svg', 'sonnod-logo-light.svg'],
    label: `Sonnod · ${user.followers} followers · Synced ${today}`,
  },
];

for (const group of updates) {
  for (const file of group.files) {
    if (!fs.existsSync(file)) continue;
    const svg = fs.readFileSync(file, 'utf8');
    const replaced = svg.replace(
      /(<metadata[^>]*id="live-sync-meta"[^>]*>)([\s\S]*?)(<\/metadata>)/,
      `$1${group.label}$3`
    );
    if (replaced !== svg) {
      fs.writeFileSync(file, replaced, 'utf8');
      console.log(`Updated ${file}`);
    }
  }
}
