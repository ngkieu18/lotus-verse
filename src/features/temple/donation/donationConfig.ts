/** Add only the exact image path or payment URL supplied by the owner.
 * For an image, place the original file in public/ and use its /assets/... path.
 * A payment URL is opened as supplied; it is never converted into a generated QR.
 */
export const donationConfig: { qrImageUrl: string | null; paymentUrl: string | null } = {
  qrImageUrl: null,
  paymentUrl: null,
};

export function isAllowedDonationUrl(value: string | null, image = false): value is string {
  if (!value || value !== value.trim()) return false;
  if (image && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}
