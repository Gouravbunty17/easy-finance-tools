import React from "react";
import { useLocation } from "react-router-dom";
import { resolveSponsoredOffer } from "../config/sponsoredOffers.mjs";
import { trackAffiliateClick } from "../lib/analytics";

// Pure view used by isolated test fixtures; production never passes overrides.
export function SponsoredBannerView({ enabled, offer, pathname, language }) {
  const model = resolveSponsoredOffer({ enabled, offer, pathname, language });
  if (!model) return null;
  return (
    <section data-sponsored-banner="true" aria-label={model.heading}
      className="mt-6 min-w-0 rounded-2xl border border-slate-300 bg-slate-50 p-4 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
      <h3 className="text-base font-bold">{model.heading}</h3>
      <p data-sponsored-disclosure="true" className="mt-2 break-words text-sm leading-6">{model.disclosure}</p>
      <p className="mt-2 text-sm"><a href={model.policyHref} className="font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2">{model.policy}</a></p>
      {model.creative && <img src={model.creative.src} alt={model.creative.alt} width={model.creative.width} height={model.creative.height} className="mt-4 h-auto max-w-full" />}
      <a data-sponsored-link="true" href={model.href} target="_blank" rel="sponsored nofollow noopener"
        onClick={() => trackAffiliateClick(model.partnerName, model.href, { surface: "sponsored_banner", language: language === "fr" ? "fr" : "en" })}
        className="mt-4 inline-flex min-h-11 min-w-0 max-w-full items-center break-words rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:bg-white dark:text-slate-950">{model.linkText}</a>
    </section>
  );
}

export default function SponsoredBanner() {
  const { pathname } = useLocation();
  return <SponsoredBannerView pathname={pathname} language={pathname.startsWith("/fr/") ? "fr" : "en"} />;
}
