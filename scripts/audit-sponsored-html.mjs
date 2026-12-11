import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import { APPROVED_OFFER, SPONSORED_BANNER_ENABLED, SPONSORED_GUIDES, approvedOfferIsValid } from "../src/config/sponsoredOffers.mjs";

export function auditSponsoredHtml(html, route, enabled, approvedHref) {
  const errors = [];
  const banners = [...html.matchAll(/<section\b[^>]*\bdata-sponsored-banner="true"[^>]*>[\s\S]*?<\/section>/gi)];
  const anchors = [...html.matchAll(/<a\b[^>]*>/gi)].map(m => ({ tag:m[0], index:m.index }));
  const paid = anchors.filter(({tag}) => {
    const rel = tag.match(/\brel=["']([^"']*)["']/i)?.[1] || "";
    const href = (tag.match(/\bhref=["']([^"']*)["']/i)?.[1] || "").replace(/&amp;/g,"&");
    return rel.split(/\s+/).includes("sponsored") || /\bdata-sponsored-link=/i.test(tag) ||
      (!!approvedHref && href === approvedHref) ||
      (/^https?:\/\//i.test(href) && /(?:[?&](?:referral(?:_code)?|affiliate(?:_id)?|aff_id|ref|irclickid|clickid)=|\/(?:invite|referral)\/)/i.test(href));
  });
  if (/If verified paid referral partnerships are added|where the site earns referral fees|Some links on this page may become affiliate links|We may earn a referral bonus if you|R8F7ZW/i.test(html)) errors.push("Legacy commercial copy or referral code");
  if (!enabled && (banners.length || paid.length)) errors.push("Paid markup while flag OFF");
  if (enabled && SPONSORED_GUIDES.includes(route) && banners.length !== 1) errors.push("Approved guide does not contain exactly one banner");
  if (banners.length > 1) errors.push("More than one banner");
  if ((banners.length || paid.length) && !SPONSORED_GUIDES.includes(route)) errors.push("Paid markup outside allowlist");
  for (const {tag,index} of paid) {
    const banner = banners.find(m=>index>=m.index && index<m.index+m[0].length);
    if (!banner) {errors.push("Paid link outside sponsored banner");continue;}
    const relative = index-banner.index;
    const prefix=banner[0].slice(0,relative);
    if (!/<h3\b[^>]*>\s*(Sponsored|Commandité)\s*<\/h3>/i.test(prefix) ||
        !/<p\b[^>]*data-sponsored-disclosure="true"[^>]*>\s*[^<\s][\s\S]*?<\/p>/i.test(prefix) ||
        !/href="\/affiliate-disclosure(?:#fr)?"/i.test(prefix)) errors.push("Missing label or preceding disclosure/policy link");
    if (!/\brel="sponsored nofollow noopener"/.test(tag) || !/\btarget="_blank"/.test(tag)) errors.push("Paid link attributes invalid");
    const href=(tag.match(/\bhref="([^"]*)"/)?.[1]||"").replace(/&amp;/g,"&");
    if (!approvedHref || href!==approvedHref) errors.push("Unapproved affiliate destination");
  }
  if (banners.length!==paid.length) errors.push("Banner/paid link count differs");
  return errors;
}

async function walk(dir) {
  const result=[];
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())result.push(...await walk(full));
    else if(entry.name.endsWith(".html"))result.push(full);
  }
  return result;
}
export async function auditDist(dir="dist") {
  if (SPONSORED_BANNER_ENABLED && !approvedOfferIsValid(APPROVED_OFFER)) throw Error("Flag ON without complete owner-approved data");
  const files=await walk(dir);
  if (!files.length) throw Error("No prerendered HTML found");
  const errors=[];
  const foundRoutes=new Set();
  for(const file of files){
    const route="/"+path.relative(dir,file).replaceAll(path.sep,"/").replace(/(?:^|\/)index\.html$/,"").replace(/\.html$/,"");
    foundRoutes.add(route);
    const html=await fs.readFile(file,"utf8");
    for(const error of auditSponsoredHtml(html,route,SPONSORED_BANNER_ENABLED,APPROVED_OFFER.affiliateUrl))errors.push({route,error});
  }
  for(const route of SPONSORED_GUIDES)if(!foundRoutes.has(route))errors.push({route,error:"Expected guide missing from prerendered HTML"});
  console.log("Sponsored HTML audit:",files.length,"files; flag",SPONSORED_BANNER_ENABLED?"ON":"OFF","; failures",errors.length);
  if(errors.length)throw Error(JSON.stringify(errors,null,2));
}
if(process.argv[1] && path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url)))await auditDist(process.argv[2]);
