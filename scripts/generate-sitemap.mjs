import fs from "node:fs/promises";
import path from "node:path";
import { INDEXABLE_SITE_ROUTES, SITE_URL } from "./site-routes.mjs";
import { getLanguageAlternates } from "../src/config/localizedRoutes.mjs";

// Google uses lastmod only if it reflects substantive changes to individual pages.
// Build-system file mtimes change during deploys, so they are NOT content update dates.
// Omit lastmod unless a real page-level modification date has been verified.
// Use the same locale registry as the HTML head; never reference excluded routes.
export function generateSitemapXml(routes, siteOrigin = SITE_URL) {
  const urls = new Set();
  const dates = new Map();
  for (const entry of routes) {
    const route = entry?.route;
    if (typeof route !== "string" || !/^\/(?:[a-z0-9-]+\/?)*$/.test(route)) {
      throw new Error("Invalid sitemap route");
    }
    const clean = route === "/" ? "/" : route.replace(/\/+$/, "");
    const url = `${siteOrigin}${clean}`;
    urls.add(url);
    if (entry.lastModified !== undefined) {
      const value = entry.lastModified;
      const date = new Date(value);
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0,10) !== value) {
        throw new Error("Invalid sitemap lastModified for " + clean);
      }
      if (dates.has(url) && dates.get(url) !== value) throw new Error("Conflicting sitemap lastModified for " + clean);
      dates.set(url, value);
    }
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...[...urls].map(url => {
      const route = new URL(url).pathname;
      const alternates = getLanguageAlternates(route).map(({ language, href }) => ({
        language,
        href: siteOrigin + new URL(href).pathname,
      }));
      const completePair = alternates.length > 0 && alternates.every(({ href }) => urls.has(href));
      const links = completePair ? alternates.map(({ language, href }) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${href}"/>`) : [];
      return ["  <url>", `    <loc>${url}</loc>`, ...(dates.has(url) ? [`    <lastmod>${dates.get(url)}</lastmod>`] : []), ...links, "  </url>"].join("\n");
    }),
    '</urlset>',
    '',
  ].join("\n");
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const outputPath = path.join(process.cwd(), "public", "sitemap.xml");
  fs.writeFile(outputPath, generateSitemapXml(INDEXABLE_SITE_ROUTES), "utf8")
    .then(() => console.log(`Generated sitemap with ${INDEXABLE_SITE_ROUTES.length} canonical URLs at ${outputPath}`))
    .catch(err => {console.error(err);process.exitCode=1;});
}
