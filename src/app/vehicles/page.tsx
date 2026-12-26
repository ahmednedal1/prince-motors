import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllVehicles } from "@/lib/supabase/repository";
import { InventoryClient } from "@/components/inventory/InventoryClient";

export const metadata: Metadata = {
  title: "Used Cars, Trucks & SUVs for Sale in Mississauga",
  description:
    "Browse Prince Motors' inspected luxury and pre-owned inventory in Mississauga, ON. Filter by make, model, body style, price, mileage, fuel type, and compare vehicles side by side.",
};

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const vehicles = await getAllVehicles();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1320px] px-4 py-20 text-center text-sm font-semibold text-[#023016]">
          Loading Prince Motors showroom inventory...
        </div>
      }
    >
      <InventoryClient vehicles={vehicles} />
    </Suspense>
  );
}
