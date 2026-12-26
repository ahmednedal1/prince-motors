export type BodyStyle =
  | "SUV / Crossover"
  | "Sedan"
  | "Coupe"
  | "Truck"
  | "Minivan / Van";

export type Model3DStyle = "suv" | "sedan" | "coupe" | "truck" | "van";

export interface VehicleFeatures {
  Mechanical: string[];
  Safety: string[];
  Interior: string[];
  Exterior: string[];
  "Power Options": string[];
  "Media / Nav / Comm": string[];
  Seating: string[];
  Windows: string[];
  Comfort: string[];
  Convenience: string[];
  Powertrain: string[];
  "Additional Features": string[];
}

export interface Vehicle {
  id: string;
  slug: string;
  stockNumber: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: BodyStyle;
  price: number;
  originalPrice: number | null;
  mileage: number;
  exteriorColor: string;
  exteriorHex: string;
  interiorColor: string;
  transmission: string;
  drivetrain: string;
  engine: string;
  fuelType: string;
  doors: string;
  cylinders: string;
  featured: boolean;
  status: "available" | "pending" | "sold";
  carfaxClean: boolean;
  carfaxUrl: string;
  oneOwner: boolean;
  noAccidents: boolean;
  badges: string[];
  images: string[];
  description: string;
  features: VehicleFeatures;
  model3dStyle: Model3DStyle;
  createdAt: string;
}

export interface Review {
  id: string;
  authorName: string;
  city: string;
  vehiclePurchased: string;
  rating: number;
  quote: string;
  source: string;
}

export interface PaymentCalculationInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInOwed: number;
  salesTaxRate: number; // default 13 (Ontario HST)
  interestRate: number; // APR %
  termMonths: number; // 12 - 96
  frequency: "weekly" | "biweekly" | "monthly";
}

export interface PaymentCalculationResult {
  paymentAmount: number;
  taxableAmount: number;
  salesTax: number;
  principalFinanced: number;
  totalInterest: number;
  totalCost: number;
  numberOfPayments: number;
  frequencyLabel: string;
}
