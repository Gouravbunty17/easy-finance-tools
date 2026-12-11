import test from "node:test";
import assert from "node:assert/strict";
import { APPROVED_OFFER, SPONSORED_BANNER_ENABLED, SPONSORED_GUIDES, PUBLICATION_NOTICE, resolveSponsoredOffer, approvedOfferIsValid } from "../src/config/sponsoredOffers.mjs";
import { auditSponsoredHtml } from "../scripts/audit-sponsored-html.mjs";

const route=SPONSORED_GUIDES[0];
const fixture={policyStatus:"active",approvedSince:"2000-01-01",policyReviewedOn:"2000-01-02",otherActivePartnerships:[],partnerName:"TEST ONLY",policyCopy:{en:"TEST ONLY policy.",fr:"Politique TEST UNIQUEMENT."},affiliateUrl:"https://example.invalid/test",disclosure:{en:"TEST ONLY disclosure.",fr:"Divulgation TEST UNIQUEMENT."},linkText:{en:"TEST ONLY link",fr:"Lien TEST UNIQUEMENT"},creative:null};
test("Production flag and incomplete offer fail closed",()=>{
  assert.equal(SPONSORED_BANNER_ENABLED,false);
  assert.equal(approvedOfferIsValid(APPROVED_OFFER),false);
  assert.equal(resolveSponsoredOffer({pathname:route}),null);
  assert.equal(resolveSponsoredOffer({enabled:true,pathname:route}),null);
  assert.equal(resolveSponsoredOffer({enabled:false,offer:fixture,pathname:route}),null);
  assert.equal(resolveSponsoredOffer({enabled:true,offer:{...fixture,policyCopy:{en:"test"}},pathname:route}),null);
});
test("Only explicit guide paths, complete approval, and bilingual copy may resolve",()=>{
  for(const pathname of ["/","/about","/privacy","/methodology","/corrections","/editorial-standards","/affiliate-disclosure","/tools/rrsp-calculator","/fr/outils/calculateur-reer",route+"/extra"])
    assert.equal(resolveSponsoredOffer({enabled:true,offer:fixture,pathname}),null);
  for(const pathname of SPONSORED_GUIDES){
    assert.equal(resolveSponsoredOffer({enabled:true,offer:fixture,pathname,language:"en"}).heading,"Sponsored");
    assert.equal(resolveSponsoredOffer({enabled:true,offer:fixture,pathname,language:"fr"}).heading,"Commandité");
  }
  for(const offer of [{...fixture,policyStatus:"pending"},{...fixture,affiliateUrl:"javascript:alert(1)"},{...fixture,disclosure:{en:"text"}},{...fixture,creative:{src:"https://example.invalid/a.png",width:1,height:1,alt:{en:"x",fr:"x"}}}])
    assert.equal(resolveSponsoredOffer({enabled:true,offer,pathname:route}),null);
  assert.ok(PUBLICATION_NOTICE.en && PUBLICATION_NOTICE.fr);
});
test("Raw markup audit rejects missing disclosure, wrong placements and off-state paid links",()=>{
 const good='<section data-sponsored-banner="true"><h3>Sponsored</h3><p data-sponsored-disclosure="true">TEST ONLY disclosure.</p><a href="/affiliate-disclosure">Policy</a><a data-sponsored-link="true" href="https://example.invalid/test" target="_blank" rel="sponsored nofollow noopener">Test</a></section>';
 assert.deepEqual(auditSponsoredHtml("",route,false,null),[]);
 assert.deepEqual(auditSponsoredHtml(good,route,true,fixture.affiliateUrl),[]);
 assert.ok(auditSponsoredHtml(good,route,false,fixture.affiliateUrl).length);
 assert.ok(auditSponsoredHtml(good,"/tools/rrsp-calculator",true,fixture.affiliateUrl).length);
 assert.ok(auditSponsoredHtml(good.replace("data-sponsored-disclosure","data-other"),route,true,fixture.affiliateUrl).length);
 assert.ok(auditSponsoredHtml(good+good,route,true,fixture.affiliateUrl).length);
});
