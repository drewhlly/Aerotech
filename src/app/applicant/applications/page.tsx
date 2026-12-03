import RecruitmentWorkspace from '@/components/recruitment-workspace';

export default async function Page({ searchParams }: { searchParams: Promise<{ application?: string | string[] }> }) {
  const { application } = await searchParams;
  return <RecruitmentWorkspace mode="applicant" applicantSection="applications" applicationId={typeof application === 'string' ? application : undefined}/>;
}
