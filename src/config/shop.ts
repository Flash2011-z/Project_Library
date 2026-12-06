// Everything about the shop lives here. Edit these values, not the pages.
export const shop = {
  name: "ইসলামিয়া লাইব্রেরি",
  nameEn: "Islamia Library",
  // TODO: fill in the real details.
  area: "[উপজেলা] সদর",
  address: "[দোকানের ঠিকানা], [উপজেলা] সদর, [জেলা]",
  hours: "প্রতিদিন সকাল ৯টা – রাত ৯টা",
  // WhatsApp number in international format, digits only (8801XXXXXXXXX).
  whatsapp: "8801000000000",
  phoneDisplay: "০১XXX-XXXXXX",
  mapUrl: "https://maps.google.com/?q=Islamia+Library",
};

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${shop.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
