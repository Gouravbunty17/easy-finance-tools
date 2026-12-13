import React,{useMemo,useState} from "react";
import SEO from "../../components/SEO";
import ToolPageSchema from "../../components/ToolPageSchema";
import {getTfsaAccruedRoom} from "../../config/financial";
import {getTaxYearReference} from "../../lib/taxYearReference.mjs";
import {frenchTfsaEligibility} from "../../lib/frenchCalculatorChecks.mjs";
import {calculateTfsaRoomFromTotals} from "../../lib/tfsaRoomEstimate.mjs";
import {asNumber} from "../../lib/numericInputs";
import useCalculatorEngagement from "../../hooks/useCalculatorEngagement";
import {Field,SelectField,Metric,FrenchCalculatorFrame,money} from "./FrenchCalculatorFrame";
const canonical="https://easyfinancetools.com/fr/outils/calculateur-droits-celi";
export default function FrenchTfsaRoomCalculator(){
 const [year,setYear]=useState(2026),[birth,setBirth]=useState("1992"),[resident,setResident]=useState("2010"),[prior,setPrior]=useState("42000"),[withdrawals,setWithdrawals]=useState("5000"),[current,setCurrent]=useState("0");
 useCalculatorEngagement("tfsa_room_calculator_fr",[year,birth,resident,prior,withdrawals,current]);
 const eligibility=frenchTfsaEligibility({year,birth:asNumber(birth),resident:asNumber(resident)});
 const eligible=eligibility.eligibleYear,valid=eligibility.eligible;
 const accrued=valid?getTfsaAccruedRoom(eligible,year):0;
 const result=useMemo(()=>calculateTfsaRoomFromTotals({accruedRoom:accrued,priorContributions:asNumber(prior),restoredWithdrawals:asNumber(withdrawals),currentContributions:asNumber(current)}),[accrued,prior,withdrawals,current]);
 const title="Calculateur CELI : droits de cotisation au Canada";
 const description="Estimez vos droits de cotisation au CELI pour 2026 ou 2027 selon votre âge, votre résidence au Canada, vos cotisations et vos retraits antérieurs.";
 return <>
 <SEO title="Calculateur CELI 2026 et 2027 | Droits de cotisation Canada" description={description} canonical={canonical}/>
 <ToolPageSchema name={title} description={description} canonical={canonical} category="FinanceApplication" breadcrumbs={[{name:"Accueil",item:"https://easyfinancetools.com/fr"},{name:"Calculateurs",item:"https://easyfinancetools.com/fr/outils"},{name:"CELI",item:canonical}]}/>
 <FrenchCalculatorFrame title={title} intro="Calculez vos droits de cotisation estimés au compte d'épargne libre d'impôt (CELI). Choisissez 2026 ou préparez votre scénario au 1er janvier 2027." resultId="fr-tfsa-results" current="/fr/outils/calculateur-droits-celi" faqs={[
 {q:"Quel est le plafond du CELI en 2026 et 2027?",a:"Le plafond annuel publié est de "+money(getTaxYearReference(2026).tfsaAnnualLimit)+" en 2026 et de "+money(getTaxYearReference(2027).tfsaAnnualLimit)+" en 2027. Les droits personnels dépendent de votre historique."},
 {q:"Quand puis-je remettre un retrait dans mon CELI?",a:"Un retrait admissible augmente normalement les droits le 1er janvier suivant. Une nouvelle cotisation la même année exige des droits déjà disponibles."},
 {q:"À quel âge les droits CELI commencent-ils?",a:"Les droits commencent normalement à 18 ans, sous réserve de la résidence et des autres règles. Dans certaines provinces, il faut attendre 19 ans pour ouvrir le compte."}
 ]} englishPath="/blog/tfsa-contribution-room-calculator"
 results={<><Metric label={"Plafond annuel "+year} value={money(getTaxYearReference(year).tfsaAnnualLimit)}/>{valid?<><Metric primary label="Droits de cotisation restants estimés" value={money(result.estimatedRoom)}/><Metric label="Droits cumulés avant opérations" value={money(accrued)}/><Metric label="Première année admissible estimée" value={String(eligible)}/><Metric label="Excédent possible" value={money(result.excess)}/>{result.excess>0&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Un excédent peut entraîner un impôt de 1 % par mois. Ce calcul ne reconstitue pas l'historique mensuel.</p>}</>:<p role="alert">{eligibility.valid?"Vous n’êtes pas encore admissible à des droits de cotisation au CELI pour cette année.":"Vérifiez les années de naissance et de résidence."}</p>}</>}
 sourceContent={<><p><a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/impot/administrateurs-regimes-enregistres/quoi-neuf.html">Plafond CELI 2027 : 7 500 $</a>, applicable le 1er janvier 2027 — plafond 2027 vérifié auprès de l’ARC le 10 décembre 2026.</p><p>Le plafond annuel du CELI est de {money(getTaxYearReference(2026).tfsaAnnualLimit)} en 2026 et de {money(getTaxYearReference(2027).tfsaAnnualLimit)} en 2027. Le cumul théorique depuis 2009 est de {money(getTfsaAccruedRoom(2009,2026))} en 2026 et de {money(getTfsaAccruedRoom(2009,2027))} en 2027 pour une personne admissible chaque année n'ayant jamais cotisé.</p><p>Les droits inutilisés sont reportés. Les retraits sont généralement ajoutés aux droits le 1er janvier de l'année suivante, pas immédiatement. Les retraits peuvent dépasser les cotisations initiales en raison de la croissance des placements. Ce modèle suppose une résidence fiscale continue au Canada après la première année admissible; il ne traite pas les interruptions de résidence, les cotisations non admissibles ni les excédents historiques.</p><p>Utilisez vos relevés de tous vos CELI; les données de Mon dossier de l'ARC peuvent être mises à jour avec retard. <a className="underline" href="https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/sujets/compte-epargne-libre-impot.html">ARC — compte d'épargne libre d'impôt</a>.</p></>}>
 <Field id="fr-tfsa-birth" label="Année de naissance" value={birth} set={setBirth} step="1"/>
 <SelectField id="fr-tfsa-year" label="Année de calcul" value={year} onChange={e=>setYear(Number(e.target.value))}><option value={2026}>2026</option><option value={2027}>2027 (simulation au 1er janvier)</option></SelectField>
 <Field id="fr-tfsa-resident" label="Année de début de résidence fiscale au Canada" value={resident} set={setResident} step="1"/>
 <Field id="fr-tfsa-prior" label={"Cotisations totales avant "+year} value={prior} set={setPrior} help="Tous les CELI, sans compter les cotisations de l'année choisie."/>
 <Field id="fr-tfsa-withdrawals" label={"Retraits admissibles avant "+year} value={withdrawals} set={setWithdrawals} help="Incluez uniquement les retraits dont les droits sont rétablis au 1er janvier de l'année choisie."/>
 <Field id="fr-tfsa-current" label={"Cotisations de "+year} value={current} set={setCurrent} help="Ne comptez pas deux fois les cotisations. Actualisez l'historique en changeant d'année."/>
 </FrenchCalculatorFrame>
 </>;
}
