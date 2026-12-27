import type {
  PaymentCalculationInput,
  PaymentCalculationResult,
} from "@/types/vehicle";

export const DEALERSHIP = {
  name: "Prince Motors",
  legalName: "Prince Motors Inc.",
  tagline: "Mississauga's Premier Pre-Owned & Luxury Automotive Showroom",
  phone: "905-279-9990",
  phoneHref: "tel:905-279-9990",
  whatsappNumber: "15197290992",
  whatsappDisplay: "+1 (519) 729-0992",
  whatsappBaseUrl: "https://wa.me/15197290992",
  email: "concierge@princemotors.ca",
  emailHref: "mailto:concierge@princemotors.ca",
  addressLine1: "700 Burnhamthorpe Rd W, Unit 2",
  city: "Mississauga",
  province: "ON",
  postalCode: "L5C 2R9",
  fullAddress: "700 Burnhamthorpe Rd W, Unit 2, Mississauga, ON L5C 2R9",
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=700+Burnhamthorpe+Rd+W+Unit+2+Mississauga+ON+L5C+2R9",
  mapsEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=-79.6710%2C43.5625%2C-79.6390%2C43.5835&layer=mapnik&marker=43.5731%2C-79.6549",
  social: {
    instagram: "https://instagram.com/princemotorsgta",
    facebook: "https://facebook.com/princemotorsgta",
  },
  hours: [
    { day: "Monday", short: "Mon", open: "10:00 AM", close: "7:30 PM", closed: false, dayIndex: 1 },
    { day: "Tuesday", short: "Tue", open: "10:00 AM", close: "7:30 PM", closed: false, dayIndex: 2 },
    { day: "Wednesday", short: "Wed", open: "10:00 AM", close: "7:30 PM", closed: false, dayIndex: 3 },
    { day: "Thursday", short: "Thu", open: "10:00 AM", close: "7:30 PM", closed: false, dayIndex: 4 },
    { day: "Friday", short: "Fri", open: "10:00 AM", close: "6:30 PM", closed: false, dayIndex: 5 },
    { day: "Saturday", short: "Sat", open: "10:00 AM", close: "6:30 PM", closed: false, dayIndex: 6 },
    { day: "Sunday", short: "Sun", open: "", close: "", closed: true, dayIndex: 0 },
  ],
  gtaCitiesPrimary: [
    { name: "Mississauga", slug: "mississauga" },
    { name: "Brampton", slug: "brampton" },
    { name: "Oakville", slug: "oakville" },
    { name: "Etobicoke", slug: "etobicoke" },
    { name: "Toronto", slug: "toronto" },
    { name: "Vaughan", slug: "vaughan" },
    { name: "Milton", slug: "milton" },
  ],
  gtaCitiesNearYou: [
    { name: "Mississauga", slug: "mississauga" },
    { name: "Brampton", slug: "brampton" },
    { name: "Oakville", slug: "oakville" },
    { name: "Milton", slug: "milton" },
    { name: "Georgetown", slug: "georgetown" },
    { name: "Caledon", slug: "caledon" },
    { name: "Burlington", slug: "burlington" },
    { name: "Hamilton", slug: "hamilton" },
    { name: "Guelph", slug: "guelph" },
  ],
  gtaCitiesExtended: [
    { name: "Etobicoke", slug: "etobicoke" },
    { name: "Toronto", slug: "toronto" },
    { name: "North York", slug: "north-york" },
    { name: "Scarborough", slug: "scarborough" },
    { name: "Vaughan", slug: "vaughan" },
    { name: "Markham", slug: "markham" },
    { name: "Richmond Hill", slug: "richmond-hill" },
  ],
  ontarioHstRate: 13,
  defaultApr: 7.99,
  defaultTermMonths: 84,
} as const;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-CA").format(Math.round(value));
}

export function buildWhatsAppUrl(message?: string): string {
  if (!message || !message.trim()) {
    return DEALERSHIP.whatsappBaseUrl;
  }
  return `${DEALERSHIP.whatsappBaseUrl}?text=${encodeURIComponent(message.trim())}`;
}

export function calculateFinancingPayment(
  input: PaymentCalculationInput
): PaymentCalculationResult {
  const {
    vehiclePrice,
    downPayment,
    tradeInValue,
    tradeInOwed,
    salesTaxRate,
    interestRate,
    termMonths,
    frequency,
  } = input;

  // In Ontario, HST applies to (vehicle price - trade-in credit)
  const taxableAmount = Math.max(0, vehiclePrice - Math.max(0, tradeInValue));
  const salesTax = taxableAmount * (Math.max(0, salesTaxRate) / 100);
  const principalFinanced = Math.max(
    0,
    taxableAmount + salesTax + Math.max(0, tradeInOwed) - Math.max(0, downPayment)
  );

  const periodsPerYear =
    frequency === "weekly" ? 52 : frequency === "biweekly" ? 26 : 12;
  const years = Math.max(1, termMonths) / 12;
  const numberOfPayments = Math.max(1, Math.round(years * periodsPerYear));
  const ratePerPeriod = Math.max(0, interestRate) / 100 / periodsPerYear;

  let paymentAmount = 0;
  if (principalFinanced <= 0) {
    paymentAmount = 0;
  } else if (ratePerPeriod === 0) {
    paymentAmount = principalFinanced / numberOfPayments;
  } else {
    const factor = Math.pow(1 + ratePerPeriod, numberOfPayments);
    paymentAmount = (principalFinanced * (ratePerPeriod * factor)) / (factor - 1);
  }

  const totalCost = paymentAmount * numberOfPayments;
  const totalInterest = Math.max(0, totalCost - principalFinanced);

  const frequencyLabel =
    frequency === "weekly"
      ? "Weekly"
      : frequency === "biweekly"
        ? "Bi-Weekly"
        : "Monthly";

  return {
    paymentAmount: Math.round(paymentAmount),
    taxableAmount: Math.round(taxableAmount),
    salesTax: Math.round(salesTax),
    principalFinanced: Math.round(principalFinanced),
    totalInterest: Math.round(totalInterest),
    totalCost: Math.round(totalCost),
    numberOfPayments,
    frequencyLabel,
  };
}

export function estimateBiWeeklyPayment(price: number): number {
  const res = calculateFinancingPayment({
    vehiclePrice: price,
    downPayment: 0,
    tradeInValue: 0,
    tradeInOwed: 0,
    salesTaxRate: DEALERSHIP.ontarioHstRate,
    interestRate: DEALERSHIP.defaultApr,
    termMonths: 84,
    frequency: "biweekly",
  });
  return res.paymentAmount;
}
