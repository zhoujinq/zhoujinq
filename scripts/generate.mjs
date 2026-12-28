import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const username = "zhoujinq";
const token = process.env.GITHUB_TOKEN ?? "";
const root = fileURLToPath(new URL("../", import.meta.url));
export const modes = ["light", "dark"];

export const theme = {
  light: {
    background: "#fffefa",
    card: "#fffefa",
    foreground: "#282522",
    muted: "#756e64",
    border: "#e7e0d5",
    accent: "#c9633c",
    contributionEmpty: "#e9e2d8",
    contributionLevels: ["#edc4ae", "#df9b78", "#d47c53", "#c9633c"],
  },
  dark: {
    background: "#141311",
    card: "#171614",
    foreground: "#f4efe7",
    muted: "#b0a79b",
    border: "#37332d",
    accent: "#e58a62",
    contributionEmpty: "#292622",
    contributionLevels: ["#56372b", "#875039", "#b96846", "#e58a62"],
  },
};

export const projects = [
  {
    repo: "customer-commitment-ledger",
    title: "AI销售助手",
    lines: ["把客户资料、方案与承诺串起来，", "打开就知道今天该跟进谁。"],
    meta: "HTML · customer-commitment-ledger",
  },
  {
    repo: "model-cutline",
    title: "AI模型斩杀线",
    lines: ["AA × AIHOT 六指标对比，", "用 Pareto 前沿看清模型边界。"],
    meta: "HTML · model-cutline",
  },
];

export const languageColors = {
  HTML: "#e34c26",
  CSS: "#663399",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  Rust: "#dea584",
  Go: "#00add8",
  Other: "#8b8378",
};

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const sanitizeSvgId = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, "-");

const outputPath = (relative) => path.join(root, relative);

async function save(relative, content) {
  const destination = outputPath(relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, content, "utf8");
}

export function svg(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-labelledby="title desc">
<title id="title">${escapeXml(title)}</title>
<desc id="desc">${escapeXml(title)} · zhoujinq GitHub profile</desc>
${body}
</svg>
`;
}

export function banner(mode) {
  const t = theme[mode];
  const dots = [];
  for (let y = 18; y <= 212; y += 12) {
    for (let x = 18; x <= 862; x += 12) {
      if (x > 190 && x < 690) continue;
      const noise = (Math.sin(x * 12.9898 + y * 78.233) + 1) / 2;
      const edge = Math.min(x, 880 - x) / 190;
      const opacity = (0.05 + noise * 0.16) * (1.15 - Math.min(edge, 1) * 0.55);
      const color = Math.round(x / 12 + y / 12) % 31 === 0 ? t.accent : t.foreground;
      dots.push(`<rect x="${x}" y="${y}" width="2.5" height="2.5" rx=".4" fill="${color}" opacity="${opacity.toFixed(3)}"/>`);
    }
  }
  const body = `
<defs>
  <linearGradient id="name-${mode}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${t.foreground}"/>
    <stop offset=".5" stop-color="${t.accent}"/>
    <stop offset="1" stop-color="${t.foreground}"/>
  </linearGradient>
</defs>
<rect x=".5" y=".5" width="879" height="229" rx="14" fill="${t.background}" stroke="${t.border}"/>
${dots.join("\n")}
<style>
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .sans { font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif; }
  .name { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 45px; font-weight: 750; letter-spacing: 4px; fill: url(#name-${mode}); }
  @media (max-width: 520px) { .name { font-size: 52px; } }
</style>
<text x="28" y="33" class="mono" font-size="12" fill="${t.muted}" letter-spacing="1">$ whoami</text>
<rect x="406" y="54" width="68" height="3" rx="1.5" fill="${t.accent}"/>
<text x="440" y="119" text-anchor="middle" class="name">ZHOU JINQUAN</text>
<text x="440" y="153" text-anchor="middle" class="sans" font-size="21" font-weight="600" fill="${t.foreground}" letter-spacing="5">周锦全</text>
<text x="440" y="185" text-anchor="middle" class="mono" font-size="13" fill="${t.muted}" letter-spacing="1.4">AI NATIVE BUILDER / TECHNICAL SALES</text>
<text x="28" y="211" class="mono" font-size="10" fill="${t.muted}" letter-spacing="1">BUILD · LEARN · LIVE</text>
<text x="852" y="211" text-anchor="end" class="mono" font-size="10" fill="${t.muted}" letter-spacing="1">~/ZHOUJINQ</text>`;
  return svg(880, 230, "周锦全 · AI Native Builder / Technical Sales", body);
}

export function stack(mode) {
  const t = theme[mode];
  const body = `
<rect x="20" y=".5" width="560" height="39" rx="10" fill="${t.card}" stroke="${t.border}"/>
<rect x="36" y="15" width="8" height="8" rx="2" fill="${t.accent}"/>
<text x="310" y="25" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="12" fill="${t.muted}" letter-spacing=".7">AI AGENTS · HTML / CSS · JAVASCRIPT · PYTHON · GITHUB ACTIONS</text>`;
  return svg(600, 40, "AI Agents · HTML / CSS · JavaScript · Python · GitHub Actions", body);
}

export function projectCard(project, index, mode, previewB64) {
  const t = theme[mode];
  const number = String(index + 1).padStart(2, "0");
  const clip = `pv-${sanitizeSvgId(project.repo)}-${mode}`;
  const line0 = project.lines?.[0] ?? "";
  const line1 = project.lines?.[1] ?? "";
  const body = `
<defs>
  <clipPath id="${clip}"><rect x="1" y="1" width="398" height="150" rx="11"/></clipPath>
</defs>
<rect x=".5" y=".5" width="399" height="249" rx="12" fill="${t.card}" stroke="${t.border}"/>
<image x="1" y="1" width="398" height="150" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})" href="data:image/png;base64,${previewB64}"/>
<rect x="1" y="150" width="398" height="1" fill="${t.border}"/>
<rect x="20" y="163" width="4" height="17" rx="2" fill="${t.accent}"/>
<text x="34" y="178" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="17" font-weight="700" letter-spacing="1" fill="${t.foreground}">${escapeXml(project.title)}</text>
<text x="378" y="176" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10" fill="${t.muted}">${number} / BUILD</text>
<text x="20" y="199" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="12.5" fill="${t.muted}">${escapeXml(line0)}</text>
<text x="20" y="216" font-family="PingFang SC, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="12.5" fill="${t.muted}">${escapeXml(line1)}</text>
<circle cx="25" cy="232" r="4" fill="${t.accent}"/>
<text x="36" y="236" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10.5" fill="${t.muted}" letter-spacing=".4">${escapeXml(project.meta)}</text>
<text x="378" y="236" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="15" fill="${t.foreground}">↗</text>`;
  return svg(400, 250, project.repo, body);
}

export function statsCard(data, mode) {
  const t = theme[mode];
  const metrics = [
    ["Public repositories", data.publicRepos],
    ["Total stars earned", data.stars],
    ["Total forks received", data.forks],
    ["Pull requests opened", data.pullRequests],
    ["Issues opened", data.issues],
  ];
  const rows = metrics
    .map(([label, value], index) => {
      const y = 61 + index * 22;
      return `<rect x="20" y="${y - 8}" width="7" height="7" rx="1.5" fill="${index === 0 ? t.accent : t.border}"/>
<text x="36" y="${y}" font-family="Segoe UI, PingFang SC, Microsoft YaHei, sans-serif" font-size="12" fill="${t.muted}">${label}</text>
<text x="444" y="${y}" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" font-weight="700" fill="${t.foreground}">${escapeXml(value)}</text>`;
    })
    .join("\n");
  const body = `
<rect x=".5" y=".5" width="466" height="194" rx="12" fill="${t.card}" stroke="${t.border}"/>
<text x="20" y="30" font-family="Segoe UI, PingFang SC, Microsoft YaHei, sans-serif" font-size="18" font-weight="650" fill="${t.foreground}">GitHub Stats</text>
<text x="444" y="28" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9.5" fill="${t.muted}" letter-spacing="1">PUBLIC SIGNALS</text>
${rows}
<text x="20" y="181" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9" fill="${t.muted}" letter-spacing=".6">SYNCED ${escapeXml(data.date)} · PUBLIC DATA ONLY</text>`;
  return svg(467, 195, "GitHub Stats · zhoujinq", body);
}

export function computeBarWidths(languages, barWidth = 260, minWidth = 1) {
  const count = languages.length;
  if (count === 0 || barWidth <= 0) return [];
  if (count * minWidth >= barWidth) {
    return languages.map(() => barWidth / count);
  }
  const pinned = new Array(count).fill(false);
  const widths = new Array(count).fill(0);
  while (true) {
    let pinnedCount = 0;
    let remainingValue = 0;
    for (let i = 0; i < count; i += 1) {
      if (pinned[i]) pinnedCount += 1;
      else remainingValue += languages[i].value;
    }
    const remainingWidth = barWidth - pinnedCount * minWidth;
    let newlyPinned = false;
    for (let i = 0; i < count; i += 1) {
      if (pinned[i]) {
        widths[i] = minWidth;
        continue;
      }
      const w = remainingValue > 0 ? remainingWidth * (languages[i].value / remainingValue) : 0;
      if (w < minWidth) {
        pinned[i] = true;
        widths[i] = minWidth;
        newlyPinned = true;
      } else {
        widths[i] = w;
      }
    }
    if (!newlyPinned) break;
  }
  return widths;
}

export function topLanguagesCard(languages, mode) {
  const t = theme[mode];
  const validLanguages = Array.isArray(languages)
    ? languages
        .filter((language) => language && Number.isFinite(language.value) && language.value > 0)
        .slice(0, 8)
    : [];
  const total = validLanguages.reduce((sum, language) => sum + language.value, 0);
  const bar = [];
  const legends = [];
  const defs = [];
  if (total > 0) {
    const barStart = 20;
    const barWidth = 260;
    const barEnd = barStart + barWidth;
    const clipId = `lang-bar-${mode}`;
    defs.push(`<defs>
  <clipPath id="${clipId}"><rect x="${barStart}" y="47" width="${barWidth}" height="9" rx="2"/></clipPath>
</defs>`);
    const widths = computeBarWidths(validLanguages, barWidth, 1);
    const segments = [];
    let x = barStart;
    bar.push(`<rect x="${barStart}" y="47" width="${barWidth}" height="9" rx="2" fill="${t.border}"/>`);
    validLanguages.forEach((language, index) => {
      const ratio = language.value / total;
      const isLast = index === validLanguages.length - 1;
      const width = isLast ? Math.max(0, barEnd - x) : Math.max(0, Math.min(widths[index], barEnd - x));
      const color = escapeXml(language.color || languageColors.Other);
      segments.push(`<rect x="${x.toFixed(2)}" y="47" width="${width.toFixed(2)}" height="9" fill="${color}"/>`);
      x += width;
      const row = Math.floor(index / 2);
      const column = index % 2;
      const lx = 20 + column * 142;
      const ly = 82 + row * 24;
      const percent = ratio * 100;
      const percentage = percent > 0 && percent < 0.01 ? "&lt;0.01%" : `${percent.toFixed(2)}%`;
      legends.push(`<circle cx="${lx + 4}" cy="${ly - 4}" r="4" fill="${color}"/>
<text x="${lx + 14}" y="${ly}" font-family="Segoe UI, PingFang SC, Microsoft YaHei, sans-serif" font-size="10.5" fill="${t.muted}">${escapeXml(language.name)} ${percentage}</text>`);
    });
    bar.push(`<g clip-path="url(#${clipId})">
${segments.join("\n")}
</g>`);
  } else {
    legends.push(`<text x="20" y="85" font-family="Segoe UI, sans-serif" font-size="12" fill="${t.muted}">No public language data yet.</text>`);
  }
  const body = `
${defs.join("\n")}
<rect x=".5" y=".5" width="299" height="194" rx="12" fill="${t.card}" stroke="${t.border}"/>
<text x="20" y="30" font-family="Segoe UI, PingFang SC, Microsoft YaHei, sans-serif" font-size="18" font-weight="650" fill="${t.foreground}">Top Languages</text>
${bar.join("\n")}
${legends.join("\n")}
<text x="20" y="181" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="9" fill="${t.muted}" letter-spacing=".4">BY CODE BYTES · PUBLIC REPOS</text>`;
  return svg(300, 195, "Top Languages · zhoujinq", body);
}

export function aggregateLanguages(languageResults, limit = 8) {
  const totals = Object.create(null);
  if (Array.isArray(languageResults)) {
    for (const result of languageResults) {
      if (!result || typeof result !== "object") continue;
      for (const [language, bytes] of Object.entries(result)) {
        if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) continue;
        totals[language] = (totals[language] ?? 0) + bytes;
      }
    }
  }
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, Math.max(0, limit))
    .map(([name, value]) => ({
      name,
      value,
      color: Object.hasOwn(languageColors, name) ? languageColors[name] : languageColors.Other,
    }));
}

function headerValue(response, name) {
  const value = response?.headers?.get?.(name);
  if (value == null) return "";
  return String(value).trim();
}

function retryDelayMs(response, attempt, now = Date.now()) {
  const retryAfter = headerValue(response, "retry-after");
  if (retryAfter !== "") {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, 10000);
    }
    if (!Number.isFinite(seconds)) {
      const when = Date.parse(retryAfter);
      if (Number.isFinite(when)) {
        const delay = when - now;
        if (delay > 0) return Math.min(delay, 10000);
      }
    }
  }
  if (headerValue(response, "x-ratelimit-remaining") === "0") {
    const reset = Number(headerValue(response, "x-ratelimit-reset"));
    if (Number.isFinite(reset) && reset > 0) {
      const delay = reset * 1000 - now;
      if (delay > 0) return Math.min(delay, 10000);
    }
  }
  return attempt * 1000;
}

function isRateLimited(response) {
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  return headerValue(response, "retry-after") !== "" || headerValue(response, "x-ratelimit-remaining") === "0";
}

function requireCount(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    const error = new Error(`GitHub API response missing ${label}`);
    error.retryable = false;
    throw error;
  }
  return value;
}

export async function fetchJson(
  url,
  { fetchImpl = fetch, sleep = defaultSleep, tokenValue = token, timeoutMs = 30000, maxAttempts = 3 } = {},
) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "zhoujinq-profile-generator",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (tokenValue) headers.Authorization = `Bearer ${tokenValue}`;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) {
        const detail = await response.text();
        const isRetryableStatus = response.status >= 500 || isRateLimited(response);
        if (isRetryableStatus && attempt < maxAttempts) {
          await sleep(retryDelayMs(response, attempt));
          continue;
        }
        const error = new Error(`GitHub API ${response.status} for ${url}: ${detail.slice(0, 240)}`);
        error.retryable = false;
        throw error;
      }
      return await response.json();
    } catch (error) {
      if (attempt === maxAttempts || error?.retryable === false) throw error;
      await sleep(attempt * 1000);
    }
  }
  throw new Error(`Unreachable retry state for ${url}`);
}

export async function publicData({ fetchJsonImpl = fetchJson, now = Date.now() } = {}) {
  const user = await fetchJsonImpl(`https://api.github.com/users/${username}`);
  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await fetchJsonImpl(
      `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&type=owner&sort=updated`,
    );
    if (!Array.isArray(batch)) {
      const error = new Error(`GitHub API repository list was not an array for page ${page}`);
      error.retryable = false;
      throw error;
    }
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const originalRepos = repos.filter(
    (repo) => repo && !repo.fork && repo.private !== true && repo.visibility !== "private",
  );
  const languageResults = [];
  for (const repo of originalRepos) {
    languageResults.push(repo.languages_url ? await fetchJsonImpl(repo.languages_url) : {});
  }
  const languages = aggregateLanguages(languageResults, 8);
  const [pullRequests, issues] = await Promise.all([
    fetchJsonImpl(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${username} type:pr is:public`)}&per_page=1`,
    ),
    fetchJsonImpl(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${username} type:issue is:public`)}&per_page=1`,
    ),
  ]);
  return {
    stats: {
      publicRepos: requireCount(user?.public_repos, "public_repos"),
      stars: originalRepos.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0),
      forks: originalRepos.reduce((sum, repo) => sum + (Number(repo.forks_count) || 0), 0),
      pullRequests: requireCount(pullRequests?.total_count, "pull request count"),
      issues: requireCount(issues?.total_count, "issue count"),
      date: new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10),
    },
    languages,
  };
}

export function snakeOptions(mode) {
  const t = theme[mode];
  return {
    colorDots: [t.contributionEmpty, ...t.contributionLevels],
    colorEmpty: t.contributionEmpty,
    colorDotBorder: "transparent",
    colorSnake: t.foreground,
    sizeCell: 16,
    sizeDot: 12,
    sizeDotBorderRadius: 2,
  };
}

export function injectReducedMotion(svgContent) {
  if (typeof svgContent !== "string" || !svgContent.includes("<svg")) {
    throw new Error("Invalid snake SVG content");
  }
  if (svgContent.includes("prefers-reduced-motion")) {
    return svgContent;
  }
  return svgContent.replace(
    /<style(\s[^>]*)?>/,
    "$&@media (prefers-reduced-motion: reduce){*{animation-play-state:paused!important}}",
  );
}

async function generateSnake() {
  const { generateSnakeAnimation } = await import("generate-snake-animation");
  const results = await generateSnakeAnimation(
    { platform: "github", username, githubToken: token || undefined },
    modes.map((mode) => ({
      format: "svg",
      drawOptions: snakeOptions(mode),
      animationOptions: { frameByStep: 1, stepDurationMs: 100 },
    })),
  );
  await Promise.all(
    modes.map(async (mode, index) => {
      const content = String(results[index] ?? "");
      await save(`assets/snake-${mode}.svg`, injectReducedMotion(content));
    }),
  );
}

export async function generateAll() {
  console.log("Generating identity, stack and project cards…");
  const previews = {};
  for (const project of projects) {
    const buf = await readFile(outputPath(`assets/previews/${project.repo}.png`));
    previews[project.repo] = buf.toString("base64");
  }
  await Promise.all([
    ...modes.map((mode) => save(`assets/banner-${mode}.svg`, banner(mode))),
    ...modes.map((mode) => save(`assets/stack-${mode}.svg`, stack(mode))),
    ...projects.flatMap((project, index) =>
      modes.map((mode) =>
        save(`assets/cards/pin-${project.repo}-${mode}.svg`, projectCard(project, index, mode, previews[project.repo])),
      ),
    ),
  ]);

  console.log("Fetching public GitHub statistics…");
  const data = await publicData();
  await Promise.all(
    modes.flatMap((mode) => [
      save(`assets/cards/stats-${mode}.svg`, statsCard(data.stats, mode)),
      save(`assets/cards/top-langs-${mode}.svg`, topLanguagesCard(data.languages, mode)),
    ]),
  );

  console.log("Generating the contribution snake…");
  await generateSnake();
  console.log(`Done: ${projects.length + 2} card types, two themes, stats and animated snake for @${username}.`);
}

const isMainModule = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  await generateAll();
}
