import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import puppeteer from "puppeteer-core";
import {PROVINCE_COMPARISON,WORKED_EXAMPLES} from "../src/lib/incomeTaxComparison.mjs";
const dist=path.resolve("dist"),out=path.resolve("reports/income-tax-content");
const routes=[["/tools/income-tax-calculator","en-CA","#annual-tax-income"],["/fr/outils/calculateur-impot-revenu","fr-CA","#fr-tax-income"]];
const widths=[320,375,768,1440],themes=["light","dark"];
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{let f=path.resolve(dist,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(f!==dist&&!f.startsWith(dist+path.sep))throw Error("bad path");if((await fs.stat(f)).isDirectory())f=path.join(f,"index.html");res.writeHead(200,{"content-type":mime[path.extname(f)]||"application/octet-stream"});res.end(await fs.readFile(f));}catch{res.writeHead(404);res.end();}});
await fs.mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
const chrome=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean).find(fsSync.existsSync);
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:["--no-sandbox","--disable-setuid-sandbox"]});
const report={checks:[],failures:[]};
const check=(pass,description)=>{if(!pass)report.failures.push(description)};
const fields=["federalTax","provTax","cpp","ei","qpip","totalDeductions","takeHome","incomeTaxRate"];
function values(rows,locale){const money=n=>new Intl.NumberFormat(locale,{style:"currency",currency:"CAD",minimumFractionDigits:2,maximumFractionDigits:2}).format(n);const percent=n=>new Intl.NumberFormat(locale,{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1}).format(n);return rows.map(r=>[r.province,...fields.map(k=>k==="incomeTaxRate"?percent(r[k]):k==="qpip"&&r.province!=="QC"?"—":money(r[k]))]);}
try{
 for(const [route,locale,selector] of routes){
  const raw=await fs.readFile(path.join(dist,route.slice(1),"index.html"),"utf8");
  for(const width of widths)for(const theme of themes){
   const page=await browser.newPage();
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   const key=locale+"-"+width+"-"+theme;
   try{
    await page.setViewport({width,height:width<768?844:900,deviceScaleFactor:1});
    await page.setRequestInterception(true);page.on("request",r=>r.url().startsWith(origin)||r.url().startsWith("data:")||r.url().startsWith("blob:")?r.continue():r.abort());
    await page.evaluateOnNewDocument(t=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme",t)},theme);
    await page.goto(origin+route,{waitUntil:"domcontentloaded"});await page.waitForSelector("[data-income-tax-comparison]");await page.waitForSelector(selector);await new Promise(r=>setTimeout(r,500));
    const evidence=await page.evaluate(({raw,selector})=>{
     const read=d=>{
      const table=d.querySelector("[data-income-tax-comparison]");
      const rows=[...(table?.querySelectorAll("tbody tr")||[])].map(r=>[r.dataset.province,...[...r.querySelectorAll("[data-field]")].map(e=>e.textContent)]);
      const examples=[...d.querySelectorAll("[data-tax-example]")].map(r=>[r.dataset.taxExample,...[...r.querySelectorAll("[data-field]")].map(e=>e.textContent)]);
      const schema=[...d.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)).flatMap(e=>e["@graph"]||[e]).filter(x=>x["@type"]==="FAQPage");
      const clone=d.body.cloneNode(true);clone.querySelectorAll("script,style").forEach(e=>e.remove());
      const norm=x=>x.replace(/\s+/g," ").trim();const body=norm(clone.textContent);
      return {rows,examples,caption:!!table?.caption,scopes:[...(table?.querySelectorAll("th")||[])].every(e=>!!e.getAttribute("scope")),faqMatches:schema.length===1&&schema[0].mainEntity.every(q=>body.includes(norm(q.name))&&body.includes(norm(q.acceptedAnswer.text)))};
     };
     const field=document.querySelector(selector);
     const region=document.querySelector('[aria-labelledby="tax-province-comparison-heading"][role="region"]');
     return {raw:read(new DOMParser().parseFromString(raw,"text/html")),rendered:read(document),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),inputTop:field.getBoundingClientRect().top,fieldLabel:field.labels?.length,tableTabIndex:region.tabIndex,theme:document.documentElement.classList.contains("dark")?"dark":"light"};
    },{raw,selector});
    check(JSON.stringify(evidence.raw.rows)===JSON.stringify(values(PROVINCE_COMPARISON,locale)),key+" raw table values");
    check(JSON.stringify(evidence.raw.examples)===JSON.stringify(values(WORKED_EXAMPLES,locale)),key+" raw example values");
    check(JSON.stringify(evidence.raw)===JSON.stringify(evidence.rendered),key+" raw/rendered content mismatch");
    check(evidence.raw.caption&&evidence.raw.scopes&&evidence.raw.faqMatches,key+" table or FAQ accessibility");
    check(evidence.overflow<=8,key+" page horizontal overflow "+evidence.overflow);
    check(width>=768||evidence.inputTop<844,key+" input below mobile viewport "+evidence.inputTop);
    check(evidence.fieldLabel>0&&evidence.tableTabIndex===0,key+" label or keyboard focus");
    check(evidence.theme===theme,key+" dark/light mode mismatch");
    await page.screenshot({path:path.join(out,key+"-top.png")});
    const region=await page.$('[aria-labelledby="tax-province-comparison-heading"][role="region"]');
    await region.focus();check(await region.evaluate(el=>document.activeElement===el),key+" table not keyboard focusable");
    const tableHeading=await page.$("#tax-province-comparison-heading");await tableHeading.evaluate(el=>el.scrollIntoView({block:"start"}));await page.screenshot({path:path.join(out,key+"-comparison.png")});
    check(!errors.length,key+" browser errors: "+errors.join(" | "));
    report.checks.push({key,...evidence});
   }finally{await page.close()}
  }
 }
}finally{await browser.close();await new Promise(r=>server.close(r));await fs.writeFile(path.join(out,"report.json"),JSON.stringify(report,null,2))}
if(report.failures.length)throw Error(report.failures.join("\n"));
console.log("PASS bilingual raw HTML, table/examples, keyboard focus, viewport and dark/light QA");
