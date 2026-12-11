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

## Legacy referral placements (disabled or removed)

### src/pages/blog/tfsa-vs-rrsp-canada-2026.jsx

Before:
~~~text

          referral={{
            label: 'Useful next step',
            title: 'Open a TFSA or RRSP with Wealthsimple only after the account choice is clear',
            description: 'If you already know which account should get the next contribution, a simple platform can be a reasonable next step. The account comparison still comes first.',
            code: '[legacy code redacted]',
            href: 'https://www.wealthsimple.com/en-ca',
            body: 'When this CTA makes sense',
            bullets: [
              'You already know whether the TFSA or RRSP should get the next dollar.',
              'You want a simple way to hold cash or ETFs in a registered account.',
              'You have already checked room, income context, and the role of the FHSA before opening anything.',
            ],
            disclosure: 'Use the referral code at signup | Keep comparing account features, fees, and product options before deciding',
            slug: 'tfsa',
          }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/blog/fhsa-vs-rrsp-down-payment-canada-2026.jsx

Before:
~~~text

          referral={{
            label: 'Useful next step',
            title: 'Open an FHSA with Wealthsimple only after the account choice is clear',
            description: 'If the FHSA still looks like the right first account after you compare it with RRSP and TFSA alternatives, a simple investing platform can be a reasonable next step.',
            code: '[legacy code redacted]',
            href: 'https://www.wealthsimple.com/en-ca',
            body: 'When this CTA makes sense',
            bullets: [
              'You already know the FHSA should get the next contribution.',
              'You want a simple way to hold cash or ETFs inside the account.',
              'You have already checked room, eligibility, and the purchase timeline before opening the account.',
            ],
            disclosure: 'Use the referral code at signup | Keep comparing account features, fees, and product options before deciding',
            slug: 'fhsa',
          }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/blog/fhsa-calculator-canada-2026.jsx

Before:
~~~text

          referral={{
            placement: 'fhsa_master_guide',
            badge: 'Useful next step',
            title: 'Open an FHSA with Wealthsimple after the account decision is clear',
            highlight: 'FHSA',
            description: 'If the FHSA still looks like the right account after you compare it with TFSA and RRSP alternatives, opening a simple investing account can be a reasonable next step.',
            fitHeading: 'When this CTA makes sense',
            fitPoints: [
              'You already know the FHSA should get the next contribution.',
              'You want a simple way to hold cash, ETFs, or a conservative home-savings mix inside the account.',
              'You have already checked eligibility, room, and the home-purchase timeline before opening the account.',
            ],
            details: 'Use the referral code at signup | Keep comparing account features, fees, and product options before deciding',
            disclosure: 'Affiliate disclosure: We may earn a referral bonus if you sign up using this code. That does not change the account comparisons, examples, or rule explanations on this page.',
            buttonLabel: 'Review provider details',
          }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/blog/how-to-start-investing-canada-2026.jsx

Before:
~~~text

          referral={{
            placement: 'how_to_start_investing_canada_2026',
            badge: 'Useful next step',
            title: 'Open a simple investing account after the account choice is clear',
            highlight: 'investing account',
            description: 'If this guide helped you settle on a TFSA or RRSP path, a low-friction brokerage can be a reasonable next step after the strategy is decided.',
            fitHeading: 'When this CTA makes sense',
            fitPoints: [
              'You already know which account should come first.',
              'You want a simple way to buy and hold broad ETFs with recurring contributions.',
              'You have already compared TFSA, RRSP, and FHSA tradeoffs instead of opening an account blindly.',
            ],
            details: 'Use the referral code at signup | Keep comparing account features, fees, and product options before deciding',
            disclosure: 'Affiliate disclosure: We may earn a referral bonus if you sign up using this code. That does not change the beginner guidance, account comparisons, or educational framing on this page.',
            buttonLabel: 'Open an account with Wealthsimple',
          }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/tools/MortgageCalculator.jsx

Before:
~~~text

        referral={{
          placement: 'mortgage_tool_next_steps',
          badge: 'Optional next step',
          title: 'Compare account options after the affordability check',
          highlight: 'account options',
          description: 'If the purchase is not immediate, compare FHSA, TFSA, and cash options for the down payment before stretching for the home today.',
          details: 'Provider terms, promotions, eligibility, and fees can change. Verify details with the provider before opening or funding an account.',
          fitHeading: 'Why this may fit',
          fitPoints: [
            'Useful if you still need to grow the down payment before buying.',
            'Works better after a real savings plan, not as a reason to rush into an account.',
          ],
          buttonLabel: 'Review provider details',
        }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/tools/RRSPCalculator.jsx

Before:
~~~text

        referral={{
          placement: 'rrsp_decision_page',
          badge: 'Logical next step',
          title: 'Compare platform details after reviewing RRSP assumptions',
          highlight: 'RRSP',
          description: 'If the RRSP still looks like the right home for the next contribution, compare Canadian platform features only after deduction room, refund use, and withdrawal tradeoffs are clear.',
          fitHeading: 'Why this placement makes sense here',
          fitPoints: [
            'You have compared the RRSP against TFSA and FHSA alternatives for this contribution.',
            'You want to compare fees, account features, and available investment options.',
            'You have already checked deduction room and decided what the refund should do next.',
          ],
          details: 'Provider terms, promotions, eligibility, and fees can change. Verify details with the provider before opening or funding an account.',
          disclosure: 'Affiliate disclosure: We may earn a referral bonus if you use this code. That does not change the RRSP assumptions, refund discussion, or account-comparison guidance on this page.',
          buttonLabel: 'Review provider details',
        }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/tools/CompoundInterestCalculator.jsx

Before:
~~~text

        referral={{
          placement: "compound_interest_calculator_referral",
          badge: "Optional next step",
          title: "Compare platform details after the growth plan is clear",
          highlight: "platform details",
          description:
            "If the contribution plan looks realistic, compare account types, fees, and platform features before choosing where contributions will go.",
          fitHeading: "Why this may fit after the growth plan",
          fitPoints: [
            "You want to compare recurring contribution workflows and fees.",
            "Your plan is long-term investing, not frequent trading.",
            "You have already checked whether the TFSA or RRSP should be the account wrapper.",
          ],
          details: "Provider terms, promotions, eligibility, and fees can change. Verify details with the provider before opening or funding an account.",
          disclosure:
            "Affiliate disclosure: We may earn a referral bonus if you use this code. That does not change how we explain compounding, fee drag, or account comparisons.",
          buttonLabel: "Review provider details",
        }}
~~~
After:
~~~text
[removed; existing educational next-step links retained]
~~~

### src/pages/blog/500-month-dividend-canada.jsx

Before:
~~~text
import ReferralSection from '../../components/ReferralSection';
~~~
After:
~~~text
import SponsoredBanner from '../../components/SponsoredBanner';
~~~

### src/pages/blog/500-month-dividend-canada.jsx

Before:
~~~text
<div className="mt-8">
          <ReferralSection
            placement="500_month_dividend_article"
            badge="Useful next step"
            title="Open a simple account for your dividend ETF plan"
            highlight="dividend ETF plan"
            description="If the calculator and examples helped you settle on a realistic ETF income path, opening a low-friction investing account can be a reasonable next step after you compare the account type first."
            fitHeading="When this CTA makes sense"
            fitPoints={[
              'You already know the income target fits your overall investing plan.',
              'You have compared the TFSA, RRSP, and FHSA tradeoffs for the same cash.',
              'You want a simple place to buy and hold Canadian ETFs with recurring contributions.',
            ]}
            details="Use the referral code at signup | Compare account features and fees before deciding"
            disclosure="Affiliate disclosure: We may earn a referral bonus if you sign up using this code. That does not change the examples, assumptions, or internal links on this page."
            buttonLabel="Open an investing account with Wealthsimple"
          />
        </div>
~~~
After:
~~~text
<SponsoredBanner />
~~~

### src/pages/blog/500-month-tfsa-income-canada.jsx

Before:
~~~text
import ReferralSection from '../../components/ReferralSection';
~~~
After:
~~~text
import SponsoredBanner from '../../components/SponsoredBanner';
~~~

### src/pages/blog/500-month-tfsa-income-canada.jsx

Before:
~~~text
<div className="mt-8"><ReferralSection placement="500_month_tfsa_income_article" badge="Optional next step" title="Open an investing account only after the strategy makes sense" highlight="after the strategy makes sense" description="If you have checked your TFSA room and understand the difference between yield and total return, a simple investing account can help you buy ETFs and reinvest distributions." fitHeading="When this CTA makes sense" fitPoints={['You have verified your TFSA contribution room using your own records.', 'You understand that high yield can come with price risk or distribution risk.', 'You have run a calculator scenario before choosing an ETF or account contribution plan.']} details="Use the referral code at signup | Compare platform features and fees before deciding" disclosure="Affiliate disclosure: We may earn a referral bonus if you sign up using this code. That does not change the analysis, examples, or internal links in this article." buttonLabel="Open an investing account with Wealthsimple" /></div>
~~~
After:
~~~text
<SponsoredBanner />
~~~

### src/pages/blog/tfsa-passive-income-canada-2026.jsx

Before:
~~~text
import ReferralSection from '../../components/ReferralSection';
~~~
After:
~~~text
import SponsoredBanner from '../../components/SponsoredBanner';
~~~

### src/pages/blog/tfsa-passive-income-canada-2026.jsx

Before:
~~~text
<div className="mt-8">
          <ReferralSection
            placement="tfsa_passive_income_article"
            badge="Optional next step"
            title="Open a simple investing account only after you understand the strategy"
            highlight="after you understand the strategy"
            description="If you have confirmed your TFSA room and decided that an income strategy fits your goals, a low-friction investing account can help you buy ETFs and reinvest distributions."
            fitHeading="When this CTA makes sense"
            fitPoints={[
              'You understand the difference between yield and total return.',
              'You have checked your TFSA contribution room before depositing.',
              'You are comparing ETFs based on risk, fees, diversification, and income quality, not yield alone.',
            ]}
            details="Use the referral code at signup | Compare features and fees before deciding"
            disclosure="Affiliate disclosure: We may earn a referral bonus if you sign up using this code. That does not change the analysis or examples in this article."
            buttonLabel="Open an investing account with Wealthsimple"
          />
        </div>
~~~
After:
~~~text
<SponsoredBanner />
~~~

## Comparison-guide changes

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
import OutboundTrackedLink from "../../components/OutboundTrackedLink";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
const WEALTHSIMPLE_REFERRAL_URL = "https://www.wealthsimple.com/en-ca";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
<strong>Affiliate disclosure:</strong> Some links on this page may become affiliate links. We may earn a commission if you sign up through them, at no extra cost to you. Referral links do not decide the ranking order, and some pages on the site may recommend options that have no affiliate relationship at all.
~~~
After:
~~~text
<strong>Commercial disclosures:</strong> {PUBLICATION_NOTICE.en} Compare provider fees, account features and terms independently. <a href="/affiliate-disclosure" className="underline">Affiliate disclosure</a>.
~~~

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
<OutboundTrackedLink
              href={WEALTHSIMPLE_REFERRAL_URL}
              offerName="wealthsimple"
              trackingParams={{ placement: "best_tfsa_brokers", cta_label: "see_wealthsimple_bonus" }}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-secondary"
            >
              See Wealthsimple bonus
            </OutboundTrackedLink>
~~~
After:
~~~text
<a href="https://www.wealthsimple.com/en-ca" target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl border border-slate-400 px-5 py-3 text-sm font-bold underline">View Wealthsimple’s public website</a>
~~~

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
note="If affiliate links are added later, disclosure should stay visible near the top of the page and beside recommendation sections."
~~~
After:
~~~text
note="Provider rankings and comparisons must not depend on compensation. Check the current provider terms independently."
~~~

### src/pages/blog/best-tfsa-brokers-canada.jsx

Before:
~~~text
Bonus links are optional. If a provider fits your plan but has no promotion, the editorial ranking does not change.
~~~
After:
~~~text
Provider promotions do not determine editorial rankings.
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
import OutboundTrackedLink from "../../components/OutboundTrackedLink";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
const WEALTHSIMPLE_REFERRAL_URL = "https://www.wealthsimple.com/en-ca";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
<strong>Affiliate disclosure:</strong> Some links on this page may become affiliate links. We may earn a commission if you sign up through them, at no extra cost to you. Promotions do not determine the ranking order, and readers should still confirm the latest pricing, account features, and transfer rules directly with the provider.
~~~
After:
~~~text
<strong>Commercial disclosures:</strong> {PUBLICATION_NOTICE.en} Compare provider fees, account features and terms independently. <a href="/affiliate-disclosure" className="underline">Affiliate disclosure</a>.
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
<OutboundTrackedLink
              href={WEALTHSIMPLE_REFERRAL_URL}
              offerName="wealthsimple"
              trackingParams={{ placement: "best_rrsp_accounts", cta_label: "see_wealthsimple_bonus" }}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-secondary"
            >
              See Wealthsimple bonus
            </OutboundTrackedLink>
~~~
After:
~~~text
<a href="https://www.wealthsimple.com/en-ca" target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl border border-slate-400 px-5 py-3 text-sm font-bold underline">View Wealthsimple’s public website</a>
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
note="If affiliate links are added later, disclosure should remain visible near the top of the page and beside any recommendation modules."
~~~
After:
~~~text
note="Provider rankings and comparisons must not depend on compensation. Check the current provider terms independently."
~~~

### src/pages/blog/best-rrsp-accounts-canada.jsx

Before:
~~~text
Bonus links are optional. If a provider is the better fit for your RRSP plan but has no promotion, that does not lower its editorial standing.
~~~
After:
~~~text
Provider promotions do not determine editorial rankings.
~~~

### src/pages/blog/best-investing-apps-canada.jsx

Before:
~~~text
import OutboundTrackedLink from "../../components/OutboundTrackedLink";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-investing-apps-canada.jsx

Before:
~~~text
const WEALTHSIMPLE_REFERRAL_URL = "https://www.wealthsimple.com/en-ca";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-investing-apps-canada.jsx

Before:
~~~text
<strong>Affiliate disclosure:</strong> Some links on this page may become affiliate links. We may earn a commission if you sign up through them, at no extra cost to you. Always confirm the latest pricing, account details, and app features directly with the provider.
~~~
After:
~~~text
<strong>Commercial disclosures:</strong> {PUBLICATION_NOTICE.en} Compare provider fees, account features and terms independently. <a href="/affiliate-disclosure" className="underline">Affiliate disclosure</a>.
~~~

### src/pages/blog/best-investing-apps-canada.jsx

Before:
~~~text
<OutboundTrackedLink
              href={WEALTHSIMPLE_REFERRAL_URL}
              offerName="wealthsimple"
              trackingParams={{ placement: "best_investing_apps", cta_label: "see_wealthsimple_bonus" }}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-secondary"
            >
              See Wealthsimple bonus
            </OutboundTrackedLink>
~~~
After:
~~~text
<a href="https://www.wealthsimple.com/en-ca" target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl border border-slate-400 px-5 py-3 text-sm font-bold underline">View Wealthsimple’s public website</a>
~~~

### src/pages/blog/best-investing-apps-canada.jsx

Before:
~~~text
note="If affiliate links are added later, disclosure should remain visible near the top of the page and near recommendation areas."
~~~
After:
~~~text
note="Provider rankings and comparisons must not depend on compensation. Check the current provider terms independently."
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
import OutboundTrackedLink from "../../components/OutboundTrackedLink";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
const WEALTHSIMPLE_REFERRAL_URL = "https://www.wealthsimple.com/en-ca";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
<strong>Affiliate disclosure:</strong> Some links on this page may become affiliate links. We may earn a commission if you sign up through them, at no extra cost to you. Referral links do not determine the winner, and comparisons should still be checked against each provider&apos;s latest pricing and account terms.
~~~
After:
~~~text
<strong>Commercial disclosures:</strong> {PUBLICATION_NOTICE.en} Compare provider fees, account features and terms independently. <a href="/affiliate-disclosure" className="underline">Affiliate disclosure</a>.
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
<OutboundTrackedLink
              href={WEALTHSIMPLE_REFERRAL_URL}
              offerName="wealthsimple"
              trackingParams={{ placement: "wealthsimple_vs_questrade", cta_label: "see_wealthsimple_bonus" }}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-secondary"
            >
              See Wealthsimple bonus
            </OutboundTrackedLink>
~~~
After:
~~~text
<a href="https://www.wealthsimple.com/en-ca" target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl border border-slate-400 px-5 py-3 text-sm font-bold underline">View Wealthsimple’s public website</a>
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
note="If affiliate or referral links are added later, disclosures should remain visible above the main recommendation areas."
~~~
After:
~~~text
note="Provider rankings and comparisons must not depend on compensation. Check the current provider terms independently."
~~~

### src/pages/blog/wealthsimple-vs-questrade-canada.jsx

Before:
~~~text
Bonus links are optional. A referral offer does not turn the weaker fit into the stronger editorial pick.
~~~
After:
~~~text
Provider promotions do not determine editorial rankings.
~~~

### src/pages/blog/best-dividend-investing-platforms-canada.jsx

Before:
~~~text
import OutboundTrackedLink from "../../components/OutboundTrackedLink";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-dividend-investing-platforms-canada.jsx

Before:
~~~text
const WEALTHSIMPLE_REFERRAL_URL = "https://www.wealthsimple.com/en-ca";

~~~
After:
~~~text
[removed]
~~~

### src/pages/blog/best-dividend-investing-platforms-canada.jsx

Before:
~~~text
<strong>Affiliate disclosure:</strong> Some links on this page may become affiliate links. We may earn a commission if you sign up through them, at no extra cost to you. Always verify current fees, account features, and dividend-handling details with the provider before opening an account.
~~~
After:
~~~text
<strong>Commercial disclosures:</strong> {PUBLICATION_NOTICE.en} Compare provider fees, account features and terms independently. <a href="/affiliate-disclosure" className="underline">Affiliate disclosure</a>.
~~~

### src/pages/blog/best-dividend-investing-platforms-canada.jsx

Before:
~~~text
<OutboundTrackedLink
              href={WEALTHSIMPLE_REFERRAL_URL}
              offerName="wealthsimple"
              trackingParams={{ placement: "best_dividend_platforms", cta_label: "see_wealthsimple_bonus" }}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-secondary"
            >
              See Wealthsimple bonus
            </OutboundTrackedLink>
~~~
After:
~~~text
<a href="https://www.wealthsimple.com/en-ca" target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl border border-slate-400 px-5 py-3 text-sm font-bold underline">View Wealthsimple’s public website</a>
~~~

### src/pages/blog/best-dividend-investing-platforms-canada.jsx

Before:
~~~text
note="If affiliate links are added later, disclosure should remain visible near the top of the page and near recommendation areas."
~~~
After:
~~~text
note="Provider rankings and comparisons must not depend on compensation. Check the current provider terms independently."
~~~

Ordinary provider links and legitimate editorial brand comparisons remain. Privacy Commissioner and broker trading-commission references are not compensation statements about this site. Existing editorial standards about ranking neutrality and risk explanations remain unchanged where they assert requirements, not commercial status.

## Activation and verification

Production flag: `SPONSORED_BANNER_ENABLED = false` in `src/config/sponsoredOffers.mjs`. Owner inputs: status, approval date, other active paid partnerships, exact supplied link(s), approved EN/FR disclosure and policy text, descriptive EN/FR CTA and optional local approved creative with dimensions and bilingual alt text. All are unresolved. No real policy review date is asserted. A separate owner-reviewed PR must fill this data before switching the flag on; verify the supplied contract and link rules first. No environment switch or browser toggle exists. Test fixture uses only example.invalid and unmistakable test-only copy in an isolated checkout, never the production dist. French investing guides do not currently exist, so the French banner is tested as an isolated component, not placed on French calculators or legal pages. The current build audit checks paid anchors and explicit common tracking parameters, not arbitrary undisclosed commercial intent; future partners must be added to the owner-reviewed configuration and audit. No third-party tracking scripts or pixels are added. Existing analytics event contracts remain untouched; banner itself emits no custom tracking event.

Run `npm test`, `npm run build`, `npm run qa:sponsored` (Linux CI with Chrome), `npm run qa:browser`, `npm run audit:seo`, `npm run audit:site-quality`, and `npm run verify:canonical`. Test-only screenshot artifacts contain 16 combinations (4 widths × 2 languages × 2 themes), with English actual guide and French isolated fixture. The production dist remains flag OFF. Do not merge or mark ready until all checks complete and pass.

## Owner confirmation — December 12, 2026 (IST)

Owner selected policy A (no active paid partnerships). Approval date, supplied affiliate links, creative, required disclosure and individual other-partner details remain unconfirmed; these fields stay null. The bilingual policy now states no active paid partnerships and requires clear labelling before any future paid link. Review date records this owner confirmation, not partner approval. Banner stays OFF. Previous CI run 48856003406: 142/142 tests passed, both OFF and isolated ON builds audited 140 HTML files with zero failures; the screenshot audit failed overflow/count checks at English 320 and 768 widths in both themes. No assertion weakened; further investigation is required. Do not mark ready or merge.
