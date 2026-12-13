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
import MethodologyPanel from '../../components/MethodologyPanel';
import ToolPageSchema from '../../components/ToolPageSchema';
import ToolByline from '../../components/ToolByline';
import EducationalDisclaimer from '../../components/EducationalDisclaimer';
import ReferenceSection from '../../components/ReferenceSection';
import SourceList from '../../components/SourceList';
import OfficialSourceNote from '../../components/OfficialSourceNote';
import CalculatorCaseStudy from '../../components/CalculatorCaseStudy';
import InlineSourceTrust from '../../components/InlineSourceTrust';
import ResultInterpretation from '../../components/ResultInterpretation';
import WatchOutBox from '../../components/WatchOutBox';
import RelatedTools from '../../components/RelatedTools';
import NextStepLinks from '../../components/NextStepLinks';
import PrivacyNote from '../../components/PrivacyNote';
import CalculatorResultTrustPanel from '../../components/CalculatorResultTrustPanel';
import CalculatorResultGuidance from '../../components/CalculatorResultGuidance';
import RelatedContent from '../../components/RelatedContent';
import CalculatorDecisionCheck from '../../components/CalculatorDecisionCheck';
import { StressTestYourInputs, WhenThisToolIsWeakest, WhyThisToolExists } from '../../components/ToolTrustBlocks';
import {
  CONTENT_LAST_REVIEWED,
  DEFAULT_ASSUMPTIONS,
  HOUSING_PROVINCE_DETAILS,
  MORTGAGE_RULES,
  getLandTransferTax,
  getMortgagePrincipalFromPayment,
  getMortgageStressTestRate,
} from '../../config/financial';
import { mortgageOfficialSources } from '../../config/officialSources';
import { asNumber, parseNumericInput } from '../../lib/numericInputs';

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const AFFORDABILITY_FAQS = [
  {
    q: 'What do GDS and TDS mean?',
    a: 'Gross debt service usually measures housing costs against gross income, while total debt service adds other debt payments. They are lender-underwriting tools, not personal-budget guarantees.',
  },
  {
    q: 'Why is the approval result lower than what I feel I can pay?',
    a: 'Because lenders usually qualify you using the stress-test rate and debt-ratio limits. You may feel comfortable at the contract rate, but approval still depends on the higher benchmark.',
  },
  {
    q: 'Do condo fees matter for affordability?',
    a: 'Yes. A portion of condo fees is often included in qualification and the full amount still matters for your real monthly budget even if a lender applies a partial rule.',
  },
  {
    q: 'Does a bigger down payment always fix approval?',
    a: 'Not always. A bigger down payment reduces the mortgage balance, but income, debt payments, taxes, condo fees, and the stress-test rate can still keep the home out of reach.',
  },
  {
    q: 'Should I use this result as my target purchase budget?',
    a: 'Use it as an upper-bound planning number, not a required spend target. Many buyers are safer choosing a cheaper home than the maximum result suggests.',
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

function formatPercent(value, digits = 1) {
  return `${Number(value || 0).toFixed(digits)}%`;
}

function MetricCard({ label, value, hint, tone = 'default' }) {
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

function InputField({ label, value, onChange, step, min, suffix, helpText }) {
  const inputId = `affordability-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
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
          aria-describedby={helpId}
          className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 pr-14 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        {suffix ? <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">{suffix}</span> : null}
      </div>
      {helpText ? <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
    </div>
  );
}

function SelectField({ label, value, onChange, options, helpText }) {
  const selectId = `affordability-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const helpId = helpText ? `${selectId}-help` : undefined;

  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>
      <select
        id={selectId}
        value={value}
        onChange={onChange}
        aria-describedby={helpId}
        className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {helpText ? <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
    </div>
  );
}

export default function MortgageAffordabilityCalculator() {
  const [householdIncome, setHouseholdIncome] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.householdIncome));
  const [downPayment, setDownPayment] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.downPayment));
  const [monthlyDebtPayments, setMonthlyDebtPayments] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.monthlyDebtPayments));
  const [interestRate, setInterestRate] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.interestRate));
  const [amortization, setAmortization] = useState(DEFAULT_ASSUMPTIONS.mortgageAffordability.amortization);
  const [province, setProvince] = useState(DEFAULT_ASSUMPTIONS.mortgageAffordability.province);
  const [propertyTaxMonthly, setPropertyTaxMonthly] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.propertyTaxMonthly));
  const [heatingMonthly, setHeatingMonthly] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.heatingMonthly));
  const [condoFeesMonthly, setCondoFeesMonthly] = useState(String(DEFAULT_ASSUMPTIONS.mortgageAffordability.condoFeesMonthly));

  const result = useMemo(() => {
    const safeIncome = Math.max(0, asNumber(householdIncome));
    const safeDownPayment = Math.max(0, asNumber(downPayment));
    const safeDebt = Math.max(0, asNumber(monthlyDebtPayments));
    const safeInterestRate = Math.max(0, asNumber(interestRate));
    const safeAmortization = Math.max(5, asNumber(amortization, 25));
    const safeTax = Math.max(0, asNumber(propertyTaxMonthly));
    const safeHeating = Math.max(0, asNumber(heatingMonthly));
    const safeCondo = Math.max(0, asNumber(condoFeesMonthly));

    const monthlyIncome = safeIncome / 12;
    const qualifyingRate = getMortgageStressTestRate(safeInterestRate);
    const gdsLimit = monthlyIncome * 0.39;
    const tdsLimit = monthlyIncome * 0.44;
    const nonMortgageHousingCost = safeTax + safeHeating + safeCondo * 0.5;
    const maxPaymentFromGds = Math.max(0, gdsLimit - nonMortgageHousingCost);
    const maxPaymentFromTds = Math.max(0, tdsLimit - nonMortgageHousingCost - safeDebt);
    const affordableMortgagePayment = Math.max(0, Math.min(maxPaymentFromGds, maxPaymentFromTds));
    const principal = getMortgagePrincipalFromPayment(affordableMortgagePayment, qualifyingRate, safeAmortization * 12);
    const maxHomePrice = principal + safeDownPayment;
    const landTransferTax = getLandTransferTax(maxHomePrice, province);
    const closingCosts = landTransferTax + MORTGAGE_RULES.defaultLegalAndTitleCost + MORTGAGE_RULES.defaultInspectionCost;
    const housingCostAtLimit = affordableMortgagePayment + nonMortgageHousingCost;
    const gdsUsed = monthlyIncome > 0 ? housingCostAtLimit / monthlyIncome : 0;
    const tdsUsed = monthlyIncome > 0 ? (housingCostAtLimit + safeDebt) / monthlyIncome : 0;

    const sensitivityRates = [safeInterestRate, safeInterestRate + 0.5, safeInterestRate + 1, qualifyingRate];
    const sensitivityLabels = ['Quoted rate', '+0.5%', '+1.0%', 'Stress test'];
    const sensitivityValues = sensitivityRates.map((item) => {
      const maxPrincipal = getMortgagePrincipalFromPayment(affordableMortgagePayment, item, safeAmortization * 12);
      return Math.round(maxPrincipal + safeDownPayment);
    });

    let interpretation = 'This estimate is best treated as a ceiling, not a target. If the result feels tight, the right move is often a lower home price rather than trying to stretch the ratios.';
    if (affordableMortgagePayment <= 0) {
      interpretation = 'The current debt, taxes, heating, and condo-fee assumptions leave almost no room for the mortgage payment. The next decision is usually debt cleanup, a bigger down payment, or a lower-cost home target.';
    } else if (gdsUsed > 0.37 || tdsUsed > 0.42) {
      interpretation = 'This scenario is already close to common underwriting limits. Even if approval is possible, a small rate move or condo-fee change can make the budget feel much tighter than the headline result suggests.';
    } else if (qualifyingRate - safeInterestRate >= 2) {
      interpretation = 'The stress test is doing a lot of work here. Your cash-flow comfort may be fine at the contract rate, but approval range is still being pulled down by the qualifying rate.';
    }

    return {
      monthlyIncome,
      qualifyingRate,
      affordableMortgagePayment,
      principal,
      maxHomePrice,
      landTransferTax,
      closingCosts,
      gdsUsed,
      tdsUsed,
      maxPaymentFromGds,
      maxPaymentFromTds,
      sensitivityLabels,
      sensitivityValues,
      interpretation,
    };
  }, [amortization, condoFeesMonthly, downPayment, heatingMonthly, householdIncome, interestRate, monthlyDebtPayments, propertyTaxMonthly, province]);

  const chartData = {
    labels: result.sensitivityLabels,
    datasets: [
      {
        label: 'Estimated max home price',
        data: result.sensitivityValues,
        borderColor: '#137B70',
        backgroundColor: 'rgba(19, 123, 112, 0.12)',
        fill: true,
        tension: 0.25,
        pointRadius: 3,
      },
    ],
  };

  return (
    <main className="eft-calculator-page eft-workspace mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <SEO
        title="Mortgage Affordability Calculator Canada | How Much House Can I Afford?"
        description="How much house can you afford in Canada? Estimate your mortgage and home-price range using household income, down payment, debts, housing costs and the stress test."
        canonical="https://easyfinancetools.com/tools/mortgage-affordability-calculator"
      />
      <ToolPageSchema
        name="Mortgage Affordability Decision Tool Canada 2026"
        description="Canadian mortgage affordability planner for debt ratios, stress-test payments, home-price range, and closing-cost context."
        canonical="https://easyfinancetools.com/tools/mortgage-affordability-calculator"
        category="FinanceApplication"
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,420px)]">
        <div>
          <div className="mb-5 inline-flex rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-secondary dark:bg-slate-800">
            Home-buying qualification workflow
          </div>
          <h1 className="eft-display text-4xl text-primary dark:text-white md:text-5xl">Mortgage Affordability Calculator Canada</h1>
          <ToolByline dateLabel="Calculations last reviewed" verificationLabel={null} lastUpdated={CONTENT_LAST_REVIEWED} reviewer="Reviewed against lender stress-test assumptions" />
          <p className="mt-4 max-w-3xl text-lg text-slate-600 dark:text-slate-300">
            How much house can you afford? Enter your household income, down payment, debts and housing costs to estimate a mortgage qualification range and a home-price ceiling. This is a planning estimate, not a lender approval.
          </p>

          <div className="mt-6">
            <EducationalDisclaimer />
            <PrivacyNote className="mt-4" />
          </div>

          <OfficialSourceNote
            title="Source check for affordability rules"
            body="Mortgage qualification depends on stress-test rules, lender underwriting, insured-mortgage requirements, and borrower details. Verify against official consumer and regulator guidance."
            sources={mortgageOfficialSources}
          />
          <CalculatorDecisionCheck className="mt-4" />

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Estimated max home price"
              value={formatCurrency(result.maxHomePrice)}
              hint={`Estimated mortgage room: ${formatCurrency(result.principal)}`}
              tone="primary"
            />
            <MetricCard
              label="Stress-tested payment room"
              value={formatCurrency(result.affordableMortgagePayment)}
              hint={`Qualifying rate used: ${formatPercent(result.qualifyingRate, 2)}`}
            />
            <MetricCard
              label="GDS / TDS"
              value={`${formatPercent(result.gdsUsed * 100)} / ${formatPercent(result.tdsUsed * 100)}`}
              hint="A quick way to see whether the scenario is already brushing up against common underwriting limits."
              tone="warning"
            />
            <MetricCard
              label="Cash to close estimate"
              value={formatCurrency(result.closingCosts + asNumber(downPayment))}
              hint={`Closing costs only: ${formatCurrency(result.closingCosts)}`}
              tone="success"
            />
          </div>

          <InlineSourceTrust
            label="Affordability source check"
            note="Debt-service, stress-test, and insured-mortgage context should be checked against official mortgage guidance and lender criteria."
            sources={[mortgageOfficialSources[0], mortgageOfficialSources[1]]}
          />

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <WhyThisToolExists>
              This tool exists because preapproval headlines can feel larger than a comfortable household budget. It translates income, debt, and rate pressure into a planning boundary.
            </WhyThisToolExists>
            <WhenThisToolIsWeakest>
              The estimate is weakest when income is variable, debt payments are changing, property taxes are unknown, or lender-specific rules are not reflected.
            </WhenThisToolIsWeakest>
            <StressTestYourInputs>
              Test a higher qualifying rate, higher property tax, and a smaller down payment. A resilient purchase range should survive more than one version of the inputs.
            </StressTestYourInputs>
          </div>

          <div className="surface-card mt-8 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-primary dark:text-accent">Rate sensitivity</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  This shows how quickly approval range can change when rates move, even if income stays the same.
                </p>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Housing cost budget: {formatCurrency(result.maxPaymentFromGds)} from GDS
              </div>
            </div>
            <div className="mt-6">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => formatCurrency(Number(ctx.raw)),
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: { callback: (value) => formatCurrency(Number(value)) },
                    },
                  },
                }}
                height={320}
              />
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">Plain-English interpretation</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{result.interpretation}</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">GDS limit view</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                About {formatCurrency(result.maxPaymentFromGds)} of the monthly budget is available for principal and interest after taxes, heating, and 50% of condo fees.
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">TDS limit view</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Existing debt payments reduce the room further. In this case, the TDS-based payment cap is {formatCurrency(result.maxPaymentFromTds)}.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4">
            <ResultInterpretation
              title="Decision read: is this an approval range or a safe budget?"
              summary={`This scenario estimates a maximum home price near ${formatCurrency(result.maxHomePrice)} using a qualifying payment of ${formatCurrency(result.affordableMortgagePayment)} at ${formatPercent(result.qualifyingRate, 2)}. Treat it as a planning boundary, not a spending target.`}
              points={[
                {
                  title: result.gdsUsed > 0.36 || result.tdsUsed > 0.42 ? 'Ratios are tight' : 'Ratios have room',
                  body: `GDS is about ${formatPercent(result.gdsUsed * 100)} and TDS is about ${formatPercent(result.tdsUsed * 100)}. The closer those ratios get to common lender limits, the less room remains for repairs, job changes, or renewal-rate pressure.`,
                },
                {
                  title: asNumber(monthlyDebtPayments) > 0 ? 'Debt affects approval' : 'Debt is not the blocker',
                  body: asNumber(monthlyDebtPayments) > 0
                    ? `Existing monthly debt of ${formatCurrency(monthlyDebtPayments)} directly reduces the mortgage payment room in this model.`
                    : 'With no monthly debt entered, the result is being shaped more by income, housing costs, down payment, and the stress-test rate.',
                },
                {
                  title: 'Cash after closing',
                  body: `Cash needed for down payment plus estimated closing costs is about ${formatCurrency(result.closingCosts + asNumber(downPayment))}. Keep a repair and emergency buffer outside the down payment.`,
                },
              ]}
            />
            <CalculatorResultTrustPanel
              assumptions={[
                `Household income entered: ${formatCurrency(householdIncome)}; down payment entered: ${formatCurrency(downPayment)}.`,
                'The qualifying rate uses the higher of the entered rate plus stress-test buffer or the floor assumption used by the tool.',
                'Property tax, heat, condo fees, and existing debt payments are included only as entered.',
              ]}
              caveats={[
                'Final approval depends on lender underwriting, credit history, documentation, property details, and insurer rules.',
                'Stress-test and mortgage-insurance rules can change.',
                'A maximum approval estimate is not the same as a comfortable household budget.',
              ]}
              sources={[mortgageOfficialSources[0], mortgageOfficialSources[1], mortgageOfficialSources[2]]}
              nextLinks={[
                { label: 'Translate affordability into a mortgage payment', href: '/tools/mortgage-calculator' },
                { label: 'Read the mortgage affordability reality check', href: '/blog/mortgage-affordability-reality-check-canada' },
              ]}
            />
            <CalculatorResultGuidance
              whatThisResultMeans={`This result may help you compare an estimated approval ceiling with a safer household budget before treating ${formatCurrency(result.maxHomePrice)} as a realistic purchase target.`}
              assumptions={[
                `Household income is modeled as ${formatCurrency(asNumber(householdIncome))}.`,
                `Down payment is modeled as ${formatCurrency(asNumber(downPayment))}.`,
                `Qualification uses a ${formatPercent(result.qualifyingRate, 2)} stress-test rate and simplified GDS/TDS limits.`,
              ]}
              canadianTaxCaveat="Mortgage qualification depends on lender underwriting, property details, credit profile, debts, documentation, and changing Canadian mortgage rules."
              sources={[mortgageOfficialSources[0], mortgageOfficialSources[1], mortgageOfficialSources[2]]}
              relatedCalculator={{ label: 'Mortgage Payment Calculator', href: '/tools/mortgage-calculator' }}
              nextStepLinks={[
                { label: 'Read the mortgage affordability reality check', href: '/blog/mortgage-affordability-reality-check-canada' },
                { label: 'Compare rent vs buy in Canada', href: '/blog/rent-vs-buy-canada' },
              ]}
            />
            <RelatedContent
              title="Related affordability decisions"
              intro="Use these next if the maximum price looks possible but you still need to check payment pressure, cash to close, or rent-vs-buy tradeoffs."
              items={[
                { type: 'calculator', title: 'Mortgage Payment Calculator', href: '/tools/mortgage-calculator', body: 'Translate an estimated purchase price into payment, insurance, interest, and closing-cost pressure.' },
                { type: 'guide', title: 'Mortgage affordability reality check', href: '/blog/mortgage-affordability-reality-check-canada', body: 'Separate lender approval from a safer household budget.' },
                { type: 'guide', title: 'Rent vs buy in Canada', href: '/blog/rent-vs-buy-canada', body: 'Compare ownership cost, flexibility, and opportunity cost before buying.' },
              ]}
              trackingContext="mortgage_affordability_related_content"
            />
            <WatchOutBox
              title="Mortgage affordability warnings"
              intro="A lender-style affordability estimate can still be too aggressive for a real household budget."
              items={[
                'Final approval depends on lender underwriting, credit history, income documentation, property type, and insurer rules.',
                'The stress-test rate can be meaningfully higher than the contract mortgage rate.',
                'A tight GDS or TDS result leaves less room for repairs, strata increases, job changes, and renewal-rate shocks.',
                'Avoid using every liquid dollar for the down payment if it would leave no emergency fund after closing.',
              ]}
            />
            <RelatedTools
              title="Next mortgage planning steps"
              tools={[
                {
                  title: 'Mortgage payment calculator',
                  href: '/tools/mortgage-calculator',
                  body: 'Translate the approval range into monthly payment, interest, and amortization pressure.',
                },
                {
                  title: 'FHSA Calculator',
                  href: '/tools/fhsa-calculator',
                  body: 'Strengthen the down-payment path if cash to close is the constraint.',
                },
                {
                  title: 'Mortgage prepayments vs investing',
                  href: '/blog/mortgage-prepayments-vs-investing-canada',
                  body: 'Compare mortgage decisions against investing tradeoffs after affordability is clear.',
                },
              ]}
              trackingContext="mortgage_affordability_result"
            />
            <NextStepLinks
              title="Use the approval range to narrow the real decision"
              intro="The next move depends on whether the result is limited by debt ratios, cash to close, or the stress test."
              links={[
                {
                  href: '/tools/mortgage-calculator',
                  title: 'Translate approval into payment',
                  body: 'Test the monthly payment, interest, amortization, and prepayment pressure at the estimated price range.',
                },
                {
                  href: '/tools/rent-vs-buy',
                  title: 'Compare buying against renting',
                  body: 'A qualifying price is not automatically the better choice if rent remains competitive.',
                },
                {
                  href: '/tools/fhsa-calculator',
                  title: 'Strengthen the down-payment path',
                  body: 'If cash to close is the bottleneck, revisit FHSA or TFSA planning before moving the target price.',
                },
              ]}
              trackingContext="mortgage_affordability_next_steps"
            />
          </div>

          <section className="eft-surface mt-10 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">2026 affordability checklist</p>
            <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Use the result as a planning boundary, not a spending target</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                'Run the budget again with a slightly lower home price and keep the version that still feels comfortable if rates stay higher at renewal.',
                'Include condo fees, heating, and property tax even if the listing headline focuses only on mortgage payment.',
                'If debt-service ratios are tight, compare paying down debt first against stretching for a larger down payment.',
                'Keep enough liquid cash for closing costs and post-close repairs instead of using every available dollar on the down payment.',
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">How much can I afford to spend on a house?</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Your affordable mortgage depends on gross household income, existing debt, qualifying interest rate, property taxes, heating and applicable condo fees. The planner uses these assumptions to estimate mortgage capacity and combines it with your down payment to estimate a purchase price. Keep closing costs and an emergency reserve separate.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">When it is most useful</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Use it before you shop listings too aggressively. It is especially helpful when you already know your income and debt profile but need a saner purchase range.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">Common mistakes</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                People often confuse approval range with a safe long-term budget, understate condo fees and property taxes, or ignore how much other debt compresses the mortgage size.
              </p>
            </div>
          </section>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
          <h2 className="text-xl font-bold text-primary dark:text-accent">Scenario inputs</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
            Treat this as a lender-style screening view first. If you want a lifestyle answer, compare it against the mortgage payment page and the rent-vs-buy workflow afterward.
          </p>

          <div className="mt-6 space-y-5">
            <InputField label="Household gross income" value={householdIncome} onChange={(event) => setHouseholdIncome(parseNumericInput(event.target.value))} step="1000" min="0" suffix="CAD" />
            <InputField label="Down payment" value={downPayment} onChange={(event) => setDownPayment(parseNumericInput(event.target.value))} step="1000" min="0" suffix="CAD" />
            <InputField
              label="Monthly debt payments"
              value={monthlyDebtPayments}
              onChange={(event) => setMonthlyDebtPayments(parseNumericInput(event.target.value))}
              step="25"
              min="0"
              suffix="CAD"
              helpText="Include car loans, student loans, credit-card minimums, and any other fixed monthly debt obligations."
            />
            <InputField label="Quoted mortgage rate" value={interestRate} onChange={(event) => setInterestRate(parseNumericInput(event.target.value))} step="0.05" min="0" suffix="%" />
            <SelectField
              label="Amortization"
              value={amortization}
              onChange={(event) => setAmortization(Number(event.target.value))}
              options={[10, 15, 20, 25, 30].map((item) => ({ value: item, label: `${item} years` }))}
            />
            <SelectField
              label="Province"
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              options={Object.entries(HOUSING_PROVINCE_DETAILS).map(([value, item]) => ({ value, label: item.label }))}
            />
            <InputField label="Monthly property tax estimate" value={propertyTaxMonthly} onChange={(event) => setPropertyTaxMonthly(parseNumericInput(event.target.value))} step="25" min="0" suffix="CAD" />
            <InputField label="Monthly heating estimate" value={heatingMonthly} onChange={(event) => setHeatingMonthly(parseNumericInput(event.target.value))} step="10" min="0" suffix="CAD" />
            <InputField label="Monthly condo fees" value={condoFeesMonthly} onChange={(event) => setCondoFeesMonthly(parseNumericInput(event.target.value))} step="25" min="0" suffix="CAD" helpText="Enter 0 for detached or freehold scenarios with no condo fee." />
          </div>
        </aside>
      </div>

      <MethodologyPanel dateLabel="Calculations last reviewed"
        title="How this affordability planner works"
        updated={CONTENT_LAST_REVIEWED}
        summary="The tool estimates available mortgage payment room by applying common GDS and TDS-style thresholds to gross income, then converts that payment into a mortgage amount using the stress-test rate and the selected amortization."
        assumptions={[
          'Housing-cost ratios are based on a simplified 39% GDS and 44% TDS planning framework.',
          'Property tax, heating, and 50% of condo fees are included before the mortgage payment budget is calculated.',
          'The mortgage principal estimate uses the qualifying rate, not the contract-rate payment.',
          'Closing costs include provincial land transfer tax plus legal/title and inspection placeholders. Municipal transfer taxes and rebates are not included here.',
        ]}
        sources={[
          { label: 'OSFI Guideline B-20', href: 'https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/residential-mortgage-underwriting-practices-procedures-guideline-b-20' },
          { label: 'FCAC: Buying a home', href: 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/buying-home.html' },
          { label: 'Government of Canada: Mortgage affordability measures', href: 'https://www.canada.ca/en/department-finance/news/2024/09/making-mortgages-more-affordable.html' },
        ]}
        note="Educational planning estimate only. Actual lender approval depends on credit, product choice, documentation, and institution-specific underwriting."
      />

      <CalculatorCaseStudy
        title="Ontario household testing a $650,000 purchase ceiling"
        scenario="Assume a household earning $120,000, carrying $450/month of non-mortgage debt, and saving a $75,000 down payment wants to know whether the listing price or the stress test is the real constraint."
        inputs={[
          'Province: Ontario',
          'Household income: $120,000',
          'Down payment: $75,000',
          'Other debt payments: $450/month',
          'Rate tested against the qualifying stress-test rate',
        ]}
        result="The planner estimates a maximum home-price range and shows how that range changes as the tested rate rises."
        interpretation="If the stress-test line is meaningfully lower than the quoted-rate line, the buyer should treat the result as an approval ceiling, not a comfortable monthly budget."
        limitation="Actual approval depends on lender underwriting, credit, documentation, property type, insurance rules, and exact debt treatment."
      />

      <SourceList
        title="Official affordability sources to verify"
        intro="Use these Canadian references to check mortgage qualification, insurance, and consumer guidance before treating an affordability estimate as a purchase budget."
        sources={mortgageOfficialSources}
      />

      <ReferenceSection
        title="Sources and limitations"
        intro="Use these checkpoints when you want to turn the estimate into a real pre-approval conversation or a production content update."
        references={[
          {
            label: 'OSFI and lender qualification guidance',
            body: 'Use these sources to confirm stress-test treatment, debt-ratio thresholds, and underwriting language.',
            href: 'https://www.osfi-bsif.gc.ca/',
          },
          {
            label: 'Property-tax and condo-fee reality check',
            body: 'Before trusting a listing budget, verify the actual tax bill, heating profile, and recurring condo obligations for the specific property type.',
          },
          {
            label: 'Closing-cost breakdown',
            body: 'Provincial and municipal transfer taxes, legal fees, inspection, and title insurance can materially change the amount of cash you need beyond the down payment.',
          },
          {
            label: 'Pre-approval or broker worksheet',
            body: 'This is the practical check for whether your document set, credit profile, and chosen product support the planning scenario.',
          },
        ]}
      />

      <FAQ items={AFFORDABILITY_FAQS} />
    </main>
  );
}
