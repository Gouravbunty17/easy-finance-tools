import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { trackAffiliateClick, trackPageView, trackToolCalculate, trackToolStart } from "../src/lib/analytics.js";
import { SPONSORED_BANNER_ENABLED, resolveSponsoredOffer } from "../src/config/sponsoredOffers.mjs";

test("Manual SPA pageview updates context without another config call", () => {
  const calls = [];
  globalThis.window = {location: {origin: "https://easyfinancetools.com", pathname: "/tools/income-tax-calculator"}, gtag: (...args) => calls.push(args)};
  globalThis.document = {title: "Income Tax Calculator"};
  try {
    trackPageView({page_location: "https://example.com/?salary=999"}, "/tools?income=85000#private");
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[0], ["set", {page_location:"https://easyfinancetools.com/tools/income-tax-calculator", page_path:"/tools/income-tax-calculator", page_referrer:"https://easyfinancetools.com/tools"}]);
    assert.equal(calls[1][0], "event");
    assert.equal(calls[1][1], "page_view");
    assert.equal(calls[1][2].page_location, "https://easyfinancetools.com/tools/income-tax-calculator");
    assert.doesNotMatch(JSON.stringify(calls), /85000|999|private|salary/);
  } finally { delete globalThis.window; delete globalThis.document; }
});

test("Tool and affiliate events retain generic intent only", () => {
  const calls = [];
  globalThis.window = {location: {origin: "https://easyfinancetools.com", pathname: "/tools/tfsa-calculator"}, gtag: (...args) => calls.push(args)};
  try {
    trackToolStart("tfsa_calculator", {entry_point:"scenario_edit", income:85000});
    trackToolCalculate("tfsa_calculator", {action:"first_recalculation", balance:99999});
    trackAffiliateClick("Example Provider", "https://example.org/invite/private-code?ref=secret", {surface:"sponsored_banner", language:"en"});
    assert.deepEqual(calls.map(call => call[1]), ["tool_start","tool_calculate","affiliate_cta_click"]);
    assert.equal(calls[2][2].destination, "external:example.org");
    assert.equal(calls[2][2].offer_name, "Example Provider");
    assert.doesNotMatch(JSON.stringify(calls), /85000|99999|private-code|secret/);
  } finally { delete globalThis.window; }
});

test("Bootstrap config owns initial pageview and sanitizes referrer and path", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([,body]) => body.includes("loadEasyFinanceAnalytics"))?.[1];
  assert.ok(script);
  const window = {dataLayer:[],location:{origin:"https://easyfinancetools.com",hostname:"easyfinancetools.com",pathname:"/tools"},addEventListener(){}};
  const context = {window,dataLayer:window.dataLayer,document:{title:"Tools",referrer:"https://example.org/path?private=secret"},URL};
  runInNewContext(script, context);
  const config = window.dataLayer.filter(call => call[0] === "config");
  assert.equal(config.length,1);
  assert.equal(config[0][2].send_page_view,true);
  assert.equal(config[0][2].page_referrer,"https://example.org");
  assert.equal(config[0][2].page_location,"https://easyfinancetools.com/tools");
  assert.equal(window.dataLayer.filter(call => call[0] === "event" && call[1] === "page_view").length,0);
});

test("No unapproved affiliate placement is activated by measurement", () => {
  assert.equal(SPONSORED_BANNER_ENABLED, false);
  assert.equal(resolveSponsoredOffer({pathname:"/blog/how-to-start-investing-canada-2026"}),null);
});
