import {mock} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {randomUUID,createHash,createHmac} from 'node:crypto';
import assert from 'node:assert/strict';
const database=new PGlite();const query=async(sql,params=[])=>{const r=await database.query(sql,params);return {...r,rowCount:r.rows.length||r.affectedRows||0}};
class Pool{query=query;async connect(){return {query,release(){}}}async end(){}}
let identity='owner';mock.module('pg',{namedExports:{Pool,types:{setTypeParser(){}}}});mock.module('next/headers.js',{namedExports:{cookies:async()=>({get:name=>name==='aerotech_employer_session'&&identity?{value:identity}:undefined}),headers:async()=>new Headers()}});
process.env.DATABASE_URL='postgres://isolated-pricing-fixtures';process.env.PAYSTACK_SECRET_KEY='sk_live_disposable_integration_fixture';
await database.exec(`CREATE TABLE employer_accounts(id UUID PRIMARY KEY,company_email TEXT,company_name TEXT,country TEXT,subscription_required BOOLEAN DEFAULT FALSE);CREATE TABLE employer_sessions(token_hash TEXT,employer_id UUID,expires_at TIMESTAMPTZ);CREATE TABLE company_subscriptions(employer_id UUID PRIMARY KEY,plan TEXT,status TEXT,currency TEXT,paid_until TIMESTAMPTZ,reference TEXT,updated_at TIMESTAMPTZ DEFAULT NOW());CREATE TABLE company_payment_orders(reference TEXT PRIMARY KEY,employer_id UUID,plan TEXT,country TEXT,currency TEXT,amount_minor BIGINT,provider_mode TEXT,status TEXT DEFAULT 'pending');CREATE TABLE workforce_employees(id UUID PRIMARY KEY,employer_id UUID,first_name TEXT,last_name TEXT,email TEXT,phone TEXT,job_title TEXT,department TEXT,location TEXT,employment_status TEXT DEFAULT 'active',date_of_birth DATE,hire_date DATE,manager_employee_id UUID,employee_number TEXT,UNIQUE(employer_id,email));CREATE TABLE employee_private_profiles(employee_id UUID PRIMARY KEY,employer_id UUID,details JSONB);`);
const owner=randomUUID(),other=randomUUID();await query("INSERT INTO employer_accounts VALUES($1,'owner@example.invalid','Pricing Fixture','Nigeria',FALSE),($2,'other@example.invalid','Other Fixture','Nigeria',FALSE)",[owner,other]);for(const [token,id]of [['owner',owner],['other',other]])await query("INSERT INTO employer_sessions VALUES($1,$2,NOW()+INTERVAL '1 hour')",[createHash('sha256').update(token).digest('hex'),id]);
await query("INSERT INTO company_subscriptions(employer_id,plan,status,currency,paid_until,reference) VALUES($1,'professional','active','NGN','2030-01-01','legacy-contract')",[owner]);
await database.exec(readFileSync('database/040_subscription_pricing.sql','utf8'));
await database.exec(readFileSync('database/049_payment_confirmation_outbox.sql','utf8'));
const billing=await import('../src/app/api/billing/route.ts'),webhook=await import('../src/app/api/billing/webhook/route.ts'),{createEmployee}=await import('../src/lib/employee-create.ts');
let domain='live',amountOverride=null,providerStatus='success',calls=0;const orders=new Map();globalThis.fetch=async(url,options={})=>{assert.ok(String(url).startsWith('https://api.paystack.co/'));assert.equal(options.headers.Authorization,'Bearer '+process.env.PAYSTACK_SECRET_KEY);calls++;if(String(url).endsWith('/transaction/initialize')){const b=JSON.parse(options.body);orders.set(b.reference,b);return Response.json({status:true,data:{authorization_url:'https://checkout.paystack.com/disposable-fixture'}})}const reference=decodeURIComponent(String(url).split('/').at(-1)),order=orders.get(reference);return Response.json({status:true,data:{status:providerStatus,reference,currency:order.currency,amount:amountOverride??Number(order.amount),domain}})};
const request=(body,origin='https://aerotech.test')=>new Request('https://aerotech.test/api/billing',{method:'POST',headers:{Origin:origin,Host:'aerotech.test','Content-Type':'application/json'},body:JSON.stringify(body)});
let passed=0;async function check(name,fn){await fn();passed++;console.log('PASS '+name)}
try{
await check('new pricing migration preserves legacy paid terms and existing orders',async()=>{const s=(await query('SELECT * FROM company_subscriptions WHERE employer_id=$1',[owner])).rows[0];assert.equal(s.pricing_version,'legacy');assert.equal(s.employee_limit,null);assert.equal(new Date(s.paid_until).getUTCFullYear(),2030)});
await check('employer billing rejects anonymous and foreign-origin requests',async()=>{identity='';assert.equal((await billing.GET()).status,401);identity='owner';assert.equal((await billing.POST(request({action:'checkout',plan:'professional'},'https://foreign.invalid'))).status,403)});
let reference;
await check('checkout ignores client prices and snapshots the annual Premium amount and capacity',async()=>{const r=await billing.POST(request({action:'checkout',plan:'professional',country:'Nigeria',amount:1,amountMinor:1}));assert.equal(r.status,200,await r.clone().text());const d=await r.json();reference=d.reference;assert.equal(d.amountMinor,120000000);assert.equal(orders.get(reference).amount,'120000000');assert.equal(orders.get(reference).callback_url,'https://aerotech.test/dashboard/employer/billing/plans');const row=(await query('SELECT * FROM company_payment_orders WHERE reference=$1',[reference])).rows[0];assert.equal(row.plan,'professional');assert.equal(row.employee_limit,50);assert.equal(row.pricing_version,'2026-10-29')});
await check('custom Enterprise, unpublished currencies and premature downgrades never initialize payments',async()=>{const before=calls;for(const [plan,country]of [['enterprise','NG'],['business','US'],['basic','NG']])assert.ok((await billing.POST(request({action:'checkout',plan,country}))).status>=400);assert.equal(calls,before)});
await check('foreign accounts cannot verify another company payment',async()=>{identity='other';const before=calls;assert.equal((await billing.POST(request({action:'verify',reference}))).status,400);assert.equal(calls,before);identity='owner'});
await check('incorrect amounts and test-mode events do not activate a live subscription',async()=>{amountOverride=1;assert.equal((await billing.POST(request({action:'verify',reference}))).status,400);amountOverride=null;domain='test';const r=await billing.POST(request({action:'verify',reference}));assert.equal((await r.json()).active,false);assert.equal((await query('SELECT reference FROM company_subscriptions WHERE employer_id=$1',[owner])).rows[0].reference,'legacy-contract');domain='live'});
await check('verified payment honors the existing term and repeated verification does not extend it twice',async()=>{let r=await billing.POST(request({action:'verify',reference}));assert.equal((await r.json()).active,true);const first=(await query('SELECT * FROM company_subscriptions WHERE employer_id=$1',[owner])).rows[0];assert.equal(first.employee_limit,50);assert.equal(new Date(first.capacity_enforced_from).getUTCFullYear(),2030);assert.equal(new Date(first.paid_until).getUTCFullYear(),2031);r=await billing.POST(request({action:'verify',reference}));assert.equal((await r.json()).active,true);const second=(await query('SELECT * FROM company_subscriptions WHERE employer_id=$1',[owner])).rows[0];assert.equal(String(second.paid_until),String(first.paid_until))});
await check('subscription webhooks reject unsigned events and safely replay signed success events',async()=>{const raw=JSON.stringify({event:'charge.success',data:{reference}});assert.equal((await webhook.POST(new Request('https://aerotech.test/api/billing/webhook',{method:'POST',body:raw}))).status,401);const signature=createHmac('sha512',process.env.PAYSTACK_SECRET_KEY).update(raw).digest('hex');assert.equal((await webhook.POST(new Request('https://aerotech.test/api/billing/webhook',{method:'POST',headers:{'x-paystack-signature':signature},body:raw}))).status,200)});
await check('a fresh employer remains inactive until a real-mode success arrives through the webhook, then reloads the correct plan',async()=>{
 identity='other';
 try {
  const checkout=await billing.POST(request({action:'checkout',plan:'basic',country:'NG'}));
  assert.equal(checkout.status,200,await checkout.clone().text());
  const fresh=(await checkout.json()).reference;
  const raw=JSON.stringify({event:'charge.success',data:{reference:fresh}});
  const signature=createHmac('sha512',process.env.PAYSTACK_SECRET_KEY).update(raw).digest('hex');
  const callback=()=>webhook.POST(new Request('https://aerotech.test/api/billing/webhook',{method:'POST',headers:{'x-paystack-signature':signature},body:raw}));
  const snapshot=()=>query('SELECT plan,status,currency,paid_until,reference,employee_limit FROM company_subscriptions WHERE employer_id=$1',[other]);
  for(const outcome of ['pending','abandoned','failed']){
   providerStatus=outcome;
   assert.equal((await billing.POST(request({action:'verify',reference:fresh}))).status,400);
   assert.equal((await snapshot()).rows.length,0);
   assert.equal((await query('SELECT status FROM company_payment_orders WHERE reference=$1',[fresh])).rows[0].status,'pending');
  }
  providerStatus='success';domain='test';
  assert.equal((await callback()).status,200);
  assert.equal((await snapshot()).rows.length,0);
  assert.equal((await query('SELECT COUNT(*)::int AS n FROM payment_confirmation_outbox WHERE reference=$1',[fresh])).rows[0].n,0);
  providerStatus='success';domain='live';
  assert.equal((await callback()).status,200);
  const active=(await snapshot()).rows[0];
  assert.equal(active.plan,'basic');assert.equal(active.status,'active');assert.equal(active.currency,'NGN');assert.equal(active.reference,fresh);
  assert.ok(new Date(active.paid_until).getTime()>Date.now());
  const read=(await (await billing.GET()).json()).account;
  assert.equal(read.plan,'basic');assert.equal(read.status,'active');assert.equal(Object.hasOwn(read,'reference'),false);assert.equal(read.subscription_required,true);
  assert.equal((await callback()).status,200);
  assert.equal((await (await billing.POST(request({action:'verify',reference:fresh}))).json()).active,true);
  assert.deepEqual((await snapshot()).rows[0],active);
  const receipts=(await query('SELECT plan,currency,amount_minor FROM payment_confirmation_outbox WHERE reference=$1',[fresh])).rows;
  assert.deepEqual(receipts.map(r=>[r.plan,r.currency,Number(r.amount_minor)]),[['basic','NGN',50000000]]);
  assert.equal((await query('SELECT status FROM company_payment_orders WHERE reference=$1',[fresh])).rows[0].status,'verified');
 } finally {identity='owner';providerStatus='success';domain='live';}
});
await check('payment email retries provider errors and accepts only one confirmation',async()=>{
 const {dispatchPaymentConfirmations}=await import('../src/lib/payment-confirmation.ts');
 const originalFetch=globalThis.fetch;
 const originalKey=process.env.RESEND_API_KEY,originalFrom=process.env.INVITATION_FROM_EMAIL;
 process.env.RESEND_API_KEY='disposable-fake';process.env.INVITATION_FROM_EMAIL='sender@example.invalid';
 const ref=(await query("SELECT reference FROM payment_confirmation_outbox WHERE plan='basic'")).rows[0].reference;
 const mail=[];
 globalThis.fetch=async(url,request)=>{
  assert.equal(String(url),'https://api.resend.com/emails');
  mail.push({key:request.headers['Idempotency-Key'],...JSON.parse(request.body)});
  return mail.length===1?new Response(null,{status:503}):Response.json({id:'disposable-email-id'});
 };
 try{
  assert.equal((await dispatchPaymentConfirmations({query},ref)).retried,1);
  assert.equal((await dispatchPaymentConfirmations({query},ref)).retried,0);
  await query("UPDATE payment_confirmation_outbox SET next_attempt_at=NOW()-INTERVAL '1 minute' WHERE reference=$1",[ref]);
  assert.equal((await dispatchPaymentConfirmations({query},ref)).accepted,1);
  assert.equal((await dispatchPaymentConfirmations({query},ref)).accepted,0);
  assert.equal(mail.length,2);
  assert.deepEqual(mail[0],mail[1]);assert.equal(mail[1].key,'aerotech-payment-'+ref);
  assert.equal(mail[1].subject,'Aerotech payment confirmed');
  assert.ok(mail[1].text.includes('Plan: Basic'));assert.ok(mail[1].text.includes(ref));
  assert.ok(mail[1].html.includes('alt="Aerotech"'));
  assert.ok(mail[1].html.includes('mailto:support@aerotechhr.app'));
  assert.ok(mail[1].html.includes('View billing details'));assert.ok(mail[1].html.includes(ref));
  assert.ok(!mail[1].html.includes('href="https://aerotechhr.app"'));
  assert.ok(!mail[1].html.includes('DESIGN PREVIEW'));
  const {paymentConfirmationHtml}=await import('../src/lib/payment-confirmation-html.ts');
  assert.ok(paymentConfirmationHtml('<test>','NGN 5','ref&test','date').includes('&lt;test&gt;'));
  assert.equal((await query('SELECT provider_id FROM payment_confirmation_outbox WHERE reference=$1',[ref])).rows[0].provider_id,'disposable-email-id');
 }finally{
  globalThis.fetch=originalFetch;
  if(originalKey===undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY=originalKey;
  if(originalFrom===undefined) delete process.env.INVITATION_FROM_EMAIL; else process.env.INVITATION_FROM_EMAIL=originalFrom;
 }
});
await check('active employee capacity is tenant-scoped and CSV-style batches roll back atomically',async()=>{await query("UPDATE company_subscriptions SET employee_limit=25,capacity_enforced_from=NOW()-INTERVAL '1 day' WHERE employer_id=$1",[owner]);await query("INSERT INTO workforce_employees(id,employer_id,email) SELECT gen_random_uuid(),$1,'existing'||n||'@example.invalid' FROM generate_series(1,24)n",[owner]);await query("INSERT INTO workforce_employees(id,employer_id,email) SELECT gen_random_uuid(),$1,'other'||n||'@example.invalid' FROM generate_series(1,30)n",[other]);const c={query};const input=email=>({firstName:'Test',lastName:'Employee',email,jobTitle:'Tester',department:'Operations'});await query('BEGIN');await createEmployee(c,owner,input('batch1@example.invalid'));await assert.rejects(createEmployee(c,owner,input('batch2@example.invalid')),/25 active employees/);await query('ROLLBACK');assert.equal((await query('SELECT COUNT(*)::int AS n FROM workforce_employees WHERE employer_id=$1',[owner])).rows[0].n,24);await query('BEGIN');await createEmployee(c,owner,input('one@example.invalid'));await query('COMMIT');await query('BEGIN');await assert.rejects(createEmployee(c,owner,input('extra@example.invalid')),/25 active employees/);await query('ROLLBACK')});
console.log(passed+' isolated subscription billing checks passed. Real provider requests, charges, transfers and emails: 0.');
}finally{await database.close()}
