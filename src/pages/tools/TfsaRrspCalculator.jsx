import React,{useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import SEO from '../../components/SEO';
import ToolPageSchema from '../../components/ToolPageSchema';
import FAQ from '../../components/FAQ';
import ToolByline from '../../components/ToolByline';
import {CANADIAN_PROVINCES} from '../../config/financial';
import {getTaxYearReference} from '../../lib/taxYearReference.mjs';
import {compareTfsaRrsp} from '../../lib/tfsaRrspComparison.mjs';
import {parseNumericInput} from '../../lib/numericInputs';
import useCalculatorEngagement from '../../hooks/useCalculatorEngagement';
const canonical='https://easyfinancetools.com/tools/tfsa-vs-rrsp-calculator';
const title='TFSA vs RRSP Calculator Canada';
const description='Compare TFSA and RRSP after-tax values using the same out-of-pocket contribution, progressive 2026 or 2027 income tax estimates, available room and retirement withdrawal tax.';
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2}).format(n);
const percent=n=>(n*100).toFixed(2)+'%';
const style='focus-ring mt-1 w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-base font-semibold dark:border-slate-700 dark:bg-slate-900';
function Field({id,label,value,set,min=0,max,step=100,help}){
 return <div><label htmlFor={id} className="block text-sm font-bold">{label}</label><input id={id} type="number" min={min} max={max} step={step} value={value} onChange={e=>set(parseNumericInput(e.target.value))} className={style}/>{help&&<p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{help}</p>}</div>;
}
const faqs=[
 {q:'Is TFSA or RRSP better at the same tax rate?',a:'With equal net savings, identical investment returns and a fully reinvested deduction, the modeled after-tax balances are equal if the effective tax saving per RRSP dollar equals the future withdrawal tax rate. Actual results can differ due to room, benefit interactions and timing.'},
 {q:'How does this calculator reinvest the RRSP refund?',a:'It solves for a single larger RRSP contribution whose contribution minus estimated tax saving equals the TFSA contribution. It assumes the saving is available upfront, for example through reduced withholding or cash available to bridge the refund. It does not add a second refund investment.'},
 {q:'What happens if I do not have enough contribution room?',a:'The calculator reduces both contributions to a common affordable net cost within both entered room limits, and reports the unused savings budget. It does not allocate that unused amount elsewhere.'},
 {q:'What is the break-even withdrawal tax rate?',a:'It is the estimated current RRSP tax saving divided by the gross RRSP contribution. Under the stated assumptions, a lower future effective withdrawal tax rate favors the RRSP balance and a higher rate favors the TFSA balance.'}
];
export default function TfsaRrspCalculator(){
 const [budget,setBudget]=useState('5000'),[income,setIncome]=useState('90000'),[province,setProvince]=useState('ON'),[year,setYear]=useState(2026),[tfsaRoom,setTfsaRoom]=useState('10000'),[rrspRoom,setRrspRoom]=useState('20000'),[annualReturn,setAnnualReturn]=useState('6'),[years,setYears]=useState('20'),[withdrawalTaxRate,setWithdrawalTaxRate]=useState('30');
 useCalculatorEngagement('tfsa_vs_rrsp_calculator',[budget,income,province,year,tfsaRoom,rrspRoom,annualReturn,years,withdrawalTaxRate]);
 const result=useMemo(()=>compareTfsaRrsp({budget,income,province,year,tfsaRoom,rrspRoom,annualReturn,years,withdrawalTaxRate}),[budget,income,province,year,tfsaRoom,rrspRoom,annualReturn,years,withdrawalTaxRate]);
 const reference=getTaxYearReference(year);
 const advantage=Math.abs(result.difference)<.01?'Equal modeled after-tax values':result.difference>0?'RRSP has the higher modeled value':'TFSA has the higher modeled value';
 return <main className="eft-calculator-page mx-auto max-w-6xl px-4 py-10 sm:px-6">
 <SEO title={title+' 2026 & 2027 | Equal Net Cost'} description={description} canonical={canonical}/>
 <ToolPageSchema name={title} description={description} canonical={canonical} category="FinanceApplication"/>
 <header className="mb-5"><p className="eft-eyebrow">Registered account comparison</p><h1 className="eft-display mt-2 text-3xl font-extrabold text-primary dark:text-white sm:text-4xl">{title}</h1><ToolByline dateLabel="Calculations last reviewed" verificationLabel={null} lastUpdated="December 6, 2026"/><p className="mt-3 max-w-3xl text-sm leading-6">Compare one new contribution with equal out-of-pocket costs, including the RRSP deduction and estimated withdrawal tax. Choose 2026 or the published 2027 preview.</p></header>
 <a href="#tfsa-rrsp-results" className="mb-4 block rounded-xl border border-teal-200 p-3 font-semibold text-primary dark:text-white lg:hidden">See comparison ↓</a>
 <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,.95fr)]">
 <div className="eft-surface space-y-4 p-5 sm:p-7"><h2 className="text-xl font-bold">Your savings assumptions</h2>
 <Field id="compare-budget" label="One-time net savings budget ($)" value={budget} set={setBudget} help="Same out-of-pocket cost for both accounts."/>
 <Field id="compare-income" label="Taxable income before new deduction ($)" value={income} set={setIncome} help="Assumed equal to net income for income-tested credits."/>
 <div><label htmlFor="compare-year" className="block text-sm font-bold">Tax year</label><select id="compare-year" className={style} value={year} onChange={e=>setYear(Number(e.target.value))}><option value={2026}>2026</option><option value={2027} disabled={province==='QC'}>2027 preview</option></select></div>
 <div><label htmlFor="compare-province" className="block text-sm font-bold">Province or territory</label><select id="compare-province" className={style} value={province} onChange={e=>setProvince(e.target.value)}>{CANADIAN_PROVINCES.map(p=><option key={p.value} value={p.value} disabled={year===2027&&p.value==='QC'}>{p.label}</option>)}</select></div>
 <Field id="compare-tfsa-room" label="Available TFSA contribution room ($)" value={tfsaRoom} set={setTfsaRoom} help={'National annual limit: '+money(reference.tfsaAnnualLimit)+'. Enter actual personal room.'}/>
 <Field id="compare-rrsp-room" label="Available deductible RRSP contribution room ($)" value={rrspRoom} set={setRrspRoom} help={'National annual ceiling: '+money(reference.rrspDollarLimit)+'. Actual remaining room may differ.'}/>
 <Field id="compare-return" label="Assumed annual return (%)" value={annualReturn} set={setAnnualReturn} min={0} max={20} step=".5" help="Identical constant return for both accounts; hypothetical, not guaranteed."/>
 <Field id="compare-years" label="Investment horizon (years)" value={years} set={setYears} max={50} step="1" help="One contribution only, no recurring deposits."/>
 <Field id="compare-tax" label="Future effective RRSP withdrawal tax (%)" value={withdrawalTaxRate} set={setWithdrawalTaxRate} max={100} step="1" help="Your assumed average tax on the future withdrawals, not today's top bracket."/>
 </div>
 <div id="tfsa-rrsp-results" className="eft-surface scroll-mt-24 p-5 sm:p-7 lg:sticky lg:top-24" aria-live="polite"><h2 className="text-xl font-bold">Equal-cost comparison</h2>
 {result.roomLimited&&<p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">Room or deductible income limits reduce the matched investment budget to {money(result.matchedBudget)}. Unused budget: {money(result.unusedBudget)}; excluded from both scenarios.</p>}
 <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">Matched net cost: <strong>{money(result.matchedBudget)}</strong></p>
 <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b"><th className="p-2 text-left">After {result.period} years</th><th className="p-2 text-right">TFSA</th><th className="p-2 text-right">RRSP</th></tr></thead><tbody>{[['Initial deposit',result.tfsaContribution,result.rrspContribution],['Estimated tax saving used',0,result.taxSaving],['Before withdrawal tax',result.tfsaValue,result.rrspValue],['After withdrawal tax',result.tfsaValue,result.rrspAfterTax]].map(([label,t,r])=><tr key={label} className="border-b border-slate-200 dark:border-slate-700"><th className="p-2 text-left font-medium">{label}</th><td className="p-2 text-right tabular-nums">{money(t)}</td><td className="p-2 text-right tabular-nums">{money(r)}</td></tr>)}</tbody></table></div>
 <div className="mt-4 rounded-2xl bg-[#0B2447] p-4 text-white"><p className="text-sm font-semibold">{result.matchedBudget>0?advantage:'No matched investment is possible with these inputs'}</p><p className="eft-metric mt-2 text-2xl font-bold">{money(Math.abs(result.difference))}</p><p className="mt-2 text-xs">Difference under the entered assumptions; not a recommendation.</p></div>
 <p className="mt-4 text-sm"><strong>Break-even future withdrawal tax:</strong> {result.rrspContribution>0?percent(result.breakEven):'Not applicable'}. Assumed future rate: {percent(result.withdrawalRate)}.</p>
 <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">The RRSP deposit assumes the entire modeled tax saving is available upfront. You may need additional temporary cash to fund the gross contribution. An actual refund is not guaranteed.</p>
 </div></section>
 <section className="eft-surface mt-8 space-y-4 p-6 text-sm leading-7"><h2 className="text-xl font-bold">How the TFSA vs RRSP calculator works</h2><p>Both accounts use the same net cash cost and return. The RRSP contribution is grossed up until its cost after the modeled progressive tax saving matches the TFSA contribution. We use only available deductible RRSP room and available TFSA room, and limit the modeled deduction to current taxable income. The tax saving is included once, not counted as additional investment growth.</p><p>The selected year's shared basic income-tax model includes basic personal credits and selected provincial adjustments. Quebec 2027 is unavailable. It excludes payroll contributions, other personal credits, AMT, benefit clawbacks, employer matching, foreign withholding, fees, inflation, future tax changes and withdrawal scheduling. Future RRSP tax is a user-entered effective rate. A long-term RRSP projection assumes eventual applicable RRIF conversion; it does not model mandatory withdrawals. TFSA withdrawals are generally tax-free in Canada.</p><p>Check personal room and eligibility before contributing. This is educational information, not financial or tax advice.</p><p>Official sources: <a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account/what.html">CRA TFSA rules</a> · <a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/contributing-a-rrsp-prpp/contributions-affect-your-rrsp-prpp-deduction-limit.html">CRA RRSP deductions</a> · <a className="underline" href="https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html">CRA annual limits</a>.</p><p><Link className="underline font-semibold" to="/tools/income-tax-calculator">Estimate income tax before and after an eligible RRSP deduction</Link>.</p><p><Link className="underline font-semibold" to="/blog/tfsa-contribution-room-calculator">Check TFSA room</Link> · <Link className="underline font-semibold" to="/tools/rrsp-calculator">Model recurring RRSP contributions</Link> · <Link className="underline font-semibold" to="/blog/rrsp-withdrawal-tax-calculator">Estimate RRSP withdrawal tax</Link> · <Link className="underline font-semibold" to="/tools/fhsa-calculator">Compare first-home savings</Link>.</p></section>
 <FAQ items={faqs}/>
 </main>;
}
