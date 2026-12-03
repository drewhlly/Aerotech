import type { Application } from './ats';

export type ApplicantSection = 'overview' | 'applications' | 'assessments';

const stages: Record<string, { label: string; next: string }> = {
  applied: { label: 'Applied', next: 'The employer has your application. Check this page for updates.' },
  screening: { label: 'In review', next: 'The employer is reviewing your application.' },
  shortlisted: { label: 'Shortlisted', next: 'Look out for an interview invitation or an update from the employer.' },
  assessment: { label: 'Assessment', next: 'Complete the role assessment to move your application forward.' },
  interview: { label: 'Interview', next: 'Check the interview details below or open your interview planner.' },
  offer: { label: 'Offer received', next: 'Review the terms with the employer before you accept.' },
  hired: { label: 'Hired', next: 'Check your inbox for a separate employee activation invitation. Contact the employer’s HR team if it hasn’t arrived.' },
  rejected: { label: 'Not selected', next: 'This application is closed. Check the employer’s feedback where provided.' },
};

export function applicationStage(stage: string) {
  return stages[stage] || { label: 'In progress', next: 'Check the timeline for updates.' };
}

export function assessmentPending(application: Pick<Application, 'stage' | 'assessment_score'>) {
  return application.stage === 'assessment' && application.assessment_score == null;
}

type Filterable = Pick<Application, 'id' | 'title' | 'company_name' | 'stage' | 'assessment_score'>;
export function applicantMatches(application: Filterable, { section, filter, query, applicationId }: {
  section: ApplicantSection; filter: string; query: string; applicationId?: string;
}) {
  if (applicationId && application.id !== applicationId) return false;
  if (section === 'assessments' && !assessmentPending(application) && application.assessment_score == null) return false;
  if (filter === 'active' && ['hired', 'rejected'].includes(application.stage)) return false;
  if (filter !== 'all' && filter !== 'active' && application.stage !== filter) return false;
  const text = (application.title + ' ' + application.company_name).toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(word => text.includes(word));
}
