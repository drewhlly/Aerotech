import assert from 'node:assert/strict';
import test from 'node:test';
import {companySetup} from '../src/lib/company-setup.ts';
import {companyEnquiryUrl, enquiryContext, enquiryEmailQuery, enquiryTopic, WALKTHROUGH_URL} from '../src/lib/customer-enquiry.ts';

test('walkthrough and plan enquiry links preserve the requested intent and pricing selection', () => {
  const walkthrough = new URL(WALKTHROUGH_URL, 'https://example.test');
  assert.equal(walkthrough.pathname, '/contact');
  assert.equal(walkthrough.hash, '#enquiry');
  assert.equal(enquiryTopic(walkthrough.searchParams.get('subject')), 'walkthrough');
  const quote = new URL(companyEnquiryUrl('pricing', 'professional', 'NG'), 'https://example.test');
  assert.equal(enquiryTopic(quote.searchParams.get('subject')), 'pricing');
  assert.deepEqual(enquiryContext(quote.searchParams.get('plan'), quote.searchParams.get('country')), {selectedPlan: 'Premium', billingCountry: 'Nigeria'});
});

test('unknown enquiry values do not get interpolated as a topic, plan or billing country', () => {
  assert.equal(enquiryTopic('constructor'), 'sales');
  assert.equal(enquiryTopic(['walkthrough', 'sales']), 'sales');
  assert.deepEqual(enquiryContext('__proto__', 'ZZ'), {selectedPlan: null, billingCountry: null});
});

test('pricing enquiry email keeps the plan and region; support topics omit them', () => {
  const input = {name:'Morgan + Example',email:'morgan@example.test',message:'A review of plan options.'};
  const context = enquiryContext('business', 'GB');
  const sales = enquiryEmailQuery({...input,topic:'upgrade'}, context);
  assert.equal(sales.get('subject'), 'Aerotech enquiry: Plan upgrade');
  assert.equal(sales.get('body'), 'Name: Morgan + Example\nReply email: morgan@example.test\nPlan: Business\nBilling country: United Kingdom\n\nA review of plan options.');
  const support = enquiryEmailQuery({...input,topic:'account'}, context);
  assert.equal(support.get('subject'), 'Aerotech enquiry: Account access');
  assert.doesNotMatch(support.get('body'), /Business|United Kingdom/);
});

test('company setup reflects saved progress without mistaking an unavailable query for no employees', () => {
  const profile = {company_name:'Example',company_email:'morgan@example.test',admin_first_name:'Morgan',admin_last_name:'Smith',country:'NG'};
  assert.deepEqual(companySetup({}, false, false).map(step => step.complete), [false, false, false]);
  assert.deepEqual(companySetup(profile, false, null).map(step => step.complete), [true, false, null]);
  const steps = companySetup(profile, true, true);
  assert.deepEqual(steps.map(step => step.complete), [true, true, true]);
  assert.equal(steps[2].href, '/dashboard/employer/employees');
  assert.equal(companySetup(profile, true, false)[2].href, '/dashboard/employer/employees/new');
});
