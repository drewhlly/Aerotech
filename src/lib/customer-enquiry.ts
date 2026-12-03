import {countryOptions} from './countries.ts';
import {EMPLOYER_PLANS, type EmployerPlan} from './subscriptions.ts';

export const enquiryTopics = {
  sales: 'Company plans',
  walkthrough: 'Employer walkthrough',
  pricing: 'Pricing quote',
  upgrade: 'Plan upgrade',
  account: 'Account access',
  product: 'Product question',
} as const;

export type EnquiryTopic = keyof typeof enquiryTopics;
export const WALKTHROUGH_URL = '/contact?subject=walkthrough#enquiry';

function isTopic(value: string): value is EnquiryTopic {
  return Object.hasOwn(enquiryTopics, value);
}

export function enquiryTopic(value: unknown): EnquiryTopic {
  return typeof value === 'string' && isTopic(value) ? value : 'sales';
}

export function enquiryContext(plan: unknown, country: unknown) {
  const selectedPlan = typeof plan === 'string' && Object.hasOwn(EMPLOYER_PLANS, plan)
    ? EMPLOYER_PLANS[plan as EmployerPlan].name : null;
  const billingCountry = typeof country === 'string'
    ? countryOptions.find(option => option.code === country)?.name ?? null : null;
  return {selectedPlan, billingCountry};
}

export type EnquiryContext = ReturnType<typeof enquiryContext>;

export function companyEnquiryUrl(topic: 'sales' | 'pricing' | 'upgrade', plan: EmployerPlan, country: string) {
  return '/contact?' + new URLSearchParams({subject: topic, plan, country}) + '#enquiry';
}

export function enquiryEmailQuery(input: {topic: unknown; name: string; email: string; message: string}, context?: EnquiryContext) {
  const topic = enquiryTopic(input.topic);
  const isCompanyEnquiry = topic === 'sales' || topic === 'pricing' || topic === 'upgrade';
  const details = [
    'Name: ' + input.name,
    'Reply email: ' + input.email,
    ...(isCompanyEnquiry && context?.selectedPlan ? ['Plan: ' + context.selectedPlan] : []),
    ...(isCompanyEnquiry && context?.billingCountry ? ['Billing country: ' + context.billingCountry] : []),
  ];
  return new URLSearchParams({
    subject: 'Aerotech enquiry: ' + enquiryTopics[topic],
    body: details.join('\n') + '\n\n' + input.message,
  });
}
