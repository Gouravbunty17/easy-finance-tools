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
import ToolByline from '../../components/ToolByline';
import ToolPageSchema from '../../components/ToolPageSchema';
import EducationalDisclaimer from '../../components/EducationalDisclaimer';
import ReferenceSection from '../../components/ReferenceSection';
import SourceList from '../../components/SourceList';
import TrackedLink from '../../components/TrackedLink';
import ResultInsightCard from '../../components/ResultInsightCard';
import OptimizationTips from '../../components/OptimizationTips';
import ScenarioBreakdown from '../../components/ScenarioBreakdown';
import DecisionFramework from '../../components/DecisionFramework';
import InlineSourceTrust from '../../components/InlineSourceTrust';
import ResultInterpretation from '../../components/ResultInterpretation';
import WatchOutBox from '../../components/WatchOutBox';
import RelatedTools from '../../components/RelatedTools';
import NextStepLinks from '../../components/NextStepLinks';
import PrivacyNote from '../../components/PrivacyNote';
import CalculatorResultTrustPanel from '../../components/CalculatorResultTrustPanel';
import CalculatorResultGuidance from '../../components/CalculatorResultGuidance';
import RelatedContent from '../../components/RelatedContent';
import ContributorReviewBox from '../../components/ContributorReviewBox';
import SourceVerificationBlock from '../../components/SourceVerificationBlock';
import { StressTestYourInputs, WhatCanBreakThisEstimate, WhyThisToolExists } from '../../components/ToolTrustBlocks';
import {
  CONTENT_LAST_REVIEWED,
  DATA_SNAPSHOT_LABEL,
  DEFAULT_ASSUMPTIONS,
  DIVIDEND_ETF_DATA,
  DIVIDEND_INCOME_GOALS,
  getDividendEtfById,
} from '../../config/financial';
import { dividendTaxOfficialSources, tfsaOfficialSources } from '../../config/officialSources';
import { trackToolCalculate, trackToolStart } from '../../lib/analytics';
import { asNumber, parseNumericInput } from '../../lib/numericInputs';
import { distributionTaxAssumption, distributionReporting } from '../../lib/dividendTaxEstimate.mjs';

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const ETF_FAQS = [
  {
    q: 'What does dividend yield mean?',
    a: 'Dividend yield is the annual cash distribution divided by the fund price. It helps estimate income, but it does not tell you whether the payout is stable or whether the ETF is the best total-return option for your account.',
  },
  {
    q: 'Is a higher-yield ETF always better for a TFSA?',
    a: 'No. A higher yield can come with concentration risk, covered-call drag, or slower capital growth. The TFSA job matters first: if the account is for long-term growth, a plain broad-market ETF may still be the stronger choice.',
  },
  {
    q: 'Why does DRIP change the result so much?',
    a: 'If you reinvest distributions, each payment buys more units and future distributions are calculated on a larger balance. That is why DRIP can materially change long-term outcomes, especially over 10 years or more.',
  },
  {
    q: 'Can I rely on these ETF yields as current market quotes?',
    a: 'No. The ETF table on this page is an illustrative planning snapshot, not a live quote feed. Refresh the data before making a real allocation decision.',
  },
  {
    q: 'Should income ETFs live in a TFSA?',
    a: 'Often yes if the goal is tax-free cash flow and the holdings fit your overall plan. The right answer still depends on whether the account should be used for income, growth, or a mix of both.',
  },
];

const VISIBLE_DIVIDEND_ETFS = DIVIDEND_ETF_DATA.filter((etf) => etf.id !== 'custom');

function buildDividendInitialState(initialValues = {}) {
  const selectedEtfId = initialValues.selectedEtfId ?? DEFAULT_ASSUMPTIONS.etfIncome.selectedEtfId;
  const selectedEtf = getDividendEtfById(selectedEtfId);

  return {
    selectedEtfId,
    investmentAmount: initialValues.investmentAmount ?? DEFAULT_ASSUMPTIONS.etfIncome.investmentAmount,
    yieldInput: initialValues.yieldInput ?? initialValues.customYield ?? selectedEtf.yield,
    dividendGrowth: initialValues.dividendGrowth ?? initialValues.customDividendGrowth ?? selectedEtf.dividendGrowth,
    priceGrowth: initialValues.priceGrowth ?? initialValues.customPriceGrowth ?? selectedEtf.priceGrowth,
    years: initialValues.years ?? DEFAULT_ASSUMPTIONS.etfIncome.years,
    additionalMonthly: initialValues.additionalMonthly ?? DEFAULT_ASSUMPTIONS.etfIncome.additionalMonthly,
    dripEnabled: initialValues.dripEnabled ?? DEFAULT_ASSUMPTIONS.etfIncome.dripEnabled,
    accountType: initialValues.accountType ?? ((initialValues.useTfsa ?? DEFAULT_ASSUMPTIONS.etfIncome.useTfsa) ? 'tfsa' : 'taxable'),
    distributionType: initialValues.distributionType ?? 'mixed',
    provincialCredit: initialValues.provincialCredit ?? 0,
    unrecoveredWithholding: initialValues.unrecoveredWithholding ?? 0,
    marginalTaxRate: initialValues.marginalTaxRate ?? DEFAULT_ASSUMPTIONS.etfIncome.marginalTaxRate,
  };
}

export function formatDividendCurrency(value, digits = 0) {
  return Number(value || 0).toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

export function formatDividendPercent(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}

function SummaryCard({ label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'bg-white text-primary dark:bg-gray-800 dark:text-accent',
    primary: 'bg-gradient-to-br from-primary to-secondary text-white',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  };

  return (
    <div className={`rounded-2xl border border-slate-200 p-5 dark:border-slate-700 ${tones[tone] || tones.default}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      {hint ? <p className="mt-2 text-sm opacity-80">{hint}</p> : null}
    </div>
  );
}

function NumericField({ label, value, onChange, step, min, max, suffix, helpText }) {
  const inputId = `dividend-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const helpId = helpText ? `${inputId}-help` : undefined;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type="number"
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

function DividendTaxControls({model}) {
  const {accountType,setAccountType,distributionType,setDistributionType,provincialCredit,setProvincialCredit,unrecoveredWithholding,setUnrecoveredWithholding,marginalTaxRate,setMarginalTaxRate,results,trackStartOnce} = model;
  const taxable=accountType==='taxable';
  const canadian=distributionType==='eligible'||distributionType==='noneligible';
  const reporting=distributionReporting(results.firstYearIncome,distributionType);
  const selectClass="mt-2 w-full rounded-xl border border-slate-300 p-3 dark:border-slate-600 dark:bg-slate-900";
  const setNumeric=setter=>event=>{trackStartOnce();setter(parseNumericInput(event.target.value));};
  return <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
    <label className="block text-sm font-semibold">Account type<select className={selectClass} value={accountType} onChange={e=>{trackStartOnce();setAccountType(e.target.value);trackToolCalculate('etf_income_dividend_simulator',{action:'account_type_toggle',account_type:e.target.value,use_tfsa:e.target.value==='tfsa'});}}><option value="tfsa">TFSA</option><option value="rrsp">RRSP (before withdrawal tax)</option><option value="taxable">Non-registered</option></select></label>
    {taxable && <>
      <label className="block text-sm font-semibold">Distribution tax character<select className={selectClass} value={distributionType} onChange={e=>{trackStartOnce();setDistributionType(e.target.value);}}>
        <option value="mixed">Mixed ETF distribution / custom effective tax rate</option>
        <option value="eligible">Eligible Canadian dividends</option>
        <option value="noneligible">Non-eligible Canadian dividends</option>
        <option value="ordinary">Foreign dividends or interest</option>
        <option value="capitalGain">Capital gain distributions</option>
        <option value="roc">Return of capital (adequate cost base only)</option>
      </select></label>
      {distributionType!=='roc' && <NumericField label={distributionType==='mixed'?'Assumed effective Canadian tax on cash distributions':'Assumed combined ordinary marginal tax rate'} value={marginalTaxRate} onChange={setNumeric(setMarginalTaxRate)} min={0} max={100} step={0.5} suffix="%" helpText={distributionType==='mixed'?'Enter a blended rate from your own tax estimate; not an automatic ETF tax rate.':'Flat-rate estimate only; does not calculate brackets, surtax or credit phaseouts.'}/>}
      {canadian && <><NumericField label="Provincial dividend credit (% of grossed-up dividend)" value={provincialCredit} onChange={setNumeric(setProvincialCredit)} min={0} max={100} step={0.01} suffix="%" helpText="Enter your province and year’s applicable credit rate; default 0 omits it. Not suitable for Quebec abatement or Ontario surtax interactions."/><p className="text-xs leading-6">First-year taxable dividend: {formatDividendCurrency(reporting.taxableAmount,2)}. Potential federal dividend credit: {formatDividendCurrency(reporting.federalCredit,2)}. Assumes usable credits; negative incremental tax is not modeled.</p></>}
      {distributionType==='roc' && <p className="text-xs leading-6 text-amber-800 dark:text-amber-200">Return of capital generally reduces ACB. Amounts below zero can trigger a capital gain; this projection does not track ACB or tax at sale. Use only for an illustrative period with adequate remaining ACB.</p>}
    </>}
    <NumericField label="Unrecovered foreign withholding (% of gross distributions)" value={unrecoveredWithholding} onChange={setNumeric(setUnrecoveredWithholding)} min={0} max={100} step={0.5} suffix="%" helpText="Enter only additional withholding not already reflected in yield or recovered through credits. Default 0 is an assumption, not a treaty determination."/>
    <p className="text-xs leading-6">Modeled domestic tax: {formatDividendPercent(results.taxAssumption.domesticRate*100)}. Combined cash tax drag: {formatDividendPercent(results.taxAssumption.totalRate*100)}. {accountType==='rrsp'?'Distributions remain inside the RRSP; withdrawals are generally taxable and are not modeled.':accountType==='tfsa'?'Qualified holdings generally have no Canadian income tax inside a TFSA; foreign withholding may still apply.':'Verify tax-slip character and credits; this is not a tax return.'}</p>
  </div>;
}

export function useDividendCalculatorModel(initialValues = {}) {
  const initialScenario = buildDividendInitialState(initialValues);
  const [selectedEtfId, setSelectedEtfId] = useState(initialScenario.selectedEtfId);
  const [investmentAmount, setInvestmentAmount] = useState(initialScenario.investmentAmount);
  const [yieldInput, setYieldInput] = useState(initialScenario.yieldInput);
  const [dividendGrowth, setDividendGrowth] = useState(initialScenario.dividendGrowth);
  const [priceGrowth, setPriceGrowth] = useState(initialScenario.priceGrowth);
  const [years, setYears] = useState(initialScenario.years);
  const [additionalMonthly, setAdditionalMonthly] = useState(initialScenario.additionalMonthly);
  const [dripEnabled, setDripEnabled] = useState(initialScenario.dripEnabled);
  const [accountType, setAccountType] = useState(initialScenario.accountType);
  const useTfsa = accountType === 'tfsa';
  const setUseTfsa = checked => setAccountType(checked ? 'tfsa' : 'taxable');
  const [distributionType,setDistributionType] = useState(initialScenario.distributionType);
  const [provincialCredit,setProvincialCredit] = useState(initialScenario.provincialCredit);
  const [unrecoveredWithholding,setUnrecoveredWithholding] = useState(initialScenario.unrecoveredWithholding);
  const [marginalTaxRate, setMarginalTaxRate] = useState(initialScenario.marginalTaxRate);
  const [hasTrackedStart, setHasTrackedStart] = useState(false);

  const selectedEtf = getDividendEtfById(selectedEtfId);

  const trackStartOnce = () => {
    if (hasTrackedStart) return;
    trackToolStart('etf_income_dividend_simulator', { entry_point: 'input_interaction' });
    setHasTrackedStart(true);
  };

  const applyEtf = (id) => {
    const etf = getDividendEtfById(id);
    trackStartOnce();
    trackToolCalculate('etf_income_dividend_simulator', {
      action: 'preset_select',
      preset_name: etf.ticker,
    });
    setSelectedEtfId(id);
    setYieldInput(etf.yield);
    setDividendGrowth(etf.dividendGrowth);
    setPriceGrowth(etf.priceGrowth);
  };

  const results = useMemo(() => {
    const safeInvestment = Math.max(0, asNumber(investmentAmount));
    const safeYield = Math.max(0, asNumber(yieldInput));
    const safeDividendGrowth = asNumber(dividendGrowth);
    const safePriceGrowth = asNumber(priceGrowth);
    const safeYears = Math.max(1, asNumber(years, 1));
    const safeAdditionalMonthly = Math.max(0, asNumber(additionalMonthly));
    const taxAssumption = distributionTaxAssumption({accountType,distributionType,ordinaryRate:asNumber(marginalTaxRate),provincialCredit:asNumber(provincialCredit),unrecoveredWithholding:asNumber(unrecoveredWithholding)});

    let balance = safeInvestment;
    let totalContributions = safeInvestment;
    let totalCashTaken = 0;

    const rows = [];

    for (let year = 1; year <= safeYears; year += 1) {
      const currentYield = safeYield * Math.pow(1 + safeDividendGrowth / 100, year - 1);
      const grossAnnualIncome = balance * (currentYield / 100);
      const afterTaxIncome = grossAnnualIncome * taxAssumption.retainedFraction;

      if (dripEnabled) {
        balance += afterTaxIncome;
      } else {
        totalCashTaken += afterTaxIncome;
      }

      const annualContribution = safeAdditionalMonthly * 12;
      balance += annualContribution;
      totalContributions += annualContribution;
      balance *= 1 + safePriceGrowth / 100;

      rows.push({
        year,
        grossAnnualIncome,
        afterTaxIncome,
        monthlyIncome: afterTaxIncome / 12,
        balance,
        currentYield,
        totalCashTaken,
      });
    }

    const firstYearIncome = safeInvestment * (safeYield / 100);
    const afterTaxFirstYearIncome = firstYearIncome * taxAssumption.retainedFraction;
    const finalYear = rows[rows.length - 1] || {
      afterTaxIncome: afterTaxFirstYearIncome,
      monthlyIncome: afterTaxFirstYearIncome / 12,
      balance: safeInvestment,
      totalCashTaken,
    };
    const effectiveYield = safeYield / 100 * taxAssumption.retainedFraction;
    const capitalRequired = DIVIDEND_INCOME_GOALS.map((goal) => ({
      goal,
      monthlyIncome: goal,
      capital: effectiveYield > 0 ? (goal * 12) / effectiveYield : null,
    }));

    let interpretation = 'This income plan works best if the ETF actually matches the job of the account and the yield assumption is realistic.';
    if (safeYield >= 8) {
      interpretation = 'The projected income is driven by a high-yield assumption. That can be useful for planning, but it deserves extra scrutiny around covered-call drag, concentration, and total-return tradeoffs.';
    } else if (dripEnabled && safeYears >= 10) {
      interpretation = 'This scenario leans on reinvestment to turn monthly cash flow into a larger future income stream. That is often a better long-term fit than chasing the highest current yield.';
    } else if (!dripEnabled) {
      interpretation = 'This plan prioritizes current cash flow over compounding. That can be reasonable, but it usually means slower future income growth.';
    }

    return {
      firstYearIncome,
      taxAssumption,
      afterTaxFirstYearIncome,
      finalAnnualIncome: finalYear.afterTaxIncome,
      finalMonthlyIncome: finalYear.monthlyIncome,
      projectedBalance: finalYear.balance,
      totalContributions,
      totalCashTaken: finalYear.totalCashTaken,
      yieldOnContribution: totalContributions > 0 ? finalYear.afterTaxIncome / totalContributions : 0,
      capitalRequired,
      rows,
      interpretation,
    };
  }, [additionalMonthly, dividendGrowth, dripEnabled, investmentAmount, marginalTaxRate, priceGrowth, accountType,distributionType,provincialCredit,unrecoveredWithholding,yieldInput, years]);

  const chartData = useMemo(() => ({
    labels: results.rows.map((row) => `Year ${row.year}`),
    datasets: [
      {
        label: 'Annual dividend income',
        data: results.rows.map((row) => Math.round(row.afterTaxIncome)),
        borderColor: '#137B70',
        backgroundColor: 'rgba(19, 123, 112, 0.12)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Portfolio value',
        data: results.rows.map((row) => Math.round(row.balance)),
        borderColor: '#E7AB57',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 2,
        yAxisID: 'balance',
      },
    ],
  }), [results.rows]);

  return {
    selectedEtfId,
    setSelectedEtfId,
    investmentAmount,
    setInvestmentAmount,
    yieldInput,
    setYieldInput,
    dividendGrowth,
    setDividendGrowth,
    priceGrowth,
    setPriceGrowth,
    years,
    setYears,
    additionalMonthly,
    setAdditionalMonthly,
    dripEnabled,
    setDripEnabled,
    useTfsa,
    setUseTfsa,
    accountType,setAccountType,distributionType,setDistributionType,provincialCredit,setProvincialCredit,unrecoveredWithholding,setUnrecoveredWithholding,
    marginalTaxRate,
    setMarginalTaxRate,
    selectedEtf,
    results,
    chartData,
    trackStartOnce,
    applyEtf,
  };
}

export function DividendEtfComparisonTable({
  selectedEtfId,
  onSelectEtf,
  title = 'Illustrative Canadian dividend ETF snapshot',
  intro = 'Use these rows to autofill the simulator, then change the yield or growth assumptions if your shortlist differs. This is an illustrative planning table, not a live quote feed.',
  variant = 'tool',
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Comparison table</p>
      <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{intro}</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left dark:border-slate-700">
              <th className="py-2 pr-4 font-semibold">ETF</th>
              {variant === 'tool' ? <th className="py-2 pr-4 font-semibold">Focus</th> : null}
              <th className="py-2 pr-4 font-semibold">Yield</th>
              {variant === 'tool' ? <th className="py-2 pr-4 font-semibold">MER</th> : null}
              {variant === 'tool' ? <th className="py-2 pr-4 font-semibold">Frequency</th> : null}
              {variant === 'article' ? <th className="py-2 pr-4 font-semibold">Notes</th> : null}
              <th className="py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="text-slate-600 dark:text-slate-300">
            {VISIBLE_DIVIDEND_ETFS.map((etf) => (
              <tr key={etf.id} className={`border-b border-slate-100 dark:border-slate-800 ${selectedEtfId === etf.id ? 'bg-blue-50/70 dark:bg-blue-950/20' : ''}`}>
                <td className="py-3 pr-4 align-top">
                  <div className="font-semibold text-primary dark:text-accent">{etf.ticker}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{etf.name}</div>
                </td>
                {variant === 'tool' ? <td className="py-3 pr-4 align-top">{etf.focus}</td> : null}
                <td className="py-3 pr-4 align-top">{formatDividendPercent(etf.yield)}</td>
                {variant === 'tool' ? <td className="py-3 pr-4 align-top">{formatDividendPercent(etf.mer)}</td> : null}
                {variant === 'tool' ? <td className="py-3 pr-4 align-top">{etf.frequency}</td> : null}
                {variant === 'article' ? <td className="py-3 pr-4 align-top text-sm leading-6">{etf.notes}</td> : null}
                <td className="py-3 align-top">
                  <button
                    onClick={() => onSelectEtf(etf.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${selectedEtfId === etf.id ? 'bg-primary text-white' : 'bg-slate-100 text-primary hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-200'}`}
                  >
                    {selectedEtfId === etf.id ? 'Loaded' : 'Use in calculator'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{DATA_SNAPSHOT_LABEL}. Update the values in <code>src/config/financial.js</code> when yields or ETF assumptions change.</p>
    </section>
  );
}

export function EmbeddedDividendCalculator({
  model,
  title = 'Try the dividend ETF income calculator',
  intro = 'Start with an example, then change the yield or switch ETFs to see how quickly the monthly income target moves.',
}) {
  const {
    selectedEtfId,
    investmentAmount,
    setInvestmentAmount,
    yieldInput,
    setYieldInput,
    years,
    setYears,
    dripEnabled,
    setDripEnabled,
    useTfsa,
    setUseTfsa,
    selectedEtf,
    results,
    trackStartOnce,
    applyEtf,
  } = model;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Embedded calculator</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">{title}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{intro}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <SummaryCard
              label="Annual income now"
              value={formatDividendCurrency(results.afterTaxFirstYearIncome)}
              hint='After modeled distribution tax and withholding; before any RRSP withdrawal tax.'
              tone="primary"
            />
            <SummaryCard
              label="Monthly income now"
              value={formatDividendCurrency(results.afterTaxFirstYearIncome / 12)}
              hint={`Using ${formatDividendPercent(yieldInput)} and ${formatDividendCurrency(investmentAmount)}.`}
              tone="success"
            />
            <SummaryCard
              label={`Projected income in year ${years}`}
              value={formatDividendCurrency(results.finalAnnualIncome)}
              hint={dripEnabled ? 'Includes reinvested distributions.' : 'Assumes cash income is taken out instead of reinvested.'}
              tone="warning"
            />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/60">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Current ETF selection</p>
              <p className="mt-2 text-xl font-bold text-primary dark:text-accent">{selectedEtf.ticker}</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{selectedEtf.notes}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/60">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Plain-English interpretation</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{results.interpretation}</p>
            </div>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/60">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Input</p>
          <h3 className="mt-2 text-xl font-bold text-primary dark:text-accent">Run your own example</h3>
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">Quick select ETF</label>
              <select
                value={selectedEtfId}
                onChange={(event) => applyEtf(event.target.value)}
                className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {DIVIDEND_ETF_DATA.map((etf) => (
                  <option key={etf.id} value={etf.id}>{etf.ticker} - {etf.name}</option>
                ))}
              </select>
            </div>

            <NumericField
              label="Investment amount"
              value={investmentAmount}
              onChange={(event) => {
                trackStartOnce();
                setInvestmentAmount(parseNumericInput(event.target.value));
                trackToolCalculate('etf_income_dividend_simulator', { action: 'investment_change', surface: 'embedded_article' });
              }}
              min={0}
              step={500}
              suffix="CAD"
            />
            <NumericField
              label="Yield assumption"
              value={yieldInput}
              onChange={(event) => {
                trackStartOnce();
                setYieldInput(parseNumericInput(event.target.value));
                trackToolCalculate('etf_income_dividend_simulator', { action: 'yield_change', surface: 'embedded_article' });
              }}
              min={0}
              max={20}
              step={0.1}
              suffix="%"
            />
            <NumericField
              label="Projection horizon"
              value={years}
              onChange={(event) => {
                trackStartOnce();
                setYears(parseNumericInput(event.target.value, { integer: true }));
              }}
              min={1}
              max={30}
              step={1}
              suffix="yrs"
            />

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <input
                type="checkbox"
                checked={dripEnabled}
                onChange={(event) => {
                  trackStartOnce();
                  setDripEnabled(event.target.checked);
                }}
                className="h-5 w-5 accent-primary"
              />
              Reinvest distributions (DRIP)
            </label>

            <DividendTaxControls model={model} />
          </div>
        </aside>
      </div>
    </section>
  );
}

export default function DividendCalculator() {
  const model = useDividendCalculatorModel();
  const {
    selectedEtfId,
    investmentAmount,
    setInvestmentAmount,
    yieldInput,
    setYieldInput,
    dividendGrowth,
    setDividendGrowth,
    priceGrowth,
    setPriceGrowth,
    years,
    setYears,
    additionalMonthly,
    setAdditionalMonthly,
    dripEnabled,
    setDripEnabled,
    useTfsa,
    setUseTfsa,
    marginalTaxRate,
    setMarginalTaxRate,
    selectedEtf,
    results,
    chartData,
    trackStartOnce,
    applyEtf,
  } = model;

  return (
    <main className="eft-calculator-page eft-workspace mx-auto max-w-7xl overflow-x-hidden px-4 py-10 sm:px-6 sm:py-12">
      <SEO
        title="Dividend Calculator Canada 2026: Income, Yield & DRIP"
        description="Free Canadian dividend calculator. Estimate annual income, monthly dividends, and DRIP growth for ETFs in TFSA, RRSP, or non-registered accounts."
        canonical="https://easyfinancetools.com/tools/dividend-calculator"
      />
      <ToolPageSchema
        name="Dividend Calculator Canada"
        description="Canadian ETF income and dividend planning tool for yield assumptions, DRIP growth, income goals, and TFSA context."
        canonical="https://easyfinancetools.com/tools/dividend-calculator"
        category="FinanceApplication"
      />
      <FAQSchema faqs={ETF_FAQS} />

      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,420px)]">
        <div className="min-w-0">
          <div className="mb-5 inline-flex rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-secondary dark:bg-slate-800">
            Canadian ETF income planning
          </div>
          <h1 className="eft-display break-words text-3xl text-primary dark:text-white sm:text-4xl md:text-5xl">ETF income and dividend simulator</h1>
          <ToolByline dateLabel="Calculations last reviewed" verificationLabel={null} lastUpdated={CONTENT_LAST_REVIEWED} reviewer="Reviewed for planning assumptions" />
          <p className="mt-4 max-w-3xl text-lg text-slate-600 dark:text-slate-300">
            Compare popular Canadian dividend ETFs, test a custom yield assumption, and see how much capital and reinvestment it may take to reach practical income goals inside a TFSA, RRSP or taxable account (RRSP results are before withdrawal tax). For actual distribution taxes, use the dedicated <a className="font-semibold underline" href="/tools/dividend-tax-calculator">Canadian dividend tax calculator</a>.
          </p>

          <div className="mt-6">
            <EducationalDisclaimer />
            <PrivacyNote className="mt-4" />
            <OfficialSourceNote
              body="Dividend income can have different tax treatment depending on account type. Verify taxable-account rules with CRA before relying on an income plan."
              sources={[dividendTaxOfficialSources[0], dividendTaxOfficialSources[1], tfsaOfficialSources[0]]}
            />
            <ContributorReviewBox className="mt-4" />
            <SourceVerificationBlock dateLabel="Calculations last reviewed" verificationLabel="Calculation review baseline"
              className="mt-4"
              lastUpdated={CONTENT_LAST_REVIEWED}
              sources={[dividendTaxOfficialSources[0], dividendTaxOfficialSources[1], dividendTaxOfficialSources[2], tfsaOfficialSources[0]]}
              checked={["Dividend tax source references", "Yield sustainability warnings", "TFSA versus taxable-account caveats", "Related income and investment-fit links"]}
              limitations={["ETF distributions, yields, prices, and taxes can change.", "The calculator does not provide investment ratings or determine whether an ETF fits a personal portfolio."]}
            />
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <SummaryCard
              label="Estimated annual income now"
              value={formatDividendCurrency(results.afterTaxFirstYearIncome)}
              hint='After modeled distribution tax and withholding; before any RRSP withdrawal tax.'
              tone="primary"
            />
            <SummaryCard
              label={`Income in year ${years}`}
              value={formatDividendCurrency(results.finalAnnualIncome)}
              hint={`${formatDividendCurrency(results.finalMonthlyIncome)} per month under the current assumptions.`}
              tone="success"
            />
            <SummaryCard
              label="Projected balance"
              value={formatDividendCurrency(results.projectedBalance)}
              hint={`Includes ${dripEnabled ? 'reinvested distributions' : 'cash taken out plus balance growth'} over ${years} years.`}
              tone="warning"
            />
          </div>

          <div className="mt-8">
            <DividendEtfComparisonTable
              selectedEtfId={selectedEtfId}
              onSelectEtf={applyEtf}
              variant="tool"
            />
          </div>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Interpretation</p>
            <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">What the simulator is telling you</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{results.interpretation}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Selected ETF</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{selectedEtf.ticker}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{selectedEtf.notes}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">TFSA fit</p>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{selectedEtf.tfsaFit}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Risk reminder</p>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{selectedEtf.riskFlag}</p>
              </div>
            </div>
          </section>

          <InlineSourceTrust
            label="Dividend tax source check"
            note="Taxable dividend and investment-income treatment depends on account type and should be verified with CRA for taxable accounts."
            sources={[dividendTaxOfficialSources[0], dividendTaxOfficialSources[1]]}
          />

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <WhyThisToolExists>
              This tool exists because dividend planning often starts with a yield target and skips the harder question: whether the payout, account type, and total-return tradeoff fit the goal.
            </WhyThisToolExists>
            <WhatCanBreakThisEstimate>
              Distribution cuts, covered-call upside limits, return of capital, sector concentration, taxes, and a price decline can all make the income result less useful.
            </WhatCanBreakThisEstimate>
            <StressTestYourInputs>
              Test yields at 3%, 5%, and 7%, then lower price growth. If the plan only works at high yield, the income target may be carrying too much risk.
            </StressTestYourInputs>
          </div>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Output</p>
                <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Income and growth over time</h2>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                {dripEnabled ? 'DRIP enabled' : 'Cash flow mode'}
              </div>
            </div>

            <div className="mt-6 h-[340px]">
              <Line
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.dataset.label}: ${formatDividendCurrency(Number(context.raw))}`,
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: {
                        callback: (value) => formatDividendCurrency(Number(value)),
                      },
                    },
                    balance: {
                      position: 'right',
                      grid: { drawOnChartArea: false },
                      ticks: {
                        callback: (value) => formatDividendCurrency(Number(value)),
                      },
                    },
                  },
                }}
              />
            </div>
          </section>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Income goals</p>
            <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">How much capital is needed for common monthly targets?</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {results.capitalRequired.map((goal) => (
                <div key={goal.goal} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/60">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{formatDividendCurrency(goal.monthlyIncome)} per month</p>
                  <p className="mt-2 text-2xl font-bold text-primary dark:text-accent">{goal.capital===null?'Not attainable at this yield':formatDividendCurrency(goal.capital)}</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Based on the current yield assumption and the modeled distribution tax drag (before any RRSP withdrawal tax).
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-8 grid gap-4">
            <ResultInsightCard title="Dividend income needs a quality check, not just a yield input" tone="emerald">
              <p>
                The income estimate is useful only if the payout source is sustainable enough for the goal. For Canadian dividend ETFs, compare the yield with sector concentration, covered-call use, MER, distribution history, and whether the TFSA should be used for income or broader long-term growth.
              </p>
            </ResultInsightCard>
            <DecisionFramework
              eyebrow="What high-yield investors underestimate"
              title="A higher yield can lower the capital target and still make the plan weaker"
              intro="The calculator shows the math. This framework shows the tradeoffs that the yield input can hide."
              items={[
                {
                  title: 'Covered-call drag',
                  badge: 'Tradeoff',
                  signal: 'Covered-call income can trade away some upside.',
                  whenItHelps: 'income stability matters more than maximum growth potential.',
                  watchOut: 'the ETF is compared only by headline yield.',
                },
                {
                  title: 'Sector concentration',
                  badge: 'Risk',
                  signal: 'Canadian dividend funds can lean heavily on banks, energy, telecom, and utilities.',
                  whenItHelps: 'the rest of the portfolio offsets that concentration.',
                  watchOut: 'the dividend sleeve becomes the whole portfolio.',
                },
                {
                  title: 'Distribution cuts',
                  badge: 'Income',
                  signal: 'A target income plan should survive lower payouts.',
                  whenItHelps: 'you test 3%, 5%, and 7% yield scenarios instead of one number.',
                  watchOut: 'fixed spending depends on a variable distribution.',
                },
                {
                  title: 'Account location',
                  badge: 'Tax',
                  signal: 'TFSA, RRSP, and taxable accounts can treat the same cash flow differently.',
                  whenItHelps: 'account room and tax treatment are checked before yield chasing.',
                  watchOut: 'the ETF is chosen before the account decision.',
                },
              ]}
            />
            <ScenarioBreakdown
              title="Income, compounding, and account fit"
              rows={[
                {
                  label: 'Income now',
                  value: formatDividendCurrency(results.afterTaxFirstYearIncome),
                  body: 'Estimated first-year income using the current yield and account-type assumptions.',
                },
                {
                  label: 'Income later',
                  value: formatDividendCurrency(results.finalAnnualIncome),
                  body: dripEnabled ? 'DRIP is helping future income by reinvesting distributions.' : 'Cash flow is being taken today, which can slow future income growth.',
                },
                {
                  label: 'Account value',
                  value: formatDividendCurrency(results.projectedBalance),
                  body: 'Projected value after contributions, income treatment, and price-growth assumptions.',
                },
              ]}
            />
            <ResultInterpretation
              title="Decision read: what should the income estimate change?"
              summary={`The model shows about ${formatDividendCurrency(results.afterTaxFirstYearIncome)} of first-year income and about ${formatDividendCurrency(results.finalAnnualIncome)} in year ${years}. That is useful only if the yield, account location, and concentration risk still make sense together.`}
              points={[
                {
                  title: asNumber(yieldInput) >= 8 ? 'High yield needs extra review' : 'Yield assumption looks moderate',
                  body: asNumber(yieldInput) >= 8
                    ? 'A high yield can reduce the capital target on paper while hiding covered-call drag, concentration, falling unit prices, or distribution-cut risk.'
                    : 'A moderate yield can still be risky, but the plan is less dependent on headline payout than a very high-yield scenario.',
                },
                {
                  title: dripEnabled ? 'DRIP supports future income' : 'Cash flow slows compounding',
                  body: dripEnabled
                    ? 'Reinvesting distributions can help future income grow, but it still depends on payout stability and market returns.'
                    : 'Taking cash now may fit an income goal, but it usually reduces the future compounding path compared with reinvestment.',
                },
                {
                  title: 'Account type and distribution character matter',
                  body: 'A TFSA generally shelters Canadian tax; an RRSP defers tax until withdrawals; a taxable account requires distribution character and cost-base records. Foreign withholding may apply in any account.',
                },
              ]}
            />
            <CalculatorResultTrustPanel
              assumptions={[
                `Income is based on a ${formatDividendPercent(asNumber(yieldInput))} yield and ${formatDividendPercent(asNumber(dividendGrowth))} dividend-growth assumption.`,
                `The projection uses ${formatDividendPercent(asNumber(priceGrowth))} annual price growth over ${years} years.`,
                dripEnabled ? 'Distributions are reinvested in this scenario.' : 'Distributions are taken as cash in this scenario.',
              ]}
              caveats={[
                'Dividend and ETF distributions can change and should not be treated as fixed.',
                'Taxable accounts can involve dividend gross-up, credits, foreign withholding tax, capital gains, and adjusted-cost-base tracking.',
                'A high yield can hide concentration, covered-call, payout sustainability, or NAV erosion risk.',
              ]}
              sources={[dividendTaxOfficialSources[0], dividendTaxOfficialSources[1], tfsaOfficialSources[0]]}
              nextLinks={[
                { label: 'Read the Canadian dividend ETF guide', href: '/blog/best-canadian-dividend-etfs-2026' },
                { label: 'Check investment fit before relying on yield', href: '/tools/investment-fit-framework' },
              ]}
            />
            <CalculatorResultGuidance
              whatThisResultMeans={`This result may help you compare income targets, yield sensitivity, and account-location tradeoffs before relying on dividend income for a Canadian plan.`}
              assumptions={[
                `The model uses ${formatDividendCurrency(asNumber(investmentAmount))}, ${formatDividendPercent(asNumber(yieldInput))} yield, and ${formatDividendPercent(asNumber(priceGrowth))} price growth.`,
                dripEnabled ? 'Distributions are reinvested in this scenario.' : 'Distributions are taken as cash in this scenario.',
                'The scenario uses the selected account and distribution-character assumptions. RRSP withdrawals and future sale tax are excluded.',
              ]}
              canadianTaxCaveat="Dividend tax treatment depends on account type, eligible dividend status, foreign withholding, return of capital, and adjusted-cost-base tracking. Verify taxable-account details with CRA or a qualified tax professional."
              sources={[dividendTaxOfficialSources[0], dividendTaxOfficialSources[1], tfsaOfficialSources[0]]}
              relatedCalculator={{ label: 'Compound Interest Calculator', href: '/tools/compound-interest-calculator' }}
              nextStepLinks={[
                { label: 'Read the Canadian dividend ETF guide', href: '/blog/best-canadian-dividend-etfs-2026' },
                { label: 'Review investment fit before relying on yield', href: '/tools/investment-fit-framework' },
              ]}
            />
            <RelatedContent
              title="Related dividend decisions"
              intro="Use these next if the income number looks attractive but the yield, account type, or concentration risk needs more context."
              items={[
                { type: 'calculator', title: 'Compound Interest Calculator', href: '/tools/compound-interest-calculator', body: 'Compare dividend income against a broader growth-and-contribution path.' },
                { type: 'guide', title: 'Canadian dividend ETF guide', href: '/blog/best-canadian-dividend-etfs-2026', body: 'Review dividend ETF tradeoffs without treating yield as the only metric.' },
                { type: 'guide', title: 'Dividend reinvestment guide', href: '/blog/dividend-reinvestment-plans-canada', body: 'Understand how DRIPs change compounding, cash flow, and taxable tracking.' },
              ]}
              trackingContext="dividend_calculator_related_content"
            />
            <WatchOutBox
              title="Dividend planning warnings"
              intro="Dividend income can look stable in a calculator before the real portfolio risks are visible."
              items={[
                'A high yield can signal payout pressure, concentration risk, or a strategy that trades growth for income.',
                'ETF distributions can change, and a dividend cut can affect both cash flow and investor behaviour.',
                'Covered-call ETFs may cap some upside and can experience NAV erosion if distributions exceed sustainable returns.',
                'Taxable-account distributions can be more complex than a simple after-tax income estimate.',
              ]}
            />
            <RelatedTools
              title="Next dividend planning steps"
              tools={[
                {
                  title: 'TFSA Calculator',
                  href: '/tools/tfsa-calculator',
                  body: 'Check whether dividend income is the right job for your TFSA room.',
                },
                {
                  title: 'Investment Fit Framework',
                  href: '/tools/investment-fit-framework',
                  body: 'Review account location, concentration, yield risk, and time-horizon fit before acting.',
                },
                {
                  title: 'Covered-call ETF guide',
                  href: '/blog/covered-call-etfs-canada-explained',
                  body: 'Understand the income tradeoff before relying on a covered-call yield.',
                },
              ]}
              trackingContext="dividend_calculator_result"
            />
            <NextStepLinks
              title="Use the income estimate before choosing a platform"
              intro="Once the yield assumption looks realistic, compare account fit, concentration, and tax treatment before moving to provider details."
              links={[
                {
                  title: 'Read the $500/month dividend guide',
                  href: '/blog/500-month-dividend-canada',
                  body: 'Compare realistic capital targets, DRIP tradeoffs, and income assumptions.',
                },
                {
                  title: 'Compare TFSA vs RRSP',
                  href: '/blog/tfsa-vs-rrsp-canada-2026',
                  body: 'Use the account comparison guide if income investing competes with other registered-account priorities.',
                },
                {
                  title: 'Review dividend reinvestment',
                  href: '/blog/dividend-reinvestment-plans-canada',
                  body: 'Understand DRIPs, taxable reporting, and compounding before relying on reinvestment.',
                },
              ]}
              trackingContext="dividend_calculator_next_steps"
            />
            <OptimizationTips
              title="Questions to answer before relying on the income"
              items={[
                { title: 'Can the yield survive?', body: 'High yield should trigger a review of covered-call policy, holdings, distribution history, and whether the fund is paying from income or other sources.' },
                { title: 'Does DRIP still fit?', body: 'DRIP can build future income, but cash distributions may be better if you need spending money, rebalancing control, or tax cash.' },
                { title: 'Is TFSA room being used well?', body: 'Tax-free income is attractive, but long-term investors should still compare income ETFs against broad growth ETFs.' },
                { title: 'What happens if price growth is lower?', body: 'A high monthly payout can hide weak capital growth. Test a lower price-growth assumption before treating the plan as stable.' },
              ]}
            />
          </div>

          <section className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">What yield means</p>
              <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Yield is an income clue, not a verdict</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                <p>Yield estimates the cash distribution relative to the ETF price. It helps you model income, but it does not tell you whether the payout is stable, whether the ETF is expensive, or whether the strategy is the best fit for a TFSA.</p>
                <p>That is why this simulator pairs yield with growth, DRIP, and account type instead of treating the highest payout as the automatic winner.</p>
              </div>
            </div>

            <div className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">How to use this in a TFSA</p>
              <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Put the account job first</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                <p>If the TFSA job is long-term growth, a broad-market ETF may still beat an income ETF even if the cash flow looks less exciting today. If the TFSA job is tax-free cash flow or a staged transition into income, a dividend ETF can make more sense.</p>
                <p>Use this page to see the tradeoff clearly, then compare it with the broader ETF guidance in the <TrackedLink articleSlug="dividend_calculator" ctaLabel="best_etfs_for_tfsa_inline" to="/blog/best-etfs-for-tfsa-canada-2026" className="text-primary underline">TFSA ETF guide</TrackedLink>.</p>
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                title: 'ETF comparison explanation',
                body: 'The table is built to help you compare different income styles: broad Canadian dividend exposure, dividend-growth tilts, and higher-yield covered-call income.',
              },
              {
                title: 'Risk reminders',
                body: 'High yield can come with slower growth, more concentration, or capped upside. Total return still matters, especially if the TFSA is supposed to compound for years.',
              },
              {
                title: 'What to compare next',
                body: 'Once the yield and DRIP assumptions make sense, compare the ETF idea against your account choice, platform, and broader asset mix.',
              },
            ].map((card) => (
              <div key={card.title} className="surface-card p-5">
                <h2 className="text-xl font-bold text-primary dark:text-accent">{card.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{card.body}</p>
              </div>
            ))}
          </section>
        </div>

        <aside className="surface-card h-fit min-w-0 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Input</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Build your ETF income scenario</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Pick a dividend ETF row or test a custom yield. Change the growth assumptions only if you have a reason to do so.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">Quick select ETF</label>
              <select
                value={selectedEtfId}
                onChange={(event) => applyEtf(event.target.value)}
                className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {DIVIDEND_ETF_DATA.map((etf) => (
                  <option key={etf.id} value={etf.id}>{etf.ticker} - {etf.name}</option>
                ))}
              </select>
            </div>

            <NumericField
              label="Initial investment"
              value={investmentAmount}
              onChange={(event) => {
                trackStartOnce();
                setInvestmentAmount(parseNumericInput(event.target.value));
                trackToolCalculate('etf_income_dividend_simulator', { action: 'investment_change' });
              }}
              min={0}
              step={500}
              suffix="CAD"
            />
            <NumericField
              label="Dividend yield assumption"
              value={yieldInput}
              onChange={(event) => {
                trackStartOnce();
                setYieldInput(parseNumericInput(event.target.value));
                trackToolCalculate('etf_income_dividend_simulator', { action: 'yield_change' });
              }}
              min={0}
              max={20}
              step={0.1}
              suffix="%"
            />
            <NumericField
              label="Dividend growth assumption"
              value={dividendGrowth}
              onChange={(event) => {
                trackStartOnce();
                setDividendGrowth(parseNumericInput(event.target.value));
              }}
              min={-5}
              max={12}
              step={0.5}
              suffix="%"
            />
            <NumericField
              label="Price growth assumption"
              value={priceGrowth}
              onChange={(event) => {
                trackStartOnce();
                setPriceGrowth(parseNumericInput(event.target.value));
              }}
              min={-5}
              max={12}
              step={0.5}
              suffix="%"
            />
            <NumericField
              label="Additional monthly contribution"
              value={additionalMonthly}
              onChange={(event) => {
                trackStartOnce();
                setAdditionalMonthly(parseNumericInput(event.target.value));
                trackToolCalculate('etf_income_dividend_simulator', { action: 'monthly_contribution_change' });
              }}
              min={0}
              step={50}
              suffix="CAD"
            />
            <NumericField
              label="Projection horizon"
              value={years}
              onChange={(event) => {
                trackStartOnce();
                setYears(parseNumericInput(event.target.value, { integer: true }));
              }}
              min={1}
              max={30}
              step={1}
              suffix="yrs"
            />

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex items-center gap-3">
                <input
                  id="drip-enabled"
                  type="checkbox"
                  checked={dripEnabled}
                  onChange={(event) => {
                    trackStartOnce();
                    setDripEnabled(event.target.checked);
                    trackToolCalculate('etf_income_dividend_simulator', { action: 'drip_toggle', enabled: event.target.checked });
                  }}
                  className="h-5 w-5 accent-primary"
                />
                <label htmlFor="drip-enabled" className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Reinvest distributions (DRIP)
                </label>
              </div>
            </div>

            <DividendTaxControls model={model} />
          </div>

          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-800 dark:bg-blue-900/20">
            <p className="font-semibold text-blue-800 dark:text-blue-200">Scenario snapshot</p>
            <ul className="mt-2 space-y-2 text-blue-700 dark:text-blue-300">
              <li>Current yield assumption: {formatDividendPercent(asNumber(yieldInput))}</li>
              <li>Selected ETF focus: {selectedEtf.focus}</li>
              <li>Projected yield on contributed capital: {formatDividendPercent(results.yieldOnContribution * 100)}</li>
            </ul>
          </div>
        </aside>
      </div>

      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="surface-card p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">How this calculator works</p>
          <h2 className="mt-3 text-2xl font-bold text-primary dark:text-accent">Start with yield, then test whether the income is sustainable</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            The simulator begins with your selected ETF or custom yield, estimates current annual income, and then projects income over time using your dividend-growth, price-growth, contribution, DRIP, and tax-account assumptions. The goal is not to crown the highest-yield ETF. It is to show whether the income target still makes sense after reinvestment, account type, and total-return tradeoffs are visible.
          </p>
        </div>

        <div className="surface-card p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Common mistakes</p>
          <h2 className="mt-3 text-2xl font-bold text-primary dark:text-accent">Avoid chasing the biggest payout without checking the tradeoff</h2>
          <ul className="mt-3 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            <li>- Treating current yield as a fixed future payout.</li>
            <li>- Ignoring MER, covered-call drag, concentration, or falling unit prices.</li>
            <li>- Comparing dividend ETFs without checking whether the TFSA should prioritize growth instead.</li>
            <li>- Forgetting that taxable-account dividend treatment is more complex than this simplified planning model.</li>
          </ul>
        </div>
      </section>

      <CalculatorCaseStudy
        title="Investor testing a $500/month Canadian dividend target"
        scenario="A Canadian investor wants $500 per month from dividend ETFs but is deciding whether the portfolio should sit in a TFSA, RRSP, or taxable account and whether the yield assumption is realistic."
        inputs={[
          'Income target: $500 per month',
          'Portfolio type: Canadian dividend ETF basket',
          'Yield tested: 4% to 6%',
          'DRIP: compared on and off',
        ]}
        result="The calculator translates the monthly income goal into required capital and shows how DRIP assumptions change the long-term path."
        interpretation="If the plan only works at a very high yield, the risk may be hidden in slower growth, covered-call tradeoffs, or falling unit prices. A lower-yield, better-diversified ETF may require more capital but less concentration risk."
        limitation="ETF distributions can change. The calculator does not model exact tax slips, adjusted cost base, foreign tax credit eligibility, RRSP withdrawal tax, or issuer-specific distribution changes."
      />

      <MethodologyPanel dateLabel="Calculations last reviewed"
        title="How this calculator works: ETF income and dividend assumptions"
        summary="This page is built for scenario planning, not live ETF quotes. It combines a yield assumption, optional dividend growth, price growth, and DRIP behavior to show how income and account value could change over time."
        updated={CONTENT_LAST_REVIEWED}
        reviewer="Gourav Kumar"
        assumptions={[
          'ETF rows are illustrative planning snapshots and should be refreshed before real investing decisions.',
          'Dividend yield, dividend growth, and price growth are treated as stable inputs even though markets move unevenly.',
          'If DRIP is enabled, after-tax distributions are reinvested into the same ETF instead of being taken as cash.',
          'Taxable distributions use an explicit character or user-entered effective rate; Canadian dividend gross-ups and federal credits are modeled at a flat assumed marginal rate. Provincial credit is user-supplied; unrecovered foreign withholding is separate. No ACB, tax at sale, or RRSP withdrawal tax is modeled.',
        ]}
        sources={[
          { label: 'CRA: Tax-Free Savings Account', href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account.html' },
          { label: 'CRA: T5 reporting and dividend gross-up/credit', href: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4015/t5-guide-return-investment-income.html' },
          { label: 'CRA: Tax treatment of mutual funds and return of capital', href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-12700-capital-gains/completing-schedule-3/tax-treatment-mutual-funds.html' },
          { label: 'EasyFinanceTools methodology', href: 'https://easyfinancetools.com/methodology' },
        ]}
        note="Educational planning tool only. Verify live ETF factsheets, fees, tax treatment, and suitability before acting."
      />

      <SourceList
        title="Official dividend and account-tax sources to verify"
        intro="Use these official references to check taxable dividend, investment-income, and TFSA context before relying on a dividend-income scenario."
        sources={[...dividendTaxOfficialSources, tfsaOfficialSources[0]]}
      />

      <ReferenceSection
        eyebrow="Source review"
        title="What should be refreshed when ETF data changes"
        intro="The ETF table is intentionally easy to maintain. Refresh the local ETF data object, then re-check the rest of the page against these reference points."
        references={[
          {
            label: 'Local ETF data object',
            body: 'Update planning yields, MERs, growth assumptions, and fit notes in src/config/financial.js when your shortlist changes.',
          },
          {
            label: 'Provider factsheets and ETF pages',
            body: 'Use the issuer factsheet or ETF page to confirm yield, holdings, MER, and distribution frequency before publishing yearly refreshes.',
          },
          {
            label: 'CRA TFSA guidance',
            body: 'Re-check TFSA treatment language whenever the page discusses account location or why tax-free income may matter.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account.html',
          },
          {
            label: 'Internal link review',
            body: 'Keep the related ETF, TFSA, and platform-comparison links aligned so the page continues to act like a decision hub instead of a dead-end calculator.',
          },
        ]}
        note="Manual review needed: confirm ETF product details, current yield context, and whether any covered-call or concentration warnings need to be tightened."
      />

      <FAQ includeSchema={false} items={ETF_FAQS} />
    </main>
  );
}
