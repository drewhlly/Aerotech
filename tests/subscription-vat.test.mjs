import test from 'node:test';
import assert from 'node:assert/strict';
import {quote} from '../src/lib/subscription-quote.ts';
import {subscriptionVat,assertDisplayedSubscriptionTotal} from '../src/lib/subscription-vat.ts';

for(const [plan,subtotal,vat,total] of [['basic',50000000,3750000,53750000],['professional',120000000,9000000,129000000],['business',240000000,18000000,258000000]]){
 test(plan+' uses server catalogue and adds exactly 7.5% in kobo',()=>{
  const q=quote(plan,'Nigeria');
  assert.deepEqual(subscriptionVat(q.amountMinor,q.country,q.currency,true),{subtotalMinor:subtotal,vatMinor:vat,vatBasisPoints:750,totalMinor:total});
 });
}
test('default-off and non-Nigerian quotes preserve the untaxed subtotal',()=>{
 for(const inputs of [['NG','NGN',false],['GB','GBP',true],['NG','USD',true]]){
  assert.equal(subscriptionVat(999,...inputs).totalMinor,999);
 }
});
test('round half up and reject invalid values',()=>{
 assert.equal(subscriptionVat(20,'NG','NGN',true).vatMinor,2);
 for(const x of [0, -1, 1.25, Infinity, Number.MAX_SAFE_INTEGER])assert.throws(()=>subscriptionVat(x,'NG','NGN',true));
});
test('stale, missing and client-altered total cannot initialize payment',()=>{
 assert.doesNotThrow(()=>assertDisplayedSubscriptionTotal(53750000,53750000));
 for(const x of [undefined,50000000,'53750000',53750001])assert.throws(()=>assertDisplayedSubscriptionTotal(x,53750000),/checkout total has changed/);
});
