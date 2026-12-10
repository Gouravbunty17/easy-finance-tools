import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {LOCALE_PAIRS,getLanguageAlternates,getLanguageSwitchPath,isFrenchRoute} from "../src/config/localizedRoutes.mjs";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("only existing translated routes have reciprocal hreflang and exact language switches",()=>{
 assert.deepEqual(LOCALE_PAIRS,[
  ["/","/fr"],
  ["/tools","/fr/outils"],
  ["/tools/mortgage-calculator","/fr/outils/calculateur-hypothecaire"],
  ["/tools/income-tax-calculator","/fr/outils/calculateur-impot-revenu"],
  ["/blog/tfsa-contribution-room-calculator","/fr/outils/calculateur-droits-celi"],
  ["/tools/rrsp-calculator","/fr/outils/calculateur-reer"],
  ["/tools/fhsa-calculator","/fr/outils/calculateur-celiapp"],
 ]);
 for(const [en,fr] of LOCALE_PAIRS){
  assert.deepEqual(getLanguageAlternates(en),getLanguageAlternates(fr));
  assert.equal(getLanguageSwitchPath(en),fr);
  assert.equal(getLanguageSwitchPath(fr),en);
  assert.equal(getLanguageAlternates(en).length,3);
  assert.deepEqual(getLanguageAlternates(en).find(x=>x.language==="x-default"),{language:"x-default",href:"https://easyfinancetools.com"+en});
 }
 assert.deepEqual(getLanguageAlternates("/tools/dividend-calculator"),[]);
 assert.equal(getLanguageSwitchPath("/tools/dividend-calculator"),"/fr");
 assert.equal(isFrenchRoute("/fr/outils"),true);
 assert.equal(isFrenchRoute("/tools"),false);
});
test("French routes are included in React routing and prerender route inventory",()=>{
 const app=source("src/App.jsx");
 const routes=source("scripts/site-routes.mjs");
 for(const [,p] of LOCALE_PAIRS){
  assert.ok(app.includes("['"+p+"',"));
  assert.ok(routes.includes('route: "'+p+'"'));
 }
 const seo=source("src/components/SEO.jsx");
 assert.match(seo,/document\.documentElement\.lang = french \? "fr-CA" : "en-CA"/);
 assert.match(seo,/getLanguageAlternates\(normalizedPath\)/);
 assert.match(seo,/og:locale/);
});
test("French mortgage tool reuses Canadian payment mathematics and warns about limitations",()=>{
 const page=source("src/pages/fr/FrenchMortgageCalculator.jsx");
 for(const fn of ["getMortgagePayment","getMortgageStressTestRate","getCmhcPremium","getMortgageMinimumDownPayment"]) assert.ok(page.includes(fn));
 assert.match(page,/id="fr-home-price"/);
 assert.match(page,/id="fr-mortgage-results"/);
 assert.match(page,/role="alert"/);
 assert.match(page,/Québec/);
});
test("Partial rollout identifies English-only tools explicitly rather than pretending all tools are translated",()=>{
 assert.match(source("src/pages/fr/FrenchHome.jsx"),/anglais/);
 assert.match(source("src/pages/fr/FrenchTools.jsx"),/anglais/);
 assert.match(source("src/components/Header.jsx"),/getLanguageSwitchPath/);
 assert.match(source("src/components/Footer.jsx"),/isFrenchRoute/);
});
