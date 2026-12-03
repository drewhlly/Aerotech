'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { stages, type Application, type Job } from '@/lib/ats';
import { eventVisible, vacancyEnd, vacancyVisible } from '@/lib/event-display';
import { applicationStage, applicantMatches, assessmentPending, type ApplicantSection } from '@/lib/applicant-tracking';
import { useEventRefresh, useExpiryClock } from './use-event-refresh';

type Workspace = { jobs: Job[]; applications: Application[] };
type Mutation =
  | { action: 'apply'; job_id: string; consent: true }
  | { action: 'assessment'; id: string; answers: number[] }
  | { action: 'accept_offer'; id: string; confirm: true };
type Notice = { text: string; href?: string; label?: string };

const applicationHref = (id: string) => '/applicant/applications?application=' + encodeURIComponent(id);
const assessmentHref = (id: string) => '/applicant/assessments?application=' + encodeURIComponent(id);

export default function ApplicantRecruitment({ jobId, section = 'overview', applicationId }: {
  jobId?: string;
  section?: ApplicantSection;
  applicationId?: string;
}) {
  const [data, setData] = useState<Workspace | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitted, setSubmitted] = useState<{jobId: string; applicationId: string} | null>(null);
  const revision = useRef(0);
  const lock = useRef(false);
  const load = useCallback(async () => {
    const current = ++revision.current;
    const params = new URLSearchParams(jobId ? { view: 'jobs', job_id: jobId } : { view: 'applicant' });
    try {
      const response = await fetch('/api/ats?' + params, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Unable to load recruitment.');
      if (current === revision.current) {
        setData(result);
        setLoadError('');
      }
    } catch (error) {
      if (current === revision.current) setLoadError(error instanceof Error ? error.message : 'Unable to load recruitment.');
    }
  }, [jobId]);
  useEventRefresh(load);
  const now = useExpiryClock([...(data?.applications || []).map(a => a.interview_end_at), ...(data?.jobs || []).map(vacancyEnd)]);
  const [confirmed, setConfirmed] = useState<ReadonlySet<string>>(() => new Set());
  const applications = data?.applications || [];
  const visible = applications.filter(application => applicantMatches(application, { section, filter, query, applicationId }));
  const focusRequested = Boolean(applicationId && visible.length);
  const role = data?.jobs.find(job => job.id === jobId && vacancyVisible(job, now));
  const justSubmitted = submitted?.jobId === jobId ? submitted?.applicationId : undefined;
  const existing = applications.find(application => application.job_id === jobId);
  const header = jobId ? 'Job details' : section === 'assessments' ? 'Role assessments' : section === 'applications' ? 'My applications' : 'Your career workspace';

  useEffect(() => {
    if (applicationId && focusRequested) {
      document.getElementById('application-' + applicationId)?.focus({ preventScroll: true });
    }
  }, [applicationId, focusRequested]); // The card appears after the first successful load.

  async function save(mutation: Mutation) {
    if (lock.current) return;
    if (mutation.action === 'accept_offer' && confirmed.has(mutation.id)) return;
    lock.current = true;
    setBusy(mutation.action === 'apply' ? mutation.job_id : mutation.id);
    setSaveError('');
    setNotice(null);
    try {
      const response = await fetch('/api/ats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mutation),
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Unable to save this change.');
      if (mutation.action === 'apply') {
        setSubmitted({jobId: mutation.job_id, applicationId: result.id});
        setNotice({ text: 'Application submitted.', href: assessmentHref(result.id), label: 'Continue to the role assessment' });
      } else if (mutation.action === 'accept_offer') {
        setConfirmed(previous => new Set(previous).add(mutation.id));
        setNotice({ text: 'Your hire is recorded. Check your inbox for a separate employee activation invitation. If it doesn’t arrive, contact the employer’s HR team.' });
      } else {
        setNotice({ text: 'Assessment submitted.', href: applicationHref(mutation.id), label: 'Track this application' });
      }
      await load();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save this change.');
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }

  return <div className="mx-auto max-w-6xl space-y-6">
    <header className="aero-card flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Applicant workspace</p>
      <h1 className="mt-2 text-3xl font-bold">{header}</h1>
      <p className="mt-2 text-sm text-slate-700">{jobId ? 'Review the role before sharing your profile.' : section === 'assessments' ? 'Complete the role-specific assessment for each active application.' : 'See where each application stands and what you can do next.'}</p></div>
      <Link className="aero-button border" href="/applicant/opportunities">Browse opportunities</Link>
    </header>
    {loadError && <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-800"><p>{loadError}</p><button type="button" className="aero-button mt-3 border" onClick={() => void load()}>Retry</button></div>}
    {saveError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{saveError}</p>}
    {notice && <div role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-900">{notice.text}{notice.href && <Link href={notice.href} className="ml-2 font-semibold underline">{notice.label}</Link>}</div>}
    {!data && !loadError && <p role="status">Loading your workspace…</p>}
    {jobId ? role ? <section className="aero-card space-y-4">
      <h2 className="text-2xl font-bold">{role.title}</h2>
      <p className="text-slate-600">{role.company_name} · {role.location}, {role.country} · {role.employment_type}</p>
      <h3 className="font-semibold">Responsibilities</h3><p className="whitespace-pre-wrap text-sm leading-6">{role.description}</p>
      <h3 className="font-semibold">Requirements</h3><p className="whitespace-pre-wrap text-sm leading-6">{role.requirements}</p>
      {existing || justSubmitted
        ? <p className="rounded-xl bg-blue-50 p-4 text-sm">You’ve already applied. <Link href={applicationHref(existing?.id || justSubmitted!)} className="font-semibold text-blue-800 underline">Track this application</Link>.</p>
        : role.assessment_reviewed_at && role.questions.length ? <form className="space-y-4 border-t border-slate-200 pt-4" onSubmit={event => {
          event.preventDefault();
          void save({ action: 'apply', job_id: role.id, consent: true });
        }}>
          <p className="text-sm">Your saved CV, profile and general skills result will be shared with {role.company_name}. After applying, complete the role assessment. The qualifying score is {role.qualifying_score ?? 85}%.</p>
          <Link href="/applicant/profile" className="text-sm font-semibold text-blue-800 underline">Review your career profile</Link>
          <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" required/> I agree to share my profile, CV and assessments with this employer.</label>
          <button type="submit" disabled={!!busy} className="aero-button bg-blue-700 text-white">{busy ? 'Submitting…' : 'Submit application'}</button>
        </form> : <p role="status" className="rounded-xl bg-slate-100 p-4 text-sm">The employer is preparing the role assessment. Check back before the vacancy closes.</p>}
    </section> : data && <p className="aero-card">This vacancy is no longer available. {existing && <Link className="font-semibold text-blue-800 underline" href={applicationHref(existing.id)}>Track your existing application</Link>}</p> : data && <section className="space-y-4" aria-label={section === 'assessments' ? 'Assessments' : 'Applications'}>
      {section === 'overview' && <nav aria-label="Applicant shortcuts" className="grid gap-3 sm:grid-cols-3">
        <Link className="aero-card font-semibold text-blue-800" href="/applicant/applications">{applications.length} applications</Link>
        <Link className="aero-card font-semibold text-blue-800" href="/applicant/assessments">{applications.filter(assessmentPending).length} pending assessments</Link>
        <Link className="aero-card font-semibold text-blue-800" href="/applicant/interviews">Interview planner</Link>
      </nav>}
      {applicationId ? <Link href={section === 'assessments' ? '/applicant/assessments' : '/applicant/applications'} className="inline-block font-semibold text-blue-800 underline">See all {section === 'assessments' ? 'assessments' : 'applications'}</Link> : <div className="aero-card grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold" htmlFor="applicant-query">Role or employer<input id="applicant-query" type="search" className="aero-input mt-2 w-full" value={query} onChange={event => setQuery(event.target.value)}/></label>
        {section !== 'assessments' && <label className="text-sm font-semibold" htmlFor="applicant-stage">Application stage<select id="applicant-stage" className="aero-input mt-2 w-full" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All stages</option><option value="active">Active applications</option>{stages.map(stage => <option key={stage} value={stage}>{applicationStage(stage).label}</option>)}</select></label>}
      </div>}
      {!visible.length && <div className="aero-card"><h2 className="font-semibold">{applicationId ? 'Application not in this view' : query || filter !== 'all' ? 'No matching applications' : section === 'assessments' ? 'No pending or completed role assessments' : 'No applications yet'}</h2><p className="mt-2 text-sm text-slate-600">{applicationId ? 'Check your applications for the current status.' : query || filter !== 'all' ? 'Try another keyword or stage.' : section === 'assessments' ? 'A role assessment appears here after you submit an application.' : 'Find a published role to start your first application.'}</p></div>}
      {visible.map(application => <ApplicationCard key={application.id} application={application} section={section} now={now} busy={!!busy} confirmed={confirmed.has(application.id)} save={save}/>)}
    </section>}
  </div>;
}

function ApplicationCard({ application, section, now, busy, confirmed, save }: {
  application: Application; section: ApplicantSection; now: number; busy: boolean; confirmed: boolean;
  save: (mutation: Mutation) => Promise<void>;
}) {
  const stage = applicationStage(confirmed ? 'hired' : application.stage);
  const pending = assessmentPending(application);
  const liveInterview = application.interview_at && application.interview_active && eventVisible(application.interview_end_at, now);
  function submitAssessment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answers = application.questions.map((_, index) => Number(form.get('answer-' + index) ?? -1));
    if (answers.some(answer => answer < 0)) return;
    void save({ action: 'assessment', id: application.id, answers });
  }
  return <article id={'application-' + application.id} tabIndex={-1} className="aero-card scroll-mt-24">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-lg font-semibold">{application.title}</h2><p className="text-sm text-slate-600">{application.company_name}</p></div>
      <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-800">{stage.label}</span>
    </div>
    <p className="mt-3 text-xs text-slate-600">Applied <time dateTime={application.created_at}>{new Date(application.created_at).toLocaleDateString('en-GB')}</time>{application.assessment_score != null && ' · Assessment: ' + application.assessment_score + '%'}</p>
    <p className="mt-3 text-sm">{stage.next}</p>
    {pending && section !== 'assessments' && <Link href={assessmentHref(application.id)} className="aero-button mt-3 bg-blue-700 text-white">Complete assessment</Link>}
    {pending && section === 'assessments' && application.questions.length > 0 && <form key={application.id} className="mt-5 space-y-4" onSubmit={submitAssessment}>
      <p className="text-sm">Qualifying score: {application.assessment_policy?.threshold ?? 85}%. Contact support for a review or accommodation. HR makes the final decision.</p>
      {application.questions.map((question, index) => <fieldset className="rounded-xl bg-slate-50 p-4" key={index}>
        <legend className="text-sm font-semibold">{index + 1}. {question.prompt}</legend>
        {question.options.map((option, value) => <label className="mt-2 flex items-center gap-2 text-sm" key={value}><input type="radio" name={'answer-' + index} value={value} required/>{option}</label>)}
      </fieldset>)}
      <button type="submit" disabled={busy} className="aero-button bg-blue-700 text-white">Submit assessment</button>
    </form>}
    {pending && section === 'assessments' && !application.questions.length && <p className="mt-3 text-sm">This assessment isn’t available yet. <Link href="/applicant/support" className="underline">Contact support</Link> if this persists.</p>}
    {liveInterview && <div className="mt-4 rounded-xl bg-cyan-50 p-4 text-sm">
      <p className="font-semibold">Interview: <time dateTime={application.interview_at!}>{new Date(application.interview_at!).toLocaleString()}</time></p>
      {application.interview_details && <p className="mt-2 whitespace-pre-wrap">{application.interview_details}</p>}
      {application.interview_room_id && <Link className="aero-button mt-3 bg-blue-700 text-white" href={'/applicant/meet/' + application.interview_room_id}>Join interview</Link>}
    </div>}
    {!confirmed && application.stage === 'offer' && section !== 'assessments' && <form className="mt-4 space-y-3 rounded-xl bg-emerald-50 p-4" onSubmit={event => {
      event.preventDefault();
      void save({ action: 'accept_offer', id: application.id, confirm: true });
    }}>
      <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" required/> I’ve reviewed the employer’s offer and accept its terms.</label>
      <button type="submit" disabled={busy} className="aero-button bg-blue-700 text-white">{busy ? 'Saving…' : 'Accept offer'}</button>
    </form>}
    {stage.label === 'Hired' && <p className="mt-3 text-sm text-slate-600">Use the private invitation to activate your employee account. If you’ve already activated it, sign out of this applicant workspace before signing in as an employee.</p>}
    {application.feedback && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm"><strong>Employer feedback:</strong> {application.feedback}</p>}
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-semibold">Application timeline</summary>
      {application.events.length ? <ol className="mt-3 space-y-3 border-l-2 border-indigo-100 pl-4">
        {[...application.events].reverse().map((event, index) => <li className="text-sm" key={index}><strong>{applicationStage(event.stage).label}</strong> · {event.message}<time className="block text-xs text-slate-600" dateTime={event.created_at}>{new Date(event.created_at).toLocaleString('en-GB')}</time></li>)}
      </ol> : <p className="mt-3 text-sm text-slate-600">No updates recorded yet.</p>}
    </details>
  </article>;
}
