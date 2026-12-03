import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {quote} from '../src/lib/subscription-quote.ts';

const state={queries:[],provider:[],country:'NG'};
const stub=(name)=>'data:text/javascript,'+encodeURIComponent({
 'next/server': 'export const NextResponse={json:(d,o)=>Response.json(d,o)};',
 '@/lib/demo-access':'export const isActiveDemoSubscription=()=>false;',
 '@/lib/collaboration-policy':'export const sameOrigin=(origin,host,proto)=>origin===proto+"//"+host;',
 '@/lib/employer-session':'export const currentEmployer=async()=>"test-employer";export const db=()=>({query:globalThis.vatFixture.query,end:async()=>{}});',
 '@/lib/billing':'export const {paystack,quote,verifyOrder}=globalThis.vatFixture;',
 '@/lib/plan-access':'export const planRanks={basic:1,professional:2,business:3};',
}[name]);
globalThis.vatFixture={
 quote,
 query:async(sql,params)=>{state.queries.push({sql,params});return {rows:sql.startsWith('SELECT')?[{company_email:'sample@example.invalid',country:state.country,active_employees:2}]:[]};},
 paystack:async(path,body)=>{state.provider.push({path,body});return {authorization_url:'https://checkout.paystack.com/synthetic'};},
 verifyOrder:()=>{throw new Error('not used');},
};
const stubs=new Set(['next/server','@/lib/demo-access','@/lib/collaboration-policy','@/lib/employer-session','@/lib/billing','@/lib/plan-access']);
const hooks=registerHooks({resolve(specifier,ctx,next){
 if(stubs.has(specifier))return {url:stub(specifier),shortCircuit:true};
 if(specifier.startsWith('@/'))return {url:new URL('../src/'+specifier.slice(2)+'.ts',import.meta.url).href,shortCircuit:true};
 return next(specifier,ctx);
}});
const {POST}=await import('../src/app/api/billing/route.ts');
hooks.deregister();
async function attempt(total){
 return POST(new Request('https://fixture.invalid/api/billing',{method:'POST',headers:{origin:'https://fixture.invalid',host:'fixture.invalid','Content-Type':'application/json'},body:JSON.stringify({action:'checkout',plan:'basic',country:'NG',expectedAmountMinor:total})}));
}
test('real checkout route persists and initializes the identical VAT-inclusive amount; fail closed on mismatches', async()=>{
 process.env.PAYSTACK_SECRET_KEY='sk_live_fixture_not_a_credential';
 process.env.BILLING_NG_VAT_ENABLED='true';
 try{
  assert.equal((await attempt(50000000)).status,400);
  assert.equal(state.provider.length,0);
  assert.equal(state.queries.filter(q=>q.sql.startsWith('INSERT')).length,0);
  const res=await attempt(53750000);
  assert.equal(res.status,200);
  const result=await res.json();
  assert.equal(result.vatMinor,3750000);
  assert.equal(result.amountMinor,53750000);
  assert.equal(state.queries.find(q=>q.sql.startsWith('INSERT')).params[5],53750000);
  assert.equal(state.provider[0].body.amount,'53750000');
  assert.equal(state.provider[0].body.metadata.subscription_vat_minor,3750000);
  state.country='US';
  assert.equal((await attempt(53750000)).status,409);
  assert.equal(state.provider.length,1);
  delete process.env.BILLING_NG_VAT_ENABLED;
  assert.equal((await attempt(undefined)).status,200);
  assert.equal(state.provider[1].body.amount,'50000000');
 }finally{
  delete process.env.PAYSTACK_SECRET_KEY;
  delete process.env.BILLING_NG_VAT_ENABLED;
 }
});
