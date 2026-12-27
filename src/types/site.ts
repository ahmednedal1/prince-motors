export interface DayHours {
  day: string;
  short: string;
  open: string;
  close: string;
  closed: boolean;
  dayIndex: number;
}

export interface CinemaSceneConfig {
  id: string;
  label: string;
  kind: "photo" | "kinetic" | "montage" | "crest";
  image?: string;
  badge?: string;
  stat?: string;
  kineticTop?: string;
  kineticBottom?: string;
  vehicleSlug?: string;
}

export interface SiteSettings {
  dealershipName: string;
  legalName: string;
  tagline: string;
  phone: string;
  email: string;
  addressLine1: string;
  city: string;
  province: string;
  postalCode: string;
  mapsDirectionsUrl: string;
  mapsEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  hours: DayHours[];
  heroEyebrow: string;
  heroHeadline: string;
  heroHeadlineAccent: string;
  heroSubheadline: string;
  introVideoUrl: string;
  cinemaTitle: string;
  cinemaSubtitle: string;
  cinemaScenes: CinemaSceneConfig[];
  fseriesHeadline: string;
  fseriesSubheadline: string;
  aboutHeadline: string;
  aboutBody1: string;
  aboutBody2: string;
  ontarioHstRate: number;
  defaultApr: number;
  defaultTermMonths: number;
}

export type LeadStatus = "new" | "contacted" | "approved" | "closed";

export type LeadCategory =
  | "vehicle_inquiry"
  | "financing_application"
  | "sell_car"
  | "test_drive"
  | "service_booking"
  | "contact";

export interface AdminLead {
  id: string;
  category: LeadCategory;
  name: string;
  email: string;
  phone: string;
  summary: string;
  details: Record<string, unknown>;
  status: LeadStatus;
  internalNotes: string;
  createdAt: string;
}
