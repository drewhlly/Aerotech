// This policy is staged behind a server-only switch. Keep disabled until launch sign-off.
export const NIGERIA_VAT_BASIS_POINTS = 750;

export function subscriptionVat(subtotalMinor: number, country: string, currency: string, enabled: boolean) {
 if (!Number.isSafeInteger(subtotalMinor) || subtotalMinor < 1 || subtotalMinor > Math.floor((Number.MAX_SAFE_INTEGER - 5000) / NIGERIA_VAT_BASIS_POINTS)) {
  throw new Error('Invalid subscription subtotal');
 }
 const vatBasisPoints = enabled && country === 'NG' && currency === 'NGN' ? NIGERIA_VAT_BASIS_POINTS : 0;
 const vatMinor = Math.floor((subtotalMinor * vatBasisPoints + 5000) / 10000);
 return { subtotalMinor, vatMinor, vatBasisPoints, totalMinor: subtotalMinor + vatMinor };
}

export function assertDisplayedSubscriptionTotal(shownMinor: unknown, totalMinor: number) {
 if (shownMinor !== totalMinor) throw new Error('The checkout total has changed. Refresh billing and review the new total before continuing.');
}
