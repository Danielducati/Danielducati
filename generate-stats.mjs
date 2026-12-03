import fs from "node:fs";

const user = process.env.USERNAME || "Danielducati";
const headers = process.env.GITHUB_TOKEN
  ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
  : {};

const [profileRes, reposRes] = await Promise.all([
  fetch(`https://api.github.com/users/${user}`, { headers }),
  fetch(`https://api.github.com/users/${user}/repos?per_page=100`, { headers }),
]);

const profile = await profileRes.json();
const repos = await reposRes.json();

const totalStars = Array.isArray(repos)
  ? repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
  : 0;

const langCount = {};
if (Array.isArray(repos)) {
  for (const r of repos) {
    if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1;
  }
}
const topLangs = Object.entries(langCount)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4)
  .map(([lang]) => lang)
  .join(" · ") || "TypeScript · JavaScript";

const svg = `<svg width="880" height="150" viewBox="0 0 880 150" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="880" height="150" rx="12" fill="#0B192C" stroke="#1E3A5F" stroke-width="1.2"/>
  <text x="28" y="34" font-family="Consolas, monospace" font-size="12" letter-spacing="2" fill="#2DD4BF">GITHUB OVERVIEW · ${user.toUpperCase()}</text>
  <text x="28" y="64" font-family="Consolas, monospace" font-size="14" fill="#94A3B8">$ github-stats --user ${user}</text>

  <rect x="28" y="84" width="190" height="46" rx="8" fill="#091322" stroke="#1E3A5F"/>
  <text x="44" y="104" font-family="Segoe UI, Arial" font-size="11" fill="#94A3B8">Repositorios públicos</text>
  <text x="44" y="122" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="#F8FAFC">${profile.public_repos ?? 0}</text>

  <rect x="234" y="84" width="170" height="46" rx="8" fill="#091322" stroke="#1E3A5F"/>
  <text x="250" y="104" font-family="Segoe UI, Arial" font-size="11" fill="#94A3B8">Estrellas recibidas</text>
  <text x="250" y="122" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="#FBBF24">${totalStars}</text>

  <rect x="420" y="84" width="432" height="46" rx="8" fill="#091322" stroke="#1E3A5F"/>
  <text x="436" y="104" font-family="Segoe UI, Arial" font-size="11" fill="#94A3B8">Lenguajes frecuentes en repos</text>
  <text x="436" y="122" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="#38BDF8">${topLangs}</text>
</svg>`;

fs.writeFileSync("stats.svg", svg);
