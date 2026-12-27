import type { MaintenanceService } from "@/types/maintenance";

export const SEED_MAINTENANCE_SERVICES: MaintenanceService[] = [
  {
    id: "pm-srv-01",
    number: "01",
    slug: "oil-change",
    title: "Full Synthetic Oil Change",
    pricingTitle: "Full synthetic oil change (up to 4 liters)",
    category: "Fluids",
    priceDisplay: "$80.00",
    basePrice: 80,
    priceType: "fixed",
    priceNote: "For up to 4 litres of oil and a filter.",
    description:
      "Full synthetic oil and filter service to help protect your engine.",
    whenToBook:
      "Generally every 5,000–10,000 km or 6–12 months, depending on your vehicle. Follow your owner's manual.",
    whatToExpect: [
      "Up to 4 liters of full synthetic oil",
      "Oil filter replacement",
      "Fluid and visible leak check",
    ],
    active: true,
    sortOrder: 1,
  },
  {
    id: "pm-srv-02",
    number: "02",
    slug: "transmission-fluid",
    title: "Transmission Fluid Service",
    pricingTitle: "Transmission fluid service",
    category: "Fluids",
    priceDisplay: "Starting at $140.00",
    basePrice: 140,
    priceType: "starting_at",
    priceNote: "Final price depends on the vehicle and fluid required.",
    description:
      "Transmission fluid service tailored to your vehicle's fluid and service requirements.",
    whenToBook:
      "Check your owner's manual. Some vehicles call for service around 60,000–100,000 km; intervals vary.",
    whatToExpect: [
      "Vehicle-specific fluid review",
      "Service recommendations",
      "Final price confirmed before work",
    ],
    active: true,
    sortOrder: 2,
  },
  {
    id: "pm-srv-03",
    number: "03",
    slug: "coolant-fluid",
    title: "Coolant Fluid Service",
    pricingTitle: "Coolant fluid service",
    category: "Fluids",
    priceDisplay: "Starting at $140.00",
    basePrice: 140,
    priceType: "starting_at",
    priceNote: "We'll confirm the final price before work begins.",
    description:
      "Coolant service based on your vehicle's cooling-system requirements.",
    whenToBook:
      "Follow your owner's manual. Some vehicles need coolant service around 5 years or 100,000 km, while others have longer intervals.",
    whatToExpect: [
      "Vehicle-specific coolant review",
      "Cooling-system service planning",
      "Final price confirmed before work",
    ],
    active: true,
    sortOrder: 3,
  },
  {
    id: "pm-srv-04",
    number: "04",
    slug: "differential-transfer-case",
    title: "Differential & Transfer-Case",
    pricingTitle: "Differential and transfer-case service",
    category: "Fluids",
    priceDisplay: "$140.00",
    basePrice: 140,
    priceType: "fixed",
    priceNote:
      "We'll confirm the service and price for your vehicle before work begins.",
    description:
      "Differential and transfer-case fluid service to help protect drivetrain components.",
    whenToBook:
      "Follow your owner's manual. A general guide for AWD and 4x4 vehicles is around 50,000–100,000 km.",
    whatToExpect: [
      "Vehicle-specific fluid review",
      "Differential or transfer-case service",
      "Price confirmed before work",
    ],
    active: true,
    sortOrder: 4,
  },
  {
    id: "pm-srv-05",
    number: "05",
    slug: "seasonal-tire-change-on-rims",
    title: "Seasonal Tire Change (On Rims)",
    pricingTitle: "Seasonal tire change (on rims)",
    category: "Tires",
    priceDisplay: "$50.00",
    basePrice: 50,
    priceType: "fixed",
    priceNote: "For tires already mounted on rims.",
    description:
      "Seasonal change for complete wheel-and-tire assemblies already mounted on rims.",
    whenToBook:
      "Usually twice a year when changing between winter and warm-weather tires. No set mileage interval.",
    whatToExpect: [
      "Seasonal wheel changeover",
      "Tire and wheel condition check",
      "Clear service handoff",
    ],
    active: true,
    sortOrder: 5,
  },
  {
    id: "pm-srv-06",
    number: "06",
    slug: "seasonal-tire-change-off-rims",
    title: "Seasonal Tire Change (Off Rims)",
    pricingTitle: "Seasonal tire change (off rims)",
    category: "Tires",
    priceDisplay: "Starting at $90.00",
    basePrice: 90,
    priceType: "starting_at",
    priceNote:
      "Seasonal tire change requiring tire mounting and balancing. Final price depends on tires and wheels.",
    description:
      "Seasonal tire service that includes mounting and balancing tires on wheels.",
    whenToBook:
      "Usually twice a year if you use separate seasonal tire sets. Replacement depends on tread, damage, and age.",
    whatToExpect: [
      "Tire removal and mounting",
      "Balancing as required",
      "Final price confirmed before work",
    ],
    active: true,
    sortOrder: 6,
  },
  {
    id: "pm-srv-07",
    number: "07",
    slug: "brake-service",
    title: "Brake Service",
    pricingTitle: "Front/rear ceramic brake pads and rotors",
    category: "Brakes",
    priceDisplay: "Starting at $400.00",
    basePrice: 400,
    priceType: "starting_at",
    priceNote: "Final price depends on your vehicle and the work required.",
    description:
      "Front or rear ceramic brake pad and rotor service, with an inspection to assess what your vehicle needs.",
    whenToBook:
      "Have brakes inspected every 8,000–10,000 km or 6 months. Book sooner if you hear squealing, grinding, vibration, or reduced stopping power.",
    whatToExpect: [
      "Ceramic brake pads and rotor service",
      "Brake-system inspection",
      "Clear repair recommendations",
    ],
    active: true,
    sortOrder: 7,
  },
  {
    id: "pm-srv-08",
    number: "08",
    slug: "suspension",
    title: "Suspension Work",
    pricingTitle: "Suspension work",
    category: "Suspension",
    priceDisplay: "Starting at $80.00",
    basePrice: 80,
    priceType: "starting_at",
    priceNote: "We'll confirm the work and final price with you.",
    description:
      "Suspension, steering, and ride-quality inspection and service.",
    whenToBook:
      "Have it inspected during routine service or if you notice clunking, pulling, uneven tire wear, or a change in ride quality.",
    whatToExpect: [
      "Suspension inspection",
      "Vehicle-specific repair plan",
      "Final price confirmed before work",
    ],
    active: true,
    sortOrder: 8,
  },
  {
    id: "pm-srv-09",
    number: "09",
    slug: "electrical-diagnostics-repair",
    title: "Electrical Diagnostics & Repair",
    pricingTitle: "Electrical Diagnostics & Repair",
    category: "Electrical",
    priceDisplay: "$100.00 / hour",
    basePrice: 100,
    priceType: "hourly",
    priceNote:
      "Labour billed by the hour. We'll confirm the estimated work with you before repairs begin.",
    description:
      "Electrical system diagnosis and repair for issues such as warning lights, starting problems, battery drain, or malfunctioning lights and accessories.",
    whenToBook:
      "Book an inspection if your vehicle shows an electrical warning light, won't start, loses battery power, or an electrical feature stops working.",
    whatToExpect: [
      "Electrical-system diagnostics",
      "Vehicle-specific troubleshooting",
      "Estimated work confirmed before repairs",
    ],
    active: true,
    sortOrder: 9,
  },
  {
    id: "pm-srv-10",
    number: "10",
    slug: "hourly-service",
    title: "General Repair",
    pricingTitle: "General Repair (Workshop Labour)",
    category: "General Repair",
    priceDisplay: "$100.00 / hour",
    basePrice: 100,
    priceType: "hourly",
    priceNote:
      "Per hour of workshop labour. We'll confirm the estimated time before work begins.",
    description:
      "Workshop labour for diagnosis and repairs billed by the hour. We'll confirm the work and estimated time with you.",
    whenToBook:
      "Book when your vehicle needs repair or diagnostic work that isn't listed as a fixed-price service.",
    whatToExpect: [
      "Concern-based inspection and repair",
      "Labour billed by the hour",
      "Scope confirmed before work",
    ],
    active: true,
    sortOrder: 10,
  },
];

export const SERVICED_MAKES = [
  "Ford",
  "Dodge",
  "Chevrolet",
  "Mercedes-Benz",
  "BMW",
  "Porsche",
  "Audi",
  "Lexus",
  "Toyota",
  "Honda",
  "Hyundai",
  "Kia",
  "Mazda",
  "Volkswagen",
  "Nissan",
];

export const MAINTENANCE_FAQS = [
  {
    q: "How are 'Starting at' service prices confirmed?",
    a: "Before any wrench turns, our workshop confirms your exact vehicle requirements (such as synthetic oil capacity, OEM-spec transmission/coolant fluids, or brake rotor dimensions) and gets your explicit approval on the final price.",
  },
  {
    q: "Do I have to have purchased my car from Prince Motors to book maintenance?",
    a: "Not at all. Our service bay welcomes all drivers across Mississauga, Hamilton, Oakville, Brampton, and the GTA for all major domestic, Japanese, Korean, and European makes.",
  },
  {
    q: "How does booking a maintenance visit work?",
    a: "Simply select the services you need in our form below, or call/message our workshop directly. We confirm your appointment time, review any concerns upfront, and respect your schedule with transparent turnaround times.",
  },
  {
    q: "Will you do extra work without asking me first?",
    a: "Never. Honest advice, clear explanations, and explicit service approval before any repair begins — no guesswork and no surprise bills.",
  },
];
