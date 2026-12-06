const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Converts Latin digits to Bangla digits: 1450 -> ১৪৫০ */
export function toBn(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Formats a price in taka with Bangla digits and commas: 1450 -> ৳১,৪৫০ */
export function taka(amount: number): string {
  return "৳" + toBn(amount.toLocaleString("en-IN"));
}

/** Reads a whole number typed with Bangla or Latin digits. Returns 0 if empty. */
export function parseAmount(input: string): number {
  const latin = input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d))).replace(/[^\d]/g, "");
  return latin ? parseInt(latin, 10) : 0;
}
