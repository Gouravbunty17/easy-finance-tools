import test from 'node:test';
import assert from 'node:assert/strict';
import {getLanguageSwitchPath,getLanguageAlternates,isFrenchRoute} from '../src/config/localizedRoutes.mjs';
import {INDEXABLE_SITE_ROUTES,PRERENDER_ROUTES} from '../scripts/site-routes.mjs';
test('new French calculators have reciprocal alternates and language switches',()=>{
 for(const [en,fr] of [['/tools/income-tax-calculator','/fr/outils/calculateur-impot-revenu'],['/blog/tfsa-contribution-room-calculator','/fr/outils/calculateur-droits-celi']]){
  assert.equal(isFrenchRoute(fr),true);
  assert.equal(getLanguageSwitchPath(fr),en);
  assert.equal(getLanguageSwitchPath(en),fr);
  assert.deepEqual(getLanguageAlternates(en),getLanguageAlternates(fr));
  assert.ok(getLanguageAlternates(fr).some(x=>x.language==='fr-CA'&&x.href.endsWith(fr)));
  assert.ok(INDEXABLE_SITE_ROUTES.some(x=>x.route===fr));
  assert.ok(PRERENDER_ROUTES.some(x=>(typeof x==='string'?x:x.route)===fr));
 }
});
