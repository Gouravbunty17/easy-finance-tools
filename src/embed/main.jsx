import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {getMortgagePayment,getMortgageMinimumDownPayment,getCmhcPremium,getTfsaAccruedRoom,TFSA_ANNUAL_LIMITS} from "../config/financial";
import {calculateTfsaRoomFromTotals} from "../lib/tfsaRoomEstimate.mjs";
import {frenchTfsaEligibility} from "../lib/frenchCalculatorChecks.mjs";
import {EMBED_ORIGIN,EMBED_TOOLS,getEmbedOptions} from "../lib/embedConfig.mjs";
import "./embed.css";

const options=getEmbedOptions(location.search),fr=options.lang==="fr",tool=EMBED_TOOLS[options.tool];
const t=(en,french)=>fr?french:en;
const fmt=new Intl.NumberFormat(fr?"fr-CA":"en-CA",{style:"currency",currency:"CAD",maximumFractionDigits:2});
const money=n=>fmt.format(n);
document.documentElement.lang=fr?"fr-CA":"en-CA";
document.title=tool[options.lang]+" | EasyFinanceTools";
const link=EMBED_ORIGIN+tool[fr?"frPath":"enPath"];
const valid=(value,min,max)=>value!==""&&Number.isFinite(Number(value))&&Number(value)>=min&&Number(value)<=max;
function Field({label,value,set,min=0,max=50000000,step="1"}){
 return <label>{label}<input type="number" value={value} min={min} max={max} step={step} inputMode="decimal" onChange={e=>set(e.target.value)}/></label>;
}
function Metric({label,value,primary=false}){
 return <div className={primary?"metric primary":"metric"}><span>{label}</span><strong>{value}</strong></div>;
}
function Mortgage(){
 const [price,setPrice]=useState("500000"),[deposit,setDeposit]=useState("100000"),[rate,setRate]=useState("4.5"),[years,setYears]=useState("25");
 const p=Number(price),d=Number(deposit),r=Number(rate),y=Number(years);
 const okay=valid(price,1,50000000)&&valid(deposit,0,p)&&valid(rate,0,30)&&d>=getMortgageMinimumDownPayment(p);
 const principal=p-d,premium=okay&&d/p<.2&&p<1500000?getCmhcPremium(principal,p):0;
 const financed=principal+premium,payment=okay?getMortgagePayment(financed,r,y*12):0;
 return <><div className="fields"><Field label={t("Home price (CAD)","Prix de la propriété ($ CA)")} value={price} set={setPrice} min={1}/>
 <Field label={t("Down payment (CAD)","Mise de fonds ($ CA)")} value={deposit} set={setDeposit}/>
 <Field label={t("Annual interest rate (%)","Taux d’intérêt annuel (%)")} value={rate} set={setRate} max={30} step=".01"/>
 <label>{t("Amortization","Amortissement")}<select value={years} onChange={e=>setYears(e.target.value)}>{[5,10,15,20,25].map(n=><option key={n} value={n}>{n} {t("years","ans")}</option>)}</select></label></div>
 <div aria-live="polite" id="embed-results" className="results">{okay?<><Metric primary label={t("Monthly payment","Versement mensuel")} value={money(payment)}/><Metric label={t("Financed mortgage","Capital financé")} value={money(financed)}/><Metric label={t("Estimated mortgage insurance","Assurance prêt estimée")} value={money(premium)}/><Metric label={t("Total interest at unchanged rate","Intérêts totaux à taux constant")} value={money(Math.max(0,payment*y*12-financed))}/></>:<p role="alert">{t("Check the home price, rate and down payment. Minimum down payment for this price: ","Vérifiez le prix, le taux et la mise de fonds. Mise de fonds minimale pour ce prix : ")}{money(getMortgageMinimumDownPayment(Math.max(0,p||0)))}</p>}</div>
 <p className="note">{t("Standard Canadian owner-occupied purchase; fixed-rate monthly illustration with up to 25 years' amortization. Excludes property taxes, insurance-premium taxes and closing costs. Not a lending approval.","Achat résidentiel ordinaire au Canada; illustration mensuelle à taux fixe, amortissement maximal de 25 ans. Taxes foncières, taxes sur la prime et frais de clôture exclus. Aucune préautorisation.")}</p></>;
}
function Tfsa(){
 const [year,setYear]=useState("2026"),[birth,setBirth]=useState("1992"),[resident,setResident]=useState("2010"),[prior,setPrior]=useState("40000"),[withdrawals,setWithdrawals]=useState("5000"),[current,setCurrent]=useState("0");
 const y=Number(year),eligibility=frenchTfsaEligibility({year:y,birth:Number(birth),resident:Number(resident)});
 const okay=eligibility.eligible&&[prior,withdrawals,current].every(v=>valid(v,0,50000000));
 const accrued=okay?getTfsaAccruedRoom(eligibility.eligibleYear,y):0;
 const result=calculateTfsaRoomFromTotals({accruedRoom:accrued,priorContributions:Number(prior),restoredWithdrawals:Number(withdrawals),currentContributions:Number(current)});
 return <><div className="fields"><label>{t("Calculation year","Année de calcul")}<select value={year} onChange={e=>setYear(e.target.value)}><option value="2026">2026</option><option value="2027">2027</option></select></label>
 <Field label={t("Birth year","Année de naissance")} value={birth} set={setBirth} min={1900} max={y}/>
 <Field label={t("First year of Canadian tax residency","Première année de résidence fiscale au Canada")} value={resident} set={setResident} min={1900} max={y}/>
 <Field label={t("Contributions before selected year (CAD)","Cotisations avant l’année choisie ($ CA)")} value={prior} set={setPrior}/>
 <Field label={t("Restored withdrawals before selected year (CAD)","Retraits dont les droits sont rétablis ($ CA)")} value={withdrawals} set={setWithdrawals}/>
 <Field label={t("Contributions in selected year (CAD)","Cotisations de l’année choisie ($ CA)")} value={current} set={setCurrent}/></div>
 <div id="embed-results" aria-live="polite" className="results">{okay?<><Metric primary label={t("Estimated remaining room","Droits restants estimés")} value={money(result.estimatedRoom)}/><Metric label={t("Annual limit","Plafond annuel")} value={money(TFSA_ANNUAL_LIMITS[y])}/><Metric label={t("Potential excess","Excédent possible")} value={money(result.excess)}/></>:<p role="alert">{t("Check eligibility and entered amounts; no room is estimated for this scenario.","Vérifiez l’admissibilité et les montants saisis; aucun droit n’est estimé pour ce scénario.")}</p>}</div>
 <p className="note">{t("Assumes continuous Canadian tax residency from the first eligible year. Only include withdrawals restored by January 1 of the selected year. Verify all accounts and personal records; historical monthly excess tax is not calculated.","Suppose une résidence fiscale continue au Canada dès la première année admissible. Incluez uniquement les retraits rétablis au 1er janvier de l’année choisie. Vérifiez tous vos relevés; l’impôt mensuel sur les excédents historiques n’est pas calculé.")}</p></>;
}
function App(){
 return <main><h1>{tool[options.lang]}</h1><p className="intro">{t("Free Canadian planning estimate · CAD","Estimation canadienne gratuite · $ CA")}</p>{options.tool==="tfsa"?<Tfsa/>:<Mortgage/>}<footer><p>{t("Educational estimates, not personalized advice. Calculations stay in this browser.","Estimations éducatives, sans conseils personnalisés. Les calculs restent dans ce navigateur.")}</p>{options.attribution&&<a href={link} target="_blank" rel="noopener noreferrer nofollow">{t("Powered by EasyFinanceTools · full calculator","Par EasyFinanceTools · calculateur complet")}</a>}</footer></main>;
}
createRoot(document.getElementById("embed-root")).render(<App/>);