import IncomeTaxComparison from "../../components/IncomeTaxComparison";
import FAQSchema from "../../components/FAQSchema";
import React,{useMemo,useState} from "react";
import SEO from "../../components/SEO";
import ToolPageSchema from "../../components/ToolPageSchema";
import {estimateAnnualIncomeTax} from "../../lib/annualIncomeTax.mjs";
import {asNumber} from "../../lib/numericInputs";
import useCalculatorEngagement from "../../hooks/useCalculatorEngagement";
import {Field,SelectField,Metric,FrenchCalculatorFrame,money,percentage} from "./FrenchCalculatorFrame";

const canonical="https://easyfinancetools.com/fr/outils/calculateur-impot-revenu";
const provinces=[["AB","Alberta"],["BC","Colombie-Britannique"],["MB","Manitoba"],["NB","Nouveau-Brunswick"],["NL","Terre-Neuve-et-Labrador"],["NS","Nouvelle-Écosse"],["NT","Territoires du Nord-Ouest"],["NU","Nunavut"],["ON","Ontario"],["PE","Île-du-Prince-Édouard"],["QC","Québec"],["SK","Saskatchewan"],["YT","Yukon"]];
const FAQS=[
 {q:"Comment calculer mon impôt au Québec?",a:"Choisissez Québec et l’année 2026 ou la simulation 2027, puis saisissez votre salaire brut et votre déduction REER. Le modèle inclut le RRQ, le RQAP, l’assurance-emploi, la déduction pour travailleurs et l’abattement fédéral."},
 {q:"Le calcul donne-t-il mon salaire net au Québec?",a:"Oui, le modèle salarial estime le revenu après impôt et cotisations au Québec. Il ne représente pas une fiche de paie exacte et exclut certains crédits et retenues."},
 {q:"Une cotisation REER réduit-elle mon impôt?",a:"Une cotisation déductible peut réduire le revenu imposable. L’économie dépend des tranches d’imposition et des droits de déduction disponibles."}
 ];
export default function FrenchIncomeTaxCalculator(){
 const [year,setYear]=useState(2026),[province,setProvince]=useState("ON"),[income,setIncome]=useState("85000"),[rrsp,setRrsp]=useState("0");
 const qc=province==="QC",gross=Math.max(0,asNumber(income)),deduction=Math.max(0,asNumber(rrsp));
 useCalculatorEngagement("income_tax_calculator_fr",[year,province,income,rrsp]);
 const result=useMemo(()=>estimateAnnualIncomeTax({income:gross,rrsp:deduction,province,year}),[gross,deduction,province,year,qc]);
 const title="Calculateur d'impôt sur le revenu au Canada";
 const description="Estimez l’impôt, les cotisations et le revenu net en 2026 ou simulez 2027. Comparez les provinces et territoires, y compris le Québec pour les salariés.";
 return <>
  <SEO title="Calculateur d'impôt sur le revenu Canada 2026 et 2027" description={description} canonical={canonical}/>
  <ToolPageSchema name={title} description={description} canonical={canonical} category="FinanceApplication" breadcrumbs={[{name:"Accueil",item:"https://easyfinancetools.com/fr"},{name:"Calculateurs",item:"https://easyfinancetools.com/fr/outils"},{name:"Impôt",item:canonical}]}/>
  <FAQSchema faqs={FAQS}/>
  <FrenchCalculatorFrame title={title} intro="Estimez les retenues annuelles d'un salarié au Canada, y compris au Québec pour les deux années. Le résultat de 2027 est une simulation fondée sur les paramètres publiés." resultId="fr-tax-results" current="/fr/outils/calculateur-impot-revenu" faqs={FAQS} englishPath="/tools/income-tax-calculator"
   results={<><Metric primary label="Revenu annuel après impôt et cotisations" value={money(result.takeHome)} detail="Avant le décaissement des cotisations REER."/><Metric label="Revenu mensuel après impôt et cotisations" value={money(result.takeHome/12)}/><Metric label="Impôt fédéral" value={money(result.federalTax)}/><Metric label="Impôt provincial ou territorial" value={money(result.provTax)}/><Metric label={qc?"RRQ (y compris RRQ2)":"RPC (y compris RPC2)"} value={money(result.cpp)}/><Metric label="Assurance-emploi (AE)" value={money(result.ei)}/>{qc&&<><Metric label="RQAP" value={money(result.qpip)}/><Metric label="Déduction pour travailleurs (Québec)" value={money(result.workerDeduction)}/></>}<Metric label="Taux moyen des retenues modélisées" value={percentage(result.effectiveRate)}/></>}
   sourceContent={<><IncomeTaxComparison language="fr-CA"/><p>Le calcul réutilise le moteur d'impôt annuel de la version anglaise : tranches progressives, montant personnel de base, RPC, AE et certaines réductions provinciales. Le taux d'impôt réel dépend des crédits, de la situation familiale et d'autres règles qui ne sont pas tous modélisés. Le revenu net indiqué ne soustrait pas les cotisations REER versées. Il ne représente pas une fiche de paie.</p><p>Au Québec, le modèle salarial inclut le RRQ, le RQAP, l'assurance-emploi, la déduction pour travailleurs et l'abattement fédéral de 16,5 %. Les exemptions liées à l'âge, les crédits remboursables et les autres situations particulières ne sont pas modélisés. Le travail autonome au Québec n’est pas offert.</p><p>Sources : <a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html">ARC — taux d'imposition</a> · <a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4127-formules-calcul-retenues-paie.html">ARC — formules de retenues sur la paie</a> · <a className="underline" href="https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/">Revenu Québec — taux d'imposition</a> · <a className="underline" href="https://www.revenuquebec.ca/fr/entreprises/retenues-a-la-source-et-cotisations-de-lemployeur/employeur-principaux-changements-2027/">Revenu Québec — principaux changements 2027</a>.</p></>}>
   <Field id="fr-tax-income" label="Salaire brut annuel ($ CA)" value={income} set={setIncome} step="1000"/>
   <SelectField id="fr-tax-year" label="Année d'imposition" value={year} onChange={e=>setYear(Number(e.target.value))}><option value={2026}>2026</option><option value={2027}>2027 (simulation)</option></SelectField>
   <SelectField id="fr-tax-province" label="Province ou territoire" value={province} onChange={e=>setProvince(e.target.value)}>{provinces.map(([code,name])=><option key={code} value={code}>{name}</option>)}</SelectField>
   <Field id="fr-tax-rrsp" label="Déduction REER annuelle ($ CA)" value={rrsp} set={setRrsp} help="Vérifiez votre maximum déductible avant de cotiser."/>
   {qc&&<p className="text-sm text-slate-600 dark:text-slate-300">Le modèle suppose un salaire admissible pour toute l’année au Québec. Vérifiez les retenues réelles auprès de votre employeur.</p>}
  </FrenchCalculatorFrame>
 </>;
}
