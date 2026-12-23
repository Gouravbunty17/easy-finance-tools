import React from "react";
import { Link } from "react-router-dom";
import SEO from "../../components/SEO";
import BlogHero from "../../components/BlogHero";
import TrackedLink from "../../components/TrackedLink";
import MethodologyPanel from "../../components/MethodologyPanel";
import TLDRBox from "../../components/TLDRBox";
import FAQSchema from "../../components/FAQSchema";
import ArticleSchema from "../../components/ArticleSchema";

import { getIncomeTaxRules } from "../../lib/annualIncomeTax.mjs";
const federal2027 = getIncomeTaxRules(2027, "ON").federal;
const quebec2027 = getIncomeTaxRules(2027, "QC").provincial;
const money = n => `${n.toLocaleString("en-CA")}`;

const FAQS = [
  { q: "What are the 2027 federal tax brackets?", a: "The CRA January 2027 payroll guide lists 14% up to $60,044; 20.5% up to $120,088; 26% up to $186,157; 29% up to $265,203; and 33% above that. The maximum federal basic personal amount is $16,879 and the minimum is $15,214. Some announced measures in the guide may be subject to enactment." },
  {
    q: "When does the 2026 tax year end?",
    a: "The 2026 tax year runs from January 1 to December 31, 2026. Your 2026 return is filed in spring 2027, with a standard deadline of April 30, 2027 for most individuals. Self-employed individuals have until June 15, 2027 to file, but any balance owing is still due April 30.",
  },
  {
    q: "What is the basic personal amount for 2026?",
    a: "The maximum federal basic personal amount for 2026 is $16,452. At the 14% lowest federal rate, the maximum credit from that amount is approximately $2,303. The BPA gradually falls to $14,829 at higher net incomes. It is a non-refundable credit, not a taxable-income deduction.",
  },
  {
    q: "How do I find my actual marginal tax rate in Canada?",
    a: "Your marginal rate depends on your province of residence and your total taxable income. You can use the income tax calculator on EasyFinanceTools to estimate your combined marginal rate based on province and income inputs, or find province-specific tables on your provincial revenue authority's website.",
  },
  {
    q: "Is there a way to reduce my taxable income in Canada?",
    a: "Yes. The most common deductions include RRSP contributions, union dues, childcare expenses, moving expenses for employment purposes, and the home office deduction for eligible workers. RRSP contributions are the most powerful tool for most Canadians — they reduce taxable income dollar for dollar at your marginal rate.",
  },
  {
    q: "What are the 2026 Canadian federal income tax brackets?",
    a: "The 2026 federal brackets are: 14% up to $58,523; 20.5% on $58,523–$117,045; 26% on $117,045–$181,440; 29% on $181,440–$258,482; and 33% above $258,482. Each rate applies only to the income within that bracket, not your entire income.",
  },
];

const federalBrackets = [
  { range: "$0 – $58,523", rate: "14%", on: "First $58,523" },
  { range: "$58,523 – $117,045", rate: "20.5%", on: "Next $58,522" },
  { range: "$117,045 – $181,440", rate: "26%", on: "Next $64,395" },
  { range: "$181,440 – $258,482", rate: "29%", on: "Next $77,042" },
  { range: "Over $258,482", rate: "33%", on: "Amounts above $258,482" },
];

const provincialTopRates = [
  { province: "Ontario", topRate: "13.16%", combined: "53.53%" },
  { province: "British Columbia", topRate: "20.5%", combined: "53.5%" },
  { province: "Alberta", topRate: "15%", combined: "48%" },
  { province: "Quebec", topRate: "25.75%", combined: "53.31%" },
  { province: "Manitoba", topRate: "17.4%", combined: "50.4%" },
  { province: "Saskatchewan", topRate: "14.5%", combined: "47.5%" },
  { province: "Nova Scotia", topRate: "21%", combined: "54%" },
  { province: "New Brunswick", topRate: "19.5%", combined: "52.5%" },
  { province: "Prince Edward Island", topRate: "20%", combined: "53%" },
  { province: "Newfoundland and Labrador", topRate: "21.8%", combined: "54.8%" },
];

const workedExample = [
  { bracket: "First $58,523", rate: "14%", tax: "$8,193" },
  { bracket: "Next $41,477 ($100K – $58,523)", rate: "20.5%", tax: "$8,503" },
  { bracket: "Gross federal tax, before credits", rate: "", tax: "$16,696" },
];

export default function CanadianTaxBrackets2026() {
  return (
    <div>
      <SEO
        title="Canadian Tax Brackets 2026 & 2027: Federal & Provincial Rates"
        description="2026 Canadian income tax brackets and published 2027 federal thresholds. Marginal vs effective rates, worked examples, and a free tax calculator."
        canonical="https://easyfinancetools.com/blog/canadian-tax-brackets-2026"
      />

      <ArticleSchema
        headline="Canadian Tax Brackets 2026 & 2027: Federal & Provincial Rates"
        description="2026 Canadian income tax brackets and published 2027 federal thresholds. Marginal vs effective rates, worked examples, and a free tax calculator."
        url="https://easyfinancetools.com/blog/canadian-tax-brackets-2026"
        datePublished="2026-03-29"
        dateModified="2026-12-23"
      />
      <FAQSchema faqs={FAQS} />

      <BlogHero
        icon="Tax"
        category="Tax | Income"
        title="Canadian Tax Brackets 2026 & 2027: Federal & Provincial Rates Explained"
        date="Updated December 23, 2026"
        readTime="10 min read"
        gradient="from-orange-500 to-red-600"
      />

      <section className="mx-auto max-w-3xl px-4 py-12">
        <TLDRBox
          headline="What are the Canadian tax brackets for 2026?"
          answer="Canada uses a progressive income tax system — each bracket rate applies only to income within that range. Federal rates run from 14% on the first $58,523 up to 33% on income over $258,482. Provincial tax is added on top. Your average income tax rate is usually lower than the top bracket rate; credits, premiums and benefit phaseouts can change effective marginal rates."
          points={[
            "2026 federal bottom bracket: 14% on income up to $58,523",
            "2026 federal top bracket: 33% on income over $258,482",
            "Combined top rates (federal + provincial) range from ~47.5% (SK) to ~54.8% (NL)",
            "RRSP contributions reduce taxable income at your marginal rate — the higher your bracket, the more valuable they are",
          ]}
        />
        <article className="prose prose-lg max-w-none prose-neutral dark:prose-invert">

          <p className="lead">
            Canada uses a graduated, progressive income tax system. That means you do not pay one flat rate on everything you earn — instead, your income is divided into brackets, and each bracket has its own rate. Understanding how this works helps you estimate your actual take-home pay, plan RRSP contributions, and avoid common misconceptions about raises or bonuses.
          </p>

          <h2>How Canadian income tax brackets work</h2>
          <p>
            Every Canadian taxpayer pays federal income tax using the same bracket structure, regardless of province. Provincial tax is calculated separately and added on top. The key insight is that your marginal rate — the rate on your next dollar of income — only applies to the portion of income that falls inside that bracket. Lower income earned in lower brackets is always taxed at the lower rate.
          </p>
          <p>
            For example, if you earn $100,000 in 2026, you do not pay 20.5% on the full amount. You pay 14% on the first $58,523, and then 20.5% only on the remaining $41,477 above that threshold. This is a fundamental point many Canadians misunderstand when thinking about pay raises or bonuses.
          </p>

          <h2>2027 federal income tax brackets — published preview</h2>
          <p>For planning income earned in 2027, the CRA January 2027 payroll guide publishes the following federal thresholds. Some announced measures in the guide remain subject to enactment. These are not the brackets for the 2026 tax return.</p>
          <div className="not-prose overflow-x-auto my-6">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
              <thead><tr><th className="p-3 text-left">2027 taxable income band</th><th className="p-3 text-left">Federal rate</th></tr></thead>
              <tbody>{federal2027.brackets.map(b=><tr key={b.min} className="border-t border-gray-200 dark:border-gray-700"><td className="p-3">{Number.isFinite(b.max)?money(b.min)+" – "+money(b.max):"Above "+money(b.min)}</td><td className="p-3">{(b.rate*100).toFixed(1)}%</td></tr>)}</tbody>
            </table>
          </div>
          <p>Federal basic personal amount: up to {money(federal2027.maxBpa)}, declining to {money(federal2027.minBpa)} for higher net incomes. Provincial rates differ. Choose 2027 preview in the <Link to="/tools/income-tax-calculator">income tax calculator</Link> for a simplified estimate, including Quebec employees.</p>
          <p>Source: <a href="https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html">CRA T4127, January 2027 edition</a>.</p>
          <h2>2027 Quebec provincial income tax brackets</h2>
          <p>Revenu Québec published indexed thresholds for 2027. These provincial rates apply progressively to Quebec taxable income, separate from federal tax.</p>
          <div className="not-prose overflow-x-auto my-6">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
              <thead><tr><th className="p-3 text-left">2027 Quebec taxable income band</th><th className="p-3 text-left">Provincial rate</th></tr></thead>
              <tbody>{quebec2027.brackets.map(b=><tr key={b.min} className="border-t border-gray-200 dark:border-gray-700"><td className="p-3">{Number.isFinite(b.max)?(b.min===0?"Up to $"+money(b.max):"Over $"+money(b.min)+" to $"+money(b.max)):"Over $"+money(b.min)}</td><td className="p-3">{+(b.rate*100).toFixed(2)}%</td></tr>)}</tbody>
            </table>
          </div>
          <p>Quebec basic personal amount: ${money(quebec2027.basicPersonal)}. The 2027 employee estimate includes QPP, QPIP, the worker deduction and federal abatement. It does not model every Quebec credit or self-employment rule.</p>
          <p>Source: <a href="https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/">Revenu Québec — principal changes for 2027</a>.</p>
          <h2>2026 federal income tax brackets</h2>
          <p>
            These brackets apply to your federal return filed in spring 2027 for income earned during the 2026 tax year. Bracket thresholds are indexed annually to inflation.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full overflow-hidden rounded-xl border border-gray-200 text-sm dark:border-gray-700">
              <thead className="bg-primary text-left text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Taxable Income Range</th>
                  <th className="px-4 py-3 font-semibold">Federal Tax Rate</th>
                  <th className="px-4 py-3 font-semibold">Applies To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {federalBrackets.map((item, index) => (
                  <tr key={item.range} className={index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800"}>
                    <td className="px-4 py-3 font-medium">{item.range}</td>
                    <td className="px-4 py-3 font-bold text-primary dark:text-accent">{item.rate}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{item.on}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p>
            These are federal rates only. Every province and territory adds its own tax on top, so your actual combined rate will be higher. Alberta is the lowest-taxed province overall; Nova Scotia and Quebec tend to have higher provincial rates.
          </p>

          <h2>Worked example: $100,000 income in 2026</h2>
          <p>
            Here is how the federal calculation breaks down for someone earning $100,000 in taxable income. This assumes $100,000 of taxable income before non-refundable credits. The federal basic personal amount is a tax credit, not a deduction from taxable income.
          </p>

          <div className="not-prose my-6 rounded-xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-900/20">
            <p className="mb-3 font-bold text-blue-800 dark:text-blue-300">Federal tax on $100,000 income (approximate)</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-blue-200 dark:border-blue-700">
                  <th className="py-2 text-left text-blue-700 dark:text-blue-400">Income Portion</th>
                  <th className="py-2 text-left text-blue-700 dark:text-blue-400">Rate</th>
                  <th className="py-2 text-left text-blue-700 dark:text-blue-400">Federal Tax</th>
                </tr>
              </thead>
              <tbody>
                {workedExample.map((row) => (
                  <tr key={row.bracket} className="border-b border-blue-100 dark:border-blue-800">
                    <td className="py-2 text-blue-900 dark:text-blue-200">{row.bracket}</td>
                    <td className="py-2 text-blue-900 dark:text-blue-200">{row.rate}</td>
                    <td className="py-2 font-semibold text-blue-900 dark:text-blue-200">{row.tax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-blue-700 dark:text-blue-400">
              Approximate figures only. CPP contributions, EI premiums, and provincial tax are additional. Use the calculator for a precise estimate.
            </p>
          </div>

          <p>
            The 2026 maximum federal basic personal amount of $16,452 produces an approximately $2,303 non-refundable credit at the 14% credit rate. That reduces the illustrated $16,696 gross federal tax to about $14,393, before other credits, provincial tax, CPP, or EI. The BPA phases down for higher net incomes.
          </p>

          <h2>Marginal rate vs effective rate — and why it matters</h2>
          <p>
            Your <strong>marginal rate</strong> is the rate applied to your last dollar of income — the top bracket you fall into. Your <strong>effective rate</strong> is your total tax bill divided by your total income.
          </p>
          <p>
            Someone earning $100,000 has a marginal federal rate of 20.5%, but their effective federal rate is considerably lower — around 14.4% after the maximum basic personal amount credit in this simplified example — because income is taxed progressively. The marginal rate tells you how much of a raise you actually keep. The effective rate tells you your average tax burden.
          </p>
          <p>
            This distinction matters enormously for RRSP planning. Every dollar contributed to an RRSP reduces taxable income at your <em>marginal</em> rate. If your marginal combined rate (federal + provincial) is 40%, a $10,000 RRSP contribution saves you approximately $4,000 in tax. That refund can then be reinvested in a TFSA, compounding the benefit.
          </p>

          <h2>Provincial income tax: an overview of top rates</h2>
          <p>
            Provincial rates vary significantly. The table below shows the top provincial marginal rate and approximate combined federal + provincial top rate in each province. These are not the rates most Canadians pay — the top combined rate kicks in at incomes above roughly $220,000 federally, with provincial thresholds varying. They are useful for understanding the highest possible marginal burden in each jurisdiction.
          </p>

          <div className="not-prose my-6 overflow-x-auto">
            <table className="w-full overflow-hidden rounded-xl border border-gray-200 text-sm dark:border-gray-700">
              <thead className="bg-gray-100 text-left dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Province</th>
                  <th className="px-4 py-3 font-semibold">Top Provincial Rate</th>
                  <th className="px-4 py-3 font-semibold">Approx. Top Combined Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {provincialTopRates.map((item, index) => (
                  <tr key={item.province} className={index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800"}>
                    <td className="px-4 py-3 font-medium">{item.province}</td>
                    <td className="px-4 py-3 text-primary dark:text-accent font-semibold">{item.topRate}</td>
                    <td className="px-4 py-3 font-bold">{item.combined}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-gray-500">Combined rates are approximate and rounded. Verify with CRA and your provincial tax authority for exact figures.</p>
          </div>

          <h2>CPP contributions, EI premiums, and your paycheque</h2>
          <p>
            Federal and provincial income tax are not the only deductions on a Canadian paycheque. Most employees also pay into the Canada Pension Plan (CPP) and Employment Insurance (EI). These are not income tax, but they reduce your take-home pay in similar ways.
          </p>
          <p>
            For 2026, CPP contributions use a $3,500 basic exemption and a $74,600 maximum pensionable earnings ceiling. The employee rate is 5.95% up to that ceiling, plus CPP2 of 4% on pensionable earnings between $74,600 and $85,000. Outside Quebec, EI premiums are 1.63% on insurable earnings up to $68,900; Quebec has its own EI rate and pension arrangements.
          </p>
          <p>
            These amounts are deductible or eligible for tax credits on your return, so their impact is partially offset, but they are important to factor in when estimating actual take-home pay from a salary.
          </p>

          <h2>How tax brackets interact with registered accounts</h2>
          <p>
            Understanding brackets unlocks smarter decisions about TFSA and RRSP contributions:
          </p>
          <ul>
            <li>
              <strong>RRSP contributions reduce taxable income at your marginal rate.</strong> If your combined marginal rate is 43%, contributing $15,000 to an RRSP generates a tax refund of approximately $6,450. The higher your bracket, the more valuable the RRSP deduction becomes.
            </li>
            <li>
              <strong>TFSA withdrawals are not taxable income.</strong> They do not push you into a higher bracket, do not affect income-tested benefits like the GST/HST credit or OAS, and do not trigger any withholding tax.
            </li>
            <li>
              <strong>RRSP withdrawals are fully taxable.</strong> Strategic planning involves contributing during high-income years and withdrawing in lower-income retirement years to stay in a lower bracket overall. This is the classic RRSP "bracket arbitrage."
            </li>
            <li>
              <strong>The general capital gains inclusion rate remains one-half.</strong> The proposed increase to two-thirds for certain gains was cancelled in March 2025. Capital gains rules can have exemptions and special cases, so verify the treatment of your particular disposition.
            </li>
            <li>
              <strong>Eligible dividends receive a dividend tax credit.</strong> This credit partially offsets provincial and federal tax on dividends paid by Canadian corporations, making dividend income more tax-efficient than interest income in non-registered accounts.
            </li>
          </ul>

          <h2>Common misconceptions about Canadian tax</h2>
          <p>
            <strong>"A raise will push me into a higher bracket and I'll earn less."</strong> This is false. Because Canada uses marginal taxation, only the income above the bracket threshold is taxed at the higher rate. A raise always increases your net pay — it just means a portion of the additional income is taxed at a higher rate.
          </p>
          <p>
            <strong>"My tax bracket is my tax rate."</strong> Also false. Your bracket is your marginal rate — the rate on your last dollar. Most of your income is taxed at lower rates in the brackets below. This is why effective rates are always lower than the stated bracket rate.
          </p>
          <p>
            <strong>"I should avoid contributing to the RRSP if I'm in a low bracket."</strong> Partially false. While the immediate deduction value is lower in a low bracket, RRSP growth is still tax-deferred. In some cases, saving deduction room for a higher-income year makes more sense, but not contributing at all loses compounding years.
          </p>

          <h2>Tax planning tips for 2026</h2>
          <ul>
            <li>Check your Notice of Assessment from CRA — it shows your available RRSP room carried forward.</li>
            <li><a href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html">CRA dollar ceilings</a>: $33,810 for 2026, $35,390 for 2027 (verified December 10, 2026), and $36,390 for 2028. Your individual deduction room can differ.</li>
            <li>The deadline for new RRSP contributions to deduct against 2026 income is March 1, 2027, subject to available deduction room. March 2, 2026 was the deadline for 2025. Report first-60-days contributions even if you defer the deduction.</li>
            <li>If you expect a materially higher income in 2026, consider saving RRSP room for a contribution next year when the deduction is worth more.</li>
            <li>Use the TFSA for savings and investments when your RRSP room is limited, when your income is lower, or when you value flexibility over the immediate deduction.</li>
            <li>Capital losses can offset capital gains, reducing your inclusion amount for the year.</li>
            <li>Pension income splitting between spouses can reduce the household tax burden when one partner earns significantly more.</li>
          </ul>

          <h2>Calculate your taxes for free</h2>
          <p>
            The fastest way to estimate your take-home pay, compare provinces, or test the impact of an RRSP contribution is to use the calculator. It applies 2026 federal brackets, provincial rates, CPP, and EI estimates to your inputs directly in your browser.
          </p>

          <div className="not-prose my-6 flex flex-wrap gap-3">
            <TrackedLink
              articleSlug="canadian-tax-brackets-2026"
              ctaLabel="income_tax_calculator_primary_cta"
              to="/tools/income-tax-calculator"
              className="inline-block rounded-xl bg-primary px-6 py-3 font-bold text-white transition hover:bg-secondary"
            >
              Open Income Tax Calculator →
            </TrackedLink>
            <TrackedLink
              articleSlug="canadian-tax-brackets-2026"
              ctaLabel="rrsp_calculator_secondary_cta"
              to="/tools/rrsp-calculator"
              className="inline-block rounded-xl border-2 border-primary px-6 py-3 font-bold text-primary transition hover:bg-primary hover:text-white"
            >
              RRSP Refund Estimator →
            </TrackedLink>
          </div>

          <h2>Frequently asked questions</h2>

          <h3>When does the 2026 tax year end?</h3>
          <p>
            The 2026 tax year runs from January 1 to December 31, 2026. Your 2026 return is filed in spring 2027, with a standard deadline of April 30, 2027 for most individuals. Self-employed individuals and their spouses have until June 15, 2027 to file, but any balance owing is still due April 30.
          </p>

          <h3>What is the basic personal amount for 2026?</h3>
          <p>
            The maximum federal basic personal amount (BPA) for 2026 is $16,452, producing a credit of about $2,303 at the 14% rate. It phases down to $14,829 at higher net incomes. Each province generally has a separate provincial BPA. The BPA is a non-refundable credit, not a deduction from taxable income.
          </p>

          <h3>How do I find my actual marginal rate?</h3>
          <p>
            Your marginal rate depends on your province of residence and your total taxable income. The income tax calculator on this site estimates your combined marginal rate based on province and income inputs. You can also find province-specific tax tables on your provincial revenue authority's website or use the CRA's published rates.
          </p>

          <h3>Is there a way to reduce my taxable income?</h3>
          <p>
            Yes. The most common deductions and credits include RRSP contributions, union and professional dues, childcare expenses, moving expenses for employment purposes, the home office expense deduction for eligible workers, and the Canada Workers Benefit for lower-income earners. Credits include the BPA, CPP/EI premium credits, the disability tax credit, and tuition credits, among others.
          </p>

          <MethodologyPanel
            title="How this page was prepared"
            summary="This article summarizes the 2026 Canadian federal income tax bracket structure and provides general guidance on how brackets interact with common financial decisions. It is educational and does not constitute tax advice."
            assumptions={[
              "Federal thresholds reflect CRA’s published 2026 and 2027 amounts; Quebec’s 2027 thresholds follow Revenu Québec.",
              "Provincial top rates are approximate and reflect 2025–2026 figures. Some provinces may have updated rates not yet reflected here.",
              "Worked examples simplify CPP, EI, and credit interactions for illustration only.",
              "The proposed two-thirds capital gains inclusion increase was cancelled in March 2025; the general inclusion rate remains one-half.",
            ]}
            sources={[
              { label: "CRA: 2026 federal and provincial brackets", href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html" },
              { label: "CRA: 2026 federal BPA calculation", href: "https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html" },
              { label: "Revenu Québec: 2027 brackets and payroll parameters", href: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/" },
              { label: "CRA: RRSP deduction limit", href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/contributing-a-rrsp-prpp/whats-your-rrsp-prpp-deduction-limit.html" },
            ]}
          />

          <div className="not-prose mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <strong>Disclaimer:</strong> This page is for educational purposes only. Tax laws change annually. Always verify your specific situation using CRA My Account, a tax professional, or the official CRA website before filing or making financial decisions.
            </p>
          </div>
        </article>

        <div className="mt-10 border-t pt-8 dark:border-gray-700">
          <h3 className="mb-4 text-lg font-bold text-primary dark:text-accent">Related Articles & Tools</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <TrackedLink articleSlug="canadian-tax-brackets-2026" ctaLabel="related_rrsp_deadline" to="/blog/rrsp-deadline-canada-2026" className="block rounded-lg bg-white p-4 shadow transition hover:shadow-md dark:bg-gray-800">
              <span className="text-sm text-gray-500">RRSP</span>
              <p className="mt-1 font-semibold text-primary dark:text-accent">RRSP Deadline 2026: Contribution Deadline & Limits</p>
            </TrackedLink>
            <TrackedLink articleSlug="canadian-tax-brackets-2026" ctaLabel="related_tfsa_vs_rrsp" to="/blog/tfsa-vs-rrsp-canada-2026" className="block rounded-lg bg-white p-4 shadow transition hover:shadow-md dark:bg-gray-800">
              <span className="text-sm text-gray-500">Planning</span>
              <p className="mt-1 font-semibold text-primary dark:text-accent">TFSA vs RRSP: Which Is Better in 2026?</p>
            </TrackedLink>
            <TrackedLink articleSlug="canadian-tax-brackets-2026" ctaLabel="related_capital_gains_tool" to="/tools/capital-gains-tax" className="block rounded-lg bg-white p-4 shadow transition hover:shadow-md dark:bg-gray-800">
              <span className="text-sm text-gray-500">Tool</span>
              <p className="mt-1 font-semibold text-primary dark:text-accent">Capital Gains Tax Calculator</p>
            </TrackedLink>
            <TrackedLink articleSlug="canadian-tax-brackets-2026" ctaLabel="related_net_pay_tool" to="/tools/net-pay-calculator" className="block rounded-lg bg-white p-4 shadow transition hover:shadow-md dark:bg-gray-800">
              <span className="text-sm text-gray-500">Tool</span>
              <p className="mt-1 font-semibold text-primary dark:text-accent">Pay Stub Calculator — Estimate Take-Home Pay</p>
            </TrackedLink>
          </div>
        </div>

        <Link to="/blog" className="mt-8 inline-block font-semibold text-primary hover:underline dark:text-accent">
          ← Back to Blog
        </Link>
      </section>
    </div>
  );
}
