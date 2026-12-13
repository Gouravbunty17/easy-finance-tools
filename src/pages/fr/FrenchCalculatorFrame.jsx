import React from "react";
import CalculatorPageUpdated from "../../components/CalculatorPageUpdated";
import { Link } from "react-router-dom";
import { parseNumericInput } from "../../lib/numericInputs";

export const money = n => new Intl.NumberFormat("fr-CA",{style:"currency",currency:"CAD",maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
export const percentage = n => new Intl.NumberFormat("fr-CA",{style:"percent",maximumFractionDigits:1}).format(n);
export const fieldClass = "focus-ring min-h-12 w-full min-w-0 max-w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white";
export function Field({id,label,value,set,step="100",min=0,help}){
 return <div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><input id={id} type="number" min={min} step={step} value={value} inputMode="decimal" onChange={e=>set(parseNumericInput(e.target.value,{allowNegative:min<0}))} className={fieldClass}/>{help&&<p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{help}</p>}</div>;
}
export function SelectField({id,label,value,onChange,children}){
 return <div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><select id={id} value={value} onChange={onChange} className={fieldClass}>{children}</select></div>;
}
export function Metric({label,value,primary=false,detail}){
 return <div className={primary?"rounded-2xl bg-[#0B2447] p-4 text-white":"rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"}><p className="text-sm font-semibold">{label}</p><p className="eft-metric mt-2 break-words text-2xl font-extrabold">{value}</p>{detail&&<p className="mt-2 text-xs leading-5 opacity-80">{detail}</p>}</div>;
}
export function FrenchCalculatorFrame({title,intro,children,results,resultId,sourceContent,englishPath,faqs=[],current}){
 return <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
  <header className="mb-6 max-w-4xl"><Link to="/fr/outils" className="text-sm font-semibold text-secondary hover:underline">Tous les calculateurs</Link><p className="eft-eyebrow mt-3">Canada · 2026 et 2027</p><h1 className="eft-display mt-3 text-3xl font-extrabold text-primary dark:text-white sm:text-4xl">{title}</h1><p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">{intro}</p></header>
  <a href={"#"+resultId} className="mb-4 block rounded-xl border border-teal-200 p-3 text-sm font-bold text-primary dark:text-white lg:hidden">Voir les résultats ↓</a>
  <section className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,.88fr)]" aria-label="Paramètres et résultats"><div className="eft-surface min-w-0 space-y-5 p-4 sm:p-7"><h2 className="text-xl font-bold">Vos paramètres</h2>{children}</div><div id={resultId} className="eft-surface min-w-0 scroll-mt-24 p-4 sm:p-7 lg:sticky lg:top-24" aria-live="polite"><h2 className="mb-4 text-xl font-bold">Résultats estimés</h2><div className="grid gap-3">{results}</div></div></section>
  <section className="eft-surface mt-8 min-w-0 max-w-full space-y-4 p-4 text-sm leading-7 sm:p-6"><h2 className="text-xl font-bold text-primary dark:text-white">Méthode, sources et limites</h2>{sourceContent}<CalculatorPageUpdated route={current} language="fr-CA" /><p>Information éducative seulement, et non un conseil fiscal personnalisé. Vérifiez votre situation auprès de l'Agence du revenu du Canada (ARC) ou d'un professionnel qualifié.</p><Link to={englishPath} hrefLang="en-CA" className="font-bold text-secondary hover:underline">Version anglaise et options complémentaires →</Link></section>
  <FrenchFaq items={faqs}/>
  <FrenchRelatedTools current={current}/>
 </main>;
}

const frenchTools=[
 ["/fr/outils/calculateur-hypothecaire","Calculatrice hypothécaire"],
 ["/fr/outils/calculateur-impot-revenu","Calculateur d'impôt sur le revenu"],
 ["/fr/outils/calculateur-droits-celi","Calculateur CELI"],
 ["/fr/outils/calculateur-reer","Calculateur REER"],
 ["/fr/outils/calculateur-celiapp","Calculateur CELIAPP"],
];
export function FrenchRelatedTools({current}){
 return <nav className="eft-surface mt-7 p-5 sm:p-6" aria-label="Autres calculateurs financiers"><h2 className="text-xl font-bold">Autres calculateurs financiers en français</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{frenchTools.filter(([path])=>path!==current).map(([path,label])=><li key={path}><Link to={path} hrefLang="fr-CA" className="font-semibold text-secondary hover:underline">{label} →</Link></li>)}</ul><Link to="/fr/outils" className="mt-4 inline-block text-sm font-bold underline">Tous les outils</Link></nav>;
}
export function FrenchFaq({items=[]}){
 if(!items.length)return null;
 return <section className="eft-surface mt-7 p-5 sm:p-6"><h2 className="text-xl font-bold">Questions fréquentes</h2><div className="mt-4 space-y-3">{items.map(({q,a})=><details key={q} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-7">{a}</p></details>)}</div></section>;
}
