import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {getEmbedOptions,embedPath,embedMarkup} from "../src/lib/embedConfig.mjs";
import {INDEXABLE_SITE_ROUTES} from "../scripts/site-routes.mjs";
test("embed options accept only allowlisted calculator, language and attribution",()=>{
 assert.deepEqual(getEmbedOptions("?tool=evil&lang=ar&credit=0&income=999"),{tool:"mortgage",lang:"en",attribution:false});
 assert.deepEqual(getEmbedOptions("?tool=tfsa&lang=fr"),{tool:"tfsa",lang:"fr",attribution:true});
});
test("copy code uses fixed origin, no personal inputs and an accessible title",()=>{
 const code=embedMarkup({tool:"tfsa",lang:"fr",attribution:false});
 assert.match(code,/https:\/\/easyfinancetools\.com\/embed\/calculator\?tool=tfsa&amp;lang=fr&amp;credit=0/);
 assert.match(code,/title="Calculateur des droits CELI"/);
 assert.match(code,/referrerpolicy="no-referrer"/);
 assert.match(code,/sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"/);
 assert.equal(embedPath({tool:"mortgage",lang:"en"},true),"/embed/calculator.html?tool=mortgage&lang=en&credit=1");
});
test("partner landing page is indexable; widget is intentionally excluded from sitemap",()=>{
 assert.ok(INDEXABLE_SITE_ROUTES.some(x=>x.route==="/embed-calculators"));
 assert.ok(!INDEXABLE_SITE_ROUTES.some(x=>x.route.startsWith("/embed/")));
 const html=fs.readFileSync(new URL("../embed/calculator.html",import.meta.url),"utf8");
 assert.match(html,/name="robots" content="noindex,follow"/);
 assert.doesNotMatch(html,/googletagmanager|google-analytics|adsbygoogle|\/src\/main\.jsx/);
});
test("normal pages remain frame-denied and only dedicated embed prefix is frame-enabled",()=>{
 const config=JSON.parse(fs.readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
 const normal=config.headers.find(x=>x.source==="/((?!embed/).*)");
 const widget=config.headers.find(x=>x.source==="/embed/(.*)");
 assert.equal(normal.headers.find(x=>x.key==="X-Frame-Options").value,"DENY");
 assert.match(normal.headers.find(x=>x.key==="Content-Security-Policy").value,/frame-ancestors 'none'/);
 assert.equal(widget.headers.some(x=>x.key==="X-Frame-Options"),false);
 const csp=widget.headers.find(x=>x.key==="Content-Security-Policy").value;
 assert.match(csp,/frame-ancestors https:/);
 assert.match(csp,/connect-src 'none'/);
 assert.equal(widget.headers.find(x=>x.key==="X-Robots-Tag").value,"noindex, follow");
 assert.equal(config.headers[0].headers.some(h=>h.key==="X-Frame-Options"||h.key==="Content-Security-Policy"),false);
});