import React from "react";
import { EI_WEEKLY_MAX } from "../lib/benefitReference.mjs";
import { getTaxYearReference } from "../lib/taxYearReference.mjs";
const cad = n => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
export default function TaxYearReference({ year, onChange }) {
  const data = getTaxYearReference(year);
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-gray-800" aria-label="CRA tax-year reference">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label htmlFor="tax-year-reference" className="font-bold text-primary dark:text-accent">Published tax-year limits</label>
      <select id="tax-year-reference" value={year} onChange={e=>onChange(Number(e.target.value))} className="rounded-lg border border-slate-300 p-3 dark:border-slate-600 dark:bg-slate-900">
        <option value={2026}>2026 · verified</option><option value={2027}>2027 · published limits</option>
      </select>
    </div>
    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
    {[["TFSA annual limit", cad(data.tfsaAnnualLimit)], ["National RRSP ceiling", cad(data.rrspDollarLimit)], ["CPP YMPE / YAMPE", `${cad(data.ympe)} / ${cad(data.yampe)}`], ["CPP employee rate outside Quebec", year===2027?"5.75%":"5.95%"], ["Max EI earnings", cad(data.eiInsurableMax)], ["EI rate outside Quebec", `${(data.eiRate * 100).toFixed(2)}%`], ["Max weekly regular EI benefit", cad(EI_WEEKLY_MAX[year].regular)], ["Max weekly extended parental EI", cad(EI_WEEKLY_MAX[year].extendedParental)]].map(([name,value])=><div key={name} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><dt className="text-slate-500 dark:text-slate-400">{name}</dt><dd className="mt-1 font-bold">{value}</dd></div>)}
    </dl>
    {year === 2027 && <p className="mt-3 text-xs"><a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/whats-new.html">2027 TFSA: $7,500</a> · <a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html">2027 RRSP ceiling: $35,390</a> — 2027 registered-plan limits verified with CRA December 10, 2026.</p>}
    <p className="mt-3 text-sm">EI benefit maxima are not guaranteed entitlements. Actual eligibility and payment depend on claim type, insurable earnings and Service Canada rules. <a className="underline" href="https://www.canada.ca/en/services/benefits/ei.html">Official EI eligibility and benefits</a>.</p>
    <p role="status" className="mt-4 text-sm text-amber-800 dark:text-amber-200">{year === 2027 ? "These are published 2027 limits. To change the calculation year, use the separate Calculation year control above. The annual income tax and net pay previews include Quebec employees; other calculators have their own supported jurisdictions. These previews do not model every tax or payroll rule." : "These are published 2026 limits. The calculation year is controlled separately. Your personal RRSP room is not the national ceiling."}</p>
    <p className="mt-3 text-xs text-slate-500"><a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html" target="_blank" rel="noreferrer">CRA plan limits</a> · <a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html" target="_blank" rel="noreferrer">CRA EI rates</a></p>
  </section>;
}
