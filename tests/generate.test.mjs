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

test("fetchJson retries primary rate limits and honors Retry-After HTTP dates", async () => {
  const sleeps = [];
  let calls = 0;
  const reset = Math.floor(Date.now() / 1000) + 4;
  const data = await fetchJson("https://api.github.com/test", {
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) {
        return {
          ok: false,
          status: 403,
          headers: new Headers({
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": String(reset),
          }),
          text: async () => "API rate limit exceeded",
        };
      }
      return { ok: true, status: 200, headers: new Headers(), json: async () => ({ ok: true }) };
    },
    sleep: async (ms) => sleeps.push(ms),
    tokenValue: "",
  });
  assert.deepEqual(data, { ok: true });
  assert.equal(calls, 2);
  assert.equal(sleeps.length, 1);
  assert.ok(sleeps[0] > 1000 && sleeps[0] <= 10000, "expected reset-based delay, got " + sleeps[0]);

  const dateSleeps = [];
  let dateCalls = 0;
  const future = new Date(Date.now() + 4500).toUTCString();
  await fetchJson("https://api.github.com/test", {
    fetchImpl: async () => {
      dateCalls += 1;
      if (dateCalls === 1) {
        return {
          ok: false,
          status: 429,
          headers: new Headers({ "retry-after": future }),
          text: async () => "rate limit",
        };
      }
      return { ok: true, status: 200, headers: new Headers(), json: async () => ({ ok: true }) };
    },
    sleep: async (ms) => dateSleeps.push(ms),
    tokenValue: "",
  });
  assert.equal(dateCalls, 2);
  assert.equal(dateSleeps.length, 1);
  assert.ok(dateSleeps[0] > 1000 && dateSleeps[0] <= 10000, "expected HTTP-date delay, got " + dateSleeps[0]);

  let deniedCalls = 0;
  await assert.rejects(
    () =>
      fetchJson("https://api.github.com/denied", {
        fetchImpl: async () => {
          deniedCalls += 1;
          return {
            ok: false,
            status: 403,
            headers: new Headers({ "x-ratelimit-remaining": "12" }),
            text: async () => "forbidden",
          };
        },
        sleep: async () => {},
        tokenValue: "",
      }),
    /GitHub API 403/,
  );
  assert.equal(deniedCalls, 1);
});

test("publicData rejects malformed listings and keeps private repositories out of public cards", async () => {
  await assert.rejects(
    () =>
      publicData({
        fetchJsonImpl: async (url) => {
          if (url.endsWith("/users/zhoujinq")) return { public_repos: 1 };
          if (url.includes("/users/zhoujinq/repos")) return { message: "unexpected" };
          if (url.includes("search")) return { total_count: 1 };
          throw new Error(url);
        },
      }),
    /repository list was not an array/,
  );

  await assert.rejects(
    () =>
      publicData({
        fetchJsonImpl: async (url) => {
          if (url.endsWith("/users/zhoujinq")) return { public_repos: 1 };
          if (url.includes("/users/zhoujinq/repos")) return [];
          if (url.includes("search")) return { message: "unexpected" };
          throw new Error(url);
        },
      }),
    /missing pull request count/,
  );

  const seen = [];
  const result = await publicData({
    fetchJsonImpl: async (url) => {
      seen.push(url);
      if (url.endsWith("/users/zhoujinq")) return { public_repos: 1 };
      if (url.includes("/users/zhoujinq/repos")) {
        return [
          {
            fork: false,
            private: false,
            stargazers_count: 2,
            forks_count: 1,
            languages_url: "https://api.github.com/repos/zhoujinq/pub/languages",
          },
          {
            fork: false,
            private: true,
            stargazers_count: 9,
            forks_count: 4,
            languages_url: "https://api.github.com/repos/zhoujinq/secret/languages",
          },
          {
            fork: false,
            visibility: "private",
            stargazers_count: 3,
            forks_count: 2,
            languages_url: "https://api.github.com/repos/zhoujinq/hidden/languages",
          },
        ];
      }
      if (url.endsWith("/pub/languages")) return { HTML: 100 };
      if (url.includes("/secret/languages") || url.includes("/hidden/languages")) {
        throw new Error("private language endpoint should not be requested: " + url);
      }
      if (url.includes("type%3Apr")) return { total_count: 0 };
      if (url.includes("type%3Aissue")) return { total_count: 0 };
      throw new Error("Unexpected URL: " + url);
    },
    now: Date.UTC(2026, 11, 28, 4, 0, 0),
  });
  assert.equal(result.stats.stars, 2);
  assert.equal(result.stats.forks, 1);
  assert.equal(result.stats.pullRequests, 0);
  assert.deepEqual(
    result.languages.map((language) => [language.name, language.value]),
    [["HTML", 100]],
  );
  assert.equal(seen.some((url) => url.includes("/secret/") || url.includes("/hidden/")), false);
});

test("topLanguagesCard shows a nonzero share below 0.01% as &lt;0.01%", () => {
  const out = topLanguagesCard(
    [
      { name: "HTML", value: 99999, color: "#e34c26" },
      { name: "VBScript", value: 1, color: "#8b8378" },
    ],
    "light",
  );
  assert.match(out, /VBScript &lt;0\.01%/);
  assert.doesNotMatch(out, /VBScript 0\.00%/);
  assert.match(out, /HTML 100\.00%/);
});
