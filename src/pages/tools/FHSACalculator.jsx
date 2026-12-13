import CalculatorPageUpdated from "../../components/CalculatorPageUpdated";
import { DetailHeadingScope } from '../../components/DetailHeading';
import React, { useMemo, useState } from 'react';
import useCalculatorEngagement from '../../hooks/useCalculatorEngagement';
import TrackedLink from '../../components/TrackedLink';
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
import ResultInterpretation from '../../components/ResultInterpretation';
import WatchOutBox from '../../components/WatchOutBox';
import RelatedTools from '../../components/RelatedTools';
import NextStepLinks from '../../components/NextStepLinks';
import EducationalDisclaimer from '../../components/EducationalDisclaimer';
import PrivacyNote from '../../components/PrivacyNote';
import ReferenceSection from '../../components/ReferenceSection';
import SourceList from '../../components/SourceList';
import InlineSourceTrust from '../../components/InlineSourceTrust';
import CalculatorResultTrustPanel from '../../components/CalculatorResultTrustPanel';
import CalculatorResultGuidance from '../../components/CalculatorResultGuidance';
import RelatedContent from '../../components/RelatedContent';
import ContributorReviewBox from '../../components/ContributorReviewBox';
import SourceVerificationBlock from '../../components/SourceVerificationBlock';
import CalculatorDecisionCheck from '../../components/CalculatorDecisionCheck';
import YouTubeSupportSection from '../../components/YouTubeSupportSection';
import { StressTestYourInputs, WhenThisToolIsWeakest, WhyThisToolExists } from '../../components/ToolTrustBlocks';
import {
  CANADIAN_PROVINCES,
  CONTENT_LAST_REVIEWED,
  DEFAULT_ASSUMPTIONS,
  REGISTERED_ACCOUNT_LIMITS,
} from '../../config/financial';
import { fhsaOfficialSources } from '../../config/officialSources';
import { calculateFhsaScenario, formatFhsaCurrency as formatCurrency } from '../../lib/fhsaPlanning';
import { parseNumericInput } from '../../lib/numericInputs';

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const FHSA_FAQS = [
  {
    q: 'Who can usually open an FHSA?',
    a: 'In general, you need to be a Canadian resident, at least 18, and a qualifying first-time home buyer under the CRA definition. You also need to stay within the FHSA age rules when opening and contributing.',
  },
  {
    q: 'How much FHSA room can carry forward?',
    a: 'Unused FHSA participation room can generally carry forward up to $8,000. That is why the usable room in one year is often capped at $16,000: the current-year annual limit plus up to one year of unused room.',
  },
  {
    q: 'Is the FHSA always better than a TFSA or RRSP?',
    a: 'No. The FHSA is strongest when you expect to make a qualifying home purchase and the deduction matters at your current tax bracket. If the timeline or eligibility is uncertain, the TFSA or RRSP can be the cleaner next account.',
  },
  {
    q: 'What happens if I never buy a home?',
    a: 'If you do not make a qualifying home purchase, FHSA assets can usually be transferred to an RRSP or RRIF on a tax-deferred basis if the applicable rules are met. Withdrawing the money directly would generally make it taxable.',
  },
  {
    q: 'Can both spouses or partners use an FHSA?',
    a: 'Yes, if both people qualify individually. Many couples plan with two FHSAs, then compare the combined tax deduction and the combined down-payment pool against their purchase timeline.',
  },
];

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
  const inputId = `fhsa-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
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

export default function FHSACalculator() {
  const [taxYear,setTaxYear]=useState(2026);
  const [openingYear,setOpeningYear]=useState(String(2023));
  const [birthYear, setBirthYear] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.birthYear));
  const [province, setProvince] = useState(DEFAULT_ASSUMPTIONS.fhsa.province);
  const [income, setIncome] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.income));
  const [availableRoomNow, setAvailableRoomNow] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.availableRoomNow));
  const [contributedToDate, setContributedToDate] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.contributedToDate));
  const [currentBalance, setCurrentBalance] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.currentBalance));
  const [annualContribution, setAnnualContribution] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.annualContribution));
  const [expectedReturn, setExpectedReturn] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.expectedReturn));
  const [yearsToPurchase, setYearsToPurchase] = useState(String(DEFAULT_ASSUMPTIONS.fhsa.yearsToPurchase));
  useCalculatorEngagement('fhsa_calculator', [taxYear,openingYear,birthYear, province, income, availableRoomNow, contributedToDate, currentBalance, annualContribution, expectedReturn, yearsToPurchase]);

  const result = useMemo(() => calculateFhsaScenario({
    taxYear,openingYear,
    birthYear,
    province,
    income,
    availableRoomNow,
    contributedToDate,
    currentBalance,
    annualContribution,
    expectedReturn,
    yearsToPurchase,
  }), [taxYear,openingYear,annualContribution, availableRoomNow, birthYear, contributedToDate, currentBalance, expectedReturn, income, province, yearsToPurchase]);

  const chartData = {
    labels: result.chartLabels,
    datasets: [
      {
        label: 'Projected FHSA balance',
        data: result.chartValues,
        fill: true,
        backgroundColor: 'rgba(34, 197, 94, 0.12)',
        borderColor: '#22c55e',
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  return (
    <main className="eft-calculator-page eft-workspace mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <SEO
        title="FHSA Calculator Canada 2026 & 2027 | Tax Savings & Room"
        description="Calculate FHSA tax savings, available contribution room and projected first-home savings in Canada. Compare 2026 and 2027 progressive estimates with personal limits."
        canonical="https://easyfinancetools.com/tools/fhsa-calculator"
      />
      <ToolPageSchema
        name="FHSA Calculator Canada 2026 & 2027"
        description="Canadian FHSA planning tool for tax savings, contribution room, projected growth, and down-payment decisions."
        canonical="https://easyfinancetools.com/tools/fhsa-calculator"
        category="FinanceApplication"
      />
      <FAQSchema faqs={FHSA_FAQS} />

      <header className="mb-6 max-w-4xl">
        <span className="eft-eyebrow">FIRST HOME SAVINGS ACCOUNT · CANADA</span>
        <h1 className="eft-display mt-3 text-3xl font-extrabold text-primary dark:text-white sm:text-4xl">FHSA Calculator Canada</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">Estimate your FHSA deduction value and down-payment savings using your own income, room and timeline. Check eligibility with CRA before contributing.</p>
      </header>
      <a href="#fhsa-quick-results" className="focus-ring mb-4 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-primary dark:border-teal-900 dark:bg-teal-950/40 dark:text-white lg:hidden">
        <span><span className="block text-xs font-semibold">Estimated deduction value</span><strong className="eft-metric mt-1 block text-xl">{formatCurrency(result.totalTaxSavings)}</strong></span>
        <span className="shrink-0 font-bold text-secondary">See results ↓</span>
      </a>
      <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,.84fr)]" aria-label="FHSA calculator inputs and results">
        <aside className="eft-surface h-fit p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Input</p>
          <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Calculate your FHSA contribution and tax savings</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter the planning assumptions you know today. This tool is strongest when you treat it as a decision aid, not a final CRA record.
          </p>

          <div className="mt-6 space-y-5">
            <ScenarioInput
              label="Planned annual contribution"
              value={annualContribution}
              onChange={(event) => setAnnualContribution(parseNumericInput(event.target.value))}
              min={0}
              max={16000}
              step={500}
              suffix="CAD"
              helpText={`The standard annual limit is ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)} before carryforward.`}
            />
            <div><label htmlFor="fhsa-tax-year" className="block text-sm font-bold">Tax year</label><select id="fhsa-tax-year" value={taxYear} onChange={e=>setTaxYear(Number(e.target.value))} className="mt-1 w-full rounded-xl border-2 border-slate-200 p-3 dark:bg-slate-900"><option value={2026}>2026</option><option value={2027} disabled={province==="QC"}>2027 preview</option></select><p className="mt-1 text-xs">Selected year's tax assumptions held constant throughout the projection. Quebec 2027 unavailable.</p></div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">Province</label>
              <select
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {CANADIAN_PROVINCES.map((item) => (
                  <option key={item.value} value={item.value} disabled={taxYear===2027&&item.value==="QC"}>{item.label}</option>
                ))}
              </select>
            </div>

            <ScenarioInput
              label="Taxable income before new FHSA deduction"
              value={income}
              onChange={(event) => setIncome(parseNumericInput(event.target.value))}
              min={0}
              step={1000}
              suffix="CAD"
            />
            <ScenarioInput label="First FHSA opening year" value={openingYear} onChange={e=>setOpeningYear(parseNumericInput(e.target.value,{integer:true}))} min={2023} max={taxYear} step={1} helpText="Enter actual first account opening year. Assumes no prior qualifying withdrawal." />
            <ScenarioInput
              label="Birth year"
              value={birthYear}
              onChange={(event) => setBirthYear(parseNumericInput(event.target.value, { integer: true }))}
              min={1900}
              max={taxYear-18}
              step={1}
            />
            <ScenarioInput
              label="Estimated FHSA room available now"
              value={availableRoomNow}
              onChange={(event) => setAvailableRoomNow(parseNumericInput(event.target.value))}
              min={0}
              max={16000}
              step={500}
              suffix="CAD"
              helpText="Check CRA before making a real contribution."
            />
            <ScenarioInput
              label="Lifetime contributions and RRSP transfers already made"
              value={contributedToDate}
              onChange={(event) => setContributedToDate(parseNumericInput(event.target.value))}
              min={0}
              max={REGISTERED_ACCOUNT_LIMITS.fhsaLifetimeLimit}
              step={500}
              suffix="CAD"
            />
            <ScenarioInput
              label="Current FHSA balance"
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
              helpText="Use a lower number to stress-test a short home-buying timeline."
            />
            <ScenarioInput
              label="Years until purchase"
              value={yearsToPurchase}
              onChange={(event) => setYearsToPurchase(parseNumericInput(event.target.value, { integer: true }))}
              min={1}
              max={15}
              step={1}
              suffix="yrs"
            />
          </div>

          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-800 dark:bg-blue-900/20">
            <p className="font-semibold text-blue-800 dark:text-blue-200">Current planning view</p>
            <ul className="mt-2 space-y-2 text-blue-700 dark:text-blue-300">
              <li>Estimated current room: {formatCurrency(result.yearOneRoom)}</li>
              <li>Lifetime room left today: {formatCurrency(result.lifetimeRemainingAtStart)}</li>
              <li>Lifetime room left after this plan: {formatCurrency(result.lifetimeRemainingAtEnd)}</li>
            </ul>
          </div>

          {!result.likelyAgeEligible || !result.validOpening || result.limitedHorizon ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
              {result.interpretation} Modeled closure year: {result.closingYear}. Modeled calendar years: {result.horizon}. Verify actual eligibility and any earlier closure after a qualifying withdrawal.
            </div>
          ) : null}
        </aside>
        <div id="fhsa-quick-results" className="eft-surface scroll-mt-24 p-5 sm:p-7 lg:sticky lg:top-24" aria-live="polite" aria-label="Estimated FHSA results">
          <span className="eft-eyebrow">LIVE PLANNING ESTIMATE · {taxYear}</span>
          <h2 className="mt-2 text-xl font-extrabold text-primary dark:text-white">Tax savings, room and home-fund growth</h2>
          <div className="mt-4 grid gap-3">
            <ResultMetric
              label="Estimated total tax savings"
              value={formatCurrency(result.totalTaxSavings)}
              hint={`Year one: ${formatCurrency(result.yearOneTaxSavings)}. Progressive tax estimates; not a guaranteed refund.`}
              tone="success"
            />
            <ResultMetric
              label="Contribution used in year one"
              value={formatCurrency(result.contributionUsedYearOne)}
              hint={`Uses ${Math.round(result.annualLimitUsage * 100)}% of the ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)} annual limit.`}
              tone="primary"
            />
            <ResultMetric
              label="Projected balance at modeled horizon"
              value={formatCurrency(result.projectedBalance)}
              hint={`Includes ${formatCurrency(result.projectedGrowth)} of projected growth over ${result.horizon} modeled calendar years.`}
              tone="warning"
            />
          </div>
          <p className="mt-4 text-xs leading-6 text-slate-600 dark:text-slate-300">Tax savings exclude transfers, earlier unused deductions and benefit effects. Enter remaining room after existing contributions and transfers. The projection ends no later than the modeled closure year; no prior qualifying withdrawal is assumed. Confirm eligibility and withdrawal timing.</p>
          <a href="#fhsa-in-depth" className="focus-ring mt-4 inline-flex min-h-11 items-center text-sm font-bold text-secondary hover:underline">Explore room rules and projections ↓</a>
        </div>
      </section>
      <section id="fhsa-in-depth" className="mt-10 scroll-mt-24" aria-label="FHSA methodology, examples and sources">
        <div className="mb-6 border-b border-slate-200 pb-4 dark:border-slate-700">
          <p className="eft-eyebrow">HOW THE FHSA WORKS</p>
          <h2 className="mt-2 text-2xl font-extrabold text-primary dark:text-white">FHSA contribution limits, eligibility and withdrawal rules</h2>
          <ToolByline dateLabel="Calculations last reviewed" verificationLabel={null} lastUpdated={CONTENT_LAST_REVIEWED} reviewer="Reviewed against CRA account rules" />
          <CalculatorPageUpdated route="/tools/fhsa-calculator" />
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html" className="underline">CRA FHSA participation rules</a> checked December 10, 2026: generally $8,000 of new annual room and a $40,000 lifetime limit, subject to eligibility and other rules.</p>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">The FHSA annual reference is {formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)}, subject to your available participation room and lifetime limit. A qualifying home withdrawal has separate rules.</p>
          <TrackedLink articleSlug="fhsa_calculator" ctaLabel="fhsa_tool_to_rules_guide" to="/blog/fhsa-calculator-canada-2026" className="mt-2 inline-block text-sm font-bold text-secondary hover:underline">Read the FHSA room and tax guide →</TrackedLink>
        </div>
          <DetailHeadingScope>
          <div className="mt-6">
            <EducationalDisclaimer />
            <PrivacyNote className="mt-4" />
            <OfficialSourceNote
              body="FHSA eligibility, participation room, and qualifying withdrawal rules should be checked against CRA before opening or contributing."
              sources={[fhsaOfficialSources[0], fhsaOfficialSources[1], fhsaOfficialSources[2]]}
            />
            <ContributorReviewBox className="mt-4" />
            <SourceVerificationBlock dateLabel="Calculations last reviewed" verificationLabel="Calculation review baseline"
              className="mt-4"
              lastUpdated={CONTENT_LAST_REVIEWED}
              sources={[fhsaOfficialSources[0], fhsaOfficialSources[1], fhsaOfficialSources[2]]}
              checked={["FHSA eligibility source references", "Annual and lifetime room caveats", "Qualifying withdrawal limitations", "Home-purchase timeline warnings"]}
              limitations={["First-time home buyer status and qualifying withdrawal rules must be verified before acting.", "The projection does not determine whether a volatile investment fits a short home timeline."]}
            />
            <CalculatorDecisionCheck className="mt-4" />
            <YouTubeSupportSection
              className="mt-4"
              videoTitle="FHSA tax savings and first-home rules explained"
              videoDescription="Future video support can explain eligibility, room, qualifying withdrawals, and when FHSA should be compared with TFSA or RRSP."
              calculatorLinks={[{ label: 'Account Decision Tool', href: '/tools/account-decision-tool' }, { label: 'Mortgage affordability calculator', href: '/tools/mortgage-affordability-calculator' }]}
              guideLinks={[{ label: 'FHSA rules guide', href: '/blog/fhsa-rules-canada-2026' }, { label: 'TFSA vs RRSP vs FHSA guide', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada' }]}
            />
          </div>



          <InlineSourceTrust
            label="FHSA room source"
            note="The annual participation room, lifetime limit, and qualifying-withdrawal context reference CRA FHSA guidance."
            sources={[fhsaOfficialSources[0], fhsaOfficialSources[1]]}
          />

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <WhyThisToolExists>
              This tool exists because FHSA value depends on eligibility, room timing, tax rate, and home timeline together. A refund estimate alone is not enough.
            </WhyThisToolExists>
            <WhenThisToolIsWeakest>
              The estimate is weakest when first-time buyer status, partner ownership facts, purchase timing, or RRSP-to-FHSA transfer handling is uncertain.
            </WhenThisToolIsWeakest>
            <StressTestYourInputs>
              Test a shorter purchase date and lower return. First-home money usually needs more caution than long-term retirement investing.
            </StressTestYourInputs>
          </div>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Interpretation</p>
            <h3 className="mt-2 text-2xl font-bold text-primary dark:text-accent">FHSA contribution room and tax deduction estimates</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{result.interpretation}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Contribution pace</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{formatCurrency(annualContribution)} per year</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">About {formatCurrency(result.monthlyEquivalent)} per month if you spread it evenly.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Room used now</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{Math.round(result.roomUsage * 100)}%</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Based on the room estimate you entered for this year.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Effective cost after tax savings</p>
                <p className="mt-2 text-lg font-bold text-primary dark:text-accent">{formatCurrency(result.effectiveContributionCost)}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">A planning view of what the contribution path may feel like after deduction value.</p>
              </div>
            </div>
          </section>

          <div className="mt-8 grid gap-4">
            <ResultInterpretation
              title="What your FHSA tax savings and home-fund estimate mean"
              summary={`This scenario estimates ${formatCurrency(result.totalTaxSavings)} of deduction value and a projected purchase balance of ${formatCurrency(result.projectedBalance)}. The useful question is whether eligibility and timeline make the FHSA stronger than TFSA flexibility or RRSP-only planning.`}
              points={[
                {
                  title: result.likelyAgeEligible ? 'Eligibility still matters' : 'Eligibility needs review',
                  body: result.likelyAgeEligible
                    ? 'The age input appears compatible with the usual FHSA framework, but first-home status and qualifying-withdrawal rules still need confirmation.'
                    : 'The birth year entered may not fit the usual FHSA age rules. Treat the result as exploratory until eligibility is verified.',
                },
                {
                  title: yearsToPurchase <= 3 ? 'Short home timeline' : 'Planning runway',
                  body: yearsToPurchase <= 3
                    ? 'A short timeline makes asset volatility more important than chasing growth. Down-payment money usually needs caution.'
                    : 'A longer timeline gives the FHSA more room to compound, but the home goal should still drive risk level.',
                },
                {
                  title: 'Tax deduction tradeoff',
                  body: 'The deduction can be valuable, but the account only works best when a qualifying home purchase remains realistic.',
                },
              ]}
            />
            <CalculatorResultTrustPanel
              assumptions={[
                `The model uses ${province}, ${formatCurrency(income)} of income, and ${yearsToPurchase} years to purchase.`,
                `FHSA room is estimated from available room, contributions to date, and the ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)} annual limit.`,
                `Growth uses a ${expectedReturn}% annual return assumption before a possible qualifying home withdrawal.`,
              ]}
              caveats={[
                'FHSA eligibility depends on first-time home buyer status and CRA rules.',
                'Short home-buying timelines can make volatile investments less suitable even inside a registered account.',
                'If no qualifying home purchase happens, transfer and taxable-withdrawal rules matter.',
              ]}
              sources={[fhsaOfficialSources[0], fhsaOfficialSources[1], fhsaOfficialSources[2]]}
              nextLinks={[
                { label: 'Read the FHSA guide', href: '/blog/how-to-use-fhsa-canada' },
                { label: 'Compare FHSA with TFSA and RRSP', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada' },
              ]}
            />
            <CalculatorResultGuidance
              whatThisResultMeans={`This result may help you decide whether the FHSA deduction and projected down-payment balance are useful enough to compare against TFSA flexibility and RRSP-only planning.`}
              assumptions={[
                `Income is modeled as ${formatCurrency(income)} in ${province}.`,
                `The home timeline is ${yearsToPurchase || 0} years and growth is modeled at ${expectedReturn || 0}% annually.`,
                `The annual contribution is capped against estimated FHSA room and the ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)} annual limit.`,
              ]}
              canadianTaxCaveat="FHSA benefits depend on qualifying first-home status, available participation room, and qualifying withdrawal rules. Verify eligibility with CRA before opening or funding an account."
              sources={[fhsaOfficialSources[0], fhsaOfficialSources[1], fhsaOfficialSources[2]]}
              relatedCalculator={{ label: 'Mortgage Affordability Calculator', href: '/tools/mortgage-affordability-calculator' }}
              nextStepLinks={[
                { label: 'Compare TFSA vs RRSP vs FHSA', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada' },
                { label: 'Review how to use an FHSA in Canada', href: '/blog/how-to-use-fhsa-canada' },
              ]}
            />
            <RelatedContent
              title="Related FHSA decisions"
              intro="Use these next if the FHSA result looks useful but the purchase timeline or account priority needs more context."
              items={[
                { type: 'calculator', title: 'Mortgage Affordability Calculator', href: '/tools/mortgage-affordability-calculator', body: 'Connect your projected down payment to a realistic purchase-price range.' },
                { type: 'guide', title: 'TFSA vs RRSP vs FHSA guide', href: '/blog/tfsa-vs-rrsp-vs-fhsa-canada', body: 'Compare the FHSA against other registered accounts before funding it.' },
                { type: 'guide', title: 'How to use an FHSA in Canada', href: '/blog/how-to-use-fhsa-canada', body: 'Review eligibility, contribution room, and withdrawal conditions.' },
              ]}
              trackingContext="fhsa_calculator_related_content"
            />
            <WatchOutBox
              title="FHSA rules that can change the answer"
              intro="FHSA value depends on eligibility, participation room, home timing, and proper withdrawal use."
              items={[
                'Confirm first-time home buyer eligibility before opening or contributing.',
                'RRSP-to-FHSA transfers can be useful, but they still use FHSA room and need proper issuer handling.',
                'A short purchase timeline can make volatile investments inappropriate even when the tax deduction looks strong.',
                'If no qualifying home purchase happens, transfer and closure rules become part of the plan.',
              ]}
            />
            <RelatedTools
              trackingContext="fhsa_result_related"
              tools={[
                { title: 'Mortgage affordability calculator', href: '/tools/mortgage-affordability-calculator', body: 'Check whether the projected down payment supports a realistic home-price range.' },
                { title: 'TFSA Calculator', href: '/tools/tfsa-calculator', body: 'Compare the FHSA against a more flexible account if the home timeline is uncertain.' },
                { title: 'FHSA rules guide', href: '/blog/fhsa-rules-canada-2026', body: 'Review eligibility, limits, qualifying withdrawals, and transfer considerations.' },
              ]}
            />
            <NextStepLinks
              title="FHSA qualifying withdrawal and planning risks"
              intro="Before opening or funding an FHSA, confirm eligibility, contribution room, and whether the home timeline is realistic."
              links={[
                {title: 'Estimate your annual income tax', href: '/tools/income-tax-calculator', body: 'Compare federal and provincial tax and take-home pay before planning an eligible FHSA deduction.'},
                {
                  title: 'Confirm FHSA rules',
                  href: '/blog/fhsa-rules-canada-2026',
                  body: 'Review eligibility, annual room, lifetime room, and qualifying withdrawal rules.',
                },
                {
                  title: 'Compare FHSA vs RRSP',
                  href: '/blog/fhsa-vs-rrsp-down-payment-canada-2026',
                  body: 'Check whether FHSA or RRSP Home Buyers Plan assumptions fit the down-payment plan.',
                },
                {
                  title: 'Test mortgage affordability',
                  href: '/tools/mortgage-affordability-calculator',
                  body: 'Connect the savings result to a realistic purchase-price range.',
                },
              ]}
              trackingContext="fhsa_next_steps"
            />
          </div>

          <section className="eft-surface mt-8 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Growth projection</p>
                <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Projected FHSA balance over time</h2>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                Province: {CANADIAN_PROVINCES.find((item) => item.value === province)?.label || province}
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

          <section className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                title: 'FHSA contribution checklist',
                items: [
                  'Confirm first-time home buyer status before relying on the deduction.',
                  'Check current FHSA room with CRA before making a real contribution.',
                  'Decide whether the FHSA is beating your TFSA or RRSP for the next dollar.',
                  'Match the investment mix to your home-buying timeline, not just the tax refund.',
                ],
              },
              {
                title: 'How the FHSA works',
                items: [
                  `Annual contribution limit: ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)}.`,
                  `Lifetime contribution cap: ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaLifetimeLimit)}.`,
                  'Qualifying withdrawals are tax-free if you use the account for an eligible first-home purchase.',
                  'Unused money can generally move to an RRSP or RRIF if no home purchase happens.',
                ],
              },
              {
                title: 'When the FHSA is most useful',
                items: [
                  'You expect to buy a qualifying home within the next several years.',
                  'Your current tax bracket makes the deduction meaningful now.',
                  'You want a dedicated down-payment account instead of a flexible catch-all bucket.',
                  'You are ready to compare the FHSA against RRSP Home Buyers Plan and TFSA options.',
                ],
              },
            ].map((section) => (
              <div key={section.title} className="surface-card p-5">
                <h3 className="text-xl font-bold text-primary dark:text-accent">{section.title}</h3>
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
              <h3 className="mt-2 text-2xl font-bold text-primary dark:text-accent">FHSA eligibility and home-purchase risks</h3>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                <p><strong>Opening the provider before the plan exists:</strong> the account wrapper matters less than whether the FHSA should win the next contribution at all.</p>
                <p><strong>Chasing only the tax deduction:</strong> if the home purchase is uncertain or very far away, the TFSA may still be the cleaner account.</p>
                <p><strong>Ignoring the investment mix:</strong> an FHSA for a two-year timeline should not be invested the same way as one for a seven-year timeline.</p>
                <p><strong>Skipping the room check:</strong> the biggest preventable mistake is contributing before confirming current FHSA room with CRA.</p>
              </div>
            </div>

            <div className="surface-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Year-by-year usage</p>
              <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Contribution and room breakdown</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                      <th className="py-2 pr-4 font-semibold">Year</th><th className="py-2 pr-4 font-semibold">Tax savings</th>
                      <th className="py-2 pr-4 font-semibold">Room</th>
                      <th className="py-2 pr-4 font-semibold">Used</th>
                      <th className="py-2 pr-4 font-semibold">Carryforward</th>
                      <th className="py-2 font-semibold">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600 dark:text-slate-300">
                    {result.yearlyBreakdown.map((row) => (
                      <tr key={row.year} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 pr-4 font-medium">{row.calendarYear}</td><td className="py-2 pr-4">{formatCurrency(row.taxSaving)}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.roomThisYear)}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.contributionUsed)}</td>
                        <td className="py-2 pr-4">{formatCurrency(row.carryforwardNextYear)}</td>
                        <td className="py-2">{formatCurrency(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
      
          </DetailHeadingScope>
      </section>

      <CalculatorCaseStudy
        title="First-time buyer in Alberta deciding whether to prioritize FHSA"
        scenario="A 29-year-old Alberta resident earns $72,000, expects to buy within four years, and is comparing an $8,000 FHSA contribution against keeping the same money in a TFSA."
        inputs={[
          'Province: Alberta',
          'Income: $72,000',
          'FHSA contribution tested: $8,000',
          'Home-buying timeline: 4 years',
        ]}
        result="The calculator estimates deduction value, remaining room, and projected down-payment balance."
        interpretation="The FHSA can be compelling when the buyer is eligible, the purchase timeline is real, and a qualifying withdrawal is likely. If the home goal is uncertain, TFSA flexibility deserves a serious comparison."
        limitation="Eligibility, qualifying withdrawal paperwork, and account-closure timing can change the outcome. The calculator does not replace CRA rules or issuer forms."
      />

      <MethodologyPanel dateLabel="Calculations last reviewed"
        title="How this calculator works: FHSA room, tax savings, and growth"
        summary="This page estimates FHSA deduction value and balance growth using the room, income, contribution pace, and return assumptions you enter. It is designed to help with account-choice decisions, not to replace CRA records."
        updated={CONTENT_LAST_REVIEWED}
        reviewer="Gourav Kumar"
        assumptions={[
          'Current FHSA room is entered as a planning estimate and should be verified with CRA before acting.',
          `Future yearly contributions are limited by the ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit)} annual FHSA cap, limited carryforward handling, and the ${formatCurrency(REGISTERED_ACCOUNT_LIMITS.fhsaLifetimeLimit)} lifetime contribution limit.`,
          'Tax savings use the progressive income tax difference before and after eligible new cash contributions, with basic personal credits and selected provincial adjustments. Taxable income is assumed equal to net income. Selected-year rates and income are held constant; payroll, AMT, benefit changes and prior unused deductions are excluded.',
          'Projected growth uses a fixed return assumption and does not model product fees, market volatility, or contribution timing differences.',
        ]}
        sources={[
          { label: 'CRA: First Home Savings Account', href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html' },
          { label: 'Department of Finance Canada: FHSA background', href: 'https://www.canada.ca/en/department-finance/news/2022/08/design-of-the-tax-free-first-home-savings-account.html' },
          { label: 'EasyFinanceTools methodology', href: 'https://easyfinancetools.com/methodology' },
        ]}
        note="Verify eligibility, room, withdrawal rules, and investment suitability before making contributions or opening an account."
      />

      <SourceList
        title="Official FHSA sources to verify"
        intro="Use these CRA references to confirm FHSA eligibility, contribution room, qualifying withdrawals, and transfer rules before acting on a first-home plan."
        sources={fhsaOfficialSources}
      />

      <ReferenceSection
        eyebrow="Source review"
        title="Primary references to refresh when FHSA rules change"
        intro="This section is meant to keep the page maintainable. When limits, age rules, or qualifying-withdrawal rules change, refresh the constants file and then re-check these sources."
        references={[
          {
            label: 'CRA FHSA overview',
            body: 'Primary source for contribution rules, eligibility, qualifying withdrawals, and transfers to RRSP or RRIF.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html',
          },
          {
            label: 'CRA guidance on first-time home buyer definition',
            body: 'Use this to confirm whether the current scenario still qualifies under the CRA interpretation.',
            href: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html#toc3',
          },
          {
            label: 'Department of Finance FHSA backgrounder',
            body: 'Useful for policy context and when comparing the FHSA with the RRSP Home Buyers Plan.',
            href: 'https://www.canada.ca/en/department-finance/news/2022/08/design-of-the-tax-free-first-home-savings-account.html',
          },
          {
            label: 'Local config to update',
            body: 'If annual limits or default assumptions change, update src/config/financial.js first so every dependent page stays aligned.',
          },
        ]}
        note="Manual review needed each year: confirm annual FHSA limits, TFSA limits referenced in related links, and any updated CRA interpretation notes."
      />

      <FAQ persistAnswers includeSchema={false} items={FHSA_FAQS} />
    </main>
  );
}
