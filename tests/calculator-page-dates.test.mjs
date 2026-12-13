import test from "node:test";
import assert from "node:assert/strict";
import { verifyCalculatorDates } from "../scripts/audit-calculator-dates.mjs";
import { CALCULATOR_PAGE_MODIFIED } from "../src/config/calculatorPageDates.mjs";
import { INDEXABLE_SITE_ROUTES, SITE_URL } from "../scripts/site-routes.mjs";
import { generateSitemapXml } from "../scripts/generate-sitemap.mjs";
const sitemap=generateSitemapXml(INDEXABLE_SITE_ROUTES);
test("registered calculator modification dates match all three surfaces; independent review is preserved",()=>{
  for(const [route,date] of Object.entries(CALCULATOR_PAGE_MODIFIED)){
    const html='<p>Calculations last reviewed: April 22, 2026</p><p>2027 limit verified with CRA December 10, 2026</p><time data-page-modified="true" datetime="'+date+'">December 10, 2026</time><script type="application/ld+json">'+JSON.stringify({"@graph":[{"@type":"WebApplication",dateModified:date}]})+'</script>';
    assert.doesNotThrow(()=>verifyCalculatorDates({route,html,sitemap}));
    assert.throws(()=>verifyCalculatorDates({route,html:html.replace('datetime="'+date+'"','datetime="2026-04-22"'),sitemap}),/visible modification date mismatch/);
    assert.throws(()=>verifyCalculatorDates({route,html:html.replace('"dateModified":"'+date+'"','"dateModified":"2026-04-22"'),sitemap}),/JSON-LD modification date mismatch/);
    assert.throws(()=>verifyCalculatorDates({route,html,sitemap:sitemap.replace("<loc>"+SITE_URL+route+"</loc>\n    <lastmod>"+date+"</lastmod>","<loc>"+SITE_URL+route+"</loc>\n    <lastmod>2026-04-22</lastmod>")}),/sitemap modification date mismatch/);
  }
});
test("unmodified calculator has no page modification claims",()=>{
  assert.doesNotThrow(()=>verifyCalculatorDates({route:"/tools/mortgage-calculator",html:"<p>Calculations last reviewed: April 22, 2026</p>",sitemap}));
  assert.throws(()=>verifyCalculatorDates({route:"/tools/mortgage-calculator",html:'<time data-page-modified="true" datetime="2026-12-10">December 10, 2026</time>',sitemap}),/visible modification date mismatch/);
});
