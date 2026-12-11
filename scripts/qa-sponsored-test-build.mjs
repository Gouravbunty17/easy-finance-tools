// Run only in CI or an explicit local test. The production source and dist are never mutated.
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import os from "node:os";
import {execFileSync} from "node:child_process";
import {createServer as createHttpServer} from "node:http";
import {createServer as createViteServer} from "vite";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import puppeteer from "puppeteer-core";
import {SPONSORED_GUIDES, SPONSORED_BANNER_ENABLED, APPROVED_OFFER} from "../src/config/sponsoredOffers.mjs";
import {auditSponsoredHtml} from "./audit-sponsored-html.mjs";

const root=process.cwd();
const out=path.join(root,"reports/sponsored-test");
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),"eft-sponsored-test-"));
const checkout=path.join(tmp,"checkout");
const fixture={
 policyStatus:"active",approvedSince:"2000-01-01",policyReviewedOn:"2000-01-02",otherActivePartnerships:[],
 partnerName:"TEST ONLY",affiliateUrl:"https://example.invalid/test-only",
 policyCopy:{en:"TEST ONLY fixture. No actual commercial agreement is represented.",fr:"Fixture TEST UNIQUEMENT. Aucune entente commerciale réelle n’est représentée."},
 disclosure:{en:"TEST ONLY — hypothetical affiliate disclosure. This is not a real offer. Calculator results and editorial opinions are unchanged.",fr:"TEST UNIQUEMENT — divulgation d’affiliation fictive. Ceci n’est pas une offre réelle. Les résultats des calculateurs et les opinions éditoriales restent inchangés."},
 linkText:{en:"TEST ONLY — view sample destination",fr:"TEST UNIQUEMENT — voir la destination fictive"},
 creative:null
};
const report={fixtureOnly:true,productionFlag:SPONSORED_BANNER_ENABLED,rawGuides:[],screenshots:[],failures:[]};
let browser,server,vite;
const check=(condition,label)=>{if(!condition)report.failures.push(label)};
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
await fs.mkdir(out,{recursive:true});
try{
 if(SPONSORED_BANNER_ENABLED || APPROVED_OFFER.affiliateUrl!==null)throw Error("Production configuration must remain OFF and empty for this acceptance test");
 await fs.mkdir(checkout);
 const archive=path.join(tmp,"source.tar");
 execFileSync("git",["archive","--format=tar","-o",archive,"HEAD"],{cwd:root,stdio:"inherit"});
 execFileSync("tar",["-xf",archive,"-C",checkout],{stdio:"inherit"});
 await fs.symlink(path.join(root,"node_modules"),path.join(checkout,"node_modules"),"dir");
 const config=path.join(checkout,"src/config/sponsoredOffers.mjs");
 const original=await fs.readFile(config,"utf8");
 const pattern=/export const APPROVED_OFFER = Object\.freeze\(\{[\s\S]*?\n\}\);/;
 if(!original.includes("SPONSORED_BANNER_ENABLED = false")||!pattern.test(original))throw Error("Test config replacement refused");
 const testConfig=original.replace("SPONSORED_BANNER_ENABLED = false","SPONSORED_BANNER_ENABLED = true").replace(pattern,"export const APPROVED_OFFER = Object.freeze("+JSON.stringify(fixture)+");");
 await fs.writeFile(config,testConfig);
 execFileSync("npm",["run","build"],{cwd:checkout,stdio:"inherit",env:{...process.env,PRERENDER_PORT:"4196"}});
 const dist=path.join(checkout,"dist");
 for(const route of SPONSORED_GUIDES){
  const html=await fs.readFile(path.join(dist,route.slice(1),"index.html"),"utf8");
  const off=await fs.readFile(path.join(root,"dist",route.slice(1),"index.html"),"utf8");
  const errors=auditSponsoredHtml(html,route,true,fixture.affiliateUrl);
  check(!errors.length,route+" flag ON: "+errors.join(", "));
  check(!auditSponsoredHtml(off,route,false,null).length,route+" flag OFF");
  check(!off.includes("TEST ONLY")&&!off.includes(fixture.affiliateUrl),route+" fixture leaked into production");
  report.rawGuides.push({route,flagOnErrors:errors,flagOffBanner:off.includes('data-sponsored-banner="true"')});
 }
 // Actual component SSR independently verifies null output and both languages.
 // No French investing-guide routes exist; French screenshots are isolated component fixtures.
 vite=await createViteServer({root,server:{middlewareMode:true,hmr:false},appType:"custom"});
 const {SponsoredBannerView}=await vite.ssrLoadModule("/src/components/SponsoredBanner.jsx");
 const render=(props)=>renderToStaticMarkup(React.createElement(SponsoredBannerView,props));
 check(render({enabled:false,offer:fixture,pathname:SPONSORED_GUIDES[0]})==="","Disabled component must render nothing");
 check(render({enabled:true,offer:fixture,pathname:"/tools/rrsp-calculator"})==="","Disallowed component must render nothing");
 const fr=render({enabled:true,offer:fixture,pathname:SPONSORED_GUIDES[0],language:"fr"});
 check(!auditSponsoredHtml(fr,SPONSORED_GUIDES[0],true,fixture.affiliateUrl).length,"French component raw disclosure/order");
 const cssFiles=(await fs.readdir(path.join(dist,"assets"))).filter(f=>f.endsWith(".css"));
 const cssLinks=cssFiles.map(f=>'<link rel="stylesheet" href="/assets/'+f+'">').join("");
 await fs.writeFile(path.join(dist,"sponsored-fixture-fr.html"),'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+cssLinks+'</head><body class="bg-white dark:bg-slate-950"><main class="mx-auto max-w-3xl p-4"><h1 class="text-xl font-bold text-slate-900 dark:text-white">TEST UNIQUEMENT — composant isolé</h1><h2 class="mt-4 text-lg font-bold text-slate-900 dark:text-white">Prochaines étapes</h2>'+fr+'</main></body></html>');
 server=createHttpServer(async(req,res)=>{
  try{
   const route=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   let file=path.resolve(dist,"."+route);
   if(file!==dist&&!file.startsWith(dist+path.sep))throw Error("Invalid path");
   if((await fs.stat(file)).isDirectory())file=path.join(file,"index.html");
   res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});
   res.end(await fs.readFile(file));
  }catch{res.writeHead(404);res.end("Not found");}
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
 const local="http://127.0.0.1:"+server.address().port;
 const chrome=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean).find(p=>fsSync.existsSync(p));
 if(!chrome)throw Error("Chrome not found");
 browser=await puppeteer.launch({executablePath:chrome,headless:true,args:["--no-sandbox","--disable-setuid-sandbox"]});
 for(const lang of ["en","fr"])for(const theme of ["light","dark"])for(const width of [320,375,768,1440]){
  const page=await browser.newPage();
  try{
   await page.setViewport({width,height:900,deviceScaleFactor:1});
   await page.setJavaScriptEnabled(false);
   await page.setRequestInterception(true);
   page.on("request",r=>r.url().startsWith(local)||r.url().startsWith("data:")||r.url().startsWith("blob:")?r.continue():r.abort());
   await page.goto(local+(lang==="en"?SPONSORED_GUIDES[0]:"/sponsored-fixture-fr.html"),{waitUntil:"load"});
   await page.evaluate(theme=>document.documentElement.classList.toggle("dark",theme==="dark"),theme);
   const banner=await page.waitForSelector('[data-sponsored-banner="true"]');
   const metrics=await page.evaluate(()=>{
    const box=document.querySelector('[data-sponsored-banner="true"]'),a=box.querySelector('[data-sponsored-link="true"]'),policy=box.querySelector('a[href^="/affiliate-disclosure"]'),d=box.querySelector('[data-sponsored-disclosure="true"]');
    const bounds=box.getBoundingClientRect(),link=a.getBoundingClientRect();
    const luminance=color=>{const rgb=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
    const ratio=(fg,bg)=>{const [l,h]=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);return (h+.05)/(l+.05)};
    const boxStyle=getComputedStyle(box),linkStyle=getComputedStyle(a);
    return {count:document.querySelectorAll('[data-sponsored-banner="true"]').length,overflow:bounds.width>innerWidth||link.right>bounds.right||link.left<bounds.left||document.documentElement.scrollWidth>innerWidth+8,order:Boolean(d.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING),policyBefore:Boolean(policy.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING),textContrast:ratio(boxStyle.color,boxStyle.backgroundColor),linkContrast:ratio(linkStyle.color,linkStyle.backgroundColor),target:a.target,rel:a.rel,bodyScripts:box.querySelectorAll("script,iframe").length};
   });
   const label=lang+"-"+theme+"-"+width;
   check(metrics.count===1&&!metrics.overflow,label+" banner overflow/count");
   check(metrics.order&&metrics.policyBefore&&metrics.target==="_blank"&&metrics.rel==="sponsored nofollow noopener",label+" disclosure/attributes");
   check(metrics.textContrast>=4.5&&metrics.linkContrast>=4.5,label+" contrast");
   check(metrics.bodyScripts===0,label+" embedded third-party scripts");
   await page.$eval('[data-sponsored-banner] a[href^="/affiliate-disclosure"]',a=>a.focus());
   await page.keyboard.press("Tab");
   check(await page.evaluate(()=>document.activeElement?.hasAttribute("data-sponsored-link")),label+" keyboard focus order");
   const filename=label+".png";
   await banner.screenshot({path:path.join(out,filename)});
   report.screenshots.push({file:filename,language:lang,theme,width,metrics});
  }finally{await page.close();}
 }
}finally{
 if(browser)await browser.close();
 if(server)await new Promise(resolve=>server.close(resolve));
 if(vite)await vite.close();
 await fs.rm(tmp,{recursive:true,force:true});
 await fs.writeFile(path.join(out,"report.json"),JSON.stringify(report,null,2));
 console.log("Sponsored test-only audit:",JSON.stringify({rawGuides:report.rawGuides.length,screenshots:report.screenshots.length,failures:report.failures}));
}
if(report.failures.length)throw Error("Sponsored acceptance checks failed");
