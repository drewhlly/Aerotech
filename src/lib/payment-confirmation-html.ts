function escape(value:string){
  return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]??c));
}
export function paymentConfirmationHtml(plan:string,amount:string,reference:string,until:string){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aerotech payment confirmation</title></head>
<body style="margin:0;background:#eef3f9;color:#101f3a;font:15px/1.55 Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent">Your Aerotech payment was verified. View your plan and payment details.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef3f9"><tr><td align="center" style="padding:22px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:#fff;border:1px solid #d8e3ef;border-radius:18px;overflow:hidden">
<tr><td style="padding:24px 26px;border-bottom:1px solid #e4ecf5"><img src="https://aerotechhr.app/brand/aerotech-logo.webp" width="142" alt="Aerotech" style="display:block;height:auto;border:0"></td></tr>
<tr><td style="padding:24px 26px 28px">
<p style="display:inline-block;margin:0 0 10px;padding:3px 9px;background:#e9f6ef;color:#17583b;font-size:11px;font-weight:bold;letter-spacing:.06em;border-radius:6px">PAYMENT SUCCESSFUL</p>
<h1 style="font-size:29px;line-height:1.15;margin:0 0 11px;letter-spacing:-.6px">Payment confirmed</h1>
<p style="margin:0 0 18px;color:#455874">We received your payment and activated your Aerotech employer plan.</p>
<table width="100%" cellspacing="0" cellpadding="0" aria-label="Payment summary" style="background:#f5f8fc;border:1px solid #e1e9f3;border-radius:12px">
<tr><th scope="row" align="left" style="padding:12px 13px 7px;color:#455874;font-size:13px;font-weight:normal">Plan</th><td align="right" style="padding:12px 13px 7px;font-weight:bold">${escape(plan)}</td></tr>
<tr><th scope="row" align="left" style="padding:7px 13px;color:#455874;font-size:13px;font-weight:normal">Amount paid</th><td align="right" style="padding:7px 13px;font-weight:bold">${escape(amount)}</td></tr>
<tr><th scope="row" align="left" style="padding:7px 13px;color:#455874;font-size:13px;font-weight:normal">Payment reference</th><td align="right" style="padding:7px 13px;font-size:12px;font-weight:bold;overflow-wrap:anywhere">${escape(reference)}</td></tr>
<tr><th scope="row" align="left" style="padding:7px 13px 12px;color:#455874;font-size:13px;font-weight:normal">Access paid through</th><td align="right" style="padding:7px 13px 12px;font-weight:bold">${escape(until)} (UTC)</td></tr>
</table>
<p style="margin:19px 0 0"><a href="https://aerotechhr.app/dashboard/employer/billing/plans" style="display:inline-block;background:#1554b1;color:#fff;padding:11px 17px;border-radius:8px;text-decoration:none;font-weight:bold">View billing details</a></p>
</td></tr>
<tr><td style="padding:19px 26px;background:#f5f8fc;border-top:1px solid #e1e9f3;color:#455874;font-size:13px">
<strong style="color:#101f3a">Aerotech Solutions</strong><br>Workforce management software<br>Need help? <a href="mailto:support@aerotechhr.app" style="color:#1554b1">support@aerotechhr.app</a>
</td></tr>
</table></td></tr></table></body></html>
`;
}
