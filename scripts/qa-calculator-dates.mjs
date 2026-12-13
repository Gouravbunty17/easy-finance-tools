import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import {createServer} from "node:http";
import puppeteer from "puppeteer-core";
const dist=path.resolve(process.argv[2]||"dist"), label=process.argv[3]||"after";
const out=path.resolve("reports/calculator-dates",label);
const routes=["/tools/tfsa-calculator","/tools/rrsp-calculator","/tools/fhsa-calculator","/tools/mortgage-calculator","/fr/outils/calculateur-droits-celi","/fr/outils/calculateur-reer","/fr/outils/calculateur-celiapp","/fr/outils/calculateur-hypothecaire"];
const types={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{let file=path.resolve(dist,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(file!==dist&&!file.startsWith(dist+path.sep))throw Error("bad path");if((await fs.stat(file)).isDirectory())file=path.join(file,"index.html");res.writeHead(200,{"content-type":types[path.extname(file)]||"application/octet-stream"});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});
await fs.mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const chrome=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean).find(fsSync.existsSync);
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:["--no-sandbox","--disable-setuid-sandbox"]});
try{
  for(const route of routes){const page=await browser.newPage();try{
    await page.setViewport({width:1280,height:900,deviceScaleFactor:1});
    await page.setRequestInterception(true);page.on("request",r=>r.url().startsWith(base)||r.url().startsWith("data:")||r.url().startsWith("blob:")?r.continue():r.abort());
    await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light");});
    await page.goto(base+route,{waitUntil:"domcontentloaded"});await page.waitForSelector("main h1");await new Promise(r=>setTimeout(r,500));
    const slug=route.slice(1).replaceAll("/","-");
    const blocks=await page.$$("main section");
    let count=0;
    for(const b of blocks){
      const match=await b.evaluate(e=>{const heading=e.querySelector(":scope > h2, :scope > div > h2");return /Source verification|Checked against official|Méthode, sources et limites|How this .* works/i.test(heading?.textContent||"")||!!e.querySelector(":scope > p:first-child")&&e.querySelector(":scope > p:first-child").textContent.trim()==="Source verification";});
      if(match){await b.screenshot({path:path.join(out,slug+"-source-"+(++count)+".png")});}
    }
    const byline=await page.evaluateHandle(()=>[...document.querySelectorAll("main span")].find(e=>/^(Last updated|Calculations last reviewed):/.test(e.textContent.trim()))?.parentElement||null);
    if(byline.asElement())await byline.asElement().screenshot({path:path.join(out,slug+"-byline.png")});
    await byline.dispose();
    if(!count){const m=await page.$("main");await m.screenshot({path:path.join(out,slug+"-page.png")});}
    console.log(label,route,"source blocks",count);
  }finally{await page.close()}}
}finally{await browser.close();await new Promise(r=>server.close(r))}
