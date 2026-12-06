// Everything about the shop lives here. Edit these values, not the pages.
export const shop = {
  name: "ইসলামিয়া লাইব্রেরি",
  nameEn: "Islamia Library",
  area: "রায়েন্দা বাজার, শরণখোলা",
  address: "রায়েন্দা বাজার, শরণখোলা, বাগেরহাট",
  hours: "সকাল ৯টা – রাত ১০টা",
  // WhatsApp number in international format, digits only.
  whatsapp: "8801716480658",
  phoneDisplay: "০১৭১৬-৪৮০৬৫৮",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Rayenda+Bazar+Sarankhola+Bagerhat",
};

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${shop.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
