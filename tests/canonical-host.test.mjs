import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { verifyRedirectConfig, verifyRedirectJourney, verifyPageHead, CANONICAL_HOST } from "../scripts/verify-canonical-host.mjs";
import { getLanguageAlternates } from "../src/config/localizedRoutes.mjs";

const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const redirect = (location, status = 308) => new Response(null, {status, headers: {location}});
const path = "/fr/outils/calculateur-impot-revenu";
const target = CANONICAL_HOST + path + "?utm_source=qa&ref=test";
const source = "https://www.easyfinancetools.com" + path + "?utm_source=qa&ref=test";
const html = pathname => '<link href="' + CANONICAL_HOST + pathname + '" rel="canonical">' +
  getLanguageAlternates(pathname).map(({language,href}) => '<link hreflang="' + language + '" href="' + href + '" rel="alternate">').join("");

test("Permanent host redirects cover www homepage and nested calculator URLs", () => {
  assert.equal(verifyRedirectConfig(config), true);
});
test("Live validator accepts permanent path and query-preserving redirects", async () => {
  await verifyRedirectJourney(source, target, async url => url === source ? redirect(target) : new Response("OK"));
});
test("HTTP may upgrade before www-to-apex redirect", async () => {
  await verifyRedirectJourney(source.replace("https:", "http:"), target, async url =>
    url.startsWith("http:") ? redirect(source) : url === source ? redirect(target) : new Response("OK"));
});
test("Rejects non-permanent, missing, looping, external, and query-dropping redirects", async () => {
  for (const [response, error] of [
    [new Response("OK"), /permanent redirect/],
    [redirect(target, 302), /permanent redirect/],
    [new Response(null, {status: 308}), /Missing Location/],
    [redirect(source), /Redirect loop/],
    [redirect("https://example.com" + path + "?utm_source=qa&ref=test"), /Incorrect/],
    [redirect(CANONICAL_HOST + path), /Incorrect/],
  ]) await assert.rejects(verifyRedirectJourney(source, target, async () => response), error);
});
test("Rejects a non-200 final canonical response", async () => {
  await assert.rejects(verifyRedirectJourney(source, target, async url =>
    url === source ? redirect(target) : new Response(null, {status: 404})), /must return 200/);
});
test("Checks exact canonical and reciprocal language mapping", () => {
  assert.doesNotThrow(() => verifyPageHead(html(path), path));
  assert.throws(() => verifyPageHead(html(path).replace(CANONICAL_HOST + path, CANONICAL_HOST + "/"), path), /Incorrect canonical/);
  assert.throws(() => verifyPageHead(html(path) + '<link rel="canonical" href="' + CANONICAL_HOST + path + '">', path), /exactly one canonical/);
  assert.throws(() => verifyPageHead('<link rel="canonical" href="' + CANONICAL_HOST + path + '">', path), /alternate/);
});
