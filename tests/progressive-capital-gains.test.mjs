import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateProgressiveCapitalGains,netSaleProceeds} from '../src/lib/progressiveCapitalGains.mjs';
import {getIncomeTaxRules} from '../src/lib/annualIncomeTax.mjs';
test('Alberta 2026 gain crosses both federal and provincial brackets',()=>{
 const r=estimateProgressiveCapitalGains({gain:40000,otherTaxableIncome:50000,province:'AB',year:2026});
 assert.equal(r.taxableGain,20000);
 assert.ok(Math.abs(r.federalTax-3546.005)<.011);
 assert.equal(r.provincialTax,1776);
 assert.ok(Math.abs(r.taxOwed-5322.005)<.011);
});
test('Ontario 2026 gain includes incremental surtax, not payroll deductions',()=>{
 const r=estimateProgressiveCapitalGains({gain:49500,otherTaxableIncome:80000,province:'ON',year:2026});
 assert.equal(r.taxableGain,24750);
 assert.equal(r.federalTax,5073.75);
 assert.equal(r.provincialTax,2444.85);
 assert.equal(r.taxOwed,7518.60);
 assert.equal(netSaleProceeds(100000,500,r.taxOwed),91981.40);
});
test('low-income gain covered by basic personal amounts; losses create no tax',()=>{
 for(const gain of [1000,0,-10000]) assert.equal(estimateProgressiveCapitalGains({gain,otherTaxableIncome:0,province:'ON',year:2026}).taxOwed,0);
});
test('Quebec 2026 uses indexed brackets and 16.5 percent federal abatement',()=>{
 const p=getIncomeTaxRules(2026,'QC').provincial;
 assert.deepEqual(p.brackets.slice(0,3).map(b=>b.max),[54345,108680,132245]);
 assert.equal(p.basicPersonal,18952);
 const r=estimateProgressiveCapitalGains({gain:20000,otherTaxableIncome:80000,province:'QC',year:2026});
 assert.equal(r.federalTax,1711.75);
 assert.equal(r.provincialTax,1900);
 assert.equal(r.taxOwed,3611.75);
 assert.throws(()=>estimateProgressiveCapitalGains({gain:20000,otherTaxableIncome:80000,province:'QC',year:2027}),/Unsupported province/);
});
test('2027 preview changes progressive brackets and preserves one-half inclusion',()=>{
 const r=estimateProgressiveCapitalGains({gain:40000,otherTaxableIncome:50000,province:'AB',year:2027});
 assert.equal(r.taxableGain,20000);
 assert.equal(r.federalTax,3447.14);
 assert.equal(r.provincialTax,1751.52);
 assert.equal(r.taxOwed,5198.66);
});
