'use client';

import {useId, type FormEvent} from 'react';
import {useFeedback} from '@/components/use-feedback';
import {enquiryEmailQuery, enquiryTopics, type EnquiryContext, type EnquiryTopic} from '@/lib/customer-enquiry';

export default function ContactForm({email, initialTopic = 'sales', context}: {
  email: string;
  initialTopic?: EnquiryTopic;
  context?: EnquiryContext;
}) {
  const [message,setMessage] = useFeedback();
  const topicId = useId();

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = enquiryEmailQuery({
      topic: form.get('topic'),
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      message: String(form.get('message') ?? ''),
    }, context);
    window.location.href = 'mailto:' + email + '?' + query.toString().replaceAll('+', '%20');
    setMessage('Your email app will open with this enquiry. Send the email there to deliver it to our team.');
  }

  const contextSummary = [context?.selectedPlan, context?.billingCountry].filter(Boolean).join(' · ');
  return <form method="post" onSubmit={prepare} className="aero-card space-y-5">
    <h2 className="text-xl font-bold">Send an enquiry</h2>
    {contextSummary && <p className="text-sm font-semibold text-slate-700">Pricing selection: {contextSummary}</p>}
    <label className="block">Name<input className="aero-input mt-2" name="name" autoComplete="name" required maxLength={120}/></label>
    <label className="block">Email<input className="aero-input mt-2" type="email" name="email" autoComplete="email" required maxLength={254}/></label>
    <div><label className="block" htmlFor={topicId}>Topic</label><select id={topicId} name="topic" className="aero-input mt-2" defaultValue={initialTopic}>
      {Object.entries(enquiryTopics).map(([value,label]) => <option value={value} key={value}>{label}</option>)}
    </select></div>
    <label className="block">Your message<textarea className="aero-input mt-2" name="message" rows={5} minLength={10} maxLength={3000} required placeholder={initialTopic === 'walkthrough' ? 'Tell us your company name, team size and which HR workflow you’d like to see.' : undefined}/></label>
    <p className="text-sm leading-6 text-slate-600">Do not include passwords, verification codes or sensitive employee records. This form opens your email app.</p>
    <button className="aero-button bg-blue-700 text-white">Prepare email enquiry</button>
    {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
  </form>;
}
