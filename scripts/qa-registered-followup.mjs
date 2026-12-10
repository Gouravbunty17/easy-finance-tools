import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import puppeteer from "puppeteer-core";
import { TOOL_ROUTES } from "./site-routes.mjs";

const dist=path.resolve(process.argv[2]||"dist");
const label=process.argv[3]||"after";
const enforce=label==="after";
const out=path.resolve("reports/registered-followup",label);
const widths=[320,375,768,1440];
const accounts=["tfsa","rrsp","fhsa"];
const routes=["/","/fr",...accounts.map(x=>"/tools/"+x+"-calculator")];
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2",".xml":"application/xml"};
const server=createServer(async(req,res)=>{
 try{
  const requested=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  let file=path.resolve(dist,"."+requested);
  if(file!==dist&&!file.startsWith(dist+path.sep))throw Error("Invalid path");
  if((await fs.stat(file)).isDirectory())file=path.join(file,"index.html");
  res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});
  res.end(await fs.readFile(file));
 }catch{res.writeHead(404);res.end("Not found");}
});
const normalize=s=>s.replace(/\s+/g," ").trim();
const chrome=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean).find(p=>fsSync.existsSync(p));
if(!chrome)throw Error("Chrome not found");
await fs.mkdir(out,{recursive:true});
await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
const base="http://127.0.0.1:"+server.address().port;
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:["--no-sandbox","--disable-setuid-sandbox"]});
const report={label,pages:[],footer:[],directory:[],failures:[]};
const check=(pass,description)=>{if(!pass)report.failures.push(description);};
try{
 for(const route of routes){
  const slug=route==="/"?"home":route.replace(/^\//,"").replaceAll("/","-");
  const account=route.startsWith("/tools/");
  const raw=await (await fetch(base+route)).text();
  for(const width of widths){
   const page=await browser.newPage();
   try{
    await page.setViewport({width,height:width<=375?844:900,deviceScaleFactor:1});
    await page.setRequestInterception(true);
    page.on("request",r=>r.url().startsWith(base)||r.url().startsWith("data:")||r.url().startsWith("blob:")?r.continue():r.abort());
    await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light");});
    await page.goto(base+route,{waitUntil:"domcontentloaded"});
    await page.waitForSelector("main h1");
    await page.waitForFunction(()=>!document.querySelector('[aria-label="Loading page"]'));
    await new Promise(r=>setTimeout(r,350));
    const result=await page.evaluate(({raw,account})=>{
     const norm=s=>(s||"").replace(/\s+/g," ").trim();
     const read=doc=>{
      const root=doc.querySelector("main")||doc.body;
      const headings=[...root.querySelectorAll("h1,h2,h3,h4")].map(e=>[e.tagName,norm(e.textContent)]);
      const schemas=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent));
      const faqs=schemas.flatMap(s=>s["@type"]==="FAQPage"?s.mainEntity||[]:[]);
      const body=root.cloneNode(true);
      body.querySelectorAll("script,style").forEach(e=>e.remove());
      return {headings,types:schemas.map(s=>s["@type"]),faqs:faqs.map(f=>({q:norm(f.name),a:norm(f.acceptedAnswer?.text)})),faqAnswersPresent:faqs.every(f=>norm(body.textContent).includes(norm(f.acceptedAnswer?.text))),h2:headings.filter(h=>h[0]==="H2").length};
     };
     const noJs=read(new DOMParser().parseFromString(raw,"text/html"));
     const rendered=read(document);
     const footer=document.querySelector("footer");
     const bounds=footer?.getBoundingClientRect();
     const footerLinks=[...(footer?.querySelectorAll("a[href]")||[])].map(a=>a.getAttribute("href"));
     return {noJs,rendered,footerLinks,footerWidth:bounds?.width,viewport:innerWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};
    },{raw,account});
    check(result.overflow<=8,route+" "+width+"px horizontal overflow "+result.overflow);
    check(result.footerWidth<=width+8,route+" "+width+"px footer width");
    check(result.footerLinks.includes("/tools")||result.footerLinks.includes("/fr/outils"),route+" missing directory link");
    report.footer.push({route,width,overflow:result.overflow,footerWidth:result.footerWidth});
    await page.screenshot({path:path.join(out,slug+"-"+width+"-top.png")});
    const footer=await page.$("footer");
    if(footer)await footer.screenshot({path:path.join(out,slug+"-"+width+"-footer.png")});
    if(account&&width===1440){
     const {noJs,rendered}=result;
     check(noJs.headings.some(x=>x[0]==="H1"),route+" raw H1 missing");
     check(JSON.stringify(noJs.headings)===JSON.stringify(rendered.headings),route+" raw/rendered headings differ");
     check(JSON.stringify(noJs.faqs)===JSON.stringify(rendered.faqs),route+" raw/rendered FAQ schema differs");
     check(noJs.faqs.length>0&&noJs.faqAnswersPresent,route+" raw FAQ answer text missing");
     check(rendered.h2>=8&&rendered.h2<=12,route+" H2 count outside 8–12: "+rendered.h2);
     for(const faq of rendered.faqs){
      const button=await page.evaluateHandle(q=>[...document.querySelectorAll("main button")].find(b=>b.querySelector("span")?.textContent.trim()===q),faq.q);
      const el=button.asElement();
      if(!el){check(false,route+" FAQ button missing");await button.dispose();continue;}
      if(await el.evaluate(e=>e.getAttribute("aria-expanded"))!=="true")await el.click();
      const actual=await page.evaluate(q=>{
       const b=[...document.querySelectorAll("main button")].find(x=>x.querySelector("span")?.textContent.trim()===q);
       const id=b?.getAttribute("aria-controls");
       const p=id?document.getElementById(id):b?.parentElement?.querySelector("div p");
       return p&&!p.hidden&&p.getBoundingClientRect().height>0?p.textContent:"";
      },faq.q);
      check(normalize(actual)===faq.a,route+" FAQ displayed text differs: "+faq.q);
      await button.dispose();
     }
     report.pages.push({route,raw:noJs,rendered});
     console.log(label,route,"raw H2",noJs.h2,"rendered H2",rendered.h2,"raw FAQ",noJs.faqAnswersPresent,"FAQ count",rendered.faqs.length);
    }
   }finally{await page.close();}
  }
 }
 const dir=await browser.newPage();
 try{
  await dir.goto(base+"/tools",{waitUntil:"domcontentloaded"});
  await dir.waitForSelector("main h1");
  const links=await dir.evaluate(()=>[...document.querySelectorAll("main a[href]")].map(a=>a.getAttribute("href")));
  report.directory=TOOL_ROUTES.map(({route})=>({route,reachable:links.includes(route)}));
  check(report.directory.every(x=>x.reachable),"All calculators directory missing: "+report.directory.filter(x=>!x.reachable).map(x=>x.route).join(", "));
 }finally{await dir.close();}
}finally{
 await browser.close();await new Promise(resolve=>server.close(resolve));
 await fs.writeFile(path.join(out,"report.json"),JSON.stringify(report,null,2));
 console.log(label,"audit findings",JSON.stringify(report.failures));
}
if(enforce&&report.failures.length)process.exitCode=1;
