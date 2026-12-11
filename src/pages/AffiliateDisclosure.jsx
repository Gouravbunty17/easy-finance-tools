import { PUBLICATION_NOTICE, APPROVED_OFFER } from "../config/sponsoredOffers.mjs";
import React from "react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";

export default function AffiliateDisclosure() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <SEO
        title="Affiliate Disclosure | EasyFinanceTools"
        description="Read how EasyFinanceTools handles referral links, affiliate relationships, editorial independence, and financial-tool recommendations."
        canonical="https://easyfinancetools.com/affiliate-disclosure"
      />

      <h1 className="text-4xl font-bold text-primary dark:text-accent">Affiliate Disclosure</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{APPROVED_OFFER.policyReviewedOn ? "Commercial policy reviewed: " + APPROVED_OFFER.policyReviewedOn : "Commercial status awaiting owner confirmation"}</p>

      <div className="prose prose-lg prose-neutral mt-10 max-w-none dark:prose-invert">
        <p>{PUBLICATION_NOTICE.en}</p>
        <p>Commercial policy review date: {APPROVED_OFFER.policyReviewedOn || "Awaiting owner confirmation"}.</p>
        <h2>How we handle paid offers</h2>
        <p>Paid offers require documented approval, the supplied link and approved wording. A visible sponsorship label and disclosure must precede the link. Offers belong only after the main educational content in approved investing guides, never in calculator inputs or results.</p>
        <p>Compensation must not determine calculator formulas, source selection, account or provider rankings, risk explanations or editorial conclusions. Provider fees and account features should be checked independently.</p>

        <h2>What you should verify before acting</h2>
        <p>
          Financial platforms can change fees, account features, promotions, eligibility rules, and terms. Always check
          the provider's current documents before opening an account, transferring money, buying an ETF, or making a tax
          decision. The calculators and articles on this site are educational tools, not personalized financial advice.
        </p>

        <h2>Editorial standards</h2>
        <p>
          Our editorial approach is explained in the{" "}
          <Link to="/editorial-standards" className="text-primary underline dark:text-secondary">
            Editorial Standards
          </Link>{" "}
          page. Calculator assumptions and update practices are explained in the{" "}
          <Link to="/methodology" className="text-primary underline dark:text-secondary">
            Methodology
          </Link>{" "}
          page.
        </p>

        <h2>Questions</h2>
        <p>
          If you see a page where a referral relationship is unclear, contact us through the{" "}
          <Link to="/contact" className="text-primary underline dark:text-secondary">
            Contact
          </Link>{" "}
          page so we can review it.
        </p>
        <section id="fr" lang="fr" className="mt-10 scroll-mt-24 border-t border-slate-300 pt-6 dark:border-slate-600">
          <h2>Divulgation des liens d’affiliation</h2>
          <p>{PUBLICATION_NOTICE.fr}</p>
          <p>Date de vérification de la politique commerciale : {APPROVED_OFFER.policyReviewedOn || "En attente de confirmation du propriétaire"}.</p>
          <p>Une offre commanditée exige une approbation documentée, le lien fourni et un libellé approuvé. L’étiquette et la divulgation précèdent le lien. Les offres ne peuvent figurer qu’après le contenu éducatif principal de guides approuvés, jamais dans les champs ou les résultats des calculateurs.</p>
          <p>La rémunération ne doit pas modifier les calculs, les sources, le classement des comptes ou des fournisseurs, les explications des risques ni les conclusions éditoriales. Vérifiez les frais et les conditions auprès du fournisseur.</p>
          <p><Link to="/contact" className="underline">Nous contacter</Link> (anglais).</p>
        </section>
      </div>
    </main>
  );
}
