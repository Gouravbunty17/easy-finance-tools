# Financial accuracy review — 2026-12-08 (phase 25A)

Scope: selected 2026/2027 constants, mortgage eligibility and payment logic, and shared registered-account and dividend tax code. This is a developer review, not independent professional certification or a complete tax-return/payroll audit.

## Verified reference points

- CRA published RRSP ceilings: 2026 $33,810; 2027 $35,390; 2028 $36,390. TFSA $7,000 (2026), $7,500 (2027); continuous eligibility since 2009 gives $109,000 and $116,500 respectively. Source: https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html
- CRA T4127 January 2027: non-Quebec CPP employee first-tier rate 5.75%, maximum $4,209. https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html
- ESDC 2027 non-Quebec EI: 1.64%, maximum $1,161.12; 2026 1.63%, maximum $1,123.07. https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2027-maximum-insurable-earnings.html
- FHSA standard participation room $8,000 with carryforward rules; requires account opening and individual eligibility. https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html
- BC full-year 2026 lowest rate 5.60% and tax reduction $690, not prorated July payroll values; NL full-year 2026 BPA $13,094, not original January payroll figure or prorated July figure. https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032bc-july/t4032bc-july-general-information.html ; https://www.gov.nl.ca/fin/tax-programs-incentives/personal/personalincometax/
- Federal mortgage minimum down payment and eligibility: https://www.canada.ca/en/department-finance/news/2024/09/delivering-the-boldest-mortgage-reforms-in-decades.html
- CMHC Home Start surcharge 0.20 percentage points for amortization above 25 years; standard premium 3.10% at 90% LTV. https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/premium-information-for-homeowner-and-small-rental-loans
- CMHC rounded monthly payment factor $5.53 per $1,000 for 4.5% / 25 years: https://www.cmhc-schl.gc.ca/professionals/industry-innovation-and-leadership/industry-expertise/resources-for-mortgage-professionals/mortgage-payment-calculator

## Corrected in this PR

English mortgage planner previously displayed numbers with an insufficient down payment or an unsupported insured 30-year scenario, and omitted the extra premium. It now uses the existing French purchase eligibility helper, asks for eligibility confirmation when relevant, adds the surcharge and hides scenario-specific metrics/comparison/schedule when invalid. Example: $500,000 purchase, $50,000 down, base premium $13,950; eligible 30-year premium $14,850, financed balance $464,850. Closing estimates explicitly exclude provincial sales tax on insurance premiums. Input validation also rejects blank/negative or out-of-range purchase inputs.

## Open issues / follow-up gates

- Review every provincial and territorial income bracket, basic credit, low-income reduction and effective-date change, not only the sample above. Confirm against official final annual tax-return forms where available; T4127 is payroll guidance.
- Self-employment currently doubles CPP but does not model the associated CPP deduction and credit; Quebec employee estimates use simplified CPP rather than full QPP/QPIP. Existing caveats do not establish correctness. Implement and validate separately; avoid marketing these as precise take-home pay.
- Compare dividend gross-up/credit rates across all jurisdictions with current official provincial return instructions and validate tax-reduction ordering. The current third-party tables were reviewed but not independently certified.
- FHSA/RRSP future projection assumptions, early closure, withdrawal tax, personal room, interrupted residency and loss scenarios require dedicated coverage. TFSA total-room model does not calculate historical monthly overcontribution taxes.
- Mortgage closing-cost estimates omit insurance sales tax, municipal taxes and rebates. Affordability and other mortgage-related calculators still need separate eligibility checks; prepayment schedule approximates weekly/biweekly cash flows as monthly equivalents.
- Benefits and other calculators not covered. Require professional review before claiming financial accuracy certification.
- Added five source-backed regression cases and a browser test. CI and live deployment must be verified before release.
