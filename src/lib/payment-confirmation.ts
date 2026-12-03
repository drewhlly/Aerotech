import type {Pool} from 'pg';
import {sendCommunication} from './communication-worker';
import {paymentConfirmationHtml} from './payment-confirmation-html';
import {EMPLOYER_PLANS,type EmployerPlan} from './subscriptions';

export async function dispatchPaymentConfirmations(pool:Pick<Pool,'query'>,reference?:string) {
  if(!process.env.RESEND_API_KEY||!process.env.INVITATION_FROM_EMAIL) return {accepted:0,retried:0,configured:false,needsReview:0};
  // Resend idempotency keys expire after 24h. Stop before an ambiguous send could duplicate.
  const flagged=await pool.query(`UPDATE payment_confirmation_outbox SET needs_review_at=NOW()
    WHERE accepted_at IS NULL AND needs_review_at IS NULL AND next_attempt_at<=NOW()
      AND (attempts>=8 OR first_attempt_at<NOW()-INTERVAL '23 hours')
      AND ($1::text IS NULL OR reference=$1)`,[reference??null]);
  let accepted=0,retried=0;
  for(let i=0;i<(reference?1:5);i++){
    const {rows:[d]}=await pool.query(`WITH due AS (
      SELECT reference FROM payment_confirmation_outbox
      WHERE accepted_at IS NULL AND needs_review_at IS NULL AND attempts<8 AND next_attempt_at<=NOW()
        AND (first_attempt_at IS NULL OR first_attempt_at>=NOW()-INTERVAL '23 hours')
        AND ($1::text IS NULL OR reference=$1)
      ORDER BY next_attempt_at,reference FOR UPDATE SKIP LOCKED LIMIT 1
    ) UPDATE payment_confirmation_outbox o SET attempts=o.attempts+1,
      first_attempt_at=COALESCE(o.first_attempt_at,NOW()),next_attempt_at=NOW()+INTERVAL '10 minutes'
      FROM due WHERE o.reference=due.reference RETURNING o.*`,[reference??null]);
    if(!d)break;
    try {
      const plan=EMPLOYER_PLANS[d.plan as EmployerPlan]?.name??d.plan;
      const amount=new Intl.NumberFormat('en-NG',{style:'currency',currency:d.currency,currencyDisplay:'code'}).format(Number(d.amount_minor)/100);
      const until=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d.paid_until));
      const body=['We received your payment and activated your Aerotech employer plan.','',
        `Plan: ${plan}`,`Amount paid: ${amount}`,`Payment reference: ${d.reference}`,
        `Access paid through: ${until} (UTC)`,'',
        'Manage your plan: https://aerotechhr.app/dashboard/employer/billing/plans',
        'Questions? Contact support@aerotechhr.app.'].join('\n');
      const id=await sendCommunication(d.recipient,'Aerotech payment confirmed',body,`aerotech-payment-${d.reference}`,undefined,paymentConfirmationHtml(plan,amount,d.reference,until));
      await pool.query('UPDATE payment_confirmation_outbox SET accepted_at=NOW(),provider_id=$2,needs_review_at=NULL WHERE reference=$1 AND accepted_at IS NULL',[d.reference,id]);
      accepted++;
    }catch{retried++;}
  }
  return {accepted,retried,configured:true,needsReview:flagged.rowCount??0};
}
