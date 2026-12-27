export type MaintenanceCategory =
  | "Fluids"
  | "Tires"
  | "Brakes"
  | "Suspension"
  | "Electrical"
  | "General Repair";

export interface MaintenanceService {
  id: string;
  number: string;
  slug: string;
  title: string;
  pricingTitle: string;
  category: MaintenanceCategory;
  priceDisplay: string;
  basePrice: number;
  priceType: "fixed" | "starting_at" | "hourly";
  priceNote: string;
  description: string;
  whenToBook: string;
  whatToExpect: string[];
  active: boolean;
  sortOrder: number;
}
