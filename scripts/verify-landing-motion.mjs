// Public UI only, on disposable localhost. No account or provider actions.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {POLICY_VERSION} from '../src/lib/policy.ts';
const base=process.env.APP_BASE_URL||'http://localhost:3010';
const local=new URL(base);
assert.equal(local.hostname,'localhost');
assert.equal(local.protocol,'http:');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-gpu','--disable-webgl','--no-zygote']});
async function newLocalContext(reducedMotion){
 const context=await browser.newContext({baseURL:base,reducedMotion,serviceWorkers:'block'});
 await context.route('**/*',route=>new URL(route.request().url()).origin===local.origin ? route.continue() : route.abort('blockedbyclient'));
 return context;
}
const headings=['Find a job and track your applications.','Check your attendance, leave, and payslips.','Manage hiring, attendance, and payroll approvals.'];
try{
 const context=await newLocalContext('no-preference'),page=await context.newPage();
 await page.clock.install();await page.goto('/');
 const carousel=page.getByRole('region',{name:'Discover your Aerotech workspace'});
 await page.getByRole('button',{name:'Pause automatic slides',exact:true}).waitFor();
 const current=()=>carousel.locator('h1').innerText();
 const unfocus=async()=>{await page.mouse.move(0,0);await page.evaluate(()=>{if(document.activeElement instanceof HTMLElement)document.activeElement.blur()})};
 assert.equal(await current(),headings[2], 'employer slide opens first');
 await page.clock.runFor(7000);assert.equal(await current(),headings[0],'slides advance and wrap automatically');
 await page.getByRole('button',{name:'Pause automatic slides',exact:true}).click();await unfocus();await page.clock.runFor(14000);assert.equal(await current(),headings[0],'explicit pause');
 await page.getByRole('button',{name:'Resume automatic slides',exact:true}).click();await unfocus();await page.clock.runFor(7000);assert.equal(await current(),headings[1],'resume');
 await carousel.hover();await page.clock.runFor(14000);assert.equal(await current(),headings[1],'hover pauses');
 await page.mouse.move(0,0);await page.clock.runFor(7000);assert.equal(await current(),headings[2],'rotation resumes after hover');
 await page.clock.runFor(7000);assert.equal(await current(),headings[0],'rotation wraps');
 await carousel.getByRole('link',{name:'Create a free job seeker account'}).focus();await page.clock.runFor(14000);assert.equal(await current(),headings[0],'keyboard focus pauses');
 await unfocus();await page.clock.runFor(7000);assert.equal(await current(),headings[1]);
 await page.getByRole('button',{name:'Employers',exact:true}).click();await unfocus();await page.clock.runFor(14000);assert.equal(await current(),headings[2],'manual navigation stays selected');
 await page.getByRole('button',{name:'Next workspace slide',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.getByRole('button',{name:'Next workspace slide',exact:true}).evaluate(e=>e===document.activeElement),true,'manual arrows retain keyboard focus');
 for(const width of [360,768,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'carousel overflow at '+width)}
 await context.close();
 const reduced=await newLocalContext('reduce'),quiet=await reduced.newPage();
 await quiet.clock.install();await quiet.goto('/');await quiet.getByText('Motion reduced',{exact:true}).waitFor();await quiet.clock.runFor(14000);assert.equal(await quiet.locator('#workspace-slide h1').innerText(),headings[2]);
 assert.equal(await quiet.locator('#workspace-slide').evaluate(e=>getComputedStyle(e).animationName),'none');
 await quiet.getByRole('button',{name:'Employees',exact:true}).click();assert.equal(await quiet.locator('#workspace-slide h1').innerText(),headings[1]);
 await reduced.close();
 const customer=await newLocalContext('reduce');
 // Let the real cookie banner close without requiring a database or analytics connection.
 await customer.route(new URL('/api/privacy/cookies',local).href,route=>{
  assert.equal(route.request().method(),'POST');
  assert.deepEqual(route.request().postDataJSON(),{version:POLICY_VERSION,preferences:false,analytics:false,marketing:false});
  return route.fulfill({json:{ok:true}});
 });
 const offer=await customer.newPage();
 offer.setDefaultTimeout(12000);
 for(const width of [360,1280]){
  await offer.setViewportSize({width,height:900});
  await offer.goto('/');
  if(width===360){
   await offer.getByRole('button',{name:'Reject optional cookies',exact:true}).click();
   await offer.getByRole('region',{name:'Cookie preferences',exact:true}).waitFor({state:'hidden'});
  }
  const walkthrough=offer.getByRole('link',{name:'Request an employer walkthrough',exact:true});
  assert.equal(await walkthrough.getAttribute('href'),'/contact?subject=walkthrough#enquiry');
  await walkthrough.press('Enter');
  await offer.waitForURL(url=>url.pathname==='/contact'&&url.searchParams.get('subject')==='walkthrough'&&url.hash==='#enquiry');
  await offer.getByRole('heading',{name:'Request an employer walkthrough.',exact:true}).waitFor();
  assert.equal(await offer.getByLabel('Topic',{exact:true}).inputValue(),'walkthrough');
  await offer.goto('/pricing');
  await offer.getByText('Compare what’s included in each plan',{exact:true}).click();
  await offer.getByRole('table',{name:'Employer plan features and employee capacity'}).waitFor();
  assert.equal(await offer.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'pricing comparison overflow at '+width);
  await offer.getByLabel('Select country',{exact:true}).selectOption('GB');
  await offer.getByRole('link',{name:'Request local pricing',exact:true}).first().press('Enter');
  await offer.waitForURL(url=>url.pathname==='/contact'&&url.searchParams.get('subject')==='pricing'&&url.searchParams.get('plan')==='basic'&&url.searchParams.get('country')==='GB'&&url.hash==='#enquiry');
  assert.equal(await offer.getByLabel('Topic',{exact:true}).inputValue(),'pricing');
  await offer.getByText('Pricing selection: Basic · United Kingdom',{exact:true}).waitFor();
 }
 await customer.close();
 console.log('PASS automatic landing rotation, wrap, pause/resume, hover, keyboard focus, manual controls, reduced motion responsive widths, walkthrough routing and regional pricing quotes');
}finally{await browser.close()}
