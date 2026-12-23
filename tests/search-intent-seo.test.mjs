import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Search snippets match the supported calculator inputs and preview coverage", () => {
  const tax = read("src/pages/tools/IncomeTaxCalculator.jsx");
  assert.match(tax, /title="Income Tax Calculator Canada 2026 \| 2027 Preview"/);
  assert.match(tax, /description="[^"]*Preview 2027 outside Quebec[^"]*"/);
  assert.match(tax, /canonical="https:\/\/easyfinancetools\.com\/tools\/income-tax-calculator"/);
  assert.match(tax, /<option value=\{2027\} disabled=\{province==="QC"\}>2027 preview<\/option>/);

  const compound = read("src/pages/tools/CompoundInterestCalculator.jsx");
  assert.match(compound, /title="Compound Interest Calculator Canada \| Monthly Contributions"/);
  assert.match(compound, /description="[^"]*monthly contributions[^"]*fees and inflation[^"]*"/);
  assert.match(compound, /Results are estimates, not guaranteed returns\./);
  assert.match(compound, /canonical="https:\/\/easyfinancetools\.com\/tools\/compound-interest-calculator"/);

  const room = read("src/pages/blog/tfsa-contribution-room-calculator.jsx");
  assert.match(room, /const pageTitle = "TFSA Contribution Room Calculator Canada \| 2026 & 2027"/);
  assert.match(room, /<SEO\s+title=\{pageTitle\}/);
  assert.match(room, /headline=\{pageTitle\}/);
  assert.match(room, /description=\{metaDescription\}/);
  assert.match(room, /preview January 1, 2027/);
  assert.match(room, /Assumes continuous Canadian tax residency/);
  assert.match(room, /const canonical = "https:\/\/easyfinancetools\.com\/blog\/tfsa-contribution-room-calculator"/);
});

test("Useful calculator shortcuts lead to the dedicated room estimate without changing routes", () => {
  const route = "/blog/tfsa-contribution-room-calculator";
  const directory = read("src/pages/ToolsPage.jsx");
  const guide = read("src/pages/blog/tfsa-contribution-room-canada-2026.jsx");
  const compound = read("src/pages/tools/CompoundInterestCalculator.jsx");
  assert.ok(directory.includes('name: "TFSA contribution room calculator"') && directory.includes('href: "' + route + '"'));
  assert.ok(guide.includes('label: "TFSA contribution room calculator", href: "' + route + '"'));
  assert.ok(guide.includes('title: "Reconcile your room"') && guide.includes('href: "' + route + '"'));
  assert.ok(compound.includes('title: "TFSA contribution room calculator", href: "' + route + '"'));
  assert.ok(read("scripts/site-routes.mjs").includes('route: "' + route + '"'));
});
