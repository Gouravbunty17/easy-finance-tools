import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import PageDisclaimer from './components/PageDisclaimer';
import LegacyRedirect from './components/LegacyRedirect';
import { trackPageView } from './lib/analytics';
import { lazyWithPreload } from './lib/lazyWithPreload';

// Eagerly loaded - always needed on first paint.
import Home from './pages/Home';
import FrenchHome from './pages/fr/FrenchHome';
import FrenchTools from './pages/fr/FrenchTools';
import FrenchMortgageCalculator from './pages/fr/FrenchMortgageCalculator';
import FrenchIncomeTaxCalculator from './pages/fr/FrenchIncomeTaxCalculator';
import FrenchTfsaRoomCalculator from './pages/fr/FrenchTfsaRoomCalculator';
import FrenchRrspCalculator from './pages/fr/FrenchRrspCalculator';
import FrenchFhsaCalculator from './pages/fr/FrenchFhsaCalculator';
import { isFrenchRoute } from './config/localizedRoutes.mjs';

const CommandPalette = lazy(() => import('./components/CommandPalette'));

// Lazy-loaded route chunks - only downloaded when visited.
const EmbedCalculators = lazyWithPreload(() => import('./pages/EmbedCalculators'));
const ToolsPage = lazyWithPreload(() => import('./pages/ToolsPage'));
const Blog = lazyWithPreload(() => import('./pages/Blog'));
const InvestingCategory = lazyWithPreload(() => import('./pages/InvestingCategory'));
const TopicHub = lazyWithPreload(() => import('./pages/TopicHub'));
const About = lazyWithPreload(() => import('./pages/About'));
const FounderTransparency = lazyWithPreload(() => import('./pages/FounderTransparency'));
const Contact = lazyWithPreload(() => import('./pages/Contact'));
const Methodology = lazyWithPreload(() => import('./pages/Methodology'));
const EditorialStandards = lazyWithPreload(() => import('./pages/EditorialStandards'));
const PrivacyPolicy = lazyWithPreload(() => import('./pages/PrivacyPolicy'));
const Terms = lazyWithPreload(() => import('./pages/Terms'));
const AffiliateDisclosure = lazyWithPreload(() => import('./pages/AffiliateDisclosure'));
const Disclaimer = lazyWithPreload(() => import('./pages/Disclaimer'));
const Corrections = lazyWithPreload(() => import('./pages/Corrections'));

const DividendCalculator = lazyWithPreload(() => import('./pages/tools/DividendCalculator'));
const DividendTaxCalculator = lazyWithPreload(() => import('./pages/tools/DividendTaxCalculator'));
const TFSACalculator = lazyWithPreload(() => import('./pages/tools/TFSACalculator'));
const RRSPCalculator = lazyWithPreload(() => import('./pages/tools/RRSPCalculator'));
const TfsaRrspCalculator = lazyWithPreload(() => import('./pages/tools/TfsaRrspCalculator'));
const BudgetTracker = lazyWithPreload(() => import('./pages/tools/BudgetTracker'));
const InvestmentTracker = lazyWithPreload(() => import('./pages/tools/InvestmentTracker'));
const FHSACalculator = lazyWithPreload(() => import('./pages/tools/FHSACalculator'));
const MortgageCalculator = lazyWithPreload(() => import('./pages/tools/MortgageCalculator'));
const RentVsBuyCalculator = lazyWithPreload(() => import('./pages/tools/RentVsBuyCalculator'));
const CapitalGainsTaxCalculator = lazyWithPreload(() => import('./pages/tools/CapitalGainsTaxCalculator'));
const CPPOASEstimator = lazyWithPreload(() => import('./pages/tools/CPPOASEstimator'));
const IncomeTaxCalculator = lazyWithPreload(() => import('./pages/tools/IncomeTaxCalculator'));
const FIRECalculator = lazyWithPreload(() => import('./pages/tools/FIRECalculator'));
const CompoundInterestCalculator = lazyWithPreload(() => import('./pages/tools/CompoundInterestCalculator'));
const AccountDecisionTool = lazyWithPreload(() => import('./pages/tools/AccountDecisionTool'));
const InvestmentFitFramework = lazyWithPreload(() => import('./pages/tools/InvestmentFitFramework'));
const AICostCalculator = lazyWithPreload(() => import('./pages/tools/AICostCalculator'));
const TipCalculator = lazyWithPreload(() => import('./pages/tools/TipCalculator'));
const GstHstCalculator = lazyWithPreload(() => import('./pages/tools/GstHstCalculator'));
const SalaryToHourlyCalculator = lazyWithPreload(() => import('./pages/tools/SalaryToHourlyCalculator'));
const CadUsdConverter = lazyWithPreload(() => import('./pages/tools/CadUsdConverter'));
const InflationCalculator = lazyWithPreload(() => import('./pages/tools/InflationCalculator'));
const MortgageAffordabilityCalculator = lazyWithPreload(() => import('./pages/tools/MortgageAffordabilityCalculator'));
const GICCalculator = lazyWithPreload(() => import('./pages/tools/GICCalculator'));
const DebtPayoffCalculator = lazyWithPreload(() => import('./pages/tools/DebtPayoffCalculator'));
const SavingsGoalCalculator = lazyWithPreload(() => import('./pages/tools/SavingsGoalCalculator'));
const NetPayCalculator = lazyWithPreload(() => import('./pages/tools/NetPayCalculator'));
const PortfolioAnalyzerFoundation = lazyWithPreload(() => import('./pages/PortfolioAnalyzer'));

const WeeklyDividendETFs = lazyWithPreload(() => import('./pages/blog/weekly-dividend-etfs'));
const FiveHundredMonthDividendCanada = lazyWithPreload(() => import('./pages/blog/500-month-dividend-canada'));
const FiveHundredMonthTFSAIncomeCanada = lazyWithPreload(() => import('./pages/blog/500-month-tfsa-income-canada'));
const TFSAPassiveIncomeCanada2026 = lazyWithPreload(() => import('./pages/blog/tfsa-passive-income-canada-2026'));
const FHSACalculatorCanada2026 = lazyWithPreload(() => import('./pages/blog/fhsa-calculator-canada-2026'));
const FHSAvsRRSPDownPaymentCanada2026 = lazyWithPreload(() => import('./pages/blog/fhsa-vs-rrsp-down-payment-canada-2026'));
const TFSAvsRRSPCanada2026 = lazyWithPreload(() => import('./pages/blog/tfsa-vs-rrsp-canada-2026'));
const HowToStartInvestingCanada2026 = lazyWithPreload(() => import('./pages/blog/how-to-start-investing-canada-2026'));
const HowToInvestBeginners = lazyWithPreload(() => import('./pages/blog/how-to-invest-in-canada-beginners-2026'));
const BestHISACanada2026 = lazyWithPreload(() => import('./pages/blog/best-hisa-canada-2026'));
const EmergencyFundCanada = lazyWithPreload(() => import('./pages/blog/emergency-fund-canada'));
const PayOffMortgageFaster = lazyWithPreload(() => import('./pages/blog/pay-off-mortgage-faster-canada'));
const CanadaChildBenefit2026 = lazyWithPreload(() => import('./pages/blog/canada-child-benefit-2026'));
const TFSAvsRRSP = lazyWithPreload(() => import('./pages/blog/tfsa-vs-rrsp-2026'));
const HowMuchTFSARoom = lazyWithPreload(() => import('./pages/blog/how-much-tfsa-room-2026'));
const BestETFsForTFSA = lazyWithPreload(() => import('./pages/blog/best-etfs-for-tfsa-canada-2026'));
const HowToUseFHSA = lazyWithPreload(() => import('./pages/blog/how-to-use-fhsa-canada'));
const CPPPaymentDates2026 = lazyWithPreload(() => import('./pages/blog/cpp-payment-dates-2026'));
const OASPaymentDates2026 = lazyWithPreload(() => import('./pages/blog/oas-payment-dates-2026'));
const CanadianTaxBrackets2026 = lazyWithPreload(() => import('./pages/blog/canadian-tax-brackets-2026'));
const RRSPDeadline2026 = lazyWithPreload(() => import('./pages/blog/rrsp-deadline-2026'));
const BestGICRatesCanada2026 = lazyWithPreload(() => import('./pages/blog/best-gic-rates-canada-2026'));
const WealthsimpleVsQuestradeCanada = lazyWithPreload(() => import('./pages/blog/wealthsimple-vs-questrade-canada'));
const BestTFSABrokersCanada = lazyWithPreload(() => import('./pages/blog/best-tfsa-brokers-canada'));
const BestRRSPAccountsCanada = lazyWithPreload(() => import('./pages/blog/best-rrsp-accounts-canada'));
const BestInvestingAppsCanada = lazyWithPreload(() => import('./pages/blog/best-investing-apps-canada'));
const BestDividendInvestingPlatformsCanada = lazyWithPreload(() => import('./pages/blog/best-dividend-investing-platforms-canada'));
const TFSAContributionRoomCanada2026 = lazyWithPreload(() => import('./pages/blog/tfsa-contribution-room-canada-2026'));
const TFSAContributionRoomCalculatorPage = lazyWithPreload(() => import('./pages/blog/tfsa-contribution-room-calculator'));
const TFSAWithdrawalRulesCanada2026 = lazyWithPreload(() => import('./pages/blog/tfsa-withdrawal-rules-canada-2026'));
const TFSAOvercontributionPenaltiesCanada = lazyWithPreload(() => import('./pages/blog/tfsa-overcontribution-penalties-canada'));
const RRSPDeadlineCanada2026 = lazyWithPreload(() => import('./pages/blog/rrsp-deadline-canada-2026'));
const RRSPWithdrawalTaxCalculatorPage = lazyWithPreload(() => import('./pages/blog/rrsp-withdrawal-tax-calculator'));
const FHSARulesCanada2026 = lazyWithPreload(() => import('./pages/blog/fhsa-rules-canada-2026'));
const TFSAvsRRSPvsFHSACanada = lazyWithPreload(() => import('./pages/blog/tfsa-vs-rrsp-vs-fhsa-canada'));
const BestCanadianDividendETFs2026 = lazyWithPreload(() => import('./pages/blog/best-canadian-dividend-etfs-2026'));
const DividendReinvestmentPlansCanada = lazyWithPreload(() => import('./pages/blog/dividend-reinvestment-plans-canada'));
const WhatIsADividendETFCanada = lazyWithPreload(() => import('./pages/blog/what-is-a-dividend-etf-canada'));
const HowToChooseETFsCanada = lazyWithPreload(() => import('./pages/blog/how-to-choose-etfs-canada'));
const TFSAInvestingMistakesCanada = lazyWithPreload(() => import('./pages/blog/tfsa-investing-mistakes-canada'));
const DRIPStrategyCanada = lazyWithPreload(() => import('./pages/blog/drip-strategy-canada'));
const CoveredCallETFsCanadaExplained = lazyWithPreload(() => import('./pages/blog/covered-call-etfs-canada-explained'));
const WhyPrioritizeFHSABeforeTFSA = lazyWithPreload(() => import('./pages/blog/why-prioritize-fhsa-before-tfsa-canada'));
const RRSPMistakeMiddleIncomeCanadians = lazyWithPreload(() => import('./pages/blog/rrsp-mistake-middle-income-canadians'));
const TFSAWithdrawalsContributionRoomCanada = lazyWithPreload(() => import('./pages/blog/tfsa-withdrawals-contribution-room-canada'));
const HighYieldDividendETFsHurtWealthCanada = lazyWithPreload(() => import('./pages/blog/high-yield-dividend-etfs-hurt-wealth-canada'));
const MortgagePrepaymentsVsInvestingCanada = lazyWithPreload(() => import('./pages/blog/mortgage-prepayments-vs-investing-canada'));
const PayDebtVsInvestCanada = lazyWithPreload(() => import('./pages/blog/pay-debt-vs-invest-canada'));
const RentVsBuyCanada = lazyWithPreload(() => import('./pages/blog/rent-vs-buy-canada'));
const ShouldYouDripDividendsCanada = lazyWithPreload(() => import('./pages/blog/should-you-drip-dividends-canada'));
const WhenRRSPMakesSenseCanada = lazyWithPreload(() => import('./pages/blog/when-rrsp-makes-sense-canada'));
const MortgageAffordabilityRealityCheckCanada = lazyWithPreload(() => import('./pages/blog/mortgage-affordability-reality-check-canada'));
const AICostCalculatorEstimateApiSpend = lazyWithPreload(() => import('./pages/blog/ai-cost-calculator-estimate-api-spend'));
const AIAPICostsTokensAgentLoopsRagCadBudgeting = lazyWithPreload(() => import('./pages/blog/ai-api-costs-tokens-agent-loops-rag-cad-budgeting'));
const HowToBuySpaceXIPOStockInCanada = lazyWithPreload(() => import('./pages/blog/how-to-buy-spacex-ipo-stock-in-canada'));
const ShouldCanadianInvestorsChaseHotIPOsSpaceXCaseStudy = lazyWithPreload(() => import('./pages/blog/should-canadian-investors-chase-hot-ipos-spacex-case-study'));
const WhatAreCDRsCanada = lazyWithPreload(() => import('./pages/blog/what-are-cdrs-canada'));
const HowToBuySpaceXCDRCanada = lazyWithPreload(() => import('./pages/blog/how-to-buy-spacex-cdr-canada'));
const ShouldIBuyUSStocksInMyTFSA = lazyWithPreload(() => import('./pages/blog/should-i-buy-us-stocks-in-my-tfsa'));
const FHSAvsHBPCanada = lazyWithPreload(() => import('./pages/blog/fhsa-vs-hbp-canada'));
const CoveredCallETFsInATFSACanada = lazyWithPreload(() => import('./pages/blog/covered-call-etfs-in-a-tfsa-canada'));
const CDRsInATFSACanada = lazyWithPreload(() => import('./pages/blog/cdrs-in-a-tfsa-canada'));
const CoveredCallETFsInAnRRSPCanada = lazyWithPreload(() => import('./pages/blog/covered-call-etfs-in-an-rrsp-canada'));
const CoveredCallETFTaxesCanada = lazyWithPreload(() => import('./pages/blog/covered-call-etf-taxes-canada'));

const routeEntries = [
  ['/', Home],
  ['/tools', ToolsPage],
  ['/embed-calculators', EmbedCalculators],
  ['/fr', FrenchHome],
  ['/fr/outils', FrenchTools],
  ['/fr/outils/calculateur-hypothecaire', FrenchMortgageCalculator],
  ['/fr/outils/calculateur-impot-revenu', FrenchIncomeTaxCalculator],
  ['/fr/outils/calculateur-droits-celi', FrenchTfsaRoomCalculator],
  ['/fr/outils/calculateur-reer', FrenchRrspCalculator],
  ['/fr/outils/calculateur-celiapp', FrenchFhsaCalculator],
  ['/blog', Blog],
  ['/blog/investing', InvestingCategory],
  ['/topics/tfsa', TopicHub],
  ['/topics/rrsp', TopicHub],
  ['/topics/fhsa', TopicHub],
  ['/topics/dividends', TopicHub],
  ['/topics/mortgages', TopicHub],
  ['/topics/retirement', TopicHub],
  ['/about', About],
  ['/founder-transparency', FounderTransparency],
  ['/contact', Contact],
  ['/methodology', Methodology],
  ['/editorial-standards', EditorialStandards],
  ['/privacy', PrivacyPolicy],
  ['/privacy-policy', () => <LegacyRedirect to="/privacy" />],
  ['/terms', Terms],
  ['/disclaimer', Disclaimer],
  ['/corrections', Corrections],
  ['/affiliate-disclosure', AffiliateDisclosure],
  ['/disclosure', () => <LegacyRedirect to="/affiliate-disclosure" />],
  ['/tfsa-calculator', () => <LegacyRedirect to="/tools/tfsa-calculator" />],
  ['/rrsp-calculator', () => <LegacyRedirect to="/tools/rrsp-calculator" />],
  ['/fhsa-calculator', () => <LegacyRedirect to="/tools/fhsa-calculator" />],
  ['/mortgage-calculator', () => <LegacyRedirect to="/tools/mortgage-calculator" />],
  ['/compound-interest-calculator', () => <LegacyRedirect to="/tools/compound-interest-calculator" />],
  ['/dividend-calculator', () => <LegacyRedirect to="/tools/dividend-calculator" />],
  ['/income-tax-calculator', () => <LegacyRedirect to="/tools/income-tax-calculator" />],
  ['/savings-calculator', () => <LegacyRedirect to="/tools/savings-goal" />],
  ['/tfsa-vs-rrsp', () => <LegacyRedirect to="/blog/tfsa-vs-rrsp-vs-fhsa-canada" />],
  ['/fhsa-guide', () => <LegacyRedirect to="/blog/how-to-use-fhsa-canada" />],
  ['/dividend-income', () => <LegacyRedirect to="/blog/best-canadian-dividend-etfs-2026" />],
  ['/blog/canadian-dividend-etfs-2026', () => <LegacyRedirect to="/blog/best-canadian-dividend-etfs-2026" />],
  ['/blog/how-to-invest-in-canada', () => <LegacyRedirect to="/blog/how-to-start-investing-canada-2026" />],
  ['/blog/tfsa-withdrawal-recontribution-rules-canada', () => <LegacyRedirect to="/blog/tfsa-withdrawal-rules-canada-2026" />],
  ['/blog/tfsa-mistakes-canadians-make', () => <LegacyRedirect to="/blog/tfsa-investing-mistakes-canada" />],
  ['/blog/tfsa-vs-rrsp-canada', () => <LegacyRedirect to="/blog/tfsa-vs-rrsp-canada-2026" />],
  ['/tools/dividend-calculator', DividendCalculator],
  ['/tools/dividend-tax-calculator', DividendTaxCalculator],
  ['/tools/tfsa-calculator', TFSACalculator],
  ['/tools/rrsp-calculator', RRSPCalculator],
  ['/tools/tfsa-vs-rrsp-calculator', TfsaRrspCalculator],
  ['/tools/budget-tracker', BudgetTracker],
  ['/tools/investment-tracker', InvestmentTracker],
  ['/tools/fhsa-calculator', FHSACalculator],
  ['/tools/mortgage-calculator', MortgageCalculator],
  ['/tools/rent-vs-buy', RentVsBuyCalculator],
  ['/tools/capital-gains-tax', CapitalGainsTaxCalculator],
  ['/tools/cpp-oas-estimator', CPPOASEstimator],
  ['/tools/income-tax-calculator', IncomeTaxCalculator],
  ['/tools/fire-calculator', FIRECalculator],
  ['/tools/compound-interest-calculator', CompoundInterestCalculator],
  ['/tools/account-decision-tool', AccountDecisionTool],
  ['/tools/investment-fit-framework', InvestmentFitFramework],
  ['/tools/ai-cost-calculator', AICostCalculator],
  ['/tools/tip-calculator', TipCalculator],
  ['/tools/gst-hst-calculator', GstHstCalculator],
  ['/tools/salary-to-hourly-calculator', SalaryToHourlyCalculator],
  ['/tools/cad-usd-converter', CadUsdConverter],
  ['/tools/inflation-calculator', InflationCalculator],
  ['/tools/mortgage-affordability-calculator', MortgageAffordabilityCalculator],
  ['/tools/gic-calculator', GICCalculator],
  ['/tools/debt-payoff', DebtPayoffCalculator],
  ['/tools/savings-goal', SavingsGoalCalculator],
  ['/tools/net-pay-calculator', NetPayCalculator],
  ['/tools/portfolio-analyzer', PortfolioAnalyzerFoundation],
  ['/blog/weekly-dividend-etfs', WeeklyDividendETFs],
  ['/blog/500-month-dividend-canada', FiveHundredMonthDividendCanada],
  ['/blog/500-month-tfsa-income-canada', FiveHundredMonthTFSAIncomeCanada],
  ['/blog/tfsa-passive-income-canada-2026', TFSAPassiveIncomeCanada2026],
  ['/blog/fhsa-calculator-canada-2026', FHSACalculatorCanada2026],
  ['/blog/fhsa-vs-rrsp-down-payment-canada-2026', FHSAvsRRSPDownPaymentCanada2026],
  ['/blog/tfsa-vs-rrsp-canada-2026', TFSAvsRRSPCanada2026],
  ['/blog/how-to-start-investing-canada-2026', HowToStartInvestingCanada2026],
  ['/blog/tfsa-vs-rrsp-2026', TFSAvsRRSP],
  ['/blog/how-much-tfsa-room-2026', HowMuchTFSARoom],
  ['/blog/best-etfs-for-tfsa-canada-2026', BestETFsForTFSA],
  ['/blog/how-to-use-fhsa-canada', HowToUseFHSA],
  ['/blog/cpp-payment-dates-2026', CPPPaymentDates2026],
  ['/blog/oas-payment-dates-2026', OASPaymentDates2026],
  ['/blog/canadian-tax-brackets-2026', CanadianTaxBrackets2026],
  ['/blog/rrsp-deadline-2026', RRSPDeadline2026],
  ['/blog/best-gic-rates-canada-2026', BestGICRatesCanada2026],
  ['/blog/wealthsimple-vs-questrade-canada', WealthsimpleVsQuestradeCanada],
  ['/blog/best-tfsa-brokers-canada', BestTFSABrokersCanada],
  ['/blog/best-rrsp-accounts-canada', BestRRSPAccountsCanada],
  ['/blog/best-investing-apps-canada', BestInvestingAppsCanada],
  ['/blog/best-dividend-investing-platforms-canada', BestDividendInvestingPlatformsCanada],
  ['/blog/tfsa-contribution-room-canada-2026', TFSAContributionRoomCanada2026],
  ['/blog/tfsa-contribution-room-calculator', TFSAContributionRoomCalculatorPage],
  ['/blog/tfsa-withdrawal-rules-canada-2026', TFSAWithdrawalRulesCanada2026],
  ['/blog/tfsa-overcontribution-penalties-canada', TFSAOvercontributionPenaltiesCanada],
  ['/blog/rrsp-deadline-canada-2026', RRSPDeadlineCanada2026],
  ['/blog/rrsp-withdrawal-tax-calculator', RRSPWithdrawalTaxCalculatorPage],
  ['/blog/fhsa-rules-canada-2026', FHSARulesCanada2026],
  ['/blog/tfsa-vs-rrsp-vs-fhsa-canada', TFSAvsRRSPvsFHSACanada],
  ['/blog/best-canadian-dividend-etfs-2026', BestCanadianDividendETFs2026],
  ['/blog/dividend-reinvestment-plans-canada', DividendReinvestmentPlansCanada],
  ['/blog/what-is-a-dividend-etf-canada', WhatIsADividendETFCanada],
  ['/blog/how-to-choose-etfs-canada', HowToChooseETFsCanada],
  ['/blog/tfsa-investing-mistakes-canada', TFSAInvestingMistakesCanada],
  ['/blog/drip-strategy-canada', DRIPStrategyCanada],
  ['/blog/covered-call-etfs-canada-explained', CoveredCallETFsCanadaExplained],
  ['/blog/why-prioritize-fhsa-before-tfsa-canada', WhyPrioritizeFHSABeforeTFSA],
  ['/blog/rrsp-mistake-middle-income-canadians', RRSPMistakeMiddleIncomeCanadians],
  ['/blog/tfsa-withdrawals-contribution-room-canada', TFSAWithdrawalsContributionRoomCanada],
  ['/blog/high-yield-dividend-etfs-hurt-wealth-canada', HighYieldDividendETFsHurtWealthCanada],
  ['/blog/mortgage-prepayments-vs-investing-canada', MortgagePrepaymentsVsInvestingCanada],
  ['/blog/pay-debt-vs-invest-canada', PayDebtVsInvestCanada],
  ['/blog/rent-vs-buy-canada', RentVsBuyCanada],
  ['/blog/should-you-drip-dividends-canada', ShouldYouDripDividendsCanada],
  ['/blog/when-rrsp-makes-sense-canada', WhenRRSPMakesSenseCanada],
  ['/blog/mortgage-affordability-reality-check-canada', MortgageAffordabilityRealityCheckCanada],
  ['/blog/ai-cost-calculator-estimate-api-spend', AICostCalculatorEstimateApiSpend],
  ['/blog/ai-api-costs-tokens-agent-loops-rag-cad-budgeting', AIAPICostsTokensAgentLoopsRagCadBudgeting],
  ['/blog/what-are-cdrs-canada', WhatAreCDRsCanada],
  ['/blog/how-to-buy-spacex-cdr-canada', HowToBuySpaceXCDRCanada],
  ['/blog/how-to-buy-spacex-ipo-stock-in-canada', HowToBuySpaceXIPOStockInCanada],
  ['/blog/should-canadian-investors-chase-hot-ipos-spacex-case-study', ShouldCanadianInvestorsChaseHotIPOsSpaceXCaseStudy],
  ['/blog/should-i-buy-us-stocks-in-my-tfsa', ShouldIBuyUSStocksInMyTFSA],
  ['/blog/fhsa-vs-hbp-canada', FHSAvsHBPCanada],
  ['/blog/covered-call-etfs-in-a-tfsa-canada', CoveredCallETFsInATFSACanada],
  ['/blog/cdrs-in-a-tfsa-canada', CDRsInATFSACanada],
  ['/blog/covered-call-etfs-in-an-rrsp-canada', CoveredCallETFsInAnRRSPCanada],
  ['/blog/covered-call-etf-taxes-canada', CoveredCallETFTaxesCanada],
  ['/blog/how-to-invest-in-canada-beginners-2026', HowToInvestBeginners],
  ['/blog/best-hisa-canada-2026', BestHISACanada2026],
  ['/blog/emergency-fund-canada', EmergencyFundCanada],
  ['/blog/pay-off-mortgage-faster-canada', PayOffMortgageFaster],
  ['/blog/canada-child-benefit-2026', CanadaChildBenefit2026],
];

const ROUTE_PRELOADERS = new Map(routeEntries.filter(([path]) => path !== '/'));

export function preloadRouteForPathname(pathname) {
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const routeComponent = ROUTE_PRELOADERS.get(normalizedPath);

  return routeComponent?.preload?.() ?? Promise.resolve();
}

function useSpaPageTracking() {
  const location = useLocation();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    const prior = previousPath.current;
    previousPath.current = location.pathname;
    // Avoid StrictMode's duplicate initial effect; analytics config owns first view.
    trackPageView({ page_title: document.title }, prior);
  }, [location.pathname]);
}

export default function App() {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const routes = useMemo(() => routeEntries, []);
  const location = useLocation();
  const isToolPage = location.pathname.startsWith('/tools/');
  const french = isFrenchRoute(location.pathname);

  useSpaPageTracking();

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
      {isCommandPaletteOpen ? (
        <Suspense fallback={null}>
          <CommandPalette
            open={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
          />
        </Suspense>
      ) : null}
      <Header onOpenSearch={() => setIsCommandPaletteOpen(true)} />
      <div className="flex-grow">
        <Routes>
          {routes.map(([path, Component]) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
          <Route
            path="*"
            element={
              <div className="mx-auto max-w-3xl px-4 py-24 text-center">
                <h1 className="text-4xl font-bold text-primary dark:text-accent">{french ? 'Page introuvable' : 'Page not found'}</h1>
                <p className="mt-4 text-slate-600 dark:text-slate-300">{french ? 'Cette page n’existe pas.' : 'The page you’re looking for doesn’t exist.'}</p>
              </div>
            }
          />
        </Routes>
      </div>
      {isToolPage ? (
        <div className="mx-auto w-full max-w-6xl px-4 pb-8">
          <PageDisclaimer compact />
        </div>
      ) : null}
      <Footer />
    </div>
  );
}
