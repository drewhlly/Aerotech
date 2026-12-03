import {EMPLOYER_PLANS, type EmployerPlan} from '@/lib/subscriptions';
import {planRanks} from '@/lib/plan-access';

const plans = Object.entries(EMPLOYER_PLANS) as [EmployerPlan, (typeof EMPLOYER_PLANS)[EmployerPlan]][];
const features = plans.flatMap(([minimum, plan]) => plan.features
  .filter(feature => !feature.startsWith('Everything in '))
  .map(feature => ({minimum, feature})));

export default function PlanComparison() {
  return <details className="aero-card group mt-8">
    <summary className="cursor-pointer text-base font-bold text-slate-950 sm:text-lg">Compare what’s included in each plan</summary>
    <table className="mt-5 w-full table-fixed text-left text-xs sm:text-sm">
      <caption className="sr-only">Employer plan features and employee capacity</caption>
      <thead><tr className="border-b border-slate-200">
        <th scope="col" className="w-[40%] py-3 pr-2">Capability</th>
        {plans.map(([id, plan]) => <th scope="col" key={id} className="break-words px-0.5 py-3 text-center">{plan.name}</th>)}
      </tr></thead>
      <tbody>
        <tr className="border-b border-slate-100">
          <th scope="row" className="py-2 pr-2 font-semibold">Employees included in entry plan</th>
          {plans.map(([id,plan]) => <td key={id} className="py-2 text-center tabular-nums">{plan.includedEmployees}</td>)}
        </tr>
        {features.map(({minimum, feature}) => <tr key={feature} className="border-b border-slate-100 last:border-b-0">
          <th scope="row" className="break-words py-2 pr-2 font-medium">{feature}</th>
          {plans.map(([id]) => {
            const included = planRanks[id] >= planRanks[minimum];
            return <td key={id} className="py-2 text-center"><span aria-hidden="true">{included ? '✓' : '−'}</span><span className="sr-only">{included ? minimum === 'enterprise' ? 'By agreement' : 'Included' : 'Not included'}</span></td>;
          })}
        </tr>)}
      </tbody>
    </table>
    <p className="mt-4 text-xs leading-5 text-slate-600">Enterprise scope and additional capacity are confirmed in your quote.</p>
  </details>;
}
