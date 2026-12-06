import test from 'node:test';
import assert from 'node:assert/strict';
import { PENSION_PAYMENT_DAYS, PENSION_MONTHS, OAS_Q4_2026, EI_WEEKLY_MAX, PENSION_INDEXATION_2027 } from '../src/lib/benefitReference.mjs';
import { OAS_MONTHLY_65, OAS_CLAWBACK_MIN } from '../src/lib/retirementEstimates.mjs';
// Published Service Canada calendar, as reviewed December 6 2026.
test('shared official CPP/OAS/GIS payment dates for 2026 and 2027',()=>{
  assert.equal(PENSION_MONTHS.length,12);
  assert.deepEqual(PENSION_PAYMENT_DAYS[2026],[28,25,27,28,27,26,29,27,25,28,26,22]);
  assert.deepEqual(PENSION_PAYMENT_DAYS[2027],[27,24,25,28,27,28,28,27,27,27,26,22]);
});
test('confirmed Q4 OAS and GIS maxima and thresholds',()=>{
  assert.equal(OAS_MONTHLY_65,762.50);
  assert.equal(OAS_Q4_2026.oas75,838.75);
  assert.equal(OAS_Q4_2026.gisSingle,1138.90);
  assert.equal(OAS_Q4_2026.gisBothOas,685.56);
  assert.equal(OAS_Q4_2026.gisSingleIncome,23112);
  assert.equal(OAS_CLAWBACK_MIN,95323);
});
test('published EI weekly ceilings and pension indexation',()=>{
  assert.deepEqual(EI_WEEKLY_MAX[2026],{regular:729,extendedParental:437});
  assert.deepEqual(EI_WEEKLY_MAX[2027],{regular:749,extendedParental:449});
  assert.equal(PENSION_INDEXATION_2027.existingCpp,.027);
  assert.equal(PENSION_INDEXATION_2027.oasJanMar,.004);
});
