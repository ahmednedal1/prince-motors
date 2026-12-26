import { DEALERSHIP } from "@/lib/dealership";
import type { CinemaSceneConfig, SiteSettings } from "@/types/site";

export const DEFAULT_CINEMA_SCENES: CinemaSceneConfig[] = [
  {
    id: "raptor-opener",
    label: "F-150 Raptor",
    kind: "photo",
    image: "/images/vehicles/ford-f150-raptor.jpg",
    badge: "2024 FORD F-150® RAPTOR • SHOWROOM EDITION",
    stat: "450 HP • FOX™ LIVE VALVE • 4X4 SUPERCREW",
    vehicleSlug: "2024-ford-f-150-raptor-4x4-supercrew",
  },
  {
    id: "kinetic-will",
    label: "Prince Crown",
    kind: "kinetic",
    kineticTop: "WHERE THERE'S A WILL",
    kineticBottom: "THERE'S F-SERIES®",
  },
  {
    id: "super-duty",
    label: "Super Duty",
    kind: "photo",
    image: "/images/vehicles/ford-super-duty.jpg",
    badge: "2026 FORD SUPER DUTY® KING RANCH • 6.7L POWER STROKE",
    stat: "40,000 LBS MAX TOWING • 1,200 LB-FT TORQUE",
    vehicleSlug: "2024-ford-f-250-super-duty-king-ranch-diesel",
  },
  {
    id: "lightning-award",
    label: "Lightning & Heritage",
    kind: "photo",
    image: "/images/vehicles/ford-f150-lightning.jpg",
    badge: "PRINCE MOTORS • MISSISSAUGA'S #1 CURATED SHOWROOM",
    stat: "580 HP DUAL MOTOR • 775 LB-FT • ZERO EMISSIONS",
    vehicleSlug: "2024-ford-f-150-lightning-platinum-awd",
  },
  {
    id: "luxury-fleet",
    label: "Flagship Fleet",
    kind: "montage",
    badge: "PLUS CURATED EUROPEAN & EXECUTIVE ARRIVALS",
  },
  {
    id: "prince-crest",
    label: "Prince Motors",
    kind: "crest",
    image: "/images/showroom/dealership-exterior.jpg",
    badge: "700 BURNHAMTHORPE RD W • MISSISSAUGA, ON",
    stat: "10,000+ GTA DRIVERS SERVED • 150-POINT CERTIFIED",
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  dealershipName: DEALERSHIP.name,
  legalName: DEALERSHIP.legalName,
  tagline: DEALERSHIP.tagline,
  phone: DEALERSHIP.phone,
  email: DEALERSHIP.email,
  addressLine1: DEALERSHIP.addressLine1,
  city: DEALERSHIP.city,
  province: DEALERSHIP.province,
  postalCode: DEALERSHIP.postalCode,
  mapsDirectionsUrl: DEALERSHIP.mapsDirectionsUrl,
  mapsEmbedUrl: DEALERSHIP.mapsEmbedUrl,
  instagramUrl: DEALERSHIP.social.instagram,
  facebookUrl: DEALERSHIP.social.facebook,
  hours: DEALERSHIP.hours.map((h) => ({ ...h })),
  heroEyebrow: "Mississauga Used & Luxury Car Dealership",
  heroHeadline: "Buy or sell your next vehicle —",
  heroHeadlineAccent: "online or in person.",
  heroSubheadline:
    "Located in the heart of Mississauga, Prince Motors has proudly served over 10,000 GTA clients with inspected luxury & everyday vehicles.",
  introVideoUrl: "",
  cinemaTitle: "The Ford F-Series® & Prince Collection",
  cinemaSubtitle:
    "Commanding F-150® Raptor, Super Duty® Diesel, and Lightning Platinum trucks alongside Mississauga's finest inspected luxury fleet.",
  cinemaScenes: DEFAULT_CINEMA_SCENES,
  fseriesHeadline: "These trucks go to work — and arrive in royal style.",
  fseriesSubheadline:
    "Inspired by the iconic Ford F-Series® heritage: explore F-150®, Raptor, Lightning Electric, and Super Duty® diesel trucks right here in Mississauga.",
  aboutHeadline:
    "Mississauga's family-friendly luxury dealership, where buying a car is quick, easy, and effortless.",
  aboutBody1:
    "At Prince Motors, we combine boutique showroom hospitality with transparent market pricing. Every vehicle is hand-selected, 150-point inspected, and paired with clear CARFAX documentation so you can buy with complete peace of mind.",
  aboutBody2:
    "Whether you are upgrading into a flagship Ford F-Series or European SUV, or applying for flexible Ontario financing, our specialists work respectfully around your monthly goals.",
  ontarioHstRate: DEALERSHIP.ontarioHstRate,
  defaultApr: DEALERSHIP.defaultApr,
  defaultTermMonths: DEALERSHIP.defaultTermMonths,
};
