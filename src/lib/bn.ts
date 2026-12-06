const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Converts Latin digits to Bangla digits: 1450 -> ১৪৫০ */
export function toBn(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Formats a price in taka with Bangla digits and commas: 1450 -> ৳১,৪৫০ */
export function taka(amount: number): string {
  return "৳" + toBn(amount.toLocaleString("en-IN"));
}
