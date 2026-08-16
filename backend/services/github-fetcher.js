/**
 * github-fetcher.js
 * Parallel fetches repo metadata, README, file tree, top source files, issues, and PRs
 * Uses native fetch (Node 22+) — no dependencies needed
 */

const GITHUB_API = 'https://api.github.com';
const RAW_GITHUB = 'https://raw.githubusercontent.com';

// Source file extensions worth reading
const SOURCE_EXTS = ['.py', '.ts', '.js', '.go', '.rs', '.java', '.rb', '.php', '.cs', '.cpp', '.c', '.swift', '.kt'];

// Priority entry point filenames (fetched first)
const PRIORITY_NAMES = ['index', 'main', 'app', 'server', 'core', 'router', 'api', 'cli'];

function makeHeaders(token) {
  const headers = { 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'RepoMind/1.0' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function safeGet(url, headers) {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function safeGetText(url, headers) {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function fetchRepoContext(owner, repo, token = null) {
  const headers = makeHeaders(token);
  const base = `${GITHUB_API}/repos/${owner}/${repo}`;

  // ── Fire all top-level requests in parallel ─────────────────────────
  const [meta, readmeData, treeData, issuesData, pullsData] = await Promise.all([
    safeGet(base, headers),
    safeGet(`${base}/readme`, headers),
    safeGet(`${base}/git/trees/HEAD?recursive=1`, headers),
    safeGet(`${base}/issues?state=closed&per_page=20`, headers),
    safeGet(`${base}/pulls?state=closed&per_page=10`, headers),
  ]);

  if (!meta) throw new Error(`Repository ${owner}/${repo} not found or is private`);

  // ── Decode README ────────────────────────────────────────────────────
  let readme = '';
  if (readmeData?.content) {
    try {
      readme = Buffer.from(readmeData.content, 'base64').toString('utf-8').slice(0, 6000);
    } catch { readme = ''; }
  }

  // ── Find & prioritize source files ──────────────────────────────────
  const defaultBranch = meta.default_branch || 'main';
  let sourceFiles = [];

  if (treeData?.tree) {
    const candidates = treeData.tree.filter(f =>
      f.type === 'blob' &&
      SOURCE_EXTS.some(ext => f.path.endsWith(ext)) &&
      (f.size || 0) < 18000 &&        // skip huge files
      !f.path.includes('node_modules') &&
      !f.path.includes('vendor') &&
      !f.path.includes('dist/') &&
      !f.path.includes('.min.')
    );

    // Sort: priority names first, then by size ascending
    candidates.sort((a, b) => {
      const aName = a.path.split('/').pop().toLowerCase().replace(/\.[^.]+$/, '');
      const bName = b.path.split('/').pop().toLowerCase().replace(/\.[^.]+$/, '');
      const aPriority = PRIORITY_NAMES.some(p => aName.startsWith(p)) ? 0 : 1;
      const bPriority = PRIORITY_NAMES.some(p => bName.startsWith(p)) ? 0 : 1;
      if (aPriority !== bPriority) return aPriority - bPriority;
      return (a.size || 0) - (b.size || 0);
    });

    // Fetch top 8 files in parallel
    const top8 = candidates.slice(0, 8);
    const contents = await Promise.all(
      top8.map(f => safeGetText(`${RAW_GITHUB}/${owner}/${repo}/${defaultBranch}/${f.path}`, headers))
    );

    sourceFiles = top8
      .map((f, i) => contents[i] ? { path: f.path, content: contents[i].slice(0, 3500) } : null)
      .filter(Boolean);
  }

  // ── Format issues and PRs ────────────────────────────────────────────
  const issues = Array.isArray(issuesData)
    ? issuesData.slice(0, 20).map(i => `#${i.number}: ${i.title}`)
    : [];

  const prs = Array.isArray(pullsData)
    ? pullsData.slice(0, 10).map(p => `#${p.number}: ${p.title}`)
    : [];

  return {
    owner,
    repo,
    meta: {
      fullName: meta.full_name,
      description: meta.description || '',
      language: meta.language || 'Unknown',
      stars: meta.stargazers_count || 0,
      topics: meta.topics || [],
      license: meta.license?.spdx_id || 'Unknown',
      defaultBranch,
    },
    readme,
    sourceFiles,
    issues,
    prs,
  };
}
