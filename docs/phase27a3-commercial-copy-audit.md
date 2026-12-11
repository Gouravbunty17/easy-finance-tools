# Phase 27A.3 — commercial copy audit (owner policy unconfirmed)

The site’s publication state is separate from contractual status. All four owner inputs remain unresolved. No active/inactive agreement or compensation entitlement is inferred. Actual policy review date remains unset. Changes below are source changes, pending CI. Legacy referral code values are redacted.

## src/pages/Home.jsx

Before:
~~~text
That independence is the point: the site does not earn a commission merely because one registered account is presented as more suitable than another. But it also means users should treat every calculator and guide as a framework to verify, not a final answer. Where the site earns referral fees, those relationships are clearly disclosed and should not change the account or strategy conclusions presented.
~~~
After:
~~~text
Account selection and strategy conclusions must not depend on compensation. Users should treat every calculator and guide as a framework to verify, not a final answer.
~~~

## src/pages/Home.jsx

Before:
~~~text
title="Editorial independence and future partnerships"
~~~
After:
~~~text
title="Editorial standards and commercial disclosures"
~~~

## src/pages/Home.jsx

Before:
~~~text
body="If verified paid referral partnerships are added, links will be clearly disclosed. No paid referral offer is currently featured here; educational tool ordering and assumptions do not depend on commissions."
~~~
After:
~~~text
body={PUBLICATION_NOTICE.en}
~~~

## src/pages/About.jsx

Before:
~~~text
The site may use contextual advertising and clearly disclosed referral relationships, but those relationships do not change calculator formulas, source selection, or educational conclusions.
~~~
After:
~~~text
Calculator formulas, source selection and educational conclusions must not depend on compensation. {PUBLICATION_NOTICE.en} <Link to="/affiliate-disclosure" className="underline">Affiliate disclosure</Link>.
~~~

## src/pages/Disclaimer.jsx

Before:
~~~text
Some pages may include referral or affiliate links. We may earn a commission or bonus if you use those links, but that does not change the educational content, formulas, or stated limitations. Read the
~~~
After:
~~~text
{PUBLICATION_NOTICE.en} Compensation must not change educational content, formulas or stated limitations. Read the
~~~

## src/pages/Terms.jsx

Before:
~~~text
Some pages may include ads, affiliate links, referral links, or partner placements. Any material relationship should be disclosed clearly on the relevant page before a recommendation appears.
~~~
After:
~~~text
External provider terms apply on external sites. Any paid offer requires a clear disclosure before its link. Calculator results and editorial order must not depend on compensation.
~~~

## src/pages/EditorialStandards.jsx

Before:
~~~text
If a page includes referral links, affiliate links, or sponsor relationships, the disclosure should appear on that page in plain language before the recommendation area.
~~~
After:
~~~text
Paid offers require documented approval and a plain-language disclosure before the link, after the educational content. Calculator pages do not display paid offers.
~~~

## src/pages/EditorialStandards.jsx

Before:
~~~text
Affiliate independence is required. Referral compensation cannot decide calculator formulas, methodology notes, source selection, or whether risks and limitations are shown.
~~~
After:
~~~text
Editorial decisions must not depend on compensation. Calculator formulas, methodology notes, source selection, risks and limitations remain governed by educational evidence.
~~~

## src/pages/Methodology.jsx

Before:
~~~text
Product or referral links, when present, come after education and do not influence calculator formulas, source selection, risk language, or result interpretation. A useful calculator should give the same output whether or not a referral relationship exists.
~~~
After:
~~~text
Paid offers are restricted to approved guide next-step areas after education. Calculator formulas, source selection, risk language and result interpretation must not depend on compensation.
~~~

## src/pages/PrivacyPolicy.jsx

Before:
~~~text
<h2>4. Third-party services we use</h2>
~~~
After:
~~~text
<h2>4. Third-party services we use</h2>
        <p>Sponsored banner links do not load partner scripts, pixels or cookies on this site. The destination provider’s privacy policy applies after you follow an external link. Read the <Link to="/affiliate-disclosure" className="underline">Affiliate disclosure</Link>.</p>
~~~

## src/pages/AffiliateDisclosure.jsx

Before:
~~~text
        <p>
          EasyFinanceTools is an independent Canadian finance education website. Some pages may include referral links,
          promo-code boxes, or sponsored-style links to financial platforms. If you click one of those links or use a
          referral code, we may earn compensation at no extra cost to you.
        </p>
        <p>
          Current referral relationships may include Wealthsimple links or the Wealthsimple referral code [legacy code redacted]. Wealthsimple can change its promotions, eligibility rules, fees, and account terms, so verify details directly with the provider before opening or funding an account.
        </p>

        <h2>How affiliate relationships affect content</h2>
        <p>
          Affiliate relationships do not decide which calculators we build, how calculator math works, or whether a
          guide explains risks and tradeoffs. A product can be mentioned because it is relevant to a Canadian money
          decision, because readers commonly compare it, or because it fits the specific page context.
        </p>

        <h2>What we disclose on-page</h2>
        <p>
          When a page includes a referral callout, we aim to place a short disclosure near that callout. That disclosure
          should explain that compensation may be earned and that the relationship does not change the educational
          explanation, examples, or methodology on the page.
        </p>


~~~
After:
~~~text
        <p>{PUBLICATION_NOTICE.en}</p>
        <p>Commercial policy review date: {APPROVED_OFFER.policyReviewedOn || "Awaiting owner confirmation"}.</p>
        <h2>How we handle paid offers</h2>
        <p>Paid offers require documented approval, the supplied link and approved wording. A visible sponsorship label and disclosure must precede the link. Offers belong only after the main educational content in approved investing guides, never in calculator inputs or results.</p>
        <p>Compensation must not determine calculator formulas, source selection, account or provider rankings, risk explanations or editorial conclusions. Provider fees and account features should be checked independently.</p>


~~~

## src/pages/AffiliateDisclosure.jsx

Before:
~~~text
<p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Last updated: April 28, 2026</p>
~~~
After:
~~~text
<p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Commercial status awaiting owner confirmation</p>
~~~

## src/pages/AffiliateDisclosure.jsx

Before:
~~~text
      </div>
    </main>
~~~
After:
~~~text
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
~~~

## src/components/AffiliateDisclosureBox.jsx

Before:
~~~text
body = "Some pages may include referral links. A referral relationship should never change the calculator assumptions, educational examples, source references, or order of decision-making.",
~~~
After:
~~~text
body = PUBLICATION_NOTICE.en,
~~~

## src/components/Footer.jsx

Before:
~~~text
            <Link to="/privacy" hrefLang="en-CA" className="hover:text-white hover:underline">Confidentialité (anglais)</Link>
~~~
After:
~~~text
            <Link to="/privacy" hrefLang="en-CA" className="hover:text-white hover:underline">Confidentialité (anglais)</Link>
            <Link to="/affiliate-disclosure#fr" className="hover:text-white hover:underline">Divulgation des liens d’affiliation</Link>
~~~

## src/components/ActionableNextSteps.jsx

Before:
~~~text
import ReferralSection from './ReferralSection';
~~~
After:
~~~text
import SponsoredBanner from './SponsoredBanner';
~~~

## src/components/ActionableNextSteps.jsx

Before:
~~~text
  referral,

~~~
After:
~~~text

~~~

## src/components/ActionableNextSteps.jsx

Before:
~~~text
{referral ? <ReferralSection {...referral} /> : null}
~~~
After:
~~~text
<SponsoredBanner />
~~~
