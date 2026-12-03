import { cache } from 'react';
import type { Pool } from 'pg';
import { db } from './employer-session';
import { jobId } from './job-policy';

const openJobs = "FROM ats_jobs j JOIN employer_accounts e ON e.id=j.employer_id";
const pageSize = 12;
const wildcard = (value: string) => '%' + value.replace(/[!%_]/g, '!$&') + '%';

type JobParams = Record<string, string | undefined>;

export async function searchJobs(params: JobParams = {}) {
  let pool: Pool | undefined;
  const values: unknown[] = [];
  const where = ["j.status='published'", "j.expires_at>NOW()", "(j.deadline IS NULL OR j.deadline>NOW())"];
  const page = Math.max(1, Math.min(10000, parseInt(params.page || '1') || 1));
  const keyword = params.q?.trim().slice(0, 120);
  if (keyword) {
    for (const word of keyword.split(/\s+/).filter(Boolean)) {
      values.push(wildcard(word));
      where.push(`concat_ws(' ', j.title, e.company_name, j.location, j.country, j.employment_type) ILIKE $${values.length} ESCAPE '!'`);
    }
  }
  const place = params.location?.trim().slice(0, 120);
  if (place) {
    values.push(wildcard(place));
    where.push(`concat_ws(', ', j.location, j.country) ILIKE $${values.length} ESCAPE '!'`);
  }
  for (const [param, column] of [['type', 'j.employment_type'], ['department', 'j.department']] as const) {
    const value = params[param]?.trim().slice(0, 120);
    if (value) {
      values.push(value);
      where.push(`${column} = $${values.length}`);
    }
  }
  if (params.remote === 'true') where.push('j.remote=TRUE');
  const salary = Number(params.salary);
  if (params.salary?.trim() && Number.isFinite(salary) && salary >= 0) {
    values.push(salary, params.currency || 'NGN');
    where.push(`COALESCE(j.salary_max,j.salary_min)>=$${values.length - 1}`, `j.currency=$${values.length}`);
  }
  if (params.id) {
    values.push(jobId(params.id));
    where.push(`j.id::text=$${values.length}`);
  }
  const scope = `${openJobs} WHERE ${where.join(' AND ')}`;
  try {
    pool = db();
    const count = await pool.query(`SELECT COUNT(*)::int AS n ${scope}`, values);
    const result = await pool.query(`SELECT j.id,j.title,j.description,j.requirements,j.department,j.location,j.country,j.employment_type,j.remote,j.salary_min,j.salary_max,j.currency,j.published_at,j.expires_at,j.deadline,e.company_name,(e.email_verified_at IS NOT NULL AND e.company_verified_at IS NOT NULL) AS verified ${scope} ORDER BY j.published_at DESC,j.id LIMIT ${pageSize} OFFSET $${values.length + 1}`, [...values, (page - 1) * pageSize]);
    return { jobs: result.rows, total: count.rows[0].n, page, unavailable: false };
  } catch {
    return { jobs: [], total: 0, page, unavailable: true };
  } finally {
    await pool?.end();
  }
}

export const findPublicJob = cache(async (id: string) => (await searchJobs({ id })).jobs[0]);
