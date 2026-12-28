import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeXml,
  banner,
  stack,
  projectCard,
  statsCard,
  computeBarWidths,
  topLanguagesCard,
  aggregateLanguages,
  fetchJson,
  publicData,
  snakeOptions,
  injectReducedMotion,
  languageColors,
} from "../scripts/generate.mjs";

test("escapeXml escapes all 5 XML special characters and coerces non-strings", () => {
  assert.equal(escapeXml("<a & \"b\" 'c'>"), "&lt;a &amp; &quot;b&quot; &apos;c&apos;&gt;");
  assert.equal(escapeXml(42), "42");
  assert.equal(escapeXml(null), "null");
});

test("computeBarWidths keeps total exact and enforces minimum segment width without overflow", () => {
  const skewed = [
    { name: "HTML", value: 92950 },
    { name: "Python", value: 3720 },
    { name: "JavaScript", value: 2300 },
    { name: "TypeScript", value: 780 },
    { name: "PowerShell", value: 210 },
    { name: "CSS", value: 40 },
    { name: "VBScript", value: 1 },
    { name: "Batchfile", value: 1 },
  ];
  const widths = computeBarWidths(skewed, 260, 1);
  assert.equal(widths.length, 8);
  for (const w of widths) {
    assert.ok(w >= 1, "expected width >= 1, got " + w);
  }
  const sum = widths.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 260) < 1e-9, "expected sum 260, got " + sum);
});

test("topLanguagesCard never overflows x=280 even with highly skewed languages", () => {
  const skewed = [
    { name: "HTML", value: 92950, color: "#e34c26" },
    { name: "Python", value: 3720, color: "#3572a5" },
    { name: "JavaScript", value: 2300, color: "#f1e05a" },
    { name: "TypeScript", value: 780, color: "#3178c6" },
    { name: "PowerShell", value: 210, color: "#8b8378" },
    { name: "CSS", value: 40, color: "#663399" },
    { name: "VBScript", value: 1, color: "#8b8378" },
    { name: "Batchfile", value: 1, color: "#8b8378" },
    { name: "ExtraIgnored", value: 1, color: "#8b8378" },
  ];
  const out = topLanguagesCard(skewed, "light");
  assert.match(out, /<clipPath id="lang-bar-light">/);
  assert.doesNotMatch(out, /ExtraIgnored/);

  const segmentMatches = [...out.matchAll(/<rect x="([0-9.]+)" y="47" width="([0-9.]+)" height="9" fill="[^"]+"\/>/g)];
  assert.equal(segmentMatches.length, 8);
  let maxRight = 0;
  for (const [, xStr, wStr] of segmentMatches) {
    const right = Number(xStr) + Number(wStr);
    if (right > maxRight) maxRight = right;
  }
  assert.ok(maxRight <= 280.001, "bar overflowed 280: " + maxRight);
  assert.ok(Math.abs(maxRight - 280) <= 0.02, "bar should end at 280, ended at " + maxRight);
});

test("topLanguagesCard handles empty, invalid, and XML-special language inputs", () => {
  const emptySvg = topLanguagesCard(
    [{ name: "Bad", value: 0 }, { name: "NaN", value: Number.NaN }, { name: "Neg", value: -5 }],
    "dark",
  );
  assert.match(emptySvg, /No public language data yet\./);

  const specialSvg = topLanguagesCard([{ name: "C++ & <XML>", value: 100, color: "#3178c6" }], "dark");
  assert.match(specialSvg, /C\+\+ &amp; &lt;XML&gt; 100\.00%/);
});

test("aggregateLanguages resists prototype keys and filters invalid counts", () => {
  const result = aggregateLanguages([
    { constructor: 500, toString: 300, JavaScript: 1000, Python: 1000, Zero: 0, Neg: -10, Bad: "999", Inf: Infinity },
    null,
    { JavaScript: 500 },
  ]);
  assert.deepEqual(
    result.map((r) => [r.name, r.value, r.color]),
    [
      ["JavaScript", 1500, languageColors.JavaScript],
      ["Python", 1000, languageColors.Python],
      ["constructor", 500, languageColors.Other],
      ["toString", 300, languageColors.Other],
    ],
  );
});

test("statsCard escapes XML in date and values", () => {
  const out = statsCard(
    { publicRepos: 10, stars: 5, forks: 2, pullRequests: 3, issues: 1, date: "2026-12-27 <test>" },
    "light",
  );
  assert.match(out, /SYNCED 2026-12-27 &lt;test&gt; · PUBLIC DATA ONLY/);
  assert.match(out, /width="467" height="195"/);
});

test("projectCard sanitizes clipPath ID and escapes XML fields", () => {
  const out = projectCard(
    { repo: "zhoujinq.github.io", title: "A & B", lines: ["Line <1>"], meta: "HTML · 'demo'" },
    0,
    "dark",
    "AAAA",
  );
  assert.match(out, /id="pv-zhoujinq-github-io-dark"/);
  assert.match(out, /clip-path="url\(#pv-zhoujinq-github-io-dark\)"/);
  assert.match(out, /A &amp; B/);
  assert.match(out, /Line &lt;1&gt;/);
  assert.match(out, /HTML · &apos;demo&apos;/);
});

test("banner, stack, and snakeOptions render cleanly for light and dark themes", () => {
  for (const mode of ["light", "dark"]) {
    assert.match(banner(mode), /width="880" height="230"/);
    assert.match(stack(mode), /width="600" height="40"/);
    const opts = snakeOptions(mode);
    assert.equal(opts.colorDots.length, 5);
  }
});

test("injectReducedMotion handles plain and attributed style tags idempotently", () => {
  const plain = "<svg><style>.a{}</style></svg>";
  const once = injectReducedMotion(plain);
  assert.match(once, /prefers-reduced-motion: reduce/);
  assert.equal(injectReducedMotion(once), once);

  const attributed = '<svg><style type="text/css">.a{}</style></svg>';
  const withMotion = injectReducedMotion(attributed);
  assert.match(withMotion, /<style type="text\/css">@media \(prefers-reduced-motion: reduce\)/);

  assert.throws(() => injectReducedMotion(""), /Invalid snake SVG content/);
});

test("fetchJson backs off on 500 and 429 Retry-After, and fails fast on 404", async () => {
  const sleeps = [];
  let calls = 0;
  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      return { ok: false, status: 500, headers: new Headers(), text: async () => "server error" };
    }
    if (calls === 2) {
      return { ok: false, status: 429, headers: new Headers({ "retry-after": "2" }), text: async () => "rate limit" };
    }
    return { ok: true, status: 200, headers: new Headers(), json: async () => ({ ok: true }) };
  };
  const data = await fetchJson("https://api.github.com/test", {
    fetchImpl: mockFetch,
    sleep: async (ms) => sleeps.push(ms),
    tokenValue: "",
  });
  assert.deepEqual(data, { ok: true });
  assert.deepEqual(sleeps, [1000, 2000]);

  const sleeps404 = [];
  let calls404 = 0;
  await assert.rejects(
    () =>
      fetchJson("https://api.github.com/missing", {
        fetchImpl: async () => {
          calls404 += 1;
          return { ok: false, status: 404, headers: new Headers(), text: async () => "not found" };
        },
        sleep: async (ms) => sleeps404.push(ms),
        tokenValue: "",
      }),
    /GitHub API 404/,
  );
  assert.equal(calls404, 1);
  assert.deepEqual(sleeps404, []);
});

test("publicData paginates, excludes forks, and scopes PR/issue queries to is:public", async () => {
  const seenUrls = [];
  const page1 = Array.from({ length: 100 }, (_, i) => ({
    fork: i % 2 === 1,
    stargazers_count: i === 0 ? 5 : 0,
    forks_count: i === 0 ? 2 : 0,
    languages_url: i === 0 ? "https://api.github.com/repos/zhoujinq/r0/languages" : "",
  }));
  const page2 = [
    {
      fork: false,
      stargazers_count: 3,
      forks_count: 1,
      languages_url: "https://api.github.com/repos/zhoujinq/r100/languages",
    },
  ];
  const mockFetchJson = async (url) => {
    seenUrls.push(url);
    if (url.endsWith("/users/zhoujinq")) return { public_repos: 12 };
    if (url.includes("page=1&type=owner")) return page1;
    if (url.includes("page=2&type=owner")) return page2;
    if (url.endsWith("/r0/languages")) return { HTML: 400, JavaScript: 100 };
    if (url.endsWith("/r100/languages")) return { JavaScript: 300 };
    if (url.includes("type%3Apr")) return { total_count: 7 };
    if (url.includes("type%3Aissue")) return { total_count: 4 };
    throw new Error("Unexpected URL: " + url);
  };

  const result = await publicData({
    fetchJsonImpl: mockFetchJson,
    now: Date.UTC(2026, 11, 26, 17, 15, 0),
  });

  assert.deepEqual(result.stats, {
    publicRepos: 12,
    stars: 8,
    forks: 3,
    pullRequests: 7,
    issues: 4,
    date: "2026-12-27",
  });
  assert.deepEqual(
    result.languages.map((l) => [l.name, l.value]),
    [
      ["HTML", 400],
      ["JavaScript", 400],
    ],
  );
  const searchUrls = seenUrls.filter((u) => u.includes("/search/issues"));
  assert.equal(searchUrls.length, 2);
  for (const u of searchUrls) {
    assert.match(u, /is%3Apublic/);
  }
});
