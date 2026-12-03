# Aerotech payment confirmation release checklist

The branded transactional email is separate from Paystack's receipt and is not a
VAT invoice. Send to the plan's employer billing email after verified live
activation. Do not backfill existing payments. Do not send for failed, pending,
foreign-tenant, or test-mode payments. Keep payment activation independent of
provider delivery once its email has been queued.

Release order:
1. Confirm the production checkout still matches the tested candidate. Check
   verified Resend sender, CRON_SECRET, and support for a ten-minute Vercel
   schedule. If that schedule is unavailable, provision an authorized equivalent
   scheduler before merging. Never expose secrets or change Paystack preferences
   without a verified dashboard and authorization.
2. Apply the additive 049 migration before deploying code that writes to the
   outbox. Test the migration in the normal pre-production workflow first. The
   old application can run with the new table.
3. Verify rendered copy and actual delivery only to a designated Aerotech
   internal inbox first. No external test emails or live charge without
   authorization. Verify Paystack's own customer receipt preference separately.
4. For the first authorized live subscription, check the correct recipient,
   reference, plan, amount, paid-through date, provider acceptance and actual
   inbox delivery. A provider acknowledgement is not proof of delivery.
5. Monitor due rows and rows marked for review. Resolve ambiguous deliveries
   in Resend before manually retrying to avoid duplicates. Failed or bounced
   addresses need a human follow-up. Do not promise guaranteed inbox delivery.
