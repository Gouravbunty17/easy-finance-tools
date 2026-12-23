// Substantive reference/content changes: PR #33 (2026-12-10) and Quebec 2027 preview (2026-12-23).
// Review dates and reference verification dates are separate and must not be inferred from this registry.
export const CALCULATOR_PAGE_MODIFIED = Object.freeze({
  "/tools/income-tax-calculator": "2026-12-23",
  "/fr/outils/calculateur-impot-revenu": "2026-12-23",
  "/tools/tfsa-calculator": "2026-12-10",
  "/tools/rrsp-calculator": "2026-12-10",
  "/tools/fhsa-calculator": "2026-12-10",
  "/fr/outils/calculateur-droits-celi": "2026-12-10",
  "/fr/outils/calculateur-reer": "2026-12-10",
});
export function calculatorPageModified(route) {
  return Object.hasOwn(CALCULATOR_PAGE_MODIFIED, route) ? CALCULATOR_PAGE_MODIFIED[route] : undefined;
}
