import JobCatalogue from '@/components/job-catalogue';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('Careers', 'Browse published jobs and apply for free.', '/applicant/opportunities', false);
export const dynamic = 'force-dynamic';

export default async function Opportunities({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <section className="mx-auto max-w-7xl px-5 py-8"><JobCatalogue base="/applicant/opportunities" params={await searchParams}/></section>;
}
