# Provincial and dividend tax reference review — 2026-12-08

## Scope and evidence

This review compares the 2026 bracket tables in the shared engine with CRA's current-year annual tax brackets, Revenu Québec's annual rates, and CRA payroll guidance for the baseline personal amounts. This is not a complete tax-return validation.

- [CRA 2026 annual tax brackets](https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html) — all published non-Quebec brackets match except the Manitoba discrepancy described below.
- [CRA T4127 January 2026](https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jan-122nd-edition-effective-january-1-2026/t4127-jan-payroll-deductions-formulas-computer-programs.html) — baseline personal amounts and Manitoba non-indexation, with later full-year changes for BC and NL.
- [Manitoba finance](https://gov.mb.ca/finance/personal/ptaxes.html) — the general CRA annual page displays indexed Manitoba thresholds ($47,564/$101,200), conflicting with the frozen $47,000/$100,000 in payroll guidance. Retain the frozen thresholds and $15,780 BPA; do not blindly copy the general page. Verify against final 2026 return when released.
- [BC budget highlights](https://www.bcbudget.gov.bc.ca/2026/highlights/) and [BC Income Tax Act](https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/96215_01) — annual first rate 5.60%, reduction maximum $690, indexation pause. Retain full-year 2026 rates, not July prorated payroll rates.
- [NL personal income tax](https://www.gov.nl.ca/fin/tax-programs-incentives/personal/personalincometax/) — 2026 basic personal amount $13,094 and provincial dividend credit rates 6.3%/3.2%. The first threshold is inconsistently printed in that page; CRA annual brackets support $44,678. 2027 $15,495 is described by CRA in its published January 2027 guidance, not independently verified as a final annual return.
- [PEI personal income tax](https://www.princeedwardisland.ca/en/information/finance-and-affordability/provincial-personal-income-tax) — sixth bracket 20% above $200,000 from 2026, BPA $15,000.
- [Quebec 2026 tax rates](https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/) and [Quebec employer changes](https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/) — 2026 brackets and baseline BPA. Quebec 2027 not enabled.
- [CRA T5 guide](https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4015/t5-guide-return-investment-income.html) — 38%/15% gross-up and 15.0198%/9.0301% federal tax credits, on taxable dividend amounts.
- [TaxTips eligible](https://www.taxtips.ca/dtc/eligible-dividends/eligible-dividend-tax-credit-rates.htm) and [non-eligible](https://www.taxtips.ca/dtc/non-eligible-dividend-tax-credit.htm) tables — all 26 provincial/territorial rates match the implementation. These are secondary references, not final CRA forms. [Ontario official DTC](https://www.ontario.ca/page/ontario-dividend-tax-credit) and NL official page above independently match. Ontario published public accounts describe DTC after surtax and before basic tax reduction; the Ontario model retains that ordering.

## Changes

Retain existing 2026 rates. Consolidate the ordinary personal tax baseline used by capital gains, registered-account deductions and dividend calculations; use a single Ontario surtax/reduction helper accepting optional non-refundable dividend credit. No intended change to modeled tax amounts. Eliminate duplicated Ontario reduction constants and basic-credit rules from dividend code. Add 13 jurisdiction regression tests and three federal/adjustment tests. Clarify the dividend page's source status and exclusions.

## Remaining gaps

- Final 2026 Form 428 and Quebec return instructions not independently checked for all jurisdictions. A full 2027 annual-table audit has not been completed.
- Family-income-tested low-income reductions in NB, NL, NS and PE, Ontario LIFT, refundable credits and other taxpayer-specific credits require additional eligibility and household inputs; no assumption of entitlement is made. Estimates can overstate tax for eligible low-income households.
- Quebec self-employment/2027, Quebec health services fund, AMT, foreign credit recovery, capital losses, other income-tested benefits and professional certification remain out of scope. This is not advice or a filing engine.
- Run full financial regression, build/prerender and browser CI before merge. The new tests cover reference rates and consistency; they are not independent end-to-end tax-return fixtures for every province.
