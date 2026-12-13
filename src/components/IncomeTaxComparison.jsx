import React from "react";
import {Link} from "react-router-dom";
import {JURISDICTIONS, PROVINCE_COMPARISON, WORKED_EXAMPLES, ONTARIO_WITH_RRSP} from "../lib/incomeTaxComparison.mjs";

const fields=["federalTax","provTax","cpp","ei","qpip","totalDeductions","takeHome","incomeTaxRate"];
export default function IncomeTaxComparison({language="en-CA"}){
 const fr=language==="fr-CA";
 const money=n=>new Intl.NumberFormat(language,{style:"currency",currency:"CAD",minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
 const pct=n=>new Intl.NumberFormat(language,{style:"percent",maximumFractionDigits:1,minimumFractionDigits:1}).format(n);
 const name=province=>JURISDICTIONS.find(x=>x[0]===province)[fr?2:1];
 const labels=fr?["Impôt fédéral","Impôt provincial / territorial","RPC / RRQ","AE","RQAP","Retenues totales","Revenu net annuel","Taux effectif d’impôt"]:["Federal income tax","Provincial / territorial tax","CPP / QPP","EI","QPIP","Total deductions","Annual take-home pay","Effective income tax rate"];
 const display=(row,key)=>key==="incomeTaxRate"?pct(row[key]):key==="qpip"&&row.province!=="QC"?"—":money(row[key]);
 const cell="border-b border-slate-200 px-3 py-3 text-right tabular-nums dark:border-slate-700";
 const heading=fr?"Comparaison de l’impôt par province et territoire en 2026":"2026 income tax comparison by province and territory";
 return <section className="mt-8 w-full min-w-0 max-w-full space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 dark:border-slate-700 dark:bg-slate-900 sm:p-6" aria-labelledby="tax-province-comparison-heading">
   <h2 id="tax-province-comparison-heading" className="text-xl font-bold text-primary dark:text-white">{heading}</h2>
   <p>{fr?"Pour un même salaire annuel de 80 000 $ CA, comparez les estimations pour les 10 provinces et les 3 territoires.":"Compare all 10 provinces and three territories using the same illustrative annual salary of $80,000 CAD."}</p>
   <p>{fr?"Hypothèses : emploi salarié toute l’année, montants personnels de base et crédits/déductions ordinaires de paie inclus dans le modèle, aucune cotisation REER ou CELIAPP, aucun autre crédit ou déduction facultatif. Au Québec, le moteur applique l’abattement fédéral de 16,5 % et la déduction pour travailleurs. Certaines réductions provinciales, taxes sur la paie territoriales et situations personnelles ne sont pas modélisées.":"Assumptions: full-year employment income, basic personal amounts and the engine’s standard payroll credits and deductions, no RRSP or FHSA contribution, no additional optional credits or deductions. For Quebec, the engine applies the 16.5% federal abatement and worker deduction. Some provincial reductions, territorial payroll taxes and personal circumstances are not modeled."}</p>
   <p>{fr?"Le taux effectif d’impôt divise les impôts fédéral et provincial ou territorial par le salaire brut. Il exclut les cotisations sociales, qui sont comprises dans les retenues totales.":"Effective income tax rate is federal plus provincial or territorial income tax divided by gross salary. It excludes payroll contributions, which are included in total deductions."}</p>
   <div className="focus-ring w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700" tabIndex={0} role="region" aria-labelledby="tax-province-comparison-heading">
    <table data-income-tax-comparison="2026" className="w-full min-w-[920px] border-collapse text-left text-sm">
     <caption className="px-3 py-3 text-left font-semibold">{fr?"Estimations annuelles 2026 — salaire de 80 000 $ CA":"2026 annual estimates — $80,000 CAD employment income"}</caption>
     <thead>
      <tr className="bg-slate-100 dark:bg-slate-800"><th scope="col" className="p-3">{fr?"Province ou territoire":"Province or territory"}</th><th scope="colgroup" colSpan={2} className="p-3 text-center">{fr?"Impôts":"Income taxes"}</th><th scope="colgroup" colSpan={3} className="bg-slate-200 p-3 text-center dark:bg-slate-700">{fr?"Cotisations sociales":"Payroll contributions"}</th><th scope="colgroup" colSpan={3} className="p-3 text-center">{fr?"Résultats":"Results"}</th></tr>
      <tr className="bg-slate-50 dark:bg-slate-800"><th scope="col" className="p-3">{fr?"Région":"Jurisdiction"}</th>{labels.map((label,i)=><th key={label} scope="col" className={"p-3 text-right "+(i>=2&&i<=4?"bg-slate-100 dark:bg-slate-700":"")}>{label}</th>)}</tr>
     </thead>
     <tbody>{PROVINCE_COMPARISON.map(row=><tr key={row.province} data-province={row.province}><th scope="row" className="border-b border-slate-200 px-3 py-3 font-semibold dark:border-slate-700">{name(row.province)}</th>{fields.map((key,i)=><td key={key} data-field={key} className={cell+(i>=2&&i<=4?" bg-slate-50 dark:bg-slate-800":"")+(key==="takeHome"?" font-bold":"")}>{display(row,key)}</td>)}</tr>)}</tbody>
    </table>
   </div>
   <p className="text-xs text-slate-600 dark:text-slate-300">{fr?"Sur un petit écran, faites défiler le tableau horizontalement. Il s’agit d’estimations annuelles, et non de retenues exactes par période de paie. La comparaison reste en 2026 même si vous sélectionnez 2027 ci-dessus.":"On smaller screens, scroll the table horizontally. These are annual estimates rather than exact pay-period withholding. The comparison remains on 2026 even if you select the 2027 preview above."}</p>
   <h2 className="pt-3 text-xl font-bold text-primary dark:text-white">{fr?"Exemples de calcul d’impôt 2026":"Worked income tax examples for 2026"}</h2>
   <p className="text-xs text-slate-600 dark:text-slate-300">{fr?"Exemples préparés le 14 décembre 2026; montants calculés avec le même moteur et les mêmes hypothèses.":"Examples prepared December 14, 2026; amounts use the same calculation engine and assumptions."}</p>
   <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">{WORKED_EXAMPLES.map(row=><article key={row.province} data-tax-example={row.province} className="min-w-0 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
     <h3 className="font-bold">{name(row.province)} — {money(row.income)}</h3>
     <p className="text-xs text-slate-600 dark:text-slate-300">{fr?"Salaire annuel 2026, sans cotisation REER ni CELIAPP.":"2026 annual employment income, no RRSP or FHSA contribution."}</p>
     <dl className="mt-3 space-y-1">{fields.map((key,i)=><div key={key} className="flex flex-wrap justify-between gap-x-3"><dt>{labels[i]}</dt><dd data-field={key} className="font-semibold tabular-nums">{display(row,key)}</dd></div>)}</dl>
   </article>)}</div>
   <p>{fr?"Ontario : pour un salaire de 80 000 $ et une déduction REER admissible de 5 000 $, le revenu après impôt et cotisations est estimé à ":"Ontario: on $80,000 of employment income with a $5,000 eligible RRSP deduction, estimated income after tax and payroll contributions is "}<strong>{money(ONTARIO_WITH_RRSP.takeHome)}</strong>{fr?". Ce montant ne soustrait pas la cotisation REER versée.":". This amount does not subtract the RRSP cash contribution."}</p>
   <p>{fr?<><Link to="/fr/outils/calculateur-reer" className="font-semibold underline">Estimer une déduction REER</Link> · <Link to="/fr/outils/calculateur-celiapp" className="font-semibold underline">Estimer une déduction CELIAPP</Link></>:<><Link to="/tools/net-pay-calculator" className="font-semibold underline">Estimate pay per period</Link> · <Link to="/blog/when-rrsp-makes-sense-canada" className="font-semibold underline">Understand when an RRSP deduction matters</Link> · <Link to="/blog/fhsa-calculator-canada-2026" className="font-semibold underline">Explore FHSA deduction and savings scenarios</Link> · <Link to="/tools/tfsa-vs-rrsp-calculator" className="font-semibold underline">Compare TFSA and RRSP contributions</Link></>}</p>
 </section>;
}
