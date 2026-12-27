import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { SEED_REVIEWS, SEED_VEHICLES } from "@/lib/data/vehicles";
import { SEED_MAINTENANCE_SERVICES } from "@/lib/data/maintenance";
import {
  DEFAULT_CINEMA_SCENES,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/site-defaults";
import type { Review, Vehicle } from "@/types/vehicle";
import type { MaintenanceService } from "@/types/maintenance";
import type {
  AdminLead,
  LeadCategory,
  LeadStatus,
  SiteSettings,
} from "@/types/site";

export { DEFAULT_CINEMA_SCENES, DEFAULT_SITE_SETTINGS };

export interface LocalStoreData {
  vehicles: Vehicle[];
  reviews: (Review & { published?: boolean })[];
  settings: SiteSettings;
  leads: AdminLead[];
  maintenanceServices: MaintenanceService[];
}

const STORE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "prince-motors-data")
  : path.join(process.cwd(), ".data");
const STORE_PATH = path.join(STORE_DIR, "prince-motors-store.json");

const INITIAL_LEADS: AdminLead[] = [
  {
    id: "lead-demo-1",
    category: "vehicle_inquiry",
    name: "Omar Al-Harbi",
    email: "omar.h@example.ca",
    phone: "(905) 555-0148",
    summary: "2024 Ford F-150 Raptor (PM-4001)",
    details: {
      vehicleTitle: "2024 Ford F-150 Raptor",
      vehicleStock: "PM-4001",
      preferredContact: "phone",
      comments: "Is the white Raptor available for a Saturday morning viewing?",
    },
    status: "new",
    internalNotes: "",
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: "lead-demo-2",
    category: "financing_application",
    name: "Elena Rostova",
    email: "elena.r@example.ca",
    phone: "(416) 555-0174",
    summary: "SUV / Crossover • $500 – $700 / mo • Good Credit",
    details: {
      vehicleType: "SUV / Crossover",
      desiredVehicle: "2024 Mercedes-Benz GLC 300",
      monthlyBudget: "$500 – $700 / month",
      creditScoreBand: "Good (660 – 749)",
      monthlyIncome: 7400,
      city: "Oakville",
    },
    status: "contacted",
    internalNotes: "Sent prime TD / Scotia rate sheet.",
    createdAt: new Date(Date.now() - 3600 * 1000 * 14).toISOString(),
  },
];

function createDefaultStore(): LocalStoreData {
  return {
    vehicles: SEED_VEHICLES,
    reviews: SEED_REVIEWS.map((r) => ({ ...r, published: true })),
    settings: DEFAULT_SITE_SETTINGS,
    leads: INITIAL_LEADS,
    maintenanceServices: SEED_MAINTENANCE_SERVICES,
  };
}

export async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      vehicles:
        Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0
          ? parsed.vehicles
          : SEED_VEHICLES,
      reviews: Array.isArray(parsed.reviews)
        ? parsed.reviews
        : SEED_REVIEWS.map((r) => ({ ...r, published: true })),
      settings: {
        ...DEFAULT_SITE_SETTINGS,
        ...(parsed.settings || {}),
        hours:
          parsed.settings?.hours && parsed.settings.hours.length === 7
            ? parsed.settings.hours
            : DEFAULT_SITE_SETTINGS.hours,
        cinemaScenes:
          parsed.settings?.cinemaScenes &&
          parsed.settings.cinemaScenes.length > 0
            ? parsed.settings.cinemaScenes
            : DEFAULT_CINEMA_SCENES,
      },
      leads: Array.isArray(parsed.leads) ? parsed.leads : INITIAL_LEADS,
      maintenanceServices:
        Array.isArray(parsed.maintenanceServices) &&
        parsed.maintenanceServices.length > 0
          ? parsed.maintenanceServices
          : SEED_MAINTENANCE_SERVICES,
    };
  } catch {
    return createDefaultStore();
  }
}

export async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(STORE_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function appendLocalLead(
  category: LeadCategory,
  payload: Record<string, unknown>
): Promise<AdminLead> {
  const store = await readLocalStore();
  const fullName =
    String(
      payload.fullName ||
        `${payload.firstName || ""} ${payload.lastName || ""}`.trim() ||
        "Showroom Visitor"
    ).trim();

  let summary = "General Inquiry";
  if (category === "vehicle_inquiry") {
    summary = `${payload.vehicleTitle || "Vehicle"} (${payload.vehicleStock || "Stock"})`;
  } else if (category === "financing_application") {
    summary = `${payload.desiredVehicle || payload.vehicleType || "Vehicle"} • ${payload.monthlyBudget || "Budget"} • ${payload.creditScoreBand || "Credit"}`;
  } else if (category === "sell_car") {
    summary = `Sell/Trade: ${payload.year || ""} ${payload.make || ""} ${payload.model || ""} (${payload.mileage || 0} km)`;
  } else if (category === "test_drive") {
    summary = `Test Drive: ${payload.vehicleTitle || "Vehicle"} on ${payload.preferredDate || ""} at ${payload.preferredTime || ""}`;
  } else if (category === "service_booking") {
    const svcs = Array.isArray(payload.selectedServices)
      ? (payload.selectedServices as string[]).join(", ")
      : "Maintenance Service";
    summary = `Service: ${svcs} — ${payload.vehicleYear || ""} ${payload.vehicleMake || ""} ${payload.vehicleModel || ""}`.trim();
  } else if (category === "contact") {
    summary = String(payload.subject || "General Message");
  }

  const entry: AdminLead = {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    name: fullName,
    email: String(payload.email || ""),
    phone: String(payload.phone || ""),
    summary,
    details: payload,
    status: "new",
    internalNotes: "",
    createdAt: new Date().toISOString(),
  };

  store.leads = [entry, ...store.leads];
  await writeLocalStore(store);
  return entry;
}

export async function updateLocalLeadStatus(
  id: string,
  status: LeadStatus,
  internalNotes?: string
): Promise<AdminLead | null> {
  const store = await readLocalStore();
  const idx = store.leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  store.leads[idx] = {
    ...store.leads[idx],
    status,
    internalNotes:
      internalNotes !== undefined
        ? internalNotes
        : store.leads[idx].internalNotes,
  };
  await writeLocalStore(store);
  return store.leads[idx];
}
