import React from "react";
import { Link } from "react-router-dom";
import SEO from "../../components/SEO";
import BlogHero from "../../components/BlogHero";
import ArticleSchema from "../../components/ArticleSchema";
import FAQSchema from "../../components/FAQSchema";
import RelatedContent from "../../components/RelatedContent";
import ContributorReviewBox from "../../components/ContributorReviewBox";
import SourceVerificationBlock from "../../components/SourceVerificationBlock";
import { taxOfficialSources } from "../../config/officialSources";
import {CCB_2026_27,estimateStableCcb} from "../../lib/benefitReference.mjs";
const cad=n=>n.toLocaleString("en-CA",{style:"currency",currency:"CAD"});
const example=estimateStableCcb({under6:1,age6to17:0,afni:45000});

const PAGE_CANONICAL = "https://easyfinancetools.com/blog/canada-child-benefit-2026";
const FAQS = [
  {
    q: "Is the CCB taxable?",
    a: "No. The Canada Child Benefit is tax-free and is not included as income on your tax return.",
  },
  {
    q: "Does the CCB affect OAS or GIS?",
    a: "No. The CCB is not considered income for OAS clawback or GIS eligibility purposes.",
  },
  {
    q: "What happens when my child turns 18?",
    a: "The last eligible payment is generally for the month your child turns 18. CRA records are used to manage the age cutoff.",
  },
  {
    q: "What if I share custody?",
    a: "For shared custody, generally at least 40% of the time with each parent, each eligible parent receives half of their own full-custody entitlement based on their own AFNI.",
  },
];

export default function CanadaChildBenefit2026() {
  return (
    <div>
      <SEO
        title="Canada Child Benefit (CCB) 2026: Amounts, Dates & How to Apply"
        description="2026 Canada Child Benefit (CCB) guide: monthly amounts by income and child age, all 12 payment dates, eligibility, and how to maximize your CCB."
        canonical={PAGE_CANONICAL}
      />
      <ArticleSchema
        headline="Canada Child Benefit (CCB) 2026: Amounts, Dates & How to Apply"
        description="A Canadian guide to 2026 Canada Child Benefit amounts, payment dates, eligibility, income phaseouts, and CRA application options."
        url={PAGE_CANONICAL}
        datePublished="2026-04-02"
        dateModified="2026-12-08"
      />
      <FAQSchema faqs={FAQS} />

      <BlogHero
        icon="👶"
        category="Tax · Benefits"
        title="Canada Child Benefit (CCB) 2026 — Amounts, Dates & How to Apply"
        date="Updated December 8, 2026"
        readTime="8 min read"
        gradient="from-orange-500 to-red-600"
      />

      <section className="max-w-3xl mx-auto px-4 py-12">
        <article className="prose prose-lg prose-neutral dark:prose-invert max-w-none">

          <p className="lead">
            The Canada Child Benefit (CCB) is a tax-free monthly payment from the CRA for families with children under 18. For July 2026 through June 2027, eligible families can receive up to <strong>$8,157 per year</strong> per child under 6, and up to <strong>$6,883 per year</strong> per child aged 6–17. Here's everything you need to know.
          </p>

          <div className="not-prose my-6 grid gap-4">
            <ContributorReviewBox />
            <SourceVerificationBlock
              lastUpdated="December 8, 2026"
              sources={[
                { label: "CRA: Canada child benefit", href: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html" },
                { label: "CRA: Benefit payment dates", href: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/benefit-payment-dates.html" },
                { label: "CRA: CCB amounts and reduction rules", href: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4114/canada-child-benefit.html" },
                { label: "Government of Canada: 2026 and 2027 benefit dates", href: "https://www.canada.ca/en/services/benefits/calendar.html" },
                taxOfficialSources[0],
              ]}
              checked={["CCB amount and eligibility caveats", "Payment-date context", "Income and tax-planning links", "Educational disclaimer"]}
              limitations={["CRA My Account is the official source for a family's actual benefit amount.", "This guide does not calculate every custody, disability, newcomer, or shared-care situation."]}
            />
          </div>

          <h2>CCB Payment Amounts: July 2026 to June 2027</h2>
          <p>
            CCB amounts are based on your family's <strong>adjusted family net income (AFNI)</strong> and the <strong>age of your children</strong>. Here are the maximum annual and monthly amounts for July 2026 to June 2027, based on 2025 adjusted family net income:
          </p>

          <div className="not-prose overflow-x-auto my-6">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <thead className="bg-primary text-white text-left">
                <tr>
                  <th className="px-4 py-3">Child Age</th>
                  <th className="px-4 py-3">Max Annual Amount</th>
                  <th className="px-4 py-3">Max Monthly Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  ["Under 6 years old", cad(CCB_2026_27.under6), cad(CCB_2026_27.under6/12)],
                  ["6 to 17 years old", cad(CCB_2026_27.age6to17), cad(CCB_2026_27.age6to17/12)],
                ].map(([age, annual, monthly]) => (
                  <tr key={age} className="bg-white dark:bg-gray-900">
                    <td className="px-4 py-3 font-semibold">{age}</td>
                    <td className="px-4 py-3 font-bold text-primary dark:text-accent">{annual}</td>
                    <td className="px-4 py-3 font-bold text-green-800 dark:text-green-300">{monthly}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="not-prose bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-5 my-6">
            <p className="font-bold text-orange-800 dark:text-orange-300 mb-1">📌 Important: CCB Reduces with Income</p>
            <p className="text-sm text-orange-700 dark:text-orange-400">
              The maximum amounts above apply to families with <strong>adjusted family net income of $38,237 or less</strong>. Above this threshold, the CCB is gradually reduced. However, many middle-income families still receive a significant partial benefit — it's worth calculating your specific amount on the CRA website.
            </p>
          </div>

          <h2>How CCB Phases Out by Income</h2>
          <p>
            The reduction depends on the number of eligible children and AFNI. In the first band, apply the percentage only to income above $38,237. In the second band, add the fixed amount to the percentage of income above $82,847.
          </p>

          <div className="not-prose overflow-x-auto my-6">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <thead className="bg-gray-100 dark:bg-gray-800 text-left">
                <tr>
                  <th className="px-4 py-3">Number of Children</th>
                  <th className="px-4 py-3">Reduction on income above $38,237 through $82,847</th>
                  <th className="px-4 py-3">Total reduction above $82,847</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  ["1 child", "7%", "$3,123 + 3.2% of excess"],
                  ["2 children", "13.5%", "$6,022 + 5.7% of excess"],
                  ["3 children", "19%", "$8,476 + 8% of excess"],
                  ["4+ children", "23%", "$10,260 + 9.5% of excess"],
                ].map(([n, r1, r2]) => (
                  <tr key={n} className="bg-white dark:bg-gray-900">
                    <td className="px-4 py-3 font-semibold">{n}</td>
                    <td className="px-4 py-3">{r1}</td>
                    <td className="px-4 py-3">{r2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p>Worked CRA reference example: one child under 6, 2025 AFNI of $45,000, eligible throughout July 2026–June 2027: <strong>{cad(example.annual)} per year (approximately {cad(example.monthlyEquivalent)} per month)</strong>. Excludes provincial benefits and disability benefits. Actual payments may differ slightly due to rounding. If the monthly amount is below $20, CRA generally issues one lump sum instead of monthly payments.</p>
          <h2>2026 CCB Payment Dates</h2>
          <p>
            The CRA pays the CCB on or around the <strong>20th of each month</strong>. Here are all 12 payment dates for 2026. January–June amounts use 2024 income; July–December amounts use 2025 income. For 2027 dates, see the official Government of Canada benefits calendar:
          </p>

          <div className="not-prose grid grid-cols-2 sm:grid-cols-3 gap-3 my-6">
            {[
              ["January", "January 20, 2026"],
              ["February", "February 20, 2026"],
              ["March", "March 20, 2026"],
              ["April", "April 20, 2026"],
              ["May", "May 20, 2026"],
              ["June", "June 19, 2026"],
              ["July", "July 20, 2026"],
              ["August", "August 20, 2026"],
              ["September", "September 18, 2026"],
              ["October", "October 20, 2026"],
              ["November", "November 20, 2026"],
              ["December", "December 11, 2026"],
            ].map(([month, date]) => (
              <div key={month} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-3 text-center">
                <p className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase">{month}</p>
                <p className="font-semibold text-sm text-gray-800 dark:text-white mt-0.5">{date.replace(month + " ", "")}</p>
              </div>
            ))}
          </div>

          <p>
            CCB payments are usually direct deposited the same day. If you don't have direct deposit set up, cheques may take a few extra business days to arrive.
          </p>

          <h2>Who Is Eligible for the CCB?</h2>
          <p>To receive the Canada Child Benefit, you must:</p>
          <ul>
            <li>Live with a child under 18 who is in your care</li>
            <li>Be a <strong>Canadian resident</strong> for tax purposes</li>
            <li>You or your spouse/common-law partner must meet the applicable citizenship or immigration-status requirements, including the specific temporary-resident conditions</li>
            <li>File your tax return each year (both spouses/common-law partners must file)</li>
          </ul>

          <h2>How to Apply for the CCB</h2>
          <p>There are three ways to apply:</p>
          <ol>
            <li><strong>At the hospital</strong> — when your child is born, you can register through the Automated Benefits Application (ABA). Most hospitals in Canada participate.</li>
            <li><strong>Through CRA My Account</strong> — log in to your CRA account and apply online within the "Apply for child benefits" section</li>
            <li><strong>By mail</strong> — complete Form RC66 (Canada Child Benefits Application) and mail it to the CRA</li>
          </ol>

          <div className="not-prose bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5 my-4">
            <p className="font-bold text-blue-800 dark:text-blue-300 mb-1">✅ Set Up Direct Deposit</p>
            <p className="text-sm text-blue-700 dark:text-blue-400">
              Register for direct deposit through your CRA My Account or your online banking's "Direct Deposit" feature. Direct deposit avoids mail delays; the exact arrival time depends on your financial institution.
            </p>
          </div>

          <h2>How to Maximize Your CCB</h2>
          <p>
            Since the CCB is based on your <strong>previous year's</strong> adjusted family net income, reducing your net income can increase your benefit:
          </p>
          <ul>
            <li><strong>Maximize RRSP contributions</strong> — Eligible RRSP deductions reduce your net income, which can increase your CCB significantly. For a family with two eligible children, an eligible $10,000 deduction that reduces base-year AFNI from $80,000 to $70,000 increases CCB by $1,350 under the 2026–27 reduction schedule. A deduction claimed in 2026 does not alter the current 2025-base-year benefit.</li>
            <li><strong>Eligible FHSA deductions</strong> — also reduce net income</li>
            <li><strong>Childcare expense deductions</strong> — daycare, summer camps, and babysitting costs are deductible. Generally claimed by the lower-income spouse, subject to CRA exceptions.</li>
            <li><strong>Moving expenses</strong> — if you meet the qualifying moving-expense rules, the permitted deduction can reduce net income</li>
            <li><strong>Union dues and professional fees</strong> — these reduce net income</li>
            <li><strong>File on time</strong> — late tax returns delay your CCB payments</li>
          </ul>

          <h2>CCB and the Disability Tax Credit</h2>
          <p>
            If your child has a severe and prolonged disability and is approved for the Disability Tax Credit (DTC), you also receive the <strong>Child Disability Benefit (CDB)</strong>. For July 2026 through June 2027, the CDB adds up to <strong>$3,480/year</strong> ($290/month) on top of the regular CCB. The separate CDB reduction starts above $82,847 of AFNI: 3.2% of excess for one DTC-eligible child, or 5.7% for two or more.
          </p>

          <h2>Frequently Asked Questions</h2>

          <h3>Is the CCB taxable?</h3>
          <p>No — the Canada Child Benefit is completely tax-free. You don't include it as income on your tax return.</p>

          <h3>Does the CCB affect my OAS or GIS?</h3>
          <p>No — the CCB is not considered income for OAS clawback or GIS eligibility purposes.</p>

          <h3>What happens when my child turns 18?</h3>
          <p>The last eligible payment is generally for the month your child turns 18. Notify CRA of changes affecting eligibility.</p>

          <h3>What if I share custody?</h3>
          <p>For shared custody (at least 40% of the time with each parent), each parent generally receives 50% of the benefit they would receive if they had full custody, calculated using their own adjusted family net income.</p>

          <h2>Calculate Your Income Tax</h2>
          <p>See how RRSP contributions reduce your net income (and potentially increase your CCB):</p>
          <div className="not-prose flex flex-wrap gap-3 my-4">
            <Link to="/tools/income-tax-calculator" className="inline-block bg-primary text-white font-bold px-5 py-3 rounded-xl hover:bg-secondary transition text-sm">Income Tax Calculator →</Link>
            <Link to="/tools/rrsp-calculator" className="inline-block border-2 border-primary text-primary font-bold px-5 py-3 rounded-xl hover:bg-primary hover:text-white transition text-sm">RRSP Calculator →</Link>
          </div>

          <div className="not-prose bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mt-8">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <strong>Disclaimer:</strong> CCB amounts and dates are based on CRA information and may be subject to change. Always verify your specific benefit amounts through your CRA My Account. This article is for educational purposes only.
            </p>
          </div>
        </article>

        <RelatedContent
          className="mt-10"
          title="Related CCB and tax planning tools"
          intro="Use these next if family net income, RRSP deductions, or tax brackets could change the benefit estimate."
          items={[
            { type: "calculator", title: "Income Tax Calculator", href: "/tools/income-tax-calculator", body: "Estimate how income and deductions affect taxable income before checking CRA benefit amounts." },
            { type: "calculator", title: "RRSP Calculator", href: "/tools/rrsp-calculator", body: "Compare how RRSP deductions may affect taxable income and refund planning." },
            { type: "guide", title: "Canadian Tax Brackets 2026", href: "/blog/canadian-tax-brackets-2026", body: "Review the tax-bracket context behind income planning decisions." },
          ]}
          trackingContext="ccb_article_related_content"
        />
        <Link to="/blog" className="inline-block mt-8 text-primary dark:text-accent font-semibold hover:underline">← Back to Blog</Link>
      </section>
    </div>
  );
}
