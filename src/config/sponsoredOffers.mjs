// Production publication is intentionally OFF. No environment override.
export const SPONSORED_BANNER_ENABLED = false;

// Fill only from the owner's documented approval, supplied links and exact copy.
// Changing the flag alone cannot activate an incomplete offer.
export const APPROVED_OFFER = Object.freeze({
  policyStatus: "none",
  approvedSince: null,
  policyReviewedOn: "2026-12-12",
  otherActivePartnerships: null,
  partnerName: null,
  affiliateUrl: null,
  policyCopy: { en: "Easy Finance Tools has no active paid partnerships. Any future paid offer will be clearly labelled before its link.", fr: "Easy Finance Tools n’a aucun partenariat rémunéré actif. Toute future offre rémunérée sera clairement signalée avant son lien." },
  disclosure: { en: null, fr: null },
  linkText: { en: null, fr: null },
  creative: null,
});

export const SPONSORED_GUIDES = Object.freeze([
  "/blog/how-to-start-investing-canada-2026",
  "/blog/tfsa-vs-rrsp-canada-2026",
  "/blog/fhsa-vs-rrsp-down-payment-canada-2026",
  "/blog/fhsa-calculator-canada-2026",
  "/blog/500-month-dividend-canada",
  "/blog/500-month-tfsa-income-canada",
  "/blog/tfsa-passive-income-canada-2026",
]);

const UNCONFIRMED_NOTICE = Object.freeze({
  en: "Sponsored offers and referral codes are not displayed while commercial details are being verified. This publication status does not establish whether a commercial agreement exists.",
  fr: "Les offres commanditées et les codes de parrainage ne sont pas affichés pendant la vérification des renseignements commerciaux. Cet état de publication ne confirme ni n’exclut l’existence d’une entente commerciale.",
});

export const BANNER_LABELS = Object.freeze({
  en: { heading: "Sponsored", policy: "Affiliate disclosure" },
  fr: { heading: "Commandité", policy: "Divulgation des liens d’affiliation" },
});

const nonempty = value => typeof value === "string" && value.trim().length > 0;
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;

export function approvedOfferIsValid(offer) {
  if (!offer || offer.policyStatus !== "active" || !validDate(offer.approvedSince) ||
      !validDate(offer.policyReviewedOn) || offer.approvedSince > offer.policyReviewedOn ||
      !Array.isArray(offer.otherActivePartnerships) || !nonempty(offer.partnerName)) return false;
  try {
    const url = new URL(offer.affiliateUrl);
    if (url.protocol !== "https:" || url.username || url.password) return false;
  } catch { return false; }
  if (!["en","fr"].every(lang => nonempty(offer.policyCopy?.[lang]) && nonempty(offer.disclosure?.[lang]) && nonempty(offer.linkText?.[lang]))) return false;
  // Only approved, local, dimensioned image assets; no remote creative scripts.
  if (offer.creative !== null) {
    const c = offer.creative;
    if (!c || !/^\/(?!\/)[A-Za-z0-9/_-]+\.(png|jpg|jpeg|webp|avif)$/i.test(c.src) ||
        !Number.isInteger(c.width) || !Number.isInteger(c.height) || c.width <= 0 || c.height <= 0 ||
        !["en","fr"].every(lang => nonempty(c.alt?.[lang]))) return false;
  }
  return true;
}

export function resolveSponsoredOffer({ enabled = SPONSORED_BANNER_ENABLED, offer = APPROVED_OFFER, pathname, language = "en" }) {
  if (enabled !== true || !SPONSORED_GUIDES.includes(pathname) || !approvedOfferIsValid(offer)) return null;
  const lang = language === "fr" ? "fr" : "en";
  return { ...BANNER_LABELS[lang], partnerName: offer.partnerName, href: offer.affiliateUrl,
    disclosure: offer.disclosure[lang], linkText: offer.linkText[lang],
    creative: offer.creative && { ...offer.creative, alt: offer.creative.alt[lang] },
    policyHref: "/affiliate-disclosure" + (lang === "fr" ? "#fr" : "") };
}

// An owner-confirmed status and date are distinct from the banner publication switch.
const hasReviewedPolicy = ["none","pending","active"].includes(APPROVED_OFFER.policyStatus) && validDate(APPROVED_OFFER.policyReviewedOn) && (APPROVED_OFFER.policyStatus === "none" || Array.isArray(APPROVED_OFFER.otherActivePartnerships)) && ["en","fr"].every(lang => nonempty(APPROVED_OFFER.policyCopy?.[lang]));
export const PUBLICATION_NOTICE = hasReviewedPolicy ? APPROVED_OFFER.policyCopy : UNCONFIRMED_NOTICE;
