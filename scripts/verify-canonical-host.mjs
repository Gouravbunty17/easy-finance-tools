import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { LOCALE_PAIRS, getLanguageAlternates } from "../src/config/localizedRoutes.mjs";

export const CANONICAL_HOST = "https://easyfinancetools.com";
export const REDIRECT_HOST = "www.easyfinancetools.com";

export function verifyRedirectConfig(config) {
  const rules = config.redirects || [];
  const find = source => rules.find(rule =>
    rule.source === source &&
    rule.permanent === true &&
    rule.has?.some(condition => condition.type === "host" && condition.value === REDIRECT_HOST)
  );
  const root = find("/");
  const rest = find("/(.*)");
  assert.ok(root && rest,"Missing permanent www→apex redirects for root and nested paths");
  assert.equal(root.destination,CANONICAL_HOST+"/");
  assert.equal(rest.destination,CANONICAL_HOST+"/$1");
  const ordered = rules.indexOf(rest);
  assert.ok(ordered >= 0 && rules.indexOf(root) < ordered,"Root host rule must precede path host rule");
  return true;
}

const samplePaths = ["/", "/tools/mortgage-calculator", "/tools/fhsa-calculator", "/tools/income-tax-calculator", "/fr/outils/calculateur-impot-revenu"];
const variants = ["https://"+REDIRECT_HOST, "http://"+REDIRECT_HOST, "http://easyfinancetools.com"];
const requestOptions = () => ({
  method: "GET", redirect: "manual",
  signal: AbortSignal.timeout(12000),
  headers: {"User-Agent": "EasyFinanceTools-Canonical-Check/1.0"},
});

function linkAttributes(html) {
  // Parse link attributes independently of ordering and quote style.
  return [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
      .map(([, name, a, b, c]) => [name.toLowerCase(), a ?? b ?? c])));
}

export function verifyPageHead(html, pathname) {
  const links = linkAttributes(html);
  const canonical = links.filter(link => link.rel?.toLowerCase().split(/\s+/).includes("canonical"));
  const expected = CANONICAL_HOST + pathname;
  assert.equal(canonical.length, 1, "Expected exactly one canonical on " + pathname);
  assert.equal(canonical[0].href, expected, "Incorrect canonical on " + pathname);
  const alternates = links.filter(link => link.rel?.toLowerCase().split(/\s+/).includes("alternate") && link.hreflang);
  const expectedAlternates = getLanguageAlternates(pathname);
  for (const { language, href } of expectedAlternates) {
    const matches = alternates.filter(link => link.hreflang.toLowerCase() === language.toLowerCase());
    assert.equal(matches.length, 1, "Expected exactly one " + language + " alternate on " + pathname);
    assert.equal(matches[0].href, href, "Incorrect " + language + " alternate on " + pathname);
  }
}

export async function verifyRedirectJourney(source, expected, fetcher = fetch) {
  let current = new URL(source);
  const target = new URL(expected);
  const seen = new Set();
  for (let hop = 0; hop <= 2; hop++) {
    assert.ok(!seen.has(current.href), "Redirect loop: " + current.href);
    seen.add(current.href);
    const response = await fetcher(current.href, requestOptions());
    if (current.href === target.href) {
      assert.equal(response.status, 200, "Canonical destination must return 200: " + expected);
      return response;
    }
    assert.ok([301,308].includes(response.status), current.href + " should issue a permanent redirect but returned " + response.status);
    const location = response.headers.get("location");
    assert.ok(location, "Missing Location on " + current.href);
    const next = new URL(location, current);
    assert.ok(!seen.has(next.href), "Redirect loop: " + next.href);
    assert.ok(["easyfinancetools.com", REDIRECT_HOST].includes(next.hostname) &&
      next.protocol === "https:" && !next.port && !next.username && !next.password &&
      next.pathname === target.pathname && next.search === target.search && !next.hash,
      "Incorrect www/HTTP redirect destination: " + next.href);
    // HTTPS www must redirect straight to apex. HTTP may first upgrade to HTTPS www.
    assert.ok(next.href === target.href || (current.protocol === "http:" && next.hostname === REDIRECT_HOST),
      "Incorrect www/HTTP redirect destination: " + next.href);
    current = next;
  }
  assert.fail("Too many redirect hops: " + source);
}

export async function verifyLiveRedirects(fetcher = fetch) {
  for (const pathname of samplePaths) {
    for (const origin of variants) {
      const expected = CANONICAL_HOST + pathname;
      await verifyRedirectJourney(origin + pathname, expected, fetcher);
      console.log("PASS permanent redirect " + origin + pathname + " -> " + expected);
    }
  }
  const query = "?utm_source=canonical-check&ref=qa";
  await verifyRedirectJourney("https://" + REDIRECT_HOST + samplePaths[4] + query,
    CANONICAL_HOST + samplePaths[4] + query, fetcher);
  const paths = new Set([...samplePaths, ...LOCALE_PAIRS.flat()]);
  for (const pathname of paths) {
    const response = await fetcher(CANONICAL_HOST + pathname, requestOptions());
    assert.equal(response.status, 200, "Canonical page not served: " + pathname);
    verifyPageHead(await response.text(), pathname);
    console.log("PASS canonical and language alternates " + pathname);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    verifyRedirectConfig(JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8")));
    await verifyLiveRedirects();
  } catch (error) {
    console.error("CANONICAL VERIFICATION FAILED:", error.message);
    process.exitCode = 1;
  }
}
