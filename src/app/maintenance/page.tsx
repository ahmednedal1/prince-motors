import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getMaintenanceServices } from "@/lib/supabase/repository";
import { MaintenancePageClient } from "@/components/maintenance/MaintenancePageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Maintenance & Auto Care Services | Transparent Pricing",
  description:
    "Full synthetic oil changes, transmission & coolant service, seasonal tire changes, ceramic brakes, suspension, and electrical diagnostics by Prince Motors Auto Care.",
};

export default async function MaintenancePage() {
  const services = await getMaintenanceServices();

  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-semibold text-[#023016]">
          Loading maintenance catalog...
        </div>
      }
    >
      <MaintenancePageClient services={services} />
    </Suspense>
  );
}
