import test from 'node:test';
import assert from 'node:assert/strict';
import {distributionTaxAssumption,distributionReporting} from '../src/lib/dividendTaxEstimate.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, `expected ${b}, got ${a}`);
const tax=(distributionType,options={})=>distributionTaxAssumption({accountType:'taxable',distributionType,ordinaryRate:30,...options});
test('CRA T5 gross-up and federal credits are applied to taxable amounts',()=>{
 const e=distributionReporting(1000,'eligible');
 close(e.taxableAmount,1380); close(e.federalCredit,207.27324);
 const n=distributionReporting(1000,'noneligible');
 close(n.taxableAmount,1150); close(n.federalCredit,103.84615);
});
test('taxable distribution types have distinct assumptions',()=>{
 close(tax('mixed').totalRate,.30);
 close(tax('ordinary').totalRate,.30);
 close(tax('capitalGain').totalRate,.15);
 close(tax('roc').totalRate,0);
 close(tax('eligible').totalRate,.20672676);
 close(tax('eligible',{provincialCredit:10}).totalRate,.06872676);
 close(tax('noneligible').totalRate,.24115385);
});
test('registered account income ignores domestic distribution tax but retains withholding',()=>{
 for(const accountType of ['tfsa','rrsp']) {
  const r=distributionTaxAssumption({accountType,distributionType:'ordinary',ordinaryRate:40,unrecoveredWithholding:15});
  close(r.domesticRate,0); close(r.retainedFraction,.85);
 }
});
test('unrecovered withholding added once and retained fraction bounded',()=>{
 close(tax('ordinary',{unrecoveredWithholding:5}).totalRate,.35);
 close(tax('ordinary',{ordinaryRate:100,unrecoveredWithholding:15}).retainedFraction,0);
 close(tax('eligible',{ordinaryRate:0,provincialCredit:10}).domesticRate,0);
});
