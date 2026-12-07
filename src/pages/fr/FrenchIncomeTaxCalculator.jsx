import React,{useMemo,useState} from "react";
import SEO from "../../components/SEO";
import ToolPageSchema from "../../components/ToolPageSchema";
import {estimateAnnualIncomeTax} from "../../lib/annualIncomeTax.mjs";
import {estimateBasicPersonalIncomeTax} from "../../lib/progressiveCapitalGains.mjs";
import {asNumber} from "../../lib/numericInputs";
import useCalculatorEngagement from "../../hooks/useCalculatorEngagement";
import {Field,SelectField,Metric,FrenchCalculatorFrame,money,percentage} from "./FrenchCalculatorFrame";

const canonical="https://easyfinancetools.com/fr/outils/calculateur-impot-revenu";
const provinces=[["AB","Alberta"],["BC","Colombie-Britannique"],["MB","Manitoba"],["NB","Nouveau-Brunswick"],["NL","Terre-Neuve-et-Labrador"],["NS","Nouvelle-Écosse"],["NT","Territoires du Nord-Ouest"],["NU","Nunavut"],["ON","Ontario"],["PE","Île-du-Prince-Édouard"],["QC","Québec"],["SK","Saskatchewan"],["YT","Yukon"]];
export default function FrenchIncomeTaxCalculator(){
 const [year,setYear]=useState(2026),[province,setProvince]=useState("ON"),[income,setIncome]=useState("85000"),[rrsp,setRrsp]=useState("0");
 const qc=province==="QC",gross=Math.max(0,asNumber(income)),deduction=Math.max(0,asNumber(rrsp));
 useCalculatorEngagement("income_tax_calculator_fr",[year,province,income,rrsp]);
 const result=useMemo(()=>qc?estimateBasicPersonalIncomeTax(gross,"QC",2026):estimateAnnualIncomeTax({income:gross,rrsp:deduction,province,year}),[gross,deduction,province,year,qc]);
 const title="Calculateur d'impôt sur le revenu au Canada";
 const description="Estimez l'impôt fédéral et provincial pour 2026 ou 2027, les cotisations RPC et AE et le revenu net hors Québec. Estimation distincte de l'impôt au Québec pour 2026.";
 return <>
  <SEO title="Calculateur d'impôt sur le revenu Canada 2026 et 2027" description={description} canonical={canonical}/>
  <ToolPageSchema name={title} description={description} canonical={canonical} category="FinanceApplication" breadcrumbs={[{name:"Accueil",item:"https://easyfinancetools.com/fr"},{name:"Calculateurs",item:"https://easyfinancetools.com/fr/outils"},{name:"Impôt",item:canonical}]}/>
  <FrenchCalculatorFrame title={title} intro="Estimez les retenues annuelles d'un salarié hors Québec, ou l'impôt sur le revenu imposable au Québec en 2026. Le résultat de 2027 est une simulation fondée sur les paramètres publiés." resultId="fr-tax-results" current="/fr/outils/calculateur-impot-revenu" faqs={[
 {q:"Comment calculer mon impôt au Québec?",a:"Choisissez Québec et l’année 2026, puis saisissez votre revenu imposable après déductions. Le calcul inclut les crédits personnels de base et l’abattement fédéral, mais pas les cotisations au RRQ, au RQAP ni à l’assurance-emploi."},
 {q:"Le calcul donne-t-il mon salaire net au Québec?",a:"Non. Pour le Québec, seul l’impôt estimé est affiché. Hors Québec, le modèle inclut certaines cotisations salariales et affiche un revenu après impôt et cotisations."},
 {q:"Une cotisation REER réduit-elle mon impôt?",a:"Une cotisation déductible peut réduire le revenu imposable. L’économie dépend des tranches d’imposition et des droits de déduction disponibles."}
 ]} englishPath="/tools/income-tax-calculator"
   results={qc?<><Metric primary label="Impôt total estimé (Québec, 2026)" value={money(result.total)}/><Metric label="Impôt fédéral après abattement" value={money(result.federalTax)}/><Metric label="Impôt du Québec" value={money(result.provincialTax)}/><p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Le RRQ, le RQAP et l'assurance-emploi ne sont pas calculés ici. Aucun salaire net n'est affiché pour le Québec. Seuls les crédits personnels de base sont pris en compte.</p></>:<><Metric primary label="Revenu annuel après impôt et cotisations" value={money(result.takeHome)} detail="Avant le décaissement des cotisations REER."/><Metric label="Revenu mensuel après impôt et cotisations" value={money(result.takeHome/12)}/><Metric label="Impôt fédéral" value={money(result.federalTax)}/><Metric label="Impôt provincial ou territorial" value={money(result.provTax)}/><Metric label="RPC (y compris RPC2)" value={money(result.cpp)}/><Metric label="Assurance-emploi (AE)" value={money(result.ei)}/><Metric label="Taux moyen des retenues modélisées" value={percentage(result.effectiveRate)}/></>}
   sourceContent={<><p>Hors Québec, le calcul réutilise le moteur d'impôt annuel de la version anglaise : tranches progressives, montant personnel de base, RPC, AE et certaines réductions provinciales. Le taux d'impôt réel dépend des crédits, de la situation familiale et d'autres règles qui ne sont pas tous modélisés. Le revenu net indiqué ne soustrait pas les cotisations REER versées. Il ne représente pas une fiche de paie.</p><p>Au Québec, l'estimation distincte de 2026 utilise le revenu imposable après déductions, supposé égal au revenu net fiscal, les crédits personnels de base et l'abattement fédéral de 16,5 %. Les crédits de salarié et les autres crédits ne sont pas inclus. La simulation de 2027 au Québec n'est pas offerte.</p><p>Sources : <a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html">ARC — taux d'imposition</a> · <a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4127-formules-calcul-retenues-paie.html">ARC — formules de retenues sur la paie</a> · <a className="underline" href="https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/">Revenu Québec — taux d'imposition</a>.</p></>}>
   <Field id="fr-tax-income" label={qc?"Revenu imposable annuel (après déductions, $ CA)":"Salaire brut annuel ($ CA)"} value={income} set={setIncome} step="1000"/>
   <SelectField id="fr-tax-year" label="Année d'imposition" value={year} onChange={e=>setYear(Number(e.target.value))}><option value={2026}>2026</option><option value={2027} disabled={qc}>2027 (simulation)</option></SelectField>
   <SelectField id="fr-tax-province" label="Province ou territoire" value={province} onChange={e=>setProvince(e.target.value)}>{provinces.map(([code,name])=><option key={code} value={code} disabled={year===2027&&code==="QC"}>{name}</option>)}</SelectField>
   {!qc&&<Field id="fr-tax-rrsp" label="Déduction REER annuelle ($ CA)" value={rrsp} set={setRrsp} help="Vérifiez votre maximum déductible avant de cotiser."/>}
   {qc&&<p className="text-sm text-slate-600 dark:text-slate-300">Entrez le revenu déjà net des déductions, y compris la déduction REER. L'estimation porte uniquement sur l'impôt.</p>}
  </FrenchCalculatorFrame>
 </>;
}
