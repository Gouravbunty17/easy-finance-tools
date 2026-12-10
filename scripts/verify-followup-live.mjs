import fs from "node:fs/promises";
const origin="https://easyfinancetools.com";
const checks=[];
async function get(route){const r=await fetch(origin+route,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(route+" HTTP "+r.status);return r.text();}
try{
 const sitemap=await get("/sitemap.xml"),html=await get("/tools/tfsa-calculator");
 const routes=["tfsa-contribution-room-calculator","tfsa-contribution-room-canada-2026","fhsa-calculator-canada-2026","rrsp-withdrawal-tax-calculator"];
 const blocks=sitemap.match(/<url>[\s\S]*?<\/url>/g)||[];
 for(const slug of routes){const block=blocks.find(x=>x.includes("<loc>"+origin+"/blog/"+slug+"</loc>"));checks.push({item:slug+" lastmod",pass:!!block?.includes("<lastmod>2026-12-06</lastmod>")});}
 const home=blocks.find(x=>x.includes("<loc>"+origin+"/</loc>"));
 for(const lang of ["en-CA","fr-CA","x-default"])checks.push({item:"homepage sitemap "+lang,pass:!!home?.includes('hreflang="'+lang+'"')});
 const desc="Estimate 2026 TFSA contribution room, withdrawals and tax-free growth. Preview 2027 using the published $7,500 limit, effective January 1, 2027.";
 checks.push({item:"TFSA meta description",pass:(html.match(/<meta\b[^>]*>/g)||[]).some(x=>x.includes('name="description"')&&x.includes(desc))});
 await fs.mkdir("reports/registered-followup",{recursive:true});
 await fs.writeFile("reports/registered-followup/live-merged-main.json",JSON.stringify(checks,null,2));
 console.log(JSON.stringify(checks,null,2));
 if(checks.some(x=>!x.pass))throw Error("Live site differs from merged main expectations");
}catch(e){console.error("Live check incomplete:",e.message);process.exitCode=1;}
