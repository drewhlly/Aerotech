"use client";
import CollaborationWidgets from '@/components/collaboration-widgets';
import DashboardAttention from '@/components/dashboard-attention';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Users,UserPlus,BriefcaseBusiness,CalendarDays,ClipboardCheck,ArrowUpRight,Wallet,FileUp,Video,Clock3,CheckCircle2} from 'lucide-react';
import {DashboardShell} from '@/components/aerotech-ui';
import type {Application,Job} from '@/lib/ats';
type Overview={employees:{total:number;active:number};pendingRequests:number;newHires:number;payroll:null|{payroll_month:string;status:string;gross_total:string;net_total:string}};
type HiringOverview = { jobs: Job[]; applications: Application[] };

function useDashboardData<T>(url: string) {
 const [data, setData] = useState<T | null>(null);
 const [unavailable, setUnavailable] = useState(false);
 const [attempt, setAttempt] = useState(0);

 useEffect(() => {
  const controller = new AbortController();

  async function load() {
   try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error('Dashboard request failed');
    const result: T = await response.json();
    if (!controller.signal.aborted) setData(result);
   } catch {
    if (!controller.signal.aborted) setUnavailable(true);
   }
  }

  void load();
  return () => controller.abort();
 }, [url, attempt]);

 function retry() {
  setUnavailable(false);
  setAttempt(previous => previous + 1);
 }

 return { data, unavailable, retry };
}

export default function EmployerDashboard(){
 const { data, unavailable: error, retry: retryWorkforce } = useDashboardData<Overview>('/api/employer/overview');
 const { data: ats, unavailable: atsError, retry: retryHiring } = useDashboardData<HiringOverview>('/api/ats?view=employer');

 function retry() {
  if (error) retryWorkforce();
  if (atsError) retryHiring();
 }
 const actions=[{label:'Recruitment',detail:'Vacancies, CVs & hiring pipeline',href:'/dashboard/employer/recruitment',icon:BriefcaseBusiness},{label:'Add employee',detail:'Create a profile with another email',href:'/dashboard/employer/employees/new',icon:UserPlus},{label:'People directory',detail:'Employee details & invitations',href:'/dashboard/employer/employees',icon:Users},{label:'Import employees',detail:'Bring your team in with a CSV',href:'/dashboard/employer/employees/import',icon:FileUp},{label:'Attendance',detail:'Shifts, clock-ins & verification',href:'/dashboard/employer/hr/attendance',icon:Clock3},{label:'Leave & requests',detail:'Review and approve requests',href:'/dashboard/employer/requests',icon:CheckCircle2},{label:'Payroll',detail:'Prepare runs and approvals',href:'/dashboard/employer/payroll',icon:Wallet},{label:'Onboarding',detail:'Get new starters ready',href:'/dashboard/employer/onboarding',icon:ClipboardCheck},{label:'Aerotech Meet',detail:'Connect with your team',href:'/dashboard/employer/meet',icon:Video}];
 return <DashboardShell title="People & talent"><div className="space-y-6"><section className="aero-hero"><div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-200">Your people. Your progress.</p><h1 className="mt-3 text-3xl font-bold sm:text-4xl">A great team starts here.</h1><p className="mt-3 text-sm leading-6 text-slate-300">Bring hiring, people and everyday HR together. Here’s what needs your attention.</p></div><div className="mt-6 flex flex-wrap gap-3"><Link href="/dashboard/employer/recruitment/jobs/new" className="aero-button bg-white text-indigo-900"><PlusIcon/>Create a job</Link><Link href="/dashboard/employer/employees/new" className="aero-button border border-white/30 text-white"><UserPlus size={17}/>Add employee</Link></div></section>
 {(error||atsError)&&<div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-slate-900"><p role="alert" className="font-semibold">Some dashboard information is unavailable.</p><p className="mt-1">Unavailable figures are not zero. Retry to refresh your workforce and hiring overview.</p><button type="button" onClick={retry} className="aero-button mt-3 border bg-white focus-visible:outline-2 focus-visible:outline-blue-700">Retry dashboard</button></div>}
 {!data&&!error&&<p role="status" className="text-sm text-slate-600">Loading workforce overview…</p>}
 <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[{label:'Total employees',href:'/dashboard/employer/employees',value:data?.employees.total,icon:Users,color:'bg-indigo-50 text-indigo-600'},{label:'Active employees',href:'/dashboard/employer/employees',value:data?.employees.active,icon:CheckCircle2,color:'bg-emerald-50 text-emerald-600'},{label:'New hires this month',href:'/dashboard/employer/onboarding',value:data?.newHires,icon:UserPlus,color:'bg-cyan-50 text-cyan-700'},{label:'Pending requests',href:'/dashboard/employer/requests',value:data?.pendingRequests,icon:ClipboardCheck,color:'bg-amber-50 text-amber-700'}].map(s=><Link href={s.href} key={s.label} className="aero-card hover:border-indigo-300 focus-visible:outline-2 focus-visible:outline-blue-700"><span className={'inline-flex rounded-xl p-2.5 '+s.color}><s.icon size={20}/></span><p className="mt-4 text-xs text-slate-500">{s.label}</p><p className="mt-1 text-3xl font-bold">{s.value??'—'}</p><span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">View details <ArrowUpRight size={14} aria-hidden/></span></Link>)}</div>
 <section className="aero-card"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Talent at a glance</p><h2 className="mt-1 text-xl font-bold">Your hiring pipeline</h2></div><Link className="aero-button bg-indigo-50 text-indigo-700" href="/dashboard/employer/recruitment">Open recruitment <ArrowUpRight size={16}/></Link></div>{!ats&&!atsError&&<p role="status" className="mt-3 text-sm text-slate-600">Loading hiring pipeline…</p>}{atsError&&<p className="mt-3 text-sm text-slate-600">Hiring figures are currently unavailable.</p>}<div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:'Open vacancies',value:ats?.jobs.filter(j=>j.status==='published').length,icon:BriefcaseBusiness},{label:'Applications',value:ats?.applications.length,icon:Users},{label:'Pending assessment',value:ats?.applications.filter(a=>a.stage==='assessment'&&a.assessment_score===null).length,icon:ClipboardCheck},{label:'Interviews',value:ats?.applications.filter(a=>a.stage==='interview').length,icon:CalendarDays}].map(s=><Link href="/dashboard/employer/recruitment" key={s.label} className="rounded-2xl bg-slate-50 p-4 focus-visible:outline-2 focus-visible:outline-blue-700"><s.icon size={18} className="text-indigo-500"/><p className="mt-3 text-2xl font-bold">{s.value??'—'}</p><p className="mt-1 text-xs text-slate-500">{s.label}</p></Link>)}</div></section>
 <DashboardAttention role="employer"/><CollaborationWidgets/><section><h2 className="mb-4 text-lg font-bold">Your workspace</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{actions.map(a=><Link key={a.href} href={a.href} className="aero-card group flex items-center gap-4 transition-transform hover:-translate-y-0.5 hover:border-indigo-300"><span className="shrink-0 rounded-xl bg-indigo-50 p-3 text-indigo-600"><a.icon size={21}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold">{a.label}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{a.detail}</span></span><ArrowUpRight className="shrink-0 text-slate-400" size={17}/></Link>)}</div></section>
 <section className="aero-card"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">Latest payroll</h2><Link href="/dashboard/employer/payroll" className="aero-button border text-indigo-700 focus-visible:outline-2 focus-visible:outline-blue-700">Review payroll <ArrowUpRight size={16} aria-hidden/></Link></div>{data?.payroll?<div className="mt-4 flex flex-wrap gap-6 text-sm"><p><span className="block text-xs text-slate-500">Period</span>{String(data.payroll.payroll_month).slice(0,7)}</p><p><span className="block text-xs text-slate-500">Status</span>{data.payroll.status.replaceAll('_',' ')}</p><p><span className="block text-xs text-slate-500">Gross / net (NGN)</span>{Number(data.payroll.gross_total).toLocaleString()} / {Number(data.payroll.net_total).toLocaleString()}</p></div>:<p className="mt-3 text-sm text-slate-500">{error?'Payroll overview unavailable.':data?'No payroll runs recorded yet.':'Loading payroll overview…'}</p>}</section></div></DashboardShell>
}
function PlusIcon(){return <BriefcaseBusiness size={17}/>}
