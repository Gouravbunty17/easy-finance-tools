import React from "react";
import { Link,useLocation } from "react-router-dom";
import { isFrenchRoute } from "../config/localizedRoutes.mjs";
import Logo from "./Logo";
import { SITEWIDE_FINANCIAL_DISCLAIMER } from "./PageDisclaimer";

const columns = [
  {"title":"Tax and income","links":[["Income Tax Calculator","/tools/income-tax-calculator"],["Net Pay Calculator","/tools/net-pay-calculator"],["Salary to Hourly Calculator","/tools/salary-to-hourly-calculator"],["GST/HST Calculator","/tools/gst-hst-calculator"],["Capital Gains Tax Calculator","/tools/capital-gains-tax"]]},
  {"title":"Registered savings accounts","links":[["TFSA Calculator","/tools/tfsa-calculator"],["RRSP Calculator","/tools/rrsp-calculator"],["FHSA Calculator","/tools/fhsa-calculator"],["TFSA vs RRSP Calculator","/tools/tfsa-vs-rrsp-calculator"],["Account Decision Tool","/tools/account-decision-tool"]]},
  {"title":"Mortgage and home buying","links":[["Mortgage Calculator","/tools/mortgage-calculator"],["Mortgage Affordability Calculator","/tools/mortgage-affordability-calculator"],["Rent vs Buy Calculator","/tools/rent-vs-buy"]]},
  {"title":"Investment and dividends","links":[["Dividend Calculator","/tools/dividend-calculator"],["Dividend Tax Calculator","/tools/dividend-tax-calculator"],["Compound Interest Calculator","/tools/compound-interest-calculator"],["GIC Calculator","/tools/gic-calculator"],["Portfolio Analyzer","/tools/portfolio-analyzer"],["Investment Fit Framework","/tools/investment-fit-framework"],["Net Worth Calculator","/tools/investment-tracker"]]},
  {"title":"Retirement planning","links":[["FIRE Calculator","/tools/fire-calculator"],["CPP and OAS Estimator","/tools/cpp-oas-estimator"]]},
  {"title":"Additional tools","links":[["AI Cost Calculator","/tools/ai-cost-calculator"],["Budget Tracker","/tools/budget-tracker"],["Debt Payoff Calculator","/tools/debt-payoff"],["Savings Goal Calculator","/tools/savings-goal"],["Inflation Calculator","/tools/inflation-calculator"],["CAD/USD Converter","/tools/cad-usd-converter"],["Tip Calculator","/tools/tip-calculator"]]},
  {title:"Explore tools",links:[["All calculators","/tools"],["Embed our calculators","/embed-calculators"]]},
  {title:"Learn & verify",links:[["Canadian guides","/blog"],["Methodology","/methodology"],["Editorial standards","/editorial-standards"],["Founder transparency","/founder-transparency"],["Corrections","/corrections"]]},
  {title:"About & legal",links:[["About","/about"],["Contact","/contact"],["Privacy","/privacy"],["Terms","/terms"],["Affiliate disclosure","/affiliate-disclosure"],["Full disclaimer","/disclaimer"]]},
];
export default function Footer() {
  const french=isFrenchRoute(useLocation().pathname);
  if (french) return (
    <footer className="mt-auto bg-[#071A32] text-white" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex rounded-2xl bg-white px-4 py-3"><Logo size="md" /></div>
            <h2 className="mt-5 text-2xl font-extrabold">Des outils financiers clairs pour le Canada</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">Calculs gratuits, sans inscription. Les résultats sont des estimations éducatives et non des conseils financiers ou hypothécaires personnalisés.</p>
          </div>
          <nav aria-label="Liens utiles" className="grid gap-3 text-sm text-slate-300">
            <Link to="/fr" className="hover:text-white hover:underline">Accueil</Link>
            <Link to="/fr/outils" className="hover:text-white hover:underline">Calculateurs</Link>
            <Link to="/fr/outils/calculateur-hypothecaire" className="hover:text-white hover:underline">Calculateur hypothécaire</Link>
            <Link to="/fr/outils/calculateur-impot-revenu" className="hover:text-white hover:underline">Impôt sur le revenu</Link>
            <Link to="/fr/outils/calculateur-droits-celi" className="hover:text-white hover:underline">Droits de cotisation au CELI</Link>
            <Link to="/fr/outils/calculateur-reer" className="hover:text-white hover:underline">Calculateur REER</Link>
            <Link to="/fr/outils/calculateur-celiapp" className="hover:text-white hover:underline">Calculateur CELIAPP</Link>
            <Link to="/tools" hrefLang="en-CA" className="hover:text-white hover:underline">Autres outils (anglais)</Link>
            <Link to="/methodology" hrefLang="en-CA" className="hover:text-white hover:underline">Méthodologie (anglais)</Link>
            <Link to="/privacy" hrefLang="en-CA" className="hover:text-white hover:underline">Confidentialité (anglais)</Link>
            <Link to="/disclaimer" hrefLang="en-CA" className="hover:text-white hover:underline">Avis juridique (anglais)</Link>
          </nav>
        </div>
        <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-6 text-slate-400">© 2026 EasyFinanceTools. Vérifiez les règles fiscales et hypothécaires auprès des organismes officiels et les conditions de votre prêteur.</p>
      </div>
    </footer>
  );
  return <footer className="mt-auto bg-[#071A32] text-white" role="contentinfo">
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.25fr_2fr]">
        <div>
          <div className="inline-flex rounded-2xl bg-white px-4 py-3 dark:bg-[#142C43]"><Logo size="md" /></div>
          <h2 className="mt-6 max-w-xs text-[27px] font-extrabold leading-tight tracking-tight">Financial clarity starts with a better question.</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">Independent, source-linked Canadian calculators and decision guides. No login required. Educational only—not licensed financial advice.</p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#28766F] bg-[#123D42] px-3 py-2 text-xs font-semibold text-[#9CF2DE]"><span className="h-2 w-2 rounded-full bg-[#65D6BC]" />Built for Canadians</span>
        </div>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {columns.map(column=><nav key={column.title} aria-label={column.title}>
            <h3 className="text-xs font-extrabold uppercase tracking-[.15em] text-[#6DDFC8]">{column.title}</h3>
            <ul className="mt-5 space-y-3">{column.links.map(([name,to])=><li key={to}><Link to={to} className="text-sm text-slate-300 transition hover:text-white hover:underline hover:underline-offset-4">{name}</Link></li>)}</ul>
          </nav>)}
        </div>
      </div>
      <div className="mt-7 rounded-2xl border border-white/10 bg-white/[.04] p-5 text-xs leading-6 text-slate-300">
        <p className="mb-2 font-bold text-white">Important financial disclaimer</p>
        <p>{SITEWIDE_FINANCIAL_DISCLAIMER}</p>
        <p className="mt-2">The calculators use simplified assumptions and can be wrong for your circumstances. Verify tax, account, eligibility and lender rules with the relevant authority. Referral links, if present, are disclosed near the offer.</p>
      </div>
      <div className="mt-7 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:justify-between">
        <span>© 2026 EasyFinanceTools. All rights reserved.</span>
        <span>Independently developed in Canada · Privacy-conscious planning</span>
      </div>
    </div>
  </footer>;
}
