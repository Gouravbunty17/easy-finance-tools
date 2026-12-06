import React from "react";
import { Link } from "react-router-dom";
import { CalendarIcon, TagIcon } from "@heroicons/react/24/outline";
import SEO from "../../components/SEO";
import BlogHero from "../../components/BlogHero";
import TLDRBox from "../../components/TLDRBox";
import FAQSchema from "../../components/FAQSchema";
import ArticleSchema from "../../components/ArticleSchema";

import { PENSION_PAYMENT_DAYS, PENSION_MONTHS } from "../../lib/benefitReference.mjs";
const payments = PENSION_MONTHS.map((month,i)=>({month,date:`${month} ${PENSION_PAYMENT_DAYS[2026][i]}, 2026`,nextDate:`${month} ${PENSION_PAYMENT_DAYS[2027][i]}, 2027`}));

const FAQS = [
  {
    q: "When are OAS payments made in 2026?",
    a: "OAS payments in 2026 are made on the same monthly schedule as CPP, generally the published monthly Service Canada dates. If you receive OAS by direct deposit, funds usually arrive on the payment date issued by Service Canada.",
  },
  {
    q: "How much is OAS in 2026?",
    a: "For October–December 2026, the maximum monthly OAS pension is about $762.50 for ages 65 to 74 and about $838.75 for ages 75 and older. Amounts can change during the year because OAS is adjusted quarterly for inflation.",
  },
  {
    q: "What is the OAS clawback threshold in 2026?",
    a: "The OAS recovery tax begins once your net income rises above the annual clawback threshold, which is $95,323 for 2026 net world income (July 2027–June 2028 recovery period). The exact threshold and full elimination level should always be verified against current Service Canada and CRA guidance.",
  },
  {
    q: "Should I delay OAS to age 70?",
    a: "Delaying OAS can increase the monthly amount by 0.6% per month up to age 70, for a maximum 36% increase. It may make sense if you are healthy, still working, or trying to coordinate OAS with RRSP withdrawals and tax planning.",
  },
  {
    q: "Is OAS taxable income?",
    a: "Yes. OAS is taxable income in Canada. It can also be partially or fully clawed back if your net income is high enough, which is why retirees often plan OAS alongside CPP, RRSP, RRIF, and TFSA withdrawals.",
  },
];

export default function OASPaymentDates2026() {
  return (
    <div>
      <SEO
        title="OAS Payment Dates 2026 & 2027: Full Schedule, Amounts & Increases"
        description="Complete OAS payment dates for 2026 and 2027, current OAS amounts for ages 65–74 and 75+, the OAS clawback threshold, GIS amounts, and how to maximize your OAS."
        canonical="https://easyfinancetools.com/blog/oas-payment-dates-2026"
      />
      <ArticleSchema
        headline="OAS Payment Dates 2026 & 2027: Full Schedule, Amounts & Increases"
        description="See the OAS payment schedule for 2026 and 2027, current monthly amounts, GIS context, and the main clawback and deferral rules Canadians should know."
        url="https://easyfinancetools.com/blog/oas-payment-dates-2026"
        datePublished="2026-03-29"
        dateModified="2026-12-06"
      />
      <FAQSchema faqs={FAQS} />
      <BlogHero
        icon="🏛️"
        category="Retirement · OAS"
        title="OAS Payment Dates 2026 & 2027: Full Schedule, Amounts & Increases"
        date="Updated December 6, 2026"
        readTime="6 min read"
        gradient="from-purple-600 to-indigo-700"
      />
      <section className="max-w-3xl mx-auto px-4 py-12">
        <TLDRBox
          headline="What are the OAS payment dates for 2026 and 2027?"
          answer="OAS payments in 2026 and 2027 follow the same monthly schedule as CPP, usually landing on the published monthly Service Canada dates. In October–December 2026, the maximum monthly OAS pension is about $762.50 for ages 65 to 74 and about $838.75 for ages 75 and older, with quarterly inflation adjustments and possible clawback for higher-income seniors."
          points={[
            "OAS is paid monthly on the same schedule as CPP",
            "Ages 75+ receive the permanent 10% OAS increase",
            "OAS is taxable and can be clawed back at higher income levels",
            "Delaying OAS to 70 can increase the monthly amount by up to 36%",
          ]}
        />
        <article className="prose prose-lg prose-neutral dark:prose-invert max-w-none">
        <p>Reviewed December 6, 2026. Official sources: <a href="https://www.canada.ca/en/services/benefits/calendar.html">Service Canada payment calendar</a> and <a href="https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-october-december.html">CPP and OAS quarterly rate card</a>.</p>

        <h2>OAS Payment Dates 2026 and 2027 — Full Schedule</h2>
        <p>
          OAS payments are issued on the same schedule as CPP — the published monthly Service Canada dates. Direct deposit usually arrives faster; actual arrival can vary.
        </p>

        <div className="not-prose overflow-x-auto my-6">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
            <thead className="bg-primary text-white text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">2026 Payment Date</th>
                <th className="px-4 py-3 font-semibold">2027 Payment Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {payments.map((p, i) => (
                <tr key={p.month} className={i % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800"}>
                  <td className="px-4 py-3 font-medium">{p.month}</td>
                  <td className="px-4 py-3 text-primary dark:text-accent font-semibold">{p.date}</td>
                  <td className="px-4 py-3 font-semibold">{p.nextDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>OAS Monthly Amounts for 2026</h2>
        <p>
          OAS is adjusted quarterly for inflation (Consumer Price Index). Amounts for October–December 2026. The government has announced a 0.4% increase for January–March 2027; exact new maximum amounts are not yet displayed in the official quarterly table. Annualized values below are not actual annual totals:
        </p>

        <div className="not-prose overflow-x-auto my-6">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
            <thead className="bg-gray-100 dark:bg-gray-800 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Benefit</th>
                <th className="px-4 py-3 font-semibold">Maximum Monthly (Oct–Dec 2026)</th>
                <th className="px-4 py-3 font-semibold">Annualized at this quarter's rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {[
                ["OAS pension (ages 65–74)", "$762.50", "$9,150"],
                ["OAS pension (ages 75+, 10% increase)", "$838.75", "$10,065"],
                ["Guaranteed Income Supplement — Single", "$1,138.90", "$13,667"],
                ["GIS — Spouse/partner on OAS", "$685.56", "$8,227"],
                ["GIS — Spouse/partner not on OAS", "$1,138.90", "$13,667"],
                ["Allowance (ages 60–64)", "$1,448.06", "$17,377"],
                ["Allowance for the Survivor", "$1,726.18", "$20,714"],
              ].map(([type, monthly, annual]) => (
                <tr key={type} className="bg-white dark:bg-gray-900">
                  <td className="px-4 py-3 font-medium text-gray-700 dark:text-gray-300">{type}</td>
                  <td className="px-4 py-3 text-green-700 dark:text-green-400 font-semibold">{monthly}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{annual}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p>
          <strong>Note:</strong> GIS is income-tested and is reduced if you have other income. OAS pension amounts update every quarter (January, April, July, October) based on CPI.
        </p>

        <h2>The 75+ OAS Increase: Are You Eligible?</h2>
        <p>
          Since July 2022, Canadians aged 75 and older automatically receive a 10% permanent increase to their OAS pension — no application required. If you turned 75 on or after July 1, 2022, the increase applies to you.
        </p>
        <ul>
          <li>Ages 65–74: <strong>$762.50/month</strong> (Oct–Dec 2026)</li>
          <li>Ages 75+: <strong>$838.75/month</strong> — the 10% boost is automatic</li>
        </ul>

        <h2>OAS Clawback (Recovery Tax) 2026</h2>
        <p>
          If your net income exceeds the OAS clawback threshold, Service Canada reduces your OAS pension. For 2026:
        </p>

        <div className="not-prose bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-5 my-6">
          <p className="font-bold text-amber-800 dark:text-amber-300 mb-2">2026 OAS Clawback Thresholds</p>
          <ul className="text-sm text-amber-700 dark:text-amber-400 space-y-1 list-disc ml-4">
            <li><strong>Clawback begins:</strong> Net income above $95,323 for 2026 income; $93,454 for 2025 income (July 2026–June 2027 recovery period)</li>
            <li><strong>Full OAS eliminated:</strong> Net income $155,320 (ages 65–74) or $161,320 (75+) for 2026 income</li>
            <li><strong>Recovery rate:</strong> 15 cents clawed back per dollar of income above threshold</li>
            <li><strong>Reporting:</strong> Filed with your T1 tax return; repaid via monthly withholding or lump sum</li>
          </ul>
        </div>

        <h3>Strategies to Reduce the OAS Clawback</h3>
        <ul>
          <li><strong>Withdraw RRSP/RRIF before age 65</strong> — draw down your registered accounts before OAS starts to reduce future taxable income</li>
          <li><strong>Income split with a spouse</strong> — pension income splitting can shift income below the threshold</li>
          <li><strong>Delay OAS to age 70</strong> — you receive a 36% increase (0.6%/month × 60 months), but with higher income each month</li>
          <li><strong>Use TFSA income</strong> — TFSA withdrawals don't count as income for clawback purposes</li>
        </ul>

        <h2>Should You Delay OAS to Age 70?</h2>
        <p>
          You can defer OAS up to age 70 for a 0.6% increase per month of deferral. If you defer all 5 years (60 months), you receive 36% more per month:
        </p>
        <ul>
          <li>At 65: $762.50/month</li>
          <li>At 70: $1,037.00/month (36% more)</li>
          <li>Illustrative break-even age: about 83.9 (ignoring taxes, GIS, indexation and investment returns)</li>
        </ul>
        <p>
          Deferring makes sense if you're healthy, still working, and don't need the income immediately. It's especially powerful combined with RRSP drawdown in your early 60s to reduce future OAS clawback risk.
        </p>

        <h2>GIS: The Hidden Benefit</h2>
        <p>
          GIS is a non-taxable, income-tested benefit for eligible OAS recipients living in Canada. For Oct–Dec 2026, the annual income limit is $23,112 for a single person, $30,528 combined if both partners receive full OAS, $42,768 if a partner receives the Allowance, and $55,392 if the partner receives neither OAS nor Allowance. Eligibility depends on residency, sponsorship and applicable income exclusions. An application may be required.
        </p>
        <p>
          <strong>Critical:</strong> You must file your income tax return every year to continue receiving GIS. Many seniors lose GIS benefits by not filing their taxes.
        </p>

        <h2>How to Apply for OAS</h2>
        <p>Service Canada automatically enrolls most Canadians for OAS — Service Canada may send an automatic-enrolment letter around age 64. If you don't receive a letter:</p>
        <ol>
          <li>Apply online at <strong>canada.ca/en/services/benefits/publicpensions</strong></li>
          <li>Apply by mail using Form ISP-3000</li>
          <li>Call Service Canada: 1-800-277-9914</li>
        </ol>
        <p>If you are not automatically enrolled, check Service Canada application instructions; you can apply up to 11 months before your intended start date.</p>

        <h2>Estimate Your Total Retirement Income</h2>
        <p>Combine your OAS with CPP to see your total government retirement income:</p>
        <div className="not-prose my-4">
          <Link
            to="/tools/cpp-oas-estimator"
            className="inline-block bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-secondary transition"
          >
            Use the CPP & OAS Estimator →
          </Link>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mt-8 not-prose">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            <strong>Disclaimer:</strong> OAS amounts are adjusted quarterly. Always verify current payment dates and amounts at canada.ca. This article is for informational purposes only and does not constitute financial advice.
          </p>
        </div>
      </article>

      <div className="mt-10 pt-8 border-t dark:border-gray-700">
        <h3 className="font-bold text-lg mb-4 text-primary dark:text-accent">Related Articles</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link to="/blog/cpp-payment-dates-2026" className="block p-4 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition">
            <span className="text-sm text-gray-500">Retirement</span>
            <p className="font-semibold text-primary dark:text-accent mt-1">CPP Payment Dates 2026</p>
          </Link>
          <Link to="/blog/canadian-tax-brackets-2026" className="block p-4 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition">
            <span className="text-sm text-gray-500">Tax</span>
            <p className="font-semibold text-primary dark:text-accent mt-1">Canadian Tax Brackets 2026</p>
          </Link>
        </div>
      </div>

      <Link to="/blog" className="inline-block mt-8 text-primary dark:text-accent font-semibold hover:underline">
        ← Back to Blog
      </Link>
      </section>
    </div>
  );
}
