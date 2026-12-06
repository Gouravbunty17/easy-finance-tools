import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateDividendTax,PROVINCIAL_DIVIDEND_CREDITS_2026} from '../src/lib/dividendPersonalTax.mjs';
const base={province:'AB',otherTaxableIncome:90000};
const close=(a,b,tol=.011)=>assert.ok(Math.abs(a-b)<=tol,`Expected ${b}, got ${a}`);
test('eligible and non-eligible Alberta dividend amounts and credits',()=>{
 const a=estimateDividendTax({...base,eligible:1000});
 assert.equal(a.taxableAddition,1380);
 close(a.federalCredit,207.27);close(a.provincialCredit,112.06);
 // $1,380 at 20.5% and 10%, less respective non-refundable credits.
 close(a.federalTaxChange,75.63);close(a.provincialTaxChange,25.94);
 close(a.domesticTaxChange,101.57);close(a.taxableNet,898.43);
 const b=estimateDividendTax({...base,noneligible:1000});
 assert.equal(b.taxableAddition,1150);
 close(b.domesticTaxChange,221.83);
});
test('Ontario surtax applies before Ontario dividend credit',()=>{
 const r=estimateDividendTax({province:'ON',otherTaxableIncome:300000,eligible:1000});
 // At this income, federal rate .33 and ON top rate .1316 with 56% surtax.
 close(r.federalTaxChange,248.13);close(r.provincialTaxChange,145.31);
 close(r.domesticTaxChange,393.44);
});
test('mixed cash distributions use gross-up, half gains, excess ROC and separate foreign withholding',()=>{
 const r=estimateDividendTax({...base,eligible:1000,noneligible:1000,foreign:1000,capitalGains:1000,returnOfCapital:500,adjustedCostBase:300,taxableForeignWithholding:50,tfsaForeignWithholding:150,rrspForeignWithholding:0});
 assert.equal(r.grossCash,4500);
 assert.equal(r.taxableAddition,4130);
 assert.equal(r.excessRoc,200);assert.equal(r.remainingAcb,0);
 close(r.domesticTaxChange,811.40);close(r.totalTaxChange,861.40);
 close(r.taxableNet,3638.60);assert.equal(r.tfsaNet,4350);assert.equal(r.rrspNet,4500);
});
test('ROC below remaining ACB does not create current taxable income',()=>{
 const r=estimateDividendTax({...base,returnOfCapital:200,adjustedCostBase:1000});
 assert.equal(r.remainingAcb,800);assert.equal(r.excessRoc,0);
 assert.equal(r.taxableAddition,0);assert.equal(r.domesticTaxChange,0);assert.equal(r.taxableNet,200);
});
test('non-refundable credit does not create negative total tax, but can reduce existing liability',()=>{
 const zero=estimateDividendTax({province:'AB',otherTaxableIncome:0,eligible:1000});
 assert.equal(zero.domesticTaxChange,0);
 const r=estimateDividendTax({province:'AB',otherTaxableIncome:25000,eligible:1000});
 close(r.domesticTaxChange,-15.73);
 assert.ok(r.taxableNet>r.grossCash);
});
test('foreign income receives no Canadian dividend credit; withholding caps at gross foreign income',()=>{
 const r=estimateDividendTax({...base,foreign:1000,taxableForeignWithholding:9999,tfsaForeignWithholding:9999,rrspForeignWithholding:9999});
 assert.equal(r.federalCredit,0);assert.equal(r.provincialCredit,0);
 assert.equal(r.domesticTaxChange,305);
 assert.equal(r.taxableWithholding,1000);assert.equal(r.tfsaNet,0);assert.equal(r.rrspNet,0);
});
test('every province and territory has a 2026 credit reference and finite estimates',()=>{
 assert.equal(Object.keys(PROVINCIAL_DIVIDEND_CREDITS_2026).length,13);
 for(const province of Object.keys(PROVINCIAL_DIVIDEND_CREDITS_2026)){
  const r=estimateDividendTax({...base,province,eligible:1000,noneligible:1000});
  assert.ok(Number.isFinite(r.taxableNet));
  const zero=estimateDividendTax({province,otherTaxableIncome:90000});
  assert.equal(zero.totalTaxChange,0);
 }
});
