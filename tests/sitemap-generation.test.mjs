import test from "node:test";
import assert from "node:assert/strict";
import {generateSitemapXml} from "../scripts/generate-sitemap.mjs";
test("Sitemap lists canonical indexable URLs without fake deployment dates",()=>{
  const xml=generateSitemapXml([{route:"/"},{route:"/tools/tfsa-calculator"},{route:"/tools/tfsa-calculator"}],"https://easyfinancetools.com");
  assert.equal((xml.match(/<url>/g)||[]).length,2);
  assert.match(xml,/<loc>https:\/\/easyfinancetools\.com\/tools\/tfsa-calculator<\/loc>/);
  assert.doesNotMatch(xml,/<lastmod>|<priority>|<changefreq>/);
  assert.throws(()=>generateSitemapXml([{route:"/../../admin"}]),/Invalid/);
});


test("Sitemap language alternates are reciprocal, self-inclusive, and use x-default", () => {
  const origin = "https://easyfinancetools.com";
  const xml = generateSitemapXml([{route:"/"},{route:"/fr"},{route:"/tools/dividend-calculator"}], origin);
  assert.match(xml, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g);
  for (const block of blocks.slice(0,2)) {
    for (const [lang, href] of [["en-CA",origin+"/"],["fr-CA",origin+"/fr"],["x-default",origin+"/"]]) {
      assert.ok(block.includes(`hreflang="${lang}" href="${href}"`));
    }
  }
  assert.doesNotMatch(blocks[2], /hreflang/);
  assert.doesNotMatch(generateSitemapXml([{route:"/"}], origin), /hreflang/);
});


test("Sitemap emits only explicit valid content dates", () => {
 const xml = generateSitemapXml([{route:"/blog/example",lastModified:"2026-12-06"},{route:"/tools"}]);
 assert.equal((xml.match(/<lastmod>/g)||[]).length,1);
 assert.match(xml,/<lastmod>2026-12-06<\/lastmod>/);
 assert.throws(()=>generateSitemapXml([{route:"/blog/example",lastModified:"2026-02-30"}]),/Invalid/);
});
