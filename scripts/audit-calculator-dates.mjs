import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SITE_URL, INDEXABLE_SITE_ROUTES } from "./site-routes.mjs";
import { calculatorPageModified } from "../src/config/calculatorPageDates.mjs";

function schemaDates(html) {
  return [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .flatMap(m => {const data=JSON.parse(m[1]);return data["@graph"]||[data];})
    .filter(node=>node["@type"]==="WebApplication" && node.dateModified)
    .map(node=>node.dateModified);
}
export function verifyCalculatorDates({route,html,sitemap,expected=calculatorPageModified(route)}) {
  const visible=[...html.matchAll(/<time\b[^>]*data-page-modified=["']true["'][^>]*>/gi)].map(m=>m[0].match(/\bdatetime=["']([^"']+)["']/i)?.[1]);
  const schemas=schemaDates(html);
  const url=SITE_URL+route;
  const block=[...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m=>m[0].includes("<loc>"+url+"</loc>"))?.[0];
  if(!block)throw Error(route+": absent from sitemap");
  const sitemapDates=[...block.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1]);
  for(const [label,values] of [["visible",visible],["JSON-LD",schemas],["sitemap",sitemapDates]]) {
    if(expected?values.length!==1||values[0]!==expected:values.length!==0)throw Error(route+": "+label+" modification date mismatch: "+JSON.stringify(values));
  }
  // A scoped calculation review may predate a later reference-figure check.
  // Do not manufacture a new review date to force those independent dates into order.
  const plain=html.replace(/<[^>]*>/g," ").replace(/\s+/g," ");
  if(/(?:2027 limit|RRSP dollar ceilings|plafond 2027)\s+verified|plafond 2027 vérifié/i.test(plain)&&expected&&expected<"2026-12-10")throw Error(route+": page modification predates the scoped 2027 source verification");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const dist=path.resolve("dist");
  const sitemap=fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8");
  for(const {route,group} of INDEXABLE_SITE_ROUTES.filter(r=>r.group==="tools"||r.route.startsWith("/fr/outils/calculateur-"))){
    const html=fs.readFileSync(path.join(dist,route.slice(1),"index.html"),"utf8");
    verifyCalculatorDates({route,html,sitemap});
  }
  console.log("PASS calculator modification dates: visible, WebApplication JSON-LD and sitemap");
}
