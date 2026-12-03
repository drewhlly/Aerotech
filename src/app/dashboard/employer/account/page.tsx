import Link from 'next/link';
import {redirect} from 'next/navigation';
import EmployerVerification from '@/components/employer-verification';
import {DashboardShell} from '@/components/aerotech-ui';
import {currentEmployer, db} from '@/lib/employer-session';
import {companySetup} from '@/lib/company-setup';

const profileFields = [
  ['company_name', 'Company name'],
  ['company_email', 'Company email'],
  ['admin_first_name', 'HR first name'],
  ['admin_last_name', 'HR last name'],
  ['phone', 'Phone'],
  ['country', 'Country'],
] as const;

type Profile = Partial<Record<(typeof profileFields)[number][0], string | null>> & {
  email_verified_at?: string | Date | null;
};

export default async function Account() {
  const id = await currentEmployer();
  if (!id) redirect('/dashboard/employer/billing/plans');
  const pool = db();
  let profile: Profile | undefined, hasEmployees: boolean | null = null;
  try {
    const [account, people] = await Promise.allSettled([
      pool.query<Profile>('SELECT company_name, company_email, admin_first_name, admin_last_name, phone, country, email_verified_at FROM employer_accounts WHERE id=$1',[id]),
      pool.query<{has_employees:boolean}>('SELECT EXISTS (SELECT 1 FROM workforce_employees WHERE employer_id=$1) AS has_employees',[id]),
    ]);
    if (account.status === 'fulfilled') profile = account.value.rows[0];
    if (people.status === 'fulfilled') hasEmployees = people.value.rows[0]?.has_employees ?? null;
  } finally {
    await pool.end();
  }
  const steps = profile ? companySetup(profile, !!profile.email_verified_at, hasEmployees) : [];
  const completed = steps.filter(step => step.complete === true).length;
  const next = steps.find(step => step.complete === false);

  return <DashboardShell title="Company setup">
    <div className="max-w-4xl space-y-6">
      <section className="aero-hero" aria-labelledby="company-setup-title">
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-200">Workspace setup</p>
        <h1 id="company-setup-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Get your company workspace ready</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review your profile, verify your inbox and add a team member. Progress reflects what’s already saved in your workspace.</p>
        {profile && <div className="mt-5 max-w-sm">
          <label htmlFor="company-setup-progress" className="text-sm font-semibold">{completed} of {steps.length} setup steps confirmed</label>
          <progress id="company-setup-progress" value={completed} max={steps.length} className="mt-2 block h-2.5 w-full accent-cyan-300"/>
        </div>}
        {next && <Link href={next.href} className="aero-button mt-5 bg-white text-slate-950">Next: {next.title.toLowerCase()}</Link>}
        {profile && completed === steps.length && <Link href="/dashboard/employer" className="aero-button mt-5 bg-white text-slate-950">Open your dashboard</Link>}
      </section>
      {profile ? <ol className="grid gap-4 md:grid-cols-3" aria-label="Company setup checklist">
        {steps.map((step, index) => <li key={step.title} className="aero-card flex flex-col gap-3">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-900">Step {index + 1} · {step.complete === true ? 'Complete' : step.complete === null ? 'Couldn’t confirm' : 'To do'}</p>
          <h2 className="text-base font-bold">{step.title}</h2>
          <p className="flex-1 text-sm leading-6 text-slate-600">{step.description}</p>
          <Link className="inline-flex min-h-11 items-center self-start font-semibold text-blue-800 underline underline-offset-4" href={step.href}>{step.action}</Link>
        </li>)}
      </ol> : <p role="status" className="aero-card text-sm">Company setup information is temporarily unavailable. Reload this page to try again or <Link href="/dashboard/employer/support" className="font-semibold text-blue-800 underline">contact Support</Link>.</p>}
      <section id="company-profile" className="aero-card scroll-mt-24">
        <h2 className="text-xl font-bold">Company &amp; HR profile</h2>
        {profile && <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {profileFields.map(([field,label]) => <div key={field} className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs text-slate-600">{label}</dt>
            <dd className="mt-2 break-words font-semibold">{profile?.[field] || 'Not provided'}</dd>
          </div>)}
        </dl>}
      </section>
      <div id="employer-verification" className="scroll-mt-24"><EmployerVerification/></div>
    </div>
  </DashboardShell>;
}
