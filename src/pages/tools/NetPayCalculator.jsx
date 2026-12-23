import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CalculatorLayout, { ResultCard, fmtCAD, fmtNum } from "../../components/CalculatorLayout";
import FAQ from "../../components/FAQ";
import MethodologyPanel from "../../components/MethodologyPanel";
import NumberInput from "../../components/NumberInput";
import OfficialSourceNote from "../../components/OfficialSourceNote";
import { taxOfficialSources } from "../../config/officialSources";
import { asNumber, parseNumericInput } from "../../lib/numericInputs";
import useCalculatorEngagement from "../../hooks/useCalculatorEngagement";
import { estimateAnnualIncomeTax } from "../../lib/annualIncomeTax.mjs";

const PROV = {
  AB: { label: "Alberta" },
  BC: { label: "British Columbia" },
  MB: { label: "Manitoba" },
  NB: { label: "New Brunswick" },
  NL: { label: "Newfoundland and Labrador" },
  NS: { label: "Nova Scotia" },
  NT: { label: "Northwest Territories" },
  NU: { label: "Nunavut" },
  ON: { label: "Ontario" },
  PE: { label: "Prince Edward Island" },
  QC: { label: "Quebec" },
  SK: { label: "Saskatchewan" },
  YT: { label: "Yukon" },
};

const PAY_FREQS = [
  { label: "Bi-Weekly", value: 26 },
  { label: "Semi-Monthly", value: 24 },
  { label: "Monthly", value: 12 },
  { label: "Weekly", value: 52 },
];

const FAQS = [
  {
    q: "Is this net pay calculator exact?",
    a: "No. It is an estimate based on federal, provincial, CPP, EI, RRSP, and deduction inputs. Employer benefits, taxable benefits, credits, and payroll setup can change the actual pay stub.",
  },
  {
    q: "Why does province matter for net pay in Canada?",
    a: "Federal tax is only part of the calculation. Each province and territory has its own brackets and basic personal amount, so the same salary can produce different net pay.",
  },
  {
    q: "Does an RRSP contribution increase my net pay?",
    a: "A payroll RRSP contribution can reduce taxable income before withholding, but the contribution itself is also deducted from the paycheque. The calculator shows both effects together.",
  },
  {
    q: "Should I use salary or hourly mode?",
    a: "Use salary mode for a fixed annual salary. Use hourly mode if your weekly hours or rate are the easier way to estimate annual gross pay.",
  },
];

export default function NetPayCalculator() {
  const [taxYear,setTaxYear] = useState(2026);
  const [mode, setMode] = useState("salary");
  const [salary, setSalary] = useState(75000);
  const [hourlyRate, setHourlyRate] = useState(30);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [province, setProvince] = useState("ON");
  const [payFreq, setPayFreq] = useState(26);
  const [rrspContrib, setRrspContrib] = useState(0);
  const [otherDeductions, setOtherDeductions] = useState(0);

  useCalculatorEngagement("net_pay_calculator", [mode,salary,hourlyRate,hoursPerWeek,province,payFreq,rrspContrib,otherDeductions,taxYear]);

  const results = useMemo(() => {
    const annualGross = mode === "salary" ? asNumber(salary) : asNumber(hourlyRate) * asNumber(hoursPerWeek, 40) * 52;
    const annualRRSP = asNumber(rrspContrib) * asNumber(payFreq, 26);
    const provincial = PROV[province];
    const tax=estimateAnnualIncomeTax({income:annualGross,rrsp:annualRRSP,province,year:taxYear});
    const {federalTax:fedTax,provTax,cppBaseAndFirst:cpp,cpp2,ei,qpip}=tax;
    const otherAnnual = asNumber(otherDeductions) * asNumber(payFreq, 26);
    const totalAnnualDeductions = fedTax + provTax + cpp + cpp2 + ei + qpip + annualRRSP + otherAnnual;
    const annualNet = annualGross - totalAnnualDeductions;
    const perPay = (value) => value / asNumber(payFreq, 26);

    return {
      provincial,
      annualGross,
      annualNet,
      perPayGross: perPay(annualGross),
      netPay: perPay(annualNet),
      fedTax: perPay(fedTax),
      provTax: perPay(provTax),
      cpp: perPay(cpp),
      cpp2: perPay(cpp2),
      ei: perPay(ei),
      qpip: perPay(qpip),
      rrsp: asNumber(rrspContrib),
      other: asNumber(otherDeductions),
      effectiveRate: annualGross > 0 ? ((fedTax + provTax) / annualGross) * 100 : 0,
    };
  }, [taxYear, mode, salary, hourlyRate, hoursPerWeek, province, payFreq, rrspContrib, otherDeductions]);

  return (
    <CalculatorLayout
      title="Net Pay Calculator Canada 2026 & 2027 | Paycheque Estimate"
      description="Estimate Canadian net pay by province from salary or hourly income, including federal tax, provincial tax, CPP, EI, RRSP deductions, and per-pay results."
      canonical="https://easyfinancetools.com/tools/net-pay-calculator"
      badge="Paycheque planning"
      results={
        <>
          <ResultCard
            label={`${PAY_FREQS.find((entry) => entry.value === payFreq)?.label || "Per-pay"} net pay`}
            value={fmtCAD(results.netPay, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
            hint={`Annual net: ${fmtCAD(results.annualNet)} from annual gross ${fmtCAD(results.annualGross)}.`}
            tone="primary"
          />
          <ResultCard
            label="Federal + provincial income tax"
            value={fmtCAD(results.fedTax + results.provTax, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
            hint={`Effective income-tax rate: ${fmtNum(results.effectiveRate, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`}
          />
          <ResultCard
            label="Payroll deductions"
            value={fmtCAD(results.cpp + results.cpp2 + results.ei + results.qpip + results.rrsp + results.other, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
            hint={`${results.provincial.label} assumptions with ${taxYear} federal brackets and standard ${province==='QC'?'QPP/EI/QPIP':'CPP/EI'} caps.`}
            tone="success"
          />
        </>
      }
      relatedTools={[
        { href: "/tools/income-tax-calculator", title: "Income tax calculator", body: "Check annual tax effects separately if you are comparing a few income scenarios." },
        { href: "/tools/salary-to-hourly-calculator", title: "Salary to hourly calculator", body: "Convert gross salary first if you are comparing offers or freelance rates." },
        { href: "/tools/rrsp-calculator", title: "RRSP calculator", body: "Compare whether RRSP contributions should be part of the next paycheque plan." },
      ]}
      footerNote="Educational estimate only. Includes Ontario health premium and surtax and basic Ontario/BC reductions. Other provincial reductions, employer-specific payroll rules, territorial payroll taxes, additional credits and benefits can change a real pay stub. Quebec employee estimates for 2026 and 2027 include QPP, QPIP, the Quebec worker deduction and federal abatement. Other credits and adjustments remain simplified."
    >
      <OfficialSourceNote
        title="Source check for payroll estimates"
        body="Quebec 2027 parameters checked December 23, 2026. Payroll tax, CPP, EI, and provincial tax assumptions should be checked against CRA, Revenu Québec where applicable, or employer payroll details before budgeting from a pay stub estimate."
        sources={[taxOfficialSources[0], {label:"CRA: January 2027 payroll tables",href:"https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html"}, {label:"Revenu Québec: 2027 changes",href:"https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/"}]}
      />

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/60">
        <div className="flex gap-3">
          {[
            { value: "salary", label: "Annual salary" },
            { value: "hourly", label: "Hourly income" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setMode(option.value)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                mode === option.value
                  ? "border-primary bg-primary text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block"><span className="mb-2 block text-sm font-semibold">Calculation year</span><select aria-label="Calculation year" value={taxYear} onChange={e=>setTaxYear(Number(e.target.value))} className="w-full rounded-2xl border p-3 dark:bg-slate-900"><option value={2026}>2026</option><option value={2027}>2027 preview</option></select></label>
          {mode === "salary" ? (
            <NumberInput id="pay-salary" label="Annual salary" prefix="$" value={salary} onChange={(value) => setSalary(parseNumericInput(value))} placeholder="75000" />
          ) : (
            <>
              <NumberInput id="pay-hourly-rate" label="Hourly rate" prefix="$" value={hourlyRate} onChange={(value) => setHourlyRate(parseNumericInput(value))} placeholder="30" />
              <NumberInput id="pay-hours-week" label="Hours per week" value={hoursPerWeek} onChange={(value) => setHoursPerWeek(parseNumericInput(value))} placeholder="40" />
            </>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100">Province</span>
            <select value={province} onChange={(event) => setProvince(event.target.value)} className="focus-ring w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {Object.entries(PROV).map(([code, config]) => (
                <option key={code} value={code}>{config.label}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100">Pay frequency</span>
            <select value={payFreq} onChange={(event) => setPayFreq(Number(event.target.value))} className="focus-ring w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {PAY_FREQS.map((entry) => (
                <option key={entry.value} value={entry.value}>{entry.label}</option>
              ))}
            </select>
          </label>

          <NumberInput id="pay-rrsp" label="RRSP contribution per pay" prefix="$" value={rrspContrib} onChange={(value) => setRrspContrib(parseNumericInput(value))} placeholder="0" hint="This reduces taxable income before income tax is calculated." />
          <NumberInput id="pay-other-deductions" label="Other deductions per pay" prefix="$" value={otherDeductions} onChange={(value) => setOtherDeductions(parseNumericInput(value))} placeholder="0" hint="Use for benefits, union dues, or other payroll deductions." />
        </div>
      </div>

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="surface-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">What this calculator does</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Estimate take-home pay before a paycheque arrives</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            This calculator is for Canadian employees comparing salary offers, hourly work, RRSP payroll deductions, or pay frequency. It estimates gross pay, income tax, CPP, EI, and net pay for the province or territory you choose.
          </p>
        </div>

        <div className="surface-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">How to use it</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Start with gross income, then add payroll deductions</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            Choose salary or hourly mode, select your province, and match the pay frequency to your employer. Add RRSP contributions or recurring deductions only if they come directly off each paycheque.
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Inputs explained</p>
        <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">What each pay input changes</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            ["Income", "Salary mode annualizes the entered salary. Hourly mode multiplies hourly rate by weekly hours and 52 weeks."],
            ["Province", "Province changes the estimated provincial or territorial income-tax portion."],
            ["Pay frequency", "This divides annual gross, tax, CPP, EI, and deductions into weekly, bi-weekly, semi-monthly, or monthly pay."],
            ["Deductions", "RRSP and other deductions are modeled per pay period and reduce the cash that lands in your account."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <h3 className="font-bold text-primary dark:text-accent">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="surface-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Example calculation</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Example: Ontario salary paid bi-weekly</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            With the current inputs, the estimated annual gross pay is {fmtCAD(results.annualGross)} and estimated net pay is {fmtCAD(results.netPay, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} per pay. Use this as a planning estimate, then compare it with your employer's actual payroll details.
          </p>
        </div>

        <div className="surface-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">How to read your result</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Net pay is the useful budgeting number</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            The headline net-pay number is the estimated amount after modeled income tax, CPP, EI, RRSP contributions, and other deductions. If you are building a savings plan, use net pay with the <Link to="/tools/compound-interest-calculator" className="text-primary underline dark:text-secondary">compound interest calculator</Link> or compare RRSP contributions with the <Link to="/tools/rrsp-calculator" className="text-primary underline dark:text-secondary">RRSP calculator</Link>.
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Common mistakes</p>
        <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Do not treat payroll estimates like a final tax return</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <li>- Forgetting employer benefits, taxable benefits, bonus pay, commissions, or pension adjustments.</li>
          <li>- Comparing monthly expenses to gross salary instead of estimated net pay.</li>
          <li>- Entering annual RRSP contributions in a field that expects the per-pay amount.</li>
          <li>- Assuming payroll withholding equals the final refund or balance owing at tax time.</li>
        </ul>
      </section>

      <MethodologyPanel dateLabel="Calculations last reviewed"
        title="Methodology: how this net pay calculator works"
        summary="The calculator annualizes salary or hourly income, subtracts modeled payroll RRSP contributions from taxable income, estimates federal and provincial income tax, then applies CPP, CPP2, EI, and other per-pay deductions."
        assumptions={[
          "Federal and provincial tax brackets are selected-year planning tables. Quebec is supported for employment income in both years. Standard employee pension/EI credits, enhanced CPP/QPP deductions and federal employment amount are included. Quebec includes QPIP, the worker deduction and federal abatement. Ontario surtax and health premium, basic Ontario/BC tax reductions and Yukon employment credit are included.",
          "CPP or QPP (including second-tier contributions), EI and Quebec QPIP use annual caps and are then divided by the selected pay frequency.",
          "Tax credits, benefit deductions, taxable benefits, bonuses, and employer-specific payroll rules are not fully modeled.",
          "RRSP contributions are treated as payroll deductions entered per pay period.",
        ]}
        sources={[
          { label: "CRA payroll deductions", href: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll.html" },
          { label: "Revenu Québec: 2027 employee tax and payroll parameters", href: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/" },
          { label: "EasyFinanceTools methodology", href: "https://easyfinancetools.com/methodology" },
        ]}
        note="Educational payroll estimate only. Verify your actual pay stub with your employer, CRA guidance, or a qualified tax professional."
      />

      <section className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/60">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Related tools and guides</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <Link to="/tools" className="rounded-full bg-white px-4 py-2 text-primary shadow-sm dark:bg-slate-800 dark:text-accent">All calculators</Link>
          <Link to="/tools/tfsa-calculator" className="rounded-full bg-white px-4 py-2 text-primary shadow-sm dark:bg-slate-800 dark:text-accent">TFSA calculator</Link>
          <Link to="/blog/tfsa-vs-rrsp-canada-2026" className="rounded-full bg-white px-4 py-2 text-primary shadow-sm dark:bg-slate-800 dark:text-accent">TFSA vs RRSP guide</Link>
          <Link to="/blog/how-to-start-investing-canada-2026" className="rounded-full bg-white px-4 py-2 text-primary shadow-sm dark:bg-slate-800 dark:text-accent">Beginner investing guide</Link>
        </div>
      </section>

      <FAQ items={FAQS} />
    </CalculatorLayout>
  );
}
