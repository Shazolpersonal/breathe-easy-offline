/**
 * Sadaqah / support details for Muhurto Breath.
 * bKash & Nagad personal numbers, same as the Dhowa-Mukto Path website.
 * The previous 2Checkout buy-link returned an empty cart when checked
 * (2026-12-11), so it is no longer used.
 */
export const BKASH_NUMBER = "01977752579";
export const NAGAD_NUMBER = "01977752579";
export const DONATION_ACCOUNT_NAME = "সজল ইসলাম";

export async function copyDonationNumber(number: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(number);
    return true;
  } catch {
    return false;
  }
}
