import IncomeTaxComparison from "../../components/IncomeTaxComparison";
import React, { useState, useMemo } from "react";
import SEO from "../../components/SEO";
import FAQ from "../../components/FAQ";
import MethodologyPanel from "../../components/MethodologyPanel";
import OfficialSourceNote from "../../components/OfficialSourceNote";
import CalculatorCaseStudy from "../../components/CalculatorCaseStudy";
import SourceList from "../../components/SourceList";
import CalculatorPageUpdated from "../../components/CalculatorPageUpdated";
import ToolByline from "../../components/ToolByline";
import ToolPageSchema from "../../components/ToolPageSchema";
import InlineSourceTrust from "../../components/InlineSourceTrust";
import { StressTestYourInputs, WhenThisToolIsWeakest, WhyThisToolExists } from "../../components/ToolTrustBlocks";
import CalculatorDecisionCheck from "../../components/CalculatorDecisionCheck";
import useCalculatorEngagement from "../../hooks/useCalculatorEngagement";
import SurfaceTrackedLink from "../../components/SurfaceTrackedLink";
import { asNumber, parseNumericInput } from "../../lib/numericInputs";
import { taxOfficialSources } from "../../config/officialSources";
import TaxYearReference from "../../components/TaxYearReference";
import { estimateAnnualIncomeTax } from "../../lib/annualIncomeTax.mjs";

const PROVINCES = [
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "British Columbia" },
  { code: "MB", name: "Manitoba" },
  { code: "NB", name: "New Brunswick" },
  { code: "NL", name: "Newfoundland and Labrador" },
  { code: "NS", name: "Nova Scotia" },
  { code: "NT", name: "Northwest Territories" },
  { code: "NU", name: "Nunavut" },
  { code: "ON", name: "Ontario" },
  { code: "PE", name: "Prince Edward Island" },
  { code: "QC", name: "Quebec" },
  { code: "SK", name: "Saskatchewan" },
  { code: "YT", name: "Yukon" },
];

function fmt(n) {
  return new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
}

function pct(n) {
  return `${(n * 100).toFixed(1)}%`;
}

const FAQS = [
  { q: "How much income tax will I pay in Canada in 2027?", a: "Select the 2027 preview, your province or territory, annual income and eligible RRSP deduction. The calculator estimates tax from published progressive brackets and selected credits and payroll contributions. Quebec is supported for employment income only. Actual tax depends on your personal circumstances and final applicable rules." },
  { q: "How accurate is this Canadian income tax calculator?", a: "This calculator uses published 2026 and 2027 bracket data and selected-year CPP/EI assumptions. It includes Ontario surtax and health premium, Ontario and BC basic tax reductions, and Quebec employee QPP/QPIP estimates, but not every other credit, so results are estimates, not a substitute for a full tax return." },
  { q: "Does this calculator include CPP and EI deductions?", a: "Yes. It estimates CPP contributions and EI premiums based on the income entered, with a self-employed mode outside Quebec that includes both CPP portions, their applicable deduction and credit, and assumes no voluntary EI." },
  { q: "What is the difference between marginal and effective tax rate?", a: "The nominal marginal bracket rate is the combined federal and provincial bracket rate on additional taxable income. Actual incremental tax can differ because of surtaxes, credits and benefit phaseouts. The displayed average deduction rate includes modeled payroll contributions. A higher bracket does not mean all your income is taxed at that rate." },
  { q: "Does this calculator work for self-employed income?", a: "Outside Quebec, enter net business income after business expenses. Both CPP portions and their deduction/credit are modeled, with no voluntary EI. Mixed employment income, Quebec self-employment and other filing nuances are not modeled." },
  { q: "What about RRSP deductions?", a: "An eligible RRSP deduction can reduce income tax. The displayed income after tax and payroll contributions does not subtract the cash you contribute to the RRSP; a tax saving is not a guaranteed refund." },
];

export default function IncomeTaxCalculator() {
  const [referenceYear, setReferenceYear] = useState(2026);
  const [taxYear, setTaxYear] = useState(2026);
  const [comparisonRrsp, setComparisonRrsp] = useState(10000);
  const [income, setIncome] = useState(85000);
  const [province, setProvince] = useState("ON");
  const [rrsp, setRrsp] = useState(0);
  const [selfEmployed, setSelfEmployed] = useState(false);
  useCalculatorEngagement("income_tax_calculator", [income,rrsp,province,taxYear,selfEmployed]);

  const incomeValue = asNumber(income);
  const rrspValue = asNumber(rrsp);

  const results = useMemo(() => estimateAnnualIncomeTax({income:incomeValue,rrsp:rrspValue,province,year:taxYear,selfEmployed}), [incomeValue, province, rrspValue, selfEmployed,taxYear]);
  const compareTax = (deduction) => {
    const r=estimateAnnualIncomeTax({income:incomeValue,rrsp:asNumber(deduction),province,year:taxYear,selfEmployed});
    return r.federalTax+r.provTax;
  };
  const provinceName = PROVINCES.find((p) => p.code === province)?.name || "Province";

  return (
    <div className="eft-calculator-page eft-workspace mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
      <SEO
        title="Income Tax Calculator Canada 2026 | 2027 Preview"
        description="Estimate 2026 income tax and take-home pay by province or territory, including payroll contributions. Preview 2027 including Quebec employees. No signup."
        canonical="https://easyfinancetools.com/tools/income-tax-calculator"
      />
      <ToolPageSchema
        name="Canadian Income Tax Calculator 2026 and 2027"
        description="Canadian income tax calculator for federal and provincial tax estimates, CPP, EI, take-home pay, and RRSP deduction impact."
        canonical="https://easyfinancetools.com/tools/income-tax-calculator"
        category="FinanceApplication"
      />

      <div className="mb-5 sm:mb-8">
        <h1 className="eft-display mb-3 text-3xl text-primary dark:text-white sm:text-4xl md:text-5xl">Income Tax Calculator Canada</h1>
        <ToolByline dateLabel="Calculations last reviewed" verificationLabel={null} />
        <CalculatorPageUpdated route="/tools/income-tax-calculator" />
        <p className="mt-3 text-base sm:text-lg text-gray-600 dark:text-gray-300">
          Enter your annual income and province or territory to estimate federal and provincial tax, payroll contributions and take-home pay. Choose 2026 or the 2027 preview (Quebec employment income supported in both years).
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800"><label className="font-bold text-primary dark:text-white">Calculation year <select aria-label="Calculation year" className="ml-2 rounded border p-2 dark:bg-slate-900" value={taxYear} onChange={e=>{setTaxYear(Number(e.target.value));}}><option value={2026}>2026</option><option value={2027}>2027 preview</option></select></label><a className="font-semibold text-secondary hover:underline" href="#tax-year-reference-details">2026 / 2027 published limits ↓</a></div>
      <a href="#income-tax-quick-results" className="focus-ring mb-5 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-primary dark:border-teal-900 dark:bg-teal-950/40 dark:text-white lg:hidden"><span><span className="block text-xs font-semibold">Estimated annual take-home</span><strong className="eft-metric mt-1 block text-xl">{fmt(results.takeHome)}</strong></span><span className="shrink-0 font-bold text-secondary">See results ↓</span></a>
      <section className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8" aria-label="Canadian income tax inputs and live results">
        <div className="eft-surface min-w-0 space-y-5 p-4 sm:p-7">
          <h2 className="text-xl font-bold text-primary dark:text-accent">Your income details</h2>

          <div>
            <label htmlFor="annual-tax-income" className="block text-sm font-medium mb-1">{selfEmployed ? 'Annual net business income' : 'Annual gross employment income'}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">$</span>
              <input id="annual-tax-income" type="number" className="w-full pl-8 pr-4 py-3 border rounded-xl dark:bg-gray-900 dark:border-gray-600 text-lg font-semibold" value={income} onChange={(e) => {  setIncome(parseNumericInput(e.target.value)); }} min={0} max={2000000} />
            </div>
            <p className="text-xs text-gray-500 mt-2">{selfEmployed ? 'Net business profit after business expenses, before personal tax and CPP. Do not enter gross sales or mixed employment income.' : 'Use annual gross employment income before tax.'}</p>
          </div>

          <div>
            <label htmlFor="annual-tax-province" className="block text-sm font-medium mb-1">Province or Territory</label>
            <select id="annual-tax-province" className="w-full px-4 py-3 border rounded-xl dark:bg-gray-900 dark:border-gray-600" value={province} onChange={(e) => {  setProvince(e.target.value); if(e.target.value==='QC')setSelfEmployed(false); }}>
              {PROVINCES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="annual-tax-rrsp" className="block text-sm font-medium mb-1">RRSP Contribution</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">$</span>
              <input id="annual-tax-rrsp" type="number" className="w-full pl-8 pr-4 py-3 border rounded-xl dark:bg-gray-900 dark:border-gray-600" value={rrsp} onChange={(e) => {  setRrsp(parseNumericInput(e.target.value)); }} min={0} />
            </div>
            <p className="text-xs text-gray-500 mt-2">Each RRSP dollar reduces taxable income before income tax is calculated.</p>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="selfEmployed" disabled={province==="QC"} checked={selfEmployed} onChange={(e) => {  setSelfEmployed(e.target.checked); }} className="w-5 h-5 accent-primary" />
            <label htmlFor="selfEmployed" className="text-sm font-medium cursor-pointer">Self-employed estimate (outside Quebec, no voluntary EI)</label>
          </div>

          <div className="pt-2 border-t dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
            <p>Using {taxYear} bracket-based estimates. Ontario surtax and health premium and basic Ontario/BC tax reductions are included. Dependant-based and other provincial reductions, territorial payroll taxes and other credits are not fully modeled. Quebec models employee QPP/QPIP and the worker deduction; self-employment is only available outside Quebec. Mixed income and age-based pension exemptions are excluded.</p>
          </div>
        </div>

        <div id="income-tax-quick-results" className="min-w-0 scroll-mt-24 space-y-4" aria-label="Income tax results" aria-live="polite">
          <div className="rounded-2xl bg-primary p-5 text-center text-white shadow sm:p-7">
            <p className="text-sm font-semibold uppercase tracking-wide opacity-80 mb-1">Annual take-home pay</p>
            <p className="eft-metric break-words text-4xl font-extrabold sm:text-5xl">{fmt(results.takeHome)}</p>
            <p className="text-sm opacity-70 mt-2">{fmt(Math.round(results.takeHome / 12))}/month • {fmt(Math.round(results.takeHome / 26))}/biweekly</p>
          </div>

          <div className="eft-surface space-y-3 p-5 sm:p-6">
            <h3 className="font-bold text-lg text-primary dark:text-accent mb-3">Tax breakdown</h3>
            {[
              { label: "Gross income", value: fmt(incomeValue), color: "text-gray-700 dark:text-gray-200" },
              { label: "RRSP deduction", value: rrspValue > 0 ? `-${fmt(rrspValue)}` : "-", color: "text-green-600 dark:text-green-400" },
              { label: "Pension contribution deduction", value: `-${fmt(results.pensionDeduction)}`, color: "text-green-600 dark:text-green-400" },
              ...(province==="QC" ? [{ label: "Quebec worker deduction", value: `-${fmt(results.workerDeduction)}`, color: "text-green-600 dark:text-green-400" }] : []),
              { label: "Federal taxable income", value: fmt(results.taxableIncome), color: "text-gray-700 dark:text-gray-200", bold: true },
              { label: "Federal income tax", value: `-${fmt(results.federalTax)}`, color: "text-red-600 dark:text-red-400" },
              { label: `${provinceName} tax`, value: `-${fmt(results.provTax)}`, color: "text-red-600 dark:text-red-400" },
              { label: `${results.pensionPlan} contributions`, value: `-${fmt(results.cpp)}`, color: "text-orange-600 dark:text-orange-400" },
              { label: "EI premiums", value: selfEmployed ? "-" : `-${fmt(results.ei)}`, color: "text-orange-600 dark:text-orange-400" },
              ...(province==="QC" ? [{ label: "QPIP premiums", value: `-${fmt(results.qpip)}`, color: "text-orange-600 dark:text-orange-400" }] : []),
              { label: "Total deductions", value: `-${fmt(results.totalDeductions)}`, color: "text-gray-700 dark:text-gray-200", bold: true },
            ].map((row) => (
              <div key={row.label} className={`flex justify-between items-center text-sm ${row.bold ? "font-bold border-t dark:border-gray-700 pt-2" : ""}`}>
                <span className="text-gray-600 dark:text-gray-400">{row.label}</span>
                <span className={row.color}>{row.value}</span>
              </div>
            ))}
          </div>

          <div className="eft-surface p-5 sm:p-6">
            <h3 className="font-bold text-lg text-primary dark:text-accent mb-3">Your tax rates</h3>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { label: "Effective Rate", value: pct(results.effectiveRate), sub: "total deductions divided by gross income" },
                { label: "Combined bracket rate", value: pct(results.marginalCombined), sub: "nominal rate; excludes abatement, surtax and credit phaseouts" },
                { label: "Federal Marginal", value: pct(results.marginalFederal), sub: "federal bracket rate" },
                { label: "Provincial Marginal", value: pct(results.marginalProv), sub: "provincial bracket rate" },
              ].map((item) => (
                <div key={item.label} className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <div className="text-2xl font-bold text-primary dark:text-accent">{item.value}</div>
                  <div className="text-xs font-semibold mt-1">{item.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <InlineSourceTrust
            label="Tax-rate source check"
            note="Federal/provincial tax rates and payroll deductions should be verified with CRA and Revenu Québec (where applicable) before filing or making tax decisions."
            sources={[taxOfficialSources[0], {label:"CRA: January 2027 payroll tables",href:"https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html"}, {label:"Revenu Québec: 2027 changes",href:"https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/"}]}
          />
          <CalculatorDecisionCheck className="my-4" />

          <div className="grid min-w-0 grid-cols-1 gap-4">
            <WhyThisToolExists>
              This tool exists to make tax pressure visible before a full return is prepared, especially when comparing RRSP deductions, province, and payroll deductions.
            </WhyThisToolExists>
            <WhenThisToolIsWeakest>
              The estimate is weakest for self-employment, taxable benefits, credits, deductions, split income, business income, or unusual province-specific tax situations.
            </WhenThisToolIsWeakest>
            <StressTestYourInputs>
              Test income with and without bonuses or RRSP deductions. Marginal rate decisions are more useful when you compare more than one income path.
            </StressTestYourInputs>
          </div>
        </div>
      </section>

      <IncomeTaxComparison />

      <details id="tax-year-reference-details" className="mt-8 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-gray-800">
        <summary className="cursor-pointer text-sm font-bold text-primary dark:text-white">Published 2026 / 2027 limits and references · optional</summary>
        <div className="mt-4"><TaxYearReference year={referenceYear} onChange={year=>{setReferenceYear(year);}} /></div>
      </details>
      
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-gray-800">
        <h2 className="text-xl font-bold text-primary dark:text-accent">Side-by-side RRSP deduction comparison · {taxYear} tax assumptions</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Uses the same income, province and calculation year. The separate published-limits panel is for reference only.</p>
        <label htmlFor="comparison-rrsp" className="mt-4 block text-sm font-semibold">Scenario B: RRSP deduction (CAD)</label>
        <input id="comparison-rrsp" type="number" min="0" value={comparisonRrsp} onChange={e=>{setComparisonRrsp(parseNumericInput(e.target.value));}} className="mt-2 w-full rounded-lg border border-slate-300 p-3 dark:border-slate-600 dark:bg-slate-900" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-sm text-slate-500">Scenario A · no RRSP deduction</p><p className="mt-2 text-2xl font-bold">{fmt(compareTax(0))} tax</p></div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-sm text-slate-500">Scenario B · {fmt(asNumber(comparisonRrsp))} deduction</p><p className="mt-2 text-2xl font-bold">{fmt(compareTax(comparisonRrsp))} tax</p></div>
        </div>
        <p className="mt-3 text-sm">Estimated income-tax difference: <strong>{fmt(Math.max(0, compareTax(0)-compareTax(comparisonRrsp)))}</strong>. Verify individual contribution room. RRSP contributions use cash now and withdrawals are taxable later. Ontario surtax and basic Ontario/BC reductions are included; other credits and employer payroll remain simplified.</p>
      </section>
      <div className="mt-8 min-w-0 bg-white dark:bg-gray-800 rounded-2xl shadow p-4 sm:p-6">
        <h3 className="font-bold text-lg text-primary dark:text-accent mb-4">Where your income goes</h3>
        <div className="space-y-3">
          {[
            { label: "Take-home pay", amount: results.takeHome, color: "bg-green-500" },
            { label: "Federal tax", amount: results.federalTax, color: "bg-red-400" },
            { label: "Provincial tax", amount: results.provTax, color: "bg-red-300" },
            { label: results.pensionPlan, amount: results.cpp, color: "bg-orange-400" },
            { label: "EI", amount: results.ei, color: "bg-orange-300" },
             ...(province==="QC" ? [{ label: "QPIP", amount: results.qpip, color: "bg-amber-400" }] : []),
          ].map((item) => (
            <div key={item.label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[8rem_minmax(0,1fr)_6rem]">
              <div className="min-w-0 text-sm text-gray-600 dark:text-gray-400 sm:text-right">{item.label}</div>
              <div className="col-span-2 row-start-2 min-w-0 bg-gray-100 dark:bg-gray-700 rounded-full h-5 overflow-hidden sm:col-span-1 sm:row-start-auto">
                <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: incomeValue > 0 ? `${(item.amount / incomeValue) * 100}%` : "0%" }} />
              </div>
              <div className="text-right text-sm font-semibold text-gray-700 dark:text-gray-300">{fmt(item.amount)}</div>
            </div>
          ))}
        </div>
      </div>

      {rrspValue === 0 && incomeValue > 50000 && (
        <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5">
          <p className="font-bold text-blue-800 dark:text-blue-300 mb-1">RRSP deduction opportunity</p>
          <p className="text-sm text-blue-700 dark:text-blue-400">
            At this income level, a $10,000 RRSP deduction could save roughly <strong>{fmt(Math.max(0,compareTax(0)-compareTax(10000)))}</strong> in tax.
            <SurfaceTrackedLink to="/tools/rrsp-calculator" eventName="tool_result_cta_click" ctaLabel="rrsp_opportunity_banner" trackingParams={{ tool_name: "income_tax_calculator", section: "opportunity_banner", destination_type: "tool" }} className="underline font-semibold ml-1">Open the RRSP calculator</SurfaceTrackedLink>
          </p>
        </div>
      )}

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-primary dark:text-accent">How to use this income tax calculator</h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            This Canadian income tax calculator is designed for planning questions like “What is my estimated take-home pay?”, “How much does province matter?”, and “What could an RRSP contribution do to my tax result?” It is most helpful when you use it to compare scenarios rather than to treat one number as exact payroll output.
          </p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Start with gross income and province, then test what happens when you add an RRSP contribution or toggle self-employment. That gives you a faster way to understand take-home pay, effective rate, and marginal rate than reading bracket tables alone. It also makes the next decision clearer: whether to move into RRSP planning, TFSA planning, or paycheque budgeting.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-primary dark:text-accent">What this calculator does not include</h2>
          <ul className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li>Every personal credit, deduction, and benefit that may apply on a full tax return.</li>
            <li>Employer-specific payroll quirks, taxable benefits, or unusual compensation setups.</li>
            <li>Province-specific details that go beyond the simplified planning model on this page.</li>
            <li>Full self-employment tax and business-expense treatment.</li>
          </ul>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            That limitation is normal for a fast planning tool. The point is to understand directionally how income, province, and RRSP deductions affect the result before you move into filing or professional advice.
          </p>
        </div>
      </section>

      <section className="eft-surface mt-8 space-y-3 p-6 text-sm leading-7">
        <h2 className="text-xl font-bold text-primary dark:text-white">How do TFSA, RRSP and FHSA contributions affect your tax bracket?</h2>
        <p>TFSA contributions are not deductible. Eligible RRSP and FHSA deductions can reduce taxable income, sometimes moving part of your income into a lower tax bracket. The saving is the difference in tax before and after the deduction, not necessarily the entire contribution multiplied by your highest bracket rate.</p>
        <p><SurfaceTrackedLink to="/blog/tfsa-vs-rrsp-vs-fhsa-canada" eventName="tool_result_cta_click" ctaLabel="registered_account_tax_guide" trackingParams={{tool_name:"income_tax_calculator",section:"tax_account_guide",destination_type:"guide"}} className="font-semibold underline">Compare TFSA, RRSP and FHSA tax treatment</SurfaceTrackedLink> · <SurfaceTrackedLink to="/blog/canadian-tax-brackets-2026" eventName="tool_result_cta_click" ctaLabel="tax_brackets_guide" trackingParams={{tool_name:"income_tax_calculator",section:"tax_account_guide",destination_type:"guide"}} className="font-semibold underline">See Canadian tax brackets for 2026 and 2027</SurfaceTrackedLink></p>
      </section>

      <OfficialSourceNote
        body="Tax brackets, payroll deductions, CPP, EI, and tax-return treatment should be verified with CRA before filing or making a tax decision."
        sources={[taxOfficialSources[0], taxOfficialSources[1]]}
      />

      <MethodologyPanel dateLabel="Calculations last reviewed"
        title="How this tax calculator works"
        summary="This calculator estimates income tax using selected-year federal and provincial bracket assumptions, then adds CPP and EI payroll deductions to show approximate take-home pay. It is designed for directional planning, not tax filing."
        assumptions={[
          "2026 and 2027 federal and provincial brackets follow published CRA and Revenu Québec data. Provincial handling remains simplified. Standard employee pension/EI credits, enhanced CPP/QPP deductions and federal employment amount are included. Quebec includes federal QPIP credit, Quebec worker deduction and federal abatement. For self-employment outside Quebec, both enhanced portions and the employer-equivalent base CPP are deductible; the employee-equivalent base qualifies for a credit. Ontario health premium and surtax, basic Ontario/BC reductions and Yukon employment credit are included.",
          "CPP and EI are modeled using standard payroll assumptions and maximums rather than employer-specific payroll systems.",
          "This page does not include every tax credit, deduction, benefit, or employment nuance that may appear on a real return or pay stub.",
          "RRSP contributions are treated as reducing taxable income before income tax is calculated.",
        ]}
        sources={[
          { label: "CRA: Personal income tax rates", href: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-rates.html" },
          { label: "Revenu Québec: 2027 employee tax and payroll parameters", href: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/" },
          { label: "CRA: CPP and EI payroll deductions", href: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions.html" },
        ]}
      />

      <CalculatorCaseStudy
        title="Ontario employee earning $80,000 estimating take-home pay"
        scenario="An Ontario employee wants a directional view of annual tax, CPP, EI, and take-home pay before deciding whether an RRSP contribution might reduce taxable income."
        inputs={[
          'Province: Ontario',
          'Employment income: $80,000',
          'RRSP deduction tested: $5,000',
          'Employment type: regular salaried income',
        ]}
        result="The calculator estimates income tax and payroll deductions, then compares take-home pay before and after the RRSP deduction input."
        interpretation="The result is useful for planning cash flow and understanding marginal tax pressure. It should not be used as a filing result because real returns include credits, deductions, benefits, and personal facts this model does not handle."
        limitation="This is not tax software. It does not include every credit, benefit, taxable benefit, self-employment rule, or province-specific nuance."
      />

      <SourceList
        title="Official tax sources to verify"
        intro="Use these CRA references to confirm tax rates, payroll deductions, and return-line treatment before relying on a planning estimate."
        sources={taxOfficialSources}
      />

      <div className="mt-10 grid sm:grid-cols-3 gap-4">
        <SurfaceTrackedLink to="/tools/rrsp-calculator" eventName="tool_result_cta_click" ctaLabel="result_card_rrsp_calculator" trackingParams={{ tool_name: "income_tax_calculator", section: "next_steps", destination_type: "tool" }} className="block p-4 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-md transition text-center">
          <p className="font-semibold text-primary dark:text-accent mt-2">RRSP Calculator</p>
          <p className="text-xs text-gray-500 mt-1">See how deductions affect refunds and long-term growth</p>
        </SurfaceTrackedLink>
        <SurfaceTrackedLink to="/tools/tfsa-calculator" eventName="tool_result_cta_click" ctaLabel="result_card_tfsa_calculator" trackingParams={{ tool_name: "income_tax_calculator", section: "next_steps", destination_type: "tool" }} className="block p-4 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-md transition text-center">
          <p className="font-semibold text-primary dark:text-accent mt-2">TFSA Calculator</p>
          <p className="text-xs text-gray-500 mt-1">Compare tax-free growth against taxable investing</p>
        </SurfaceTrackedLink>
        <SurfaceTrackedLink to="/blog/canadian-tax-brackets-2026" eventName="tool_result_cta_click" ctaLabel="result_card_tax_brackets_guide" trackingParams={{ tool_name: "income_tax_calculator", section: "next_steps", destination_type: "article" }} className="block p-4 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-md transition text-center">
          <p className="font-semibold text-primary dark:text-accent mt-2">2026 Tax Brackets</p>
          <p className="text-xs text-gray-500 mt-1">Read the bracket guide alongside the calculator</p>
        </SurfaceTrackedLink>
      </div>

      <div className="mt-12">
        <FAQ items={FAQS} persistAnswers />
      </div>
    </div>
  );
}
