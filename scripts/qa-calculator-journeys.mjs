import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import puppeteer from "puppeteer-core";

const DIST = path.resolve(process.cwd(), "dist");
const HOST = "127.0.0.1", PORT = 4189;
const BASE = "http://" + HOST + ":" + PORT;
const OUT = path.resolve(process.cwd(), "reports/browser-qa");
const embedHeaders = JSON.parse(fsSync.readFileSync(path.resolve(process.cwd(), "vercel.json"),"utf8")).headers.find(rule=>rule.source==="/embed/(.*)").headers;
const TYPES = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
const CASES = [
  {slug:"dividend-tax",path:"/tools/dividend-tax-calculator",input:"#dividend-tax-eligible",value:"10000",result:"#dividend-tax-results"},
  {slug:"tfsa-rrsp-comparison",path:"/tools/tfsa-vs-rrsp-calculator",input:"#compare-budget",value:"2500",result:"#tfsa-rrsp-results"},
  {slug:"tfsa",path:"/tools/tfsa-calculator",input:"#tfsa-planned-annual-contribution",value:"1500",result:"#tfsa-quick-results",advanced:"More tax-context options",advancedField:"#tfsa-province"},
  {slug:"rrsp",path:"/tools/rrsp-calculator",input:"#rrsp-planned-annual-contribution",value:"1500",result:"#rrsp-quick-results",advanced:"Retirement projections",advancedField:"#rrsp-current-rrsp-balance"},
  {slug:"mortgage",path:"/tools/mortgage-calculator",input:"#mortgage-home-price",value:"450000",result:"#mortgage-quick-results",advanced:"More payment options",advancedField:"#mortgage-payment-frequency"},
  {slug:"french-mortgage",path:"/fr/outils/calculateur-hypothecaire",input:"#fr-home-price",value:"450000",result:"#fr-mortgage-results"},
  {slug:"french-tax",path:"/fr/outils/calculateur-impot-revenu",input:"#fr-tax-income",value:"112000",result:"#fr-tax-results"},
  {slug:"french-tfsa-room",path:"/fr/outils/calculateur-droits-celi",input:"#fr-tfsa-birth",value:"1995",result:"#fr-tfsa-results"},
  {slug:"french-rrsp",path:"/fr/outils/calculateur-reer",input:"#fr-rrsp-planned",value:"1500",result:"#fr-rrsp-results"},
  {slug:"french-fhsa",path:"/fr/outils/calculateur-celiapp",input:"#fr-fhsa-planned",value:"1500",result:"#fr-fhsa-results"},
  {slug:"fhsa",path:"/tools/fhsa-calculator",input:"#fhsa-planned-annual-contribution",value:"1500",result:"#fhsa-quick-results"},
  {slug:"income-tax",path:"/tools/income-tax-calculator",input:'input[type="number"]',value:"112000",result:"#income-tax-quick-results",advanced:"Published 2026 / 2027 limits",advancedField:"#tax-year-reference"}
];
async function sendFile(req,res) {
  try {
    const url = new URL(req.url || "/", BASE);
    const requested = decodeURIComponent(url.pathname);
    const absolute = path.resolve(DIST, "." + requested);
    if (!absolute.startsWith(DIST + path.sep) && absolute !== DIST) {res.writeHead(403);res.end();return;}
    let file = requested==="/embed/calculator"?absolute+".html":absolute;
    try {if ((await fs.stat(file)).isDirectory()) file=path.join(file,"index.html");}
    catch {file=path.join(DIST,"index.html");}
    const body=await fs.readFile(file);
    const headers={"content-type":TYPES[path.extname(file)]||"application/octet-stream"};
    if(requested.startsWith("/embed/"))for(const h of embedHeaders)headers[h.key]=h.value;
    res.writeHead(200,headers);
    res.end(body);
  } catch(err) {res.writeHead(500);res.end(err.message);}
}
function chromePath(){
  for(const candidate of [process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].filter(Boolean)){
    if(fsSync.existsSync(candidate))return candidate;
  }
  throw new Error("Chrome not found; supply CHROME_PATH.");
}
async function fill(page,selector,value){
  // Keep the selected input in the visible center of the viewport so the sticky
  // site header cannot intercept Puppeteer's synthetic click.
  await page.$eval(selector,el=>el.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"}));
  const hit=await page.$eval(selector,el=>{
    const r=el.getBoundingClientRect();
    const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return top===el || el.contains(top);
  });
  if(!hit)throw new Error("Input remains covered after scrolling to center: "+selector);
  await page.click(selector,{clickCount:3});
  await page.keyboard.press("Backspace");
  const state=await page.evaluate(sel=>({
    url:location.pathname,exists:Boolean(document.querySelector(sel)),
    focused:document.activeElement?.id||document.activeElement?.tagName||"none",
    root:document.querySelector("#root")?.textContent?.slice(0,180)||"",
  }),selector);
  if(!state.exists)throw new Error("Input disappeared after clearing: "+selector+"; "+JSON.stringify(state));
  await page.keyboard.type(value,{delay:15});
  await page.$eval(selector,el=>el.blur());
}
async function visit(browser,scenario,device){
  const page=await browser.newPage();
  const issues=[];
  page.on("pageerror",error=>issues.push(error.message));
  try {
    const mobile=device==="mobile";
    await page.setViewport({width:mobile?390:1280,height:mobile?844:850,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
    await page.setRequestInterception(true);
    page.on("request",req=>{
      if(req.url().startsWith(BASE) || req.url().startsWith("data:") || req.url().startsWith("blob:"))req.continue();
      else req.abort();
    });
    await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light");});
    await page.goto(BASE+scenario.path,{waitUntil:"domcontentloaded",timeout:30000});
    await page.waitForSelector(scenario.result,{timeout:30000});
    await page.waitForSelector(scenario.input,{timeout:15000});
    await new Promise(resolve=>setTimeout(resolve,500));
    const before=await page.$eval(scenario.result,el=>el.textContent);
    const metrics=await page.evaluate((input,result)=>{
      const a=document.querySelector(input)?.getBoundingClientRect();
      const b=document.querySelector(result)?.getBoundingClientRect();
      return {inputTop:a?.top,resultLeft:b?.left,inputLeft:a?.left,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)};
    },scenario.input,scenario.result);
    await page.screenshot({path:path.join(OUT,scenario.slug+"-"+device+"-initial.png"),captureBeyondViewport:false});
    if(metrics.overflow>8)throw new Error("Horizontal overflow: "+metrics.overflow+"px");
    if(mobile && metrics.inputTop>844)throw new Error("Primary input below the first 844px mobile viewport: "+metrics.inputTop+"px");
    if(!mobile && metrics.resultLeft <= metrics.inputLeft)throw new Error("Desktop result panel should be to the right of input panel");
    if(scenario.advanced){
      const summary=await page.$$("summary");
      let selected=null;
      for(const element of summary){
        const txt=await page.evaluate(el=>el.textContent,element);
        if(txt.includes(scenario.advanced)){selected=element;break;}
      }
      if(!selected)throw new Error("Advanced options missing");
      await selected.click();
      const visible=await page.$eval(scenario.advancedField,el=>el.getBoundingClientRect().height>0);
      if(!visible)throw new Error("Advanced option did not open");
    }
    try {await fill(page,scenario.input,scenario.value);}
    catch(err){throw new Error(err.message+"; uncaught errors: "+issues.join(" | "),{cause:err});}
    await page.waitForFunction((selector,prev)=>{
      const el=document.querySelector(selector);return Boolean(el&&el.textContent!==prev);
    },{timeout:10000},scenario.result,before);
    await page.screenshot({path:path.join(OUT,scenario.slug+"-"+device+".png"),captureBeyondViewport:false});
    if(issues.length)throw new Error("Uncaught browser errors: "+issues.slice(0,3).join("; "));
    console.log("PASS "+scenario.slug+" "+device+": input at "+Math.round(metrics.inputTop)+"px, live results, advanced options, no horizontal overflow");
  } finally {await page.close();}
}
async function verifyTaxYearSwitch(browser,route,result,selector='select[aria-label="Calculation year"]',quebecLabels=["QPP","QPIP"]){
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));

  try{
    await page.setViewport({width:1280,height:850});
    await page.setRequestInterception(true);
    page.on("request",req=>{
      if(req.url().startsWith(BASE)||req.url().startsWith("data:")||req.url().startsWith("blob:"))req.continue();
      else req.abort();
    });
    await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light");});
    await page.goto(BASE+route,{waitUntil:"domcontentloaded",timeout:30000});
    await page.waitForSelector(selector);
    await page.waitForSelector(result);
    await new Promise(resolve=>setTimeout(resolve,500));
    const before=await page.$eval(result,el=>el.textContent);
    await page.select(selector,"2027");
    await page.waitForFunction((sel,previous)=>document.querySelector(sel)?.textContent!==previous,{timeout:10000},result,before);
    const provinceSelector='select:has(option[value="QC"])';
    const originalProvince=await page.$eval(provinceSelector,el=>el.value);
    const previewBefore=await page.$eval(result,el=>el.textContent);
    const enabled=await page.$eval(provinceSelector,el=>!el.querySelector('option[value="QC"]').disabled);
    if(!enabled)throw new Error("Quebec must be enabled for 2027 employees");
    await page.select(provinceSelector,"QC");
    await page.waitForFunction((sel,previous,labels)=>{
      const value=document.querySelector(sel)?.textContent||"";
      return value!==previous&&labels.every(label=>value.includes(label));
    },{timeout:10000},result,previewBefore,quebecLabels);
    const qc2027=await page.$eval(result,el=>el.textContent);
    // Verify Quebec is retained when the year is changed in both directions.
    await page.select(selector,"2026");
    await page.waitForFunction((sel,previous)=>document.querySelector(sel)?.textContent!==previous,{timeout:10000},result,qc2027);
    if(await page.$eval(provinceSelector,el=>el.value)!=="QC")throw Error("Quebec selection lost switching to 2026");
    if(await page.$eval(selector,el=>el.querySelector('option[value="2027"]').disabled))throw Error("2027 disabled for Quebec");
    await page.select(selector,"2027");
    await page.waitForFunction((sel,previous)=>document.querySelector(sel)?.textContent===previous,{timeout:10000},result,qc2027);
    if(await page.$eval(provinceSelector,el=>el.value)!=="QC")throw Error("Quebec selection lost switching to 2027");
    await page.screenshot({path:path.join(OUT,route.split("/").at(-1)+"-quebec-2027.png"),captureBeyondViewport:false});
    await page.select(provinceSelector,originalProvince);
    await page.select(selector,"2026");
    await page.waitForFunction((sel,previous)=>document.querySelector(sel)?.textContent===previous,{timeout:10000},result,before);
    if(errors.length)throw new Error(errors.join("; "));
    console.log("PASS "+route+": selected year recalculates Quebec employee results in both directions");
  }finally{await page.close();}
}
async function verifyWidgetFrames(browser){
 const partner=createServer((_req,res)=>{
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end('<!doctype html><html><body><iframe id="partner-frame" title="Financial widget" width="320" height="860" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" src="'+BASE+'/embed/calculator?tool=mortgage&lang=en&credit=1"></iframe></body></html>');
 });
 await new Promise((resolve,reject)=>{partner.once("error",reject);partner.listen(0,HOST,resolve);});
 const origin="http://"+HOST+":"+partner.address().port;
 const page=await browser.newPage();
 const errors=[],external=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(!r.url().startsWith(BASE)&&!r.url().startsWith(origin)&&!r.url().startsWith("data:"))external.push(r.url());});
 try{
  await page.setViewport({width:390,height:900});
  await page.goto(origin,{waitUntil:"networkidle0"});
  let frame=await (await page.$("#partner-frame")).contentFrame();
  if(!frame)throw new Error("Partner frame blocked");
  await frame.waitForSelector("#embed-results");
  const original=await frame.$eval("#embed-results",el=>el.textContent);
  const input=await frame.$('input[type="number"]');
  await input.click({clickCount:3});
  await page.keyboard.press("Backspace");
  await page.keyboard.type("450000");
  await frame.waitForFunction(previous=>document.querySelector("#embed-results").textContent!==previous,{},original);
  const overflow=await frame.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+2);
  if(overflow)throw new Error("Embed horizontal overflow at 320px");
  if(!await frame.$('a[rel~="nofollow"]'))throw new Error("Optional attribution link absent");
  await page.$eval("#partner-frame",(el,src)=>el.src=src,BASE+"/embed/calculator?tool=tfsa&lang=fr&credit=0");
  await page.waitForFunction(()=>document.querySelector("#partner-frame").src.includes("tool=tfsa"));
  await new Promise(resolve=>setTimeout(resolve,500));
  frame=await (await page.$("#partner-frame")).contentFrame();
  await frame.waitForSelector("#embed-results");
  await frame.waitForFunction(()=>document.documentElement.lang==="fr-CA");
  if(await frame.$('footer a'))throw new Error("Optional attribution could not be removed");
  const before=await frame.$eval("#embed-results",el=>el.textContent);
  await frame.select("select","2027");
  await frame.waitForFunction(previous=>document.querySelector("#embed-results").textContent!==previous,{},before);
  if(external.length)throw new Error("External requests from widget: "+external.join(", "));
  if(errors.length)throw new Error("Widget browser errors: "+errors.join("; "));
  console.log("PASS: isolated cross-origin mortgage and French CELI widgets, responsive width, live results, optional attribution and no third-party requests.");
 }finally{await page.close();await new Promise(resolve=>partner.close(resolve));}
}
async function verifyMortgageEligibility(browser){
 const page=await browser.newPage();
 try{
  await page.setViewport({width:1280,height:850});
  await page.setRequestInterception(true);
  page.on("request",r=>{if(r.url().startsWith(BASE)||r.url().startsWith("data:")||r.url().startsWith("blob:"))r.continue();else r.abort();});
  await page.evaluateOnNewDocument(()=>{window.__EFT_PRERENDERING__=true;localStorage.setItem("theme","light");});
  await page.goto(BASE+"/tools/mortgage-calculator",{waitUntil:"domcontentloaded"});
  await page.waitForSelector("#mortgage-quick-results");
  await new Promise(resolve=>setTimeout(resolve,500));
  await fill(page,"#mortgage-home-price","500000");
  await fill(page,"#mortgage-down-payment","50000");
  await page.select("#mortgage-amortization","30");
  await page.waitForSelector("#mortgage-quick-results [role=alert]");
  if(await page.$("#mortgage-in-depth"))throw Error("Invalid mortgage still shows detailed results");
  await page.$eval("#mortgage-30-year-eligibility",el=>el.scrollIntoView({block:"center"}));
  await page.click("#mortgage-30-year-eligibility");
  await page.waitForSelector("#mortgage-in-depth");
  const text=await page.$eval("#mortgage-quick-results",el=>el.textContent);
  if(!text.includes("464,850"))throw Error("Insured 30-year balance must include 0.20-point surcharge: "+text);
  await fill(page,"#mortgage-down-payment","24999");
  await page.waitForSelector("#mortgage-quick-results [role=alert]");
  if(await page.$("#mortgage-in-depth"))throw Error("Insufficient down payment still shows detailed results");
  await fill(page,"#mortgage-down-payment","100000");
  await page.waitForSelector("#mortgage-in-depth");
  console.log("PASS: mortgage insured 30-year eligibility, surcharge and invalid deposit checks.");
 }finally{await page.close();}
}
async function verifyConversionEvents(browser){
 const page=await browser.newPage();
 try{
  await page.setViewport({width:1280,height:850});
  await page.setRequestInterception(true);
  page.on("request",r=>{
   if(r.url()===BASE+"/api/contact"){r.respond({status:200,contentType:"application/json",body:'{"ok":true}'});return;}
   if(r.url().startsWith(BASE)||r.url().startsWith("data:")||r.url().startsWith("blob:"))r.continue();else r.abort();
  });
  await page.evaluateOnNewDocument(()=>{
   window.__EFT_PRERENDERING__=true;
   Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{if(window.__rejectCopy)throw Error("mock rejected");}}});
  });
  const events=()=>page.evaluate(()=>window.dataLayer.filter(x=>x[0]==="event").map(x=>({name:x[1],params:x[2]})));
  await page.goto(BASE+"/embed-calculators",{waitUntil:"domcontentloaded"});
  await page.waitForSelector("#embed-code");
  await new Promise(r=>setTimeout(r,500));
  await page.select("#embed-tool","tfsa");await page.select("#embed-language","fr");
  const button=await page.waitForFunction(()=>[...document.querySelectorAll("button")].find(e=>e.textContent==="Copy embed code"));
  const el=button.asElement();await el.click();
  await page.waitForFunction(()=>window.dataLayer.some(x=>x[0]==="event"&&x[1]==="embed_code_copy"));
  const copied=(await events()).filter(e=>e.name==="embed_code_copy");
  if(copied.length!==1||copied[0].params.language!=="fr"||copied[0].params.tool_name!=="tfsa_room_calculator")throw Error("Unexpected copy event");
  await page.evaluate(()=>{window.__rejectCopy=true;});await el.click();
  await new Promise(r=>setTimeout(r,100));
  if((await events()).filter(e=>e.name==="embed_code_copy").length!==1)throw Error("Rejected copy counted");
  await page.goto(BASE+"/contact",{waitUntil:"domcontentloaded"});
  await page.waitForSelector("#contact-topic");
  await new Promise(r=>setTimeout(r,500));
  await fill(page,'input[placeholder="John Smith"]',"QA Test");
  await fill(page,'input[placeholder="john@example.com"]',"qa@example.com");
  await page.select("#contact-topic","partner");
  await fill(page,"form textarea","Synthetic browser QA message");
  await page.click('form button[type="submit"]');
  await page.waitForFunction(()=>window.dataLayer.some(x=>x[0]==="event"&&x[1]==="partner_inquiry"));
  const accepted=(await events()).filter(e=>["partner_inquiry","contact_submit_success"].includes(e.name));
  if(accepted.length!==2||accepted.some(e=>e.params.inquiry_type!=="partner"))throw Error("Unexpected contact conversion");
  if(/qa@example|QA Test|Synthetic browser QA message/.test(JSON.stringify(accepted)))throw Error("Contact PII in telemetry");
  console.log("PASS: successful copy, rejected copy, mocked accepted partner form and privacy-limited conversion payloads.");
 }finally{await page.close();}
}
async function main(){
  await fs.mkdir(OUT,{recursive:true});
  const server=createServer(sendFile);
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(PORT,HOST,resolve);});
  let browser;
  try {
    browser=await puppeteer.launch({executablePath:chromePath(),args:["--no-sandbox","--disable-setuid-sandbox"],headless:true});
    for(const scenario of CASES){
      await visit(browser,scenario,"mobile");
      await visit(browser,scenario,"desktop");
    }
    await verifyTaxYearSwitch(browser,"/tools/income-tax-calculator","#income-tax-quick-results");
    await verifyTaxYearSwitch(browser,"/tools/net-pay-calculator","#calculator-results");
    await verifyTaxYearSwitch(browser,"/fr/outils/calculateur-impot-revenu","#fr-tax-results","#fr-tax-year",["RRQ","RQAP"]);
    await verifyMortgageEligibility(browser);
    await verifyWidgetFrames(browser);
    await verifyConversionEvents(browser);
    console.log("PASS: calculator journeys and tax-year switch checks; screenshots saved for CI artifact.");
  } finally {
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
}
main().catch(err=>{console.error(err);process.exitCode=1;});
