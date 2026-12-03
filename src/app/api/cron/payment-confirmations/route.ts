import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {db} from '@/lib/employer-session';
import {dispatchPaymentConfirmations} from '@/lib/payment-confirmation';
export const runtime='nodejs';
export const maxDuration=60;
export async function GET(req:Request){
  const expected=Buffer.from(process.env.CRON_SECRET||'');
  const supplied=Buffer.from(req.headers.get('authorization')?.replace(/^Bearer /,'')||'');
  if(!expected.length||expected.length!==supplied.length||!timingSafeEqual(expected,supplied))return NextResponse.json({error:'Unauthorized'},{status:401});
  const pool=db();
  try{
    const result=await dispatchPaymentConfirmations(pool);
    return NextResponse.json(result,{status:result.configured&&!result.needsReview?200:503});
  }catch{return NextResponse.json({error:'Payment confirmation scheduler failed'},{status:503});}
  finally{await pool.end();}
}
