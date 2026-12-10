import React, { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import SEO from '../../components/SEO';
import FAQ from '../../components/FAQ';
import FAQSchema from '../../components/FAQSchema';
import MethodologyPanel from '../../components/MethodologyPanel';
import OfficialSourceNote from '../../components/OfficialSourceNote';
import CalculatorCaseStudy from '../../components/CalculatorCaseStudy';
import ToolPageSchema from '../../components/ToolPageSchema';
import ToolByline from '../../components/ToolByline';
import ActionableNextSteps from '../../components/ActionableNextSteps';
import EducationalDisclaimer from '../../components/EducationalDisclaimer';
import ReferenceSection from '../../components/ReferenceSection';
import SourceList from '../../components/SourceList';
import ResultInsightCard from '../../components/ResultInsightCard';
import OptimizationTips from '../../components/OptimizationTips';
import ImportantConsiderations from '../../components/ImportantConsiderations';
import ScenarioBreakdown from '../../components/ScenarioBreakdown';
import DecisionFramework from '../../components/DecisionFramework';
import InlineSourceTrust from '../../components/InlineSourceTrust';
import CalculatorResultTrustPanel from '../../components/CalculatorResultTrustPanel';
import CalculatorResultGuidance from '../../components/CalculatorResultGuidance';
import RelatedContent from '../../components/RelatedContent';
import ContributorReviewBox from '../../components/ContributorReviewBox';
import SourceVerificationBlock from '../../components/SourceVerificationBlock';
import YouTubeSupportSection from '../../components/YouTubeSupportSection';
import { StressTestYourInputs, WhatCanBreakThisEstimate, WhyThisToolExists } from '../../components/ToolTrustBlocks';
import {
  CANADIAN_PROVINCES,
  CONTENT_LAST_REVIEWED,
  DEFAULT_ASSUMPTIONS,
  RRIF_MINIMUM_RATES,
  RRSP_RULES,
} from '../../config/financial';
import { rrspOfficialSources } from '../../config/officialSources';
import { getRrspDollarLimit } from '../../lib/taxYearReference.mjs';
import { getIncomeTaxRules, nominalMarginalRate } from '../../lib/annualIncomeTax.mjs';
import { projectRrspContributions } from '../../lib/rrspProjection.mjs';
function getNominalRate(province,income,year){const {federal,provincial}=getIncomeTaxRules(year,province);return nominalMarginalRate(Math.max(0,income),federal.brackets)*(province==='QC'?.835:1)+nominalMarginalRate(Math.max(0,income),provincial.brackets);}
import { asNumber, parseNumericInput } from '../../lib/numericInputs';

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const RRSP_FAQS = [
  {
    q: 'What are the RRSP contribution limits for 2026 and 2027?',
    a: 'The 2026 national RRSP ceiling is $33,810; 2027 is $35,390. New room generally starts at 18% of prior-year earned income, subject to the ceiling and applicable pension adjustments. Your actual available room can be higher if you have unused carryforward from prior years, so check your CRA Notice of Assessment.',
  },
  {
    q: 'When is the RRSP contribution deadline for the 2026 tax year?',
    a: 'The contribution deadline for the 2026 tax year is March 1, 2027. The deadline for the 2025 tax year was March 2, 2026. Contributions must respect your personal available room; unused deductions may be carried forward.',
  },
  {
    q: 'Why does reinvesting the RRSP refund matter so much?',
    a: 'Because the refund can become additional invested capital instead of a one-time tax benefit. If you reinvest it, the deduction often compounds into a meaningfully larger retirement balance over time.',
  },
  {
    q: 'Is the RRSP always better than the TFSA at a high income?',
    a: 'Not automatically, but the RRSP usually gets stronger when your current marginal tax rate is meaningfully higher than the rate you expect in retirement. If that gap is small, the TFSA can still be the cleaner next account.',
  },
  {
    q: 'What happens when the RRSP turns into a RRIF?',
    a: 'An RRSP must usually convert to a RRIF or be otherwise wound up by the end of the year you turn 71. Once it becomes a RRIF, minimum withdrawals apply each year and those withdrawals are taxable.',
  },
];

function formatCurrency(value, digits = 0) {
  return Number(value || 0).toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

function ResultMetric({ label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'bg-white text-primary dark:bg-gray-800 dark:text-accent',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    primary: 'bg-gradient-to-br from-primary to-secondary text-white',
  };

  return (
    <div className={`rounded-2xl border border-slate-200 p-5 dark:border-slate-700 ${tones[tone] || tones.default}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      {hint ? <p className="mt-2 text-sm opacity-80">{hint}</p> : null}
    </div>
  );
}

function ScenarioInput({ label, value, onChange, type = 'number', step, min, max, suffix, helpText }) {
  const inputId = `rrsp-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const helpId = helpText ? `${inputId}-help` : undefined;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          step={step}
          min={min}
          max={max}
          aria-describedby={helpId}
          className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 pr-14 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {helpText ? <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
    </div>
  );
}

export default function RRSPCalculator() {
  const [contributionYear, setContributionYear] = useState(2026);
  const [province, setProvince] = useState(DEFAULT_ASSUMPTIONS.rrsp.province);
  const [taxableIncome, setTaxableIncome] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.taxableIncome));
  const [earnedIncome,setEarnedIncome]=useState(String(DEFAULT_ASSUMPTIONS.rrsp.taxableIncome));
  const [pensionAdjustment,setPensionAdjustment]=useState('0');
  const [availableRoomNow, setAvailableRoomNow] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.availableRoomNow));
  const [annualContribution, setAnnualContribution] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.annualContribution));
  const [currentBalance, setCurrentBalance] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.currentBalance));
  const [expectedReturn, setExpectedReturn] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.expectedReturn));
  const [yearsToRetirement, setYearsToRetirement] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.yearsToRetirement));
  const [retirementIncome, setRetirementIncome] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.retirementIncome));
  const [spouseIncome, setSpouseIncome] = useState(String(DEFAULT_ASSUMPTIONS.rrsp.spouseIncome));
  const [useSpousalComparison, setUseSpousalComparison] = useState(DEFAULT_ASSUMPTIONS.rrsp.useSpousalComparison);
  const [reinvestRefund, setReinvestRefund] = useState(DEFAULT_ASSUMPTIONS.rrsp.reinvestRefund);

  const result = useMemo(() => {
    const safeTaxableIncome = asNumber(taxableIncome);
    const safeAvailableRoomNow = asNumber(availableRoomNow);
    const safeAnnualContribution = asNumber(annualContribution);
    const safeCurrentBalance = asNumber(currentBalance);
    const safeExpectedReturn = asNumber(expectedReturn);
    const safeYearsToRetirement = asNumber(yearsToRetirement, 1);
    const safeRetirementIncome = asNumber(retirementIncome);
    const safeSpouseIncome = asNumber(spouseIncome);
    const currentRate = getNominalRate(province,safeTaxableIncome,contributionYear);
    const retirementRate = getNominalRate(province,safeRetirementIncome,contributionYear);
    const roomThisYear=Math.max(0,safeAvailableRoomNow);
    const yearlyContributionTarget=Math.max(0,safeAnnualContribution);
    const projection=projectRrspContributions({year:contributionYear,province,income:safeTaxableIncome,earnedIncome:asNumber(earnedIncome),pensionAdjustment:asNumber(pensionAdjustment),room:roomThisYear,annualContribution:yearlyContributionTarget,balance:safeCurrentBalance,annualReturn:safeExpectedReturn,years:safeYearsToRetirement,reinvestRefund});
    const baseAnnualLimit=projection.baseAnnualLimit;
    const yearlyBreakdown=projection.rows;
    const yearlyContributionUsedYearOne=yearlyBreakdown[0].plannedContribution;
    const taxRefundYearOne=yearlyBreakdown[0].refund;
    const {totalContributions,totalRefunds,totalReinvested}=projection;
    const projectedBalance=Math.round(projection.projectedBalance);
    const projectedGrowth=Math.round(projection.projectedGrowth);
    const chartLabels=yearlyBreakdown.map(row=>`Year ${row.year}`);
    const chartValues=yearlyBreakdown.map(row=>Math.round(row.balance));
    const afterTaxRetirementValue = Math.round(projectedBalance * (1 - retirementRate));
    const taxRateGap = currentRate - retirementRate;
    const firstRrifMinimum = Math.round(projectedBalance * ((RRIF_MINIMUM_RATES[71] || 5.28) / 100));
    const splitRetirementRate = useSpousalComparison
      ? (
          getNominalRate(province, safeRetirementIncome / 2,contributionYear) +
          getNominalRate(province, safeSpouseIncome + safeRetirementIncome / 2,contributionYear)
        ) / 2
      : retirementRate;
    const simplifiedSpousalBenefit = useSpousalComparison
      ? Math.round(projectedBalance * Math.max(0, retirementRate - splitRetirementRate))
      : 0;

    let interpretation = 'The RRSP looks useful, but the right next step is comparing the deduction against TFSA or FHSA flexibility before you commit the next dollar.';
    if (roomThisYear === 0) {
      interpretation = 'This plan is room-constrained today. Check your Notice of Assessment before relying on the contribution path, especially if you expect carryforward or recent deduction updates.';
    } else if (yearlyContributionTarget > roomThisYear) {
      interpretation = 'Your planned contribution is larger than the room estimate you entered for this year. The RRSP may still be right, but the timing likely needs to be staged or checked against carryforward room first.';
    } else if (taxRateGap >= 0.08) {
      interpretation = 'This is the classic strong RRSP setup: the deduction is meaningful today and the expected retirement tax rate looks lower, so the tax arbitrage is doing real work.';
    } else if (taxRateGap <= 0) {
      interpretation = 'The RRSP is less obvious here because the current deduction may not be much stronger than the tax rate you expect later. That usually means the TFSA deserves a direct comparison before you proceed.';
    } else if (reinvestRefund) {
      interpretation = 'This RRSP plan gets stronger because the refund is being put back to work. Reinvesting the deduction often matters more than chasing tiny differences in investment products.';
    }

    return {
      baseAnnualLimit,
      roomThisYear: Math.round(roomThisYear),
      contributionUsedYearOne: Math.round(yearlyContributionUsedYearOne),
      taxRefundYearOne: Math.round(taxRefundYearOne),
      totalContributions: Math.round(totalContributions),
      totalRefunds: Math.round(totalRefunds),
      totalReinvested: Math.round(totalReinvested),
      projectedBalance,
      projectedGrowth,
      afterTaxRetirementValue,
      firstRrifMinimum,
      currentRate,
      retirementRate,
      splitRetirementRate,
      taxRateGap,
      simplifiedSpousalBenefit,
      interpretation,
      nextYearRoomEstimate: Math.round(yearlyBreakdown[0]?.nextYearRoom ?? baseAnnualLimit),
      chartLabels,
      chartValues,
      yearlyBreakdown,
    };
  }, [annualContribution, availableRoomNow, earnedIncome,pensionAdjustment, contributionYear, currentBalance, expectedReturn, province, reinvestRefund, retirementIncome, spouseIncome, taxableIncome, useSpousalComparison, yearsToRetirement]);

  const chartData = {
    labels: result.chartLabels,
    datasets: [
      {
        label: 'Projected RRSP balance',
        data: result.chartValues,
        fill: true,
        backgroundColor: 'rgba(231, 171, 87, 0.12)',
        borderColor: '#E7AB57',
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  return (
    <main className="eft-calculator-page eft-workspace mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <SEO
        title="RRSP Contribution Calculator Canada 2026 & 2027 | Tax Savings"
        description="Calculate your estimated RRSP tax savings, personal contribution room and retirement balance in Canada. Compare 2026 and 2027 progressive tax estimates and refund reinvestment."
        canonical="https://easyfinancetools.com/tools/rrsp-calculator"
      />
      <ToolPageSchema
        name="RRSP Contribution Calculator Canada 2026 & 2027"
        description="Canadian RRSP planning tool for contribution room, refund value, retirement projections, and RRIF context."
        canonical="https://easyfinancetools.com/tools/rrsp-calculator"
        category="FinanceApplication"
      />
      <FAQSchema faqs={RRSP_FAQS} />

      <header className="mb-7 max-w-4xl">
          <div className="mb-5 inline-flex rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-secondary dark:bg-slate-800">
            RRSP planning for Canadian investors
          </div>
          <h1 className="eft-display text-3xl font-extrabold text-primary dark:text-white sm:text-4xl md:text-5xl">RRSP Contribution Calculator Canada</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-600 dark:text-slate-300">
            Estimate deduction benefits, then compare your retirement outlook. Real RRSP room comes from your CRA Notice of Assessment.
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><a href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html" className="underline">CRA RRSP dollar ceilings</a> verified December 10, 2026: $33,810 for 2026; $35,390 for 2027. Your deduction limit may differ.
          </p>


      </header>
      <a href="#rrsp-quick-results" className="focus-ring mb-5 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-primary dark:border-teal-900 dark:bg-teal-950/40 dark:text-white lg:hidden">
        <span><span className="block text-xs font-semibold">Estimated RRSP deduction benefit</span><strong className="eft-metric mt-1 block text-xl">{formatCurrency(result.taxRefundYearOne)}</strong></span>
        <span className="shrink-0 font-bold text-secondary">See results ↓</span>
      </a>
      <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,.84fr)]" aria-label="RRSP calculator inputs and results">
        <aside className="eft-surface h-fit p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">YOUR INPUTS</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Start with your RRSP numbers</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Start with a contribution amount and your income; refine retirement projections in the optional section.
          </p>

          <div className="mt-6 space-y-5">
            <ScenarioInput
              label="Planned annual contribution"
              value={annualContribution}
              onChange={(event) => setAnnualContribution(parseNumericInput(event.target.value))}
              min={0}
              step={500}
              suffix="CAD"
              helpText={`Estimated new room before pension adjustments at the assumed earned income: ${formatCurrency(result.baseAnnualLimit)}.`}
            />

          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-800">
            <label htmlFor="rrsp-year" className="text-sm font-bold text-primary dark:text-white">Tax and contribution year</label>
            <select id="rrsp-year" value={contributionYear} onChange={e=>setContributionYear(Number(e.target.value))} className="min-h-11 rounded-lg border border-slate-300 px-3 dark:border-slate-600 dark:bg-slate-900"><option value={2026}>2026 · $33,810</option><option value={2027} disabled={province==="QC"}>2027 · {formatCurrency(getRrspDollarLimit(2027))} (preview)</option></select>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">The selected year changes modeled income tax brackets and the published RRSP ceiling. Quebec is available for 2026 only. Confirm personal room separately.</p>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">Province</label>
              <select
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {CANADIAN_PROVINCES.map((item) => (
                  <option key={item.value} value={item.value} disabled={contributionYear===2027&&item.value==="QC"}>{item.label}</option>
                ))}
              </select>
            </div>
            <ScenarioInput
              label="Taxable income before RRSP deduction"
              value={taxableIncome}
              onChange={(event) => setTaxableIncome(parseNumericInput(event.target.value))}
              min={0}
              step={1000}
              suffix="CAD"
            />
            <ScenarioInput
              label="Available RRSP room now"
              value={availableRoomNow}
              onChange={(event) => setAvailableRoomNow(parseNumericInput(event.target.value))}
              min={0}
              step={500}
              suffix="CAD"
              helpText="Enter actual remaining contribution room, net of unused contributions; check your latest CRA Notice of Assessment and current-year records."
            />
            <details className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <summary className="cursor-pointer text-sm font-bold text-primary dark:text-white">Retirement projections and spousal options</summary>
              <div className="mt-4 space-y-5">
            <ScenarioInput label="Annual earned income for room estimate" value={earnedIncome} onChange={e=>setEarnedIncome(parseNumericInput(e.target.value))} min={0} step={1000} suffix="CAD" helpText="Prior-year earned income determines new room for the selected year; the projection assumes the same earned income in later years." />
            <ScenarioInput label="Annual pension adjustment" value={pensionAdjustment} onChange={e=>setPensionAdjustment(parseNumericInput(e.target.value))} min={0} step={100} suffix="CAD" helpText="Applied to projected future new room. Your entered current room already reflects applicable adjustments." />
            <ScenarioInput
              label="Current RRSP balance"
              value={currentBalance}
              onChange={(event) => setCurrentBalance(parseNumericInput(event.target.value))}
              min={0}
              step={500}
              suffix="CAD"
            />
            <ScenarioInput
              label="Expected annual growth"
              value={expectedReturn}
              onChange={(event) => setExpectedReturn(parseNumericInput(event.target.value))}
              min={0}
              max={12}
              step={0.5}
              suffix="%"
            />
            <ScenarioInput
              label="Years to retirement"
              value={yearsToRetirement}
              onChange={(event) => setYearsToRetirement(parseNumericInput(event.target.value, { integer: true }))}
              min={1}
              max={40}
              step={1}
              suffix="yrs"
            />
            <ScenarioInput
              label="Retirement income assumption"
              value={retirementIncome}
              onChange={(event) => setRetirementIncome(parseNumericInput(event.target.value))}
              min={0}
              step={1000}
              suffix="CAD"
              helpText="Used to estimate the withdrawal tax rate later."
            />

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={reinvestRefund}
                  onChange={(event) => setReinvestRefund(event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span>
                  <span className="block font-semibold text-slate-800 dark:text-slate-100">Reinvest the RRSP refund</span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                    Reinvest the prior year’s estimated tax savings next year, only after the planned contribution and only within remaining room. Any excess savings stay outside this projection.
                  </span>
                </span>
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={useSpousalComparison}
                  onChange={(event) => setUseSpousalComparison(event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span>
                  <span className="block font-semibold text-slate-800 dark:text-slate-100">Compare a spousal RRSP angle</span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                    Useful when retirement income may be uneven between partners.
                  </span>
                </span>
              </label>
            </div>

            {useSpousalComparison ? (
              <ScenarioInput
                label="Spouse retirement income assumption"
                value={spouseIncome}
                onChange={(event) => setSpouseIncome(parseNumericInput(event.target.value))}
                min={0}
                step={1000}
                suffix="CAD"
              />
            ) : null}
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Expand to change growth, timeline, retirement income and spousal assumptions. These influence projected retirement value.</p>
            </details>
          </div>

          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-800 dark:bg-blue-900/20">
            <p className="font-semibold text-blue-800 dark:text-blue-200">Current planning view</p>
            <ul className="mt-2 space-y-2 text-blue-700 dark:text-blue-300">
              <li>Base annual RRSP limit estimate: {formatCurrency(result.baseAnnualLimit)}</li>
              <li>Current nominal bracket rate: {Math.round(result.currentRate * 1000) / 10}%</li>
              <li>Retirement-rate assumption: {Math.round(result.retirementRate * 1000) / 10}%</li>
            </ul>
          </div>
        </aside>
        <div id="rrsp-quick-results" className="eft-surface scroll-mt-24 p-5 sm:p-7 lg:sticky lg:top-24" aria-label="Estimated RRSP results" aria-live="polite">
          <p className="eft-eyebrow">LIVE SCENARIO · {contributionYear} TAX MODEL</p>
          <h2 className="mt-2 text-xl font-extrabold text-primary dark:text-white">Estimated refund and retirement tradeoff</h2>
          <div className="mt-4 grid gap-3">
            <ResultMetric
              label="Estimated refund this year"
              value={formatCurrency(result.taxRefundYearOne)}
              hint="Estimated progressive income tax before minus after the eligible deduction; not a guaranteed refund."
              tone="primary"
            />
            <ResultMetric
              label={`Projected RRSP balance in ${yearsToRetirement} years`}
              value={formatCurrency(result.projectedBalance)}
              hint={`Includes ${formatCurrency(result.projectedGrowth)} of projected growth.`}
              tone="success"
            />
            <ResultMetric
              label="Simplified after-tax retirement value"
              value={formatCurrency(result.afterTaxRetirementValue)}
              hint={`Using a ${Math.round(result.retirementRate * 1000) / 10}% retirement-rate assumption.`}
              tone="warning"
            />
          </div>
          <p className="mt-4 text-xs leading-6 text-slate-600 dark:text-slate-300">This is a simplified income-tax estimate, not a promised CRA refund. Personal room must be confirmed from CRA and transaction records. Other credits, benefits and payroll contributions are not modeled. The selected tax-year assumptions are held constant in future projections.</p>
          <a href="#rrsp-projection-chart" className="focus-ring mt-4 inline-flex min-h-11 items-center text-sm font-bold text-secondary hover:underline">Jump to the retirement chart ↓</a>
        </div>
      </section>
      <section id="rrsp-in-depth" className="mt-10 scroll-mt-24" aria-label="RRSP methodology and detailed analysis">
        <div className="mb-6 border-b border-slate-200 pb-5 dark:border-slate-700">
          <p className="eft-eyebrow">UNDERSTAND YOUR RESULT</p>
          <h2 className="mt-1 text-2xl font-extrabold text-primary dark:text-white">Assumptions, risks and deeper analysis</h2>
          <ToolByline lastUpdated={CONTENT_LAST_REVIEWED} reviewer="Reviewed against CRA RRSP rules" />
        </div>
          <div className="mt-6">
            <EducationalDisclaimer />
            <OfficialSourceNote
              body="RRSP deduction room, contribution deadlines, and deduction treatment should be verified with CRA before contributing."
              sources={[rrspOfficialSources[0], rrspOfficialSources[1]]}
            />
            <ContributorReviewBox className="mt-4" />
            <SourceVerificationBlock
              className="mt-4"
              lastUpdated={CONTENT_LAST_REVIEWED}
              sources={[rrspOfficialSources[0], rrspOfficialSources[1], rrspOfficialSources[2]]}
              checked={["RRSP contribution and deduction source references", "Refund and retirement-tax caveats", "RRIF context", "Next-step account comparison links"]}
              limitations={["Actual RRSP room must be confirmed on CRA records or your Notice of Assessment.", "This tool does not prepare a tax return or model every credit, deduction, pension adjustment, or benefit interaction."]}
            />
            <YouTubeSupportSection
              className="mt-4"
              videoTitle="RRSP refund and deduction tradeoffs explained"
              videoDescription="Future video support can explain why the refund is only one part of the RRSP decision."
              calculatorLinks={[{ label: 'Account Decision Tool', href: '/tools/account-decision-tool' }, { label: 'TFSA calculator', href: '/tools/tfsa-calculator' }]}
              guideLinks={[{ label: 'TFSA vs RRSP vs FHSA guide', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada' }, { label: 'When RRSP makes sense', href: '/blog/when-rrsp-makes-sense-canada' }]}
            />
          </div>



          <InlineSourceTrust
            label="RRSP deduction source"
            note="Deduction-room and contribution-timing notes in this result reference CRA RRSP guidance."
            sources={[rrspOfficialSources[1], rrspOfficialSources[2]]}
          />

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <WhyThisToolExists>
              This tool exists because the RRSP decision is not just “how big is my refund?” It helps compare refund value, future withdrawal tax, room limits, and whether the refund gets reinvested.
            </WhyThisToolExists>
            <WhatCanBreakThisEstimate>
              Pension adjustments, unused carryforward room, spousal RRSP rules, benefit interactions, and a very different retirement tax rate can change the interpretation.
            </WhatCanBreakThisEstimate>
            <StressTestYourInputs>
              Toggle refund reinvestment and test a higher retirement income. If the RRSP only looks good when the refund is reinvested, make that behaviour part of the plan.
            </StressTestYourInputs>
          </div>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Interpretation</p>
            <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">What the RRSP scenario means in plain English</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{result.interpretation}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Current-rate edge</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">
                  {Math.round(result.taxRateGap * 1000) / 10} pts
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">The gap between your current marginal rate and retirement-rate assumption.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Next-year room estimate</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{formatCurrency(result.nextYearRoomEstimate)}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Assumes earned income and the base annual RRSP limit stay close to the current estimate.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Illustrative RRIF minimum at age 71</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{formatCurrency(result.firstRrifMinimum)}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">A simple preview of mandatory income once RRSP assets start converting to RRIF withdrawals.</p>
              </div>
            </div>
          </section>

          <div className="mt-8 grid gap-4">
            <ResultInsightCard title="The refund is only one part of the RRSP decision" tone="blue">
              <p>
                A larger refund can be helpful, but the RRSP works best when the deduction today is paired with a realistic withdrawal-tax plan later. The most useful question is whether this contribution beats the TFSA or FHSA after room, flexibility, refund use, and retirement income are considered together.
              </p>
            </ResultInsightCard>
            <DecisionFramework
              eyebrow="When RRSP becomes risky"
              title="The RRSP decision gets weaker when the refund is the whole story"
              intro="The RRSP can be excellent, but the calculator result should be read alongside future tax, liquidity, and behavior."
              items={[
                {
                  title: 'Refund is spent casually',
                  badge: 'Behavior',
                  signal: 'The deduction looks good, but the household balance sheet may not improve.',
                  whenItHelps: 'the refund is invested, used for debt reduction, or reserved for a planned goal.',
                  watchOut: 'the contribution is treated like a purchase discount.',
                },
                {
                  title: 'Future income may be similar',
                  badge: 'Tax spread',
                  signal: 'RRSP value depends on the gap between contribution and withdrawal tax rates.',
                  whenItHelps: 'current taxable income is clearly higher than expected retirement withdrawals.',
                  watchOut: 'pension, CPP, OAS, RRIF, or part-time income stack up later.',
                },
                {
                  title: 'Liquidity is still needed',
                  badge: 'Access',
                  signal: 'RRSP withdrawals can create taxable income at an awkward time.',
                  whenItHelps: 'the money is genuinely retirement-oriented.',
                  watchOut: 'the contribution competes with emergency savings or a near-term home goal.',
                },
                {
                  title: 'FHSA eligibility exists',
                  badge: 'First home',
                  signal: 'A first-home goal can change the account order.',
                  whenItHelps: 'FHSA room and purchase timeline are verified first.',
                  watchOut: 'RRSP is funded before checking the FHSA fit.',
                },
              ]}
            />
            <ScenarioBreakdown
              title="Read the RRSP result from three angles"
              rows={[
                {
                  label: 'Tax value today',
                  value: formatCurrency(result.taxRefundYearOne),
                  body: 'Estimated current-year refund from the contribution used in year one.',
                },
                {
                  label: 'Tax tradeoff later',
                  value: `${Math.round(result.taxRateGap * 1000) / 10} pts`,
                  body: 'Difference between estimated current marginal rate and retirement-rate assumption.',
                },
                {
                  label: 'After-tax lens',
                  value: formatCurrency(result.afterTaxRetirementValue),
                  body: 'Simplified retirement value after applying the withdrawal-rate assumption.',
                },
              ]}
            />
            <OptimizationTips
              title="Ways to strengthen the RRSP plan"
              items={[
                { title: 'Give the refund a job', body: 'Reinvest it, reduce debt, or redirect it intentionally. Letting it disappear into spending can weaken the RRSP advantage.' },
                { title: 'Check retirement income layers', body: 'CPP, OAS, pensions, RRIF withdrawals, and taxable investing can all change the future tax-rate assumption.' },
                { title: 'Use real room numbers', body: 'The Notice of Assessment matters more than a rough annual-limit estimate when you are close to the limit.' },
                { title: 'Compare against FHSA', body: 'If buying a first home is realistic, the FHSA may deserve priority before a standard RRSP contribution.' },
              ]}
            />
            <ImportantConsiderations
              title="RRSP withdrawal tax and contribution-room risks"
              items={[
                'Normal RRSP withdrawals are taxable and contribution room is not restored.',
                'The RRSP can be weaker when your future tax rate is similar to or higher than your current rate.',
                'Spousal RRSP, pension adjustment, and carryforward details can change the actual room and tax result.',
              ]}
            />
          </div>

          <section id="rrsp-projection-chart" className="eft-surface scroll-mt-24 mt-8 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Output</p>
                <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Projected RRSP balance over time</h2>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                2026 tax-year deadline: {RRSP_RULES.deductionDeadlineFor2026TaxYear}
              </div>
            </div>

            <div className="mt-6 h-[320px]">
              <Line
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (context) => `Balance: ${formatCurrency(Number(context.raw))}`,
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: {
                        callback: (value) => formatCurrency(Number(value)),
                      },
                    },
                  },
                }}
              />
            </div>
          </section>

          <CalculatorResultTrustPanel
            className="mt-8"
            assumptions={[
              `Tax savings use the difference in progressive income tax before and after deductions for ${province}, ${contributionYear}.`,
              `The retirement value uses a ${Math.round(result.retirementRate * 1000) / 10}% retirement-rate assumption.`,
              `Growth uses a ${expectedReturn}% annual return assumption over ${yearsToRetirement} years.`,
            ]}
            caveats={[
              'Actual RRSP deduction room should be confirmed on your CRA Notice of Assessment.',
              'RRSP withdrawals are taxable later, and contribution room is usually not restored after ordinary withdrawals.',
              'Refund value depends on credits, deductions, province, income timing, and whether the refund is reinvested.',
            ]}
            sources={[rrspOfficialSources[0], rrspOfficialSources[1], rrspOfficialSources[2]]}
            nextLinks={[
              { label: 'Read when RRSP makes sense', href: '/blog/when-rrsp-makes-sense-canada' },
              { label: 'Compare RRSP with TFSA and FHSA', href: '/tools/account-decision-tool' },
            ]}
          />
          <CalculatorResultGuidance
            className="mt-8"
            whatThisResultMeans={`This result may help you compare the current RRSP deduction against the later withdrawal tax assumption before deciding whether ${formatCurrency(asNumber(annualContribution))} belongs in an RRSP this year.`}
            assumptions={[
              `Current taxable income is modeled as ${formatCurrency(asNumber(taxableIncome))}.`,
              `Retirement income is modeled as ${formatCurrency(asNumber(retirementIncome))}.`,
              reinvestRefund ? 'Prior-year estimated tax savings are reinvested only within next-year room; any unused savings are excluded.' : 'The refund is not modeled as reinvested, which weakens some RRSP optimization cases.',
            ]}
            canadianTaxCaveat="Actual RRSP room comes from CRA records and your Notice of Assessment. Ordinary RRSP withdrawals are taxable and usually do not restore contribution room."
            sources={[rrspOfficialSources[0], rrspOfficialSources[1]]}
            relatedCalculator={{ label: 'TFSA Calculator', href: '/tools/tfsa-calculator' }}
            nextStepLinks={[
              { label: 'Compare TFSA vs RRSP vs FHSA', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada' },
              { label: 'Review when RRSP makes sense', href: '/blog/when-rrsp-makes-sense-canada' },
            ]}
          />
          <RelatedContent
            className="mt-8"
            title="Related RRSP decisions"
            intro="Use these next if the refund estimate looks meaningful but the account order is still uncertain."
            items={[
              { type: 'calculator', title: 'TFSA Calculator', href: '/tools/tfsa-calculator', body: 'Compare withdrawal flexibility and tax-free growth against RRSP deduction value.' },
              { type: 'guide', title: 'TFSA vs RRSP vs FHSA guide', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada', body: 'Put the RRSP result beside the other Canadian registered accounts.' },
              { type: 'guide', title: 'When RRSP makes sense', href: '/blog/when-rrsp-makes-sense-canada', body: 'Review the conditions where RRSP deductions are usually more useful.' },
            ]}
            trackingContext="rrsp_calculator_related_content"
          />

          <section className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                title: '2026 RRSP checklist',
                items: [
                  'Check your actual RRSP deduction room on your Notice of Assessment before contributing.',
                  'Compare the deduction today against expected tax on withdrawal later.',
                  'Decide in advance whether the refund will be reinvested, spent, or redirected to the TFSA.',
                  'Use the RRSP only after comparing it with TFSA or FHSA priorities if those accounts are also relevant.',
                ],
              },
              {
                title: 'How the RRSP works',
                items: [
                  `New room generally starts with 18% of prior-year earned income up to the annual ceiling (${formatCurrency(getRrspDollarLimit(contributionYear))} for ${contributionYear}), adjusted for pension and other CRA rules.`,
                  'Eligible deductions reduce taxable income; savings depend on the progressive brackets and credits crossed by the deduction.',
                  'Withdrawals are taxable later, so the account works best when the deduction today is more valuable than the tax later.',
                  'RRSP assets usually convert to a RRIF by the end of the year you turn 71.',
                ],
              },
              {
                title: 'When the RRSP is most useful',
                items: [
                  'Your current marginal tax rate is meaningfully higher than your expected retirement rate.',
                  'You will reinvest or intentionally use the refund rather than letting it disappear into spending.',
                  'You want a retirement-focused account and do not need the same withdrawal flexibility as the TFSA.',
                  'An FHSA is not the better first move for your current home-buying plan.',
                ],
              },
            ].map((section) => (
              <div key={section.title} className="surface-card p-5">
                <h2 className="text-xl font-bold text-primary dark:text-accent">{section.title}</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  {section.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-0.5 text-secondary">-</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Common mistakes</p>
              <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Where RRSP planning usually breaks down</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                <p><strong>Focusing only on the refund:</strong> the refund feels good, but the real question is whether the tax rate on withdrawal later will still leave the RRSP ahead of the TFSA.</p>
                <p><strong>Spending the refund automatically:</strong> the RRSP usually becomes much stronger when the refund is intentionally reinvested or redirected to another useful account.</p>
                <p><strong>Ignoring carryforward and actual room:</strong> this page uses your room estimate, but only CRA can confirm the real deduction room for this year.</p>
                <p><strong>Skipping the account comparison:</strong> if FHSA or TFSA are also legitimate options, the RRSP should compete on actual tax value, not on habit.</p>
              </div>
            </div>

            <div className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Year-by-year usage</p>
              <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Contribution, refund, and balance breakdown</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                      <th className="py-2 pr-4 font-semibold">Year</th>
                      <th className="py-2 pr-4 font-semibold">Room</th>
                      <th className="py-2 pr-4 font-semibold">Total deposited</th><th className="py-2 pr-4 font-semibold">Of which reinvested</th>
                      <th className="py-2 pr-4 font-semibold">Refund</th>
                      <th className="py-2 font-semibold">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600 dark:text-slate-300">
                    {result.yearlyBreakdown.map((row) => (
                      <tr key={row.year} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 pr-4 font-medium">Year {row.year}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.roomForYear)}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.contributionUsed)}</td><td className="py-2 pr-4">{formatCurrency(row.reinvested)}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.refund)}</td>
                        <td className="py-2">{formatCurrency(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {useSpousalComparison ? (
                <div className="mt-5 rounded-2xl border border-purple-200 bg-purple-50 p-4 text-sm dark:border-purple-800 dark:bg-purple-900/20">
                  <p className="font-semibold text-purple-800 dark:text-purple-300">Spousal RRSP context</p>
                  <p className="mt-2 text-purple-700 dark:text-purple-300">
                    Illustrative rate comparison only, not a determination of pension-splitting eligibility: {formatCurrency(result.simplifiedSpousalBenefit)} difference using hypothetical rates on the projected balance. Actual withdrawals, eligibility and attribution rules can differ.
                  </p>
                </div>
              ) : null}
            </div>
          </section>
      </section>

      <section className="eft-surface mt-10 p-5 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Example calculation</p>
        <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Read the RRSP result as refund value plus future tax tradeoff</h2>
        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
          In this scenario, the estimated current-year refund is {formatCurrency(result.taxRefundYearOne)} and the
          projected RRSP balance after {yearsToRetirement} years is {formatCurrency(result.projectedBalance)}. The
          refund is useful only if the later withdrawal tax, retirement-income assumptions, and TFSA/FHSA alternatives
          still leave the RRSP ahead.
        </p>
      </section>

      <CalculatorCaseStudy
        title="Ontario resident earning $65,000 deciding whether the RRSP refund is worth it"
        scenario="A 35-year-old Ontario employee has $8,000 of RRSP room, no employer pension adjustment beyond what is already on CRA records, and is deciding whether to contribute $4,000 or keep the money flexible in a TFSA."
        inputs={[
          'Province: Ontario',
          'Employment income: $65,000',
          'RRSP contribution tested: $4,000',
          'Refund use: reinvested rather than spent',
        ]}
        result="The calculator estimates the current deduction value and shows how reinvesting the refund can change the long-term comparison."
        interpretation="The RRSP is strongest if the current tax rate is meaningfully higher than the expected retirement withdrawal rate and the refund is used intentionally. If the refund is spent, the TFSA comparison often becomes tighter."
        limitation="This example does not model employer pension details, exact tax credits, future salary changes, or retirement benefit recovery tax."
      />

      <MethodologyPanel
        title="How this calculator works: RRSP refund and growth assumptions"
        summary="This page estimates RRSP refund value using your current income and province, then projects balance growth using the contribution pace, room estimate, and retirement assumptions you enter."
        updated={CONTENT_LAST_REVIEWED}
        reviewer="Gourav Kumar"
        assumptions={[
          `New RRSP room uses 18% of assumed prior-year earned income, capped at the published annual limit, less the entered pension adjustment for future years. The 2028 ceiling is held constant thereafter as an assumption; actual personal room must be confirmed with CRA.`,
          'This tool uses your entered available RRSP room as the current-year constraint and assumes the base annual room estimate remains similar in future years.',
          'Deduction savings use progressive federal and provincial income tax and basic credits. Retirement withdrawal value is a hypothetical flat nominal bracket-rate illustration, not a forecast of actual lifetime tax.',
          'Growth uses a fixed annual return assumption and does not model changing salaries, market volatility, pension income, or exact RRIF taxation rules.',
        ]}
        sources={[
          { label: 'CRA: RRSPs and related plans', href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans.html' },
          { label: 'CRA: RRIF minimum withdrawal factors', href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/registered-retirement-income-fund-rrif/receiving-income-a-rrif.html' },
          { label: 'EasyFinanceTools methodology', href: 'https://easyfinancetools.com/methodology' },
        ]}
        note="Educational planning tool only. Confirm deduction room, contribution deadlines, spousal RRSP rules, and retirement-income assumptions before acting."
      />

      <SourceList
        title="Official RRSP sources to verify"
        intro="Use these CRA references to confirm deduction room, contribution timing, and tax-return treatment before making a real RRSP contribution."
        sources={rrspOfficialSources}
      />

      <ReferenceSection
        eyebrow="Source review"
        title="Primary references to refresh when RRSP rules change"
        intro="When annual RRSP limits or deduction-deadline details change, update the shared finance config first, then re-check these sources."
        references={[
          {
            label: 'CRA RRSP overview',
            body: 'Primary source for RRSP deduction room, contribution rules, withdrawals, and spousal RRSP context.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans.html',
          },
          {
            label: 'CRA RRIF withdrawal guidance',
            body: 'Use this to verify minimum withdrawal percentages and conversion rules once RRSP assets become RRIF assets.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/registered-retirement-income-fund-rrif/receiving-income-a-rrif.html',
          },
          {
            label: 'Deduction deadline page',
            body: 'Useful for verifying which contributions apply to the current tax year and when the deadline moves.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/contributions.html',
          },
          {
            label: 'Local config to update',
            body: 'Refresh RRSP annual limits, RRIF rates, and default assumptions in src/config/financial.js when the new tax year is known.',
          },
        ]}
        note="Manual review needed each year: confirm RRSP max contribution limit, deduction deadline, and any RRIF factor changes."
      />

      <ActionableNextSteps
        toolName="rrsp_decision_tool"
        title="What to do next with the RRSP result"
        intro="The best use of this result is to move from a refund estimate into an account-priority decision. Confirm room, compare the RRSP against TFSA or FHSA, then decide how the refund should actually be used."
        meaning={`${formatCurrency(result.projectedBalance)} is the directional RRSP balance if your room estimate, refund strategy, and retirement assumptions hold up. The stronger the current deduction looks relative to the retirement-rate assumption, the more the RRSP deserves the next contribution.`}
        steps={[
          'Confirm actual RRSP deduction room on your Notice of Assessment before contributing.',
          'Compare the RRSP against TFSA or FHSA if another registered account is competing for the next contribution.',
          'Decide in advance whether the refund will be reinvested, used for debt reduction, or redirected to the TFSA.',
        ]}
        actions={[
          {
            title: 'Compare TFSA vs RRSP',
            body: 'Move from refund math into a clearer account-priority decision.',
            href: '/blog/tfsa-vs-rrsp-canada-2026',
            ctaLabel: 'compare_tfsa_vs_rrsp',
          },
          {
            title: 'Open the TFSA planner',
            body: 'Model the same contribution path inside the TFSA before you lock in the RRSP choice.',
            href: '/tools/tfsa-calculator',
            ctaLabel: 'open_tfsa_calculator',
          },
          {
            title: 'Open the FHSA planner',
            body: 'If a first-home purchase is still on the horizon, compare the RRSP deduction against the FHSA structure before proceeding.',
            href: '/tools/fhsa-calculator',
            ctaLabel: 'open_fhsa_calculator',
          },
        ]}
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
      />

      <FAQ includeSchema={false} items={RRSP_FAQS} />
    </main>
  );
}
