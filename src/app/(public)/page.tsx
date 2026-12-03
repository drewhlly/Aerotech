import Image from 'next/image';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import LandingShowcase from '@/components/landing-showcase';
import CareerSearch from '@/components/career-search';
import CookieNotice from '@/components/cookie-notice';
import {Button,Card,Carousel,Container,SectionHeader} from '@/components/marketing-ui';
import {insights} from '@/lib/insights';
import {pageMetadata} from '@/lib/seo';
import {organisationSchema} from '@/lib/organisation';
import {WALKTHROUGH_URL} from '@/lib/customer-enquiry';
export const metadata=pageMetadata('Home','Manage hiring, employee records, attendance and payroll approvals in one workforce platform. Explore Aerotech for employers, employees and applicants.','/');
const features=[
 {eyebrow:'Recruitment',title:'See where each applicant stands.',text:'Post a vacancy and follow each applicant through assessments, interviews, and offers. See who’s waiting for a decision and who needs an update.',cta:'See recruitment tools',href:'/solutions',image:'/brand/feature-hiring.svg',alt:'Original illustration of Aerotech recruitment cards and workflow'},
 {eyebrow:'Employee access',title:'Let employees check their own records.',text:'Invited employees can check attendance, request leave, and find their payslips and documents without asking HR for a copy.',cta:'Go to employee sign-in',href:'/auth/login?role=employee',image:'/brand/feature-workday.svg',alt:'Original illustration of Aerotech workforce dashboard'},
];
const artwork=['/brand/feature-hiring.svg','/brand/feature-workday.svg','/brand/hero-pattern.svg','/brand/feature-hiring.svg'];
export default function Home(){return <main className="aerotech-home bg-white text-slate-900">
 <CookieNotice/>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(organisationSchema).replace(/</g,'\\u003c')}}/>
 <LandingShowcase/>
 <section className="border-b border-slate-200 bg-[#0b2149] py-8 text-white" aria-labelledby="employer-walkthrough">
  <Container className="flex flex-wrap items-center justify-between gap-5">
   <div><h2 id="employer-walkthrough" className="text-xl font-bold">See Aerotech with your HR team</h2><p className="mt-2 text-sm leading-6 text-blue-100">Tell us what you’d like to see. We’ll use sample data, so you don’t need to create an account or share employee records.</p></div>
   <Link href={WALKTHROUGH_URL} className="aero-button bg-white text-[#0b2149] hover:bg-blue-50">Request an employer walkthrough <ArrowRight size={17} aria-hidden="true"/></Link>
  </Container>
 </section>
 <CareerSearch/>
 <section id="choose-your-path" className="scroll-mt-28"><Container className="pt-12 md:pt-16">
  <SectionHeader eyebrow="What Aerotech does" title="From posting a job to managing your team." description="See how a hire moves from application to onboarding, and what your team can do after they start."/>
  {features.map((f,i)=><div key={f.title} className="marketing-feature">
   <div className={i%2?'order-1 lg:order-2':'order-1'}><div className="marketing-section-heading"><p className="marketing-eyebrow">{f.eyebrow}</p><h2>{f.title}</h2><p className="marketing-description">{f.text}</p></div><Button href={f.href} variant="ghost" className="mt-8">{f.cta}</Button></div>
   <div className={'marketing-feature-media '+(i%2?'order-2 lg:order-1':'order-2')}><Image src={f.image} alt={f.alt} width={640} height={440} unoptimized className="block h-auto w-full" sizes="(max-width: 1023px) 100vw, 50vw"/></div>
  </div>)}
 </Container></section>
 <section className="py-12 md:py-16"><Container><div className="flex flex-wrap items-end justify-between gap-5"><SectionHeader eyebrow="Aerotech insights" title="Practical guides for HR teams." description="Read about interviewing, keeping attendance records, and giving employees access to what they need."/><Link href="/insights" className="inline-flex min-h-11 items-center gap-2 font-semibold text-blue-800">View all insights <ArrowRight size={17} aria-hidden/></Link></div>
 <div className="marketing-insights mt-10">{insights.map((article,i)=><Card key={article.slug}><Link href={'/insights/'+article.slug} className="block overflow-hidden rounded-xl border border-slate-100"><Image src={artwork[i]} alt={'Aerotech illustration for '+article.category} width={640} height={440} unoptimized className="aspect-[3/2] w-full object-cover" sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"/></Link><p className="marketing-eyebrow mt-6">{article.category}</p><h3 className="mt-3 text-xl font-bold leading-snug text-slate-900">{article.title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{article.excerpt}</p><Link href={'/insights/'+article.slug} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-blue-800">Read more <ArrowRight size={16} aria-hidden/></Link></Card>)}</div>
 </Container></section>
 <section className="pb-12 md:pb-16"><Container><Carousel slides={[{quote:'When someone applies, HR should be able to see their application, assessment, and interview notes without switching tools.',attribution:'Recruitment'},{quote:'Employees can check their leave balance and requests. Employers still decide whether to approve time off.',attribution:'Employee access'},{quote:'Aerotech helps organise the information. Your team still makes hiring decisions and approves payroll.',attribution:'Employer decisions'}]}/></Container></section>
 <section className="border-t border-slate-200 bg-white py-14" aria-labelledby="customer-trust">
  <Container>
   <p className="marketing-eyebrow">Privacy and support</p>
   <h2 id="customer-trust" className="mt-3 text-3xl font-bold tracking-tight">Who can access your information?</h2>
   <div className="mt-7 grid gap-5 md:grid-cols-3">
    <Card><h3 className="font-bold">Your data</h3><p className="mt-2 text-sm leading-6 text-slate-600">See what Aerotech collects, how we use it, and what choices you have.</p><Link href="/privacy" className="mt-4 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Read the privacy policy</Link></Card>
    <Card><h3 className="font-bold">Workspace access</h3><p className="mt-2 text-sm leading-6 text-slate-600">Employers invite employees to join their workspace. Ask us about access or security before you set up your organisation.</p><Link href="/contact?subject=product#enquiry" className="mt-4 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Ask about workspace access</Link></Card>
    <Card><h3 className="font-bold">Get help</h3><p className="mt-2 text-sm leading-6 text-slate-600">Look up an answer in the help centre or sign in to open a private support ticket.</p><Link href="/support" className="mt-4 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Visit the help centre</Link></Card>
   </div>
  </Container>
 </section>
 <section className="bg-slate-50 py-20"><Container><div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]"><div><p className="marketing-eyebrow">Get started</p><h2 className="mt-4 text-4xl font-bold leading-tight text-slate-900">Looking for a job or setting up your HR team?</h2><p className="mt-5 max-w-xl text-base leading-8 text-slate-600">Job seekers and invited employees use Aerotech for free. Employers choose a company plan.</p></div><div className="flex flex-wrap gap-4 lg:justify-end"><Button href="/careers">Find jobs</Button><Button href={WALKTHROUGH_URL} variant="ghost">Request a walkthrough</Button><Link href="/auth/signup/employer" className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline underline-offset-4">Create an employer account</Link><Link href="/solutions" className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline underline-offset-4">Explore solutions</Link></div></div></Container></section>
 </main>}
