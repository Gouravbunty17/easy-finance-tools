import test from 'node:test';
import assert from 'node:assert/strict';
import {projectRrspContributions} from '../src/lib/rrspProjection.mjs';
const base={year:2026,province:'AB',income:70000,earnedIncome:70000,room:20000,annualContribution:20000,balance:10000,annualReturn:0,years:3,reinvestRefund:true};
test('progressive first-year deduction and no same-year refund reinvestment',()=>{
 const r=projectRrspContributions(base);
 assert.ok(Math.abs(r.rows[0].refund-5322.005)<.006);
 assert.equal(r.rows[0].reinvested,0);
 assert.equal(r.rows[0].contributionUsed,20000);
 assert.equal(r.rows[0].nextYearRoom,12600);
 assert.equal(r.rows[1].contributionUsed,12600);
 assert.equal(r.rows[1].reinvested,0);
});
test('prior year savings reinvest only in remaining room and consume it',()=>{
 const r=projectRrspContributions({...base,annualContribution:5000,room:6000,years:2});
 const first=r.rows[0],second=r.rows[1];
 assert.equal(first.reinvested,0);
 assert.equal(second.reinvested,first.refund);
 assert.equal(second.contributionUsed,5000+first.refund);
 assert.ok(second.contributionUsed<=second.roomForYear);
 assert.ok(Math.abs(second.nextYearRoom-(second.roomForYear-second.contributionUsed+12600))<1e-8);
 assert.ok(Math.abs(r.projectedBalance-(10000+r.totalContributions+r.totalReinvested))<1e-8);
});
test('pension adjustment reduces future new room; 2027 and 2028 caps apply',()=>{
 const r=projectRrspContributions({...base,earnedIncome:300000,pensionAdjustment:1000,years:3});
 assert.equal(r.baseAnnualLimit,33810);
 assert.equal(r.rows[0].nextYearRoom,34390);
 const second=r.rows[1];
 assert.ok(Math.abs(second.nextYearRoom-(second.roomForYear-second.contributionUsed+35390))<1e-8);
});
test('2027 preview applies published brackets and no Quebec preview',()=>{
 const r=projectRrspContributions({...base,year:2027,years:1});
 assert.ok(Math.abs(r.rows[0].refund-5198.66)<.011);
 assert.throws(()=>projectRrspContributions({...base,year:2027,province:'QC'}),/Unsupported province/);
});
test('no room and no new room means no additional deposits',()=>{
 const r=projectRrspContributions({...base,room:0,earnedIncome:0,years:2});
 assert.equal(r.totalContributions,0);
 assert.equal(r.totalReinvested,0);
 assert.equal(r.totalRefunds,0);
 assert.equal(r.projectedBalance,10000);
});
