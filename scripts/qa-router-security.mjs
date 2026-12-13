import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import puppeteer from "puppeteer-core";
const before=path.resolve(process.argv[2]),after=path.resolve(process.argv[3]||"dist");
const out=path.resolve("reports/router-security");
const routes=["/","/tools/income-tax-calculator","/tools/tfsa-calculator","/blog/canadian-tax-brackets-2026","/fr/outils/calculateur-impot-revenu","/income-tax-calculator"];
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{let f=path.resolve(after,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(f!==after&&!f.startsWith(after+path.sep))throw Error("bad path");if((await fs.stat(f)).isDirectory())f=path.join(f,"index.html");res.writeHead(200,{"content-type":mime[path.extname(f)]||"application/octet-stream"});res.end(await fs.readFile(f));}catch{res.writeHead(404);res.end();}});
await fs.mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
const chrome=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean).find(fsSync.existsSync);
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:["--no-sandbox","--disable-setuid-sandbox"]});
const report={pages:[],navigation:[],failures:[]};
try{
 const page=await browser.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.setRequestInterception(true);page.on("request",r=>r.url().startsWith(origin)||r.url().startsWith("data:")||r.url().startsWith("blob:")?r.continue():r.abort());
 await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light")});
 for(const route of routes){
  const file=route==="/"?"index.html":route.slice(1)+"/index.html";
  const oldHtml=await fs.readFile(path.join(before,file),"utf8"),newHtml=await fs.readFile(path.join(after,file),"utf8");
  const values=await page.evaluate(([a,b])=>[a,b].map(html=>{
   const d=new DOMParser().parseFromString(html,"text/html");
   return {title:d.title,canonical:d.querySelector('link[rel="canonical"]')?.getAttribute("href"),alternates:[...d.querySelectorAll('link[rel="alternate"][hreflang]')].map(e=>[e.hreflang,e.getAttribute("href")]),h1:[...d.querySelectorAll("h1")].map(e=>e.textContent.trim()),jsonLd:[...d.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent))};
  }),[oldHtml,newHtml]);
  assert.deepEqual(values[1],values[0],route+" raw metadata changed");
  report.pages.push({route,metadata:values[1],pass:true});
 }
 await page.goto(origin+"/",{waitUntil:"domcontentloaded"});await page.waitForSelector("main h1");await new Promise(r=>setTimeout(r,500));
 async function navigate(href,selector){
   const a=await page.$('a[href="'+href+'"]');
   assert.ok(a,"missing navigation link "+href);
   await a.evaluate(el=>el.scrollIntoView({block:"center"}));
   await a.click();await page.waitForFunction(p=>location.pathname===p,{},href);await page.waitForSelector(selector);
   report.navigation.push({href,pass:true});
 }
 await navigate("/tools/income-tax-calculator","#income-tax-quick-results");
 await navigate("/fr/outils/calculateur-impot-revenu","#fr-tax-results");
 await page.evaluate(()=>{window.__EFT_PRERENDERING__=false;});
 // The legacy route is prerendered as Page Moved, and normal clients follow its redirect.
 await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=false;});
 await page.goto(origin+"/income-tax-calculator",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>location.pathname==="/tools/income-tax-calculator");
 await page.waitForSelector("#income-tax-quick-results");
 report.navigation.push({href:"/income-tax-calculator → /tools/income-tax-calculator",pass:true});
 assert.deepEqual(errors,[]);
}catch(e){report.failures.push(String(e));throw e;}
finally{await browser.close();await new Promise(r=>server.close(r));await fs.writeFile(path.join(out,"parity.json"),JSON.stringify(report,null,2))}
