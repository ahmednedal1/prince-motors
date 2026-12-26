import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllVehicles } from "@/lib/supabase/repository";
import { TestDriveClient } from "@/components/forms/TestDriveClient";

export const metadata: Metadata = {
  title: "Book a Test Drive in Mississauga",
  description:
    "Schedule a private, pressure-free test drive at Prince Motors in Mississauga, Ontario.",
};

export const dynamic = "force-dynamic";

export default async function TestDrivePage() {
  const vehicles = await getAllVehicles();

  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-semibold text-[#023016]">
          Loading test drive concierge...
        </div>
      }
    >
      <TestDriveClient vehicles={vehicles} />
    </Suspense>
  );
}
