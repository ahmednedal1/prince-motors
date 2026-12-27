import React from "react";
import {
  getAllVehicles,
  getFeaturedVehicles,
  getMaintenanceServices,
  getPublishedReviews,
} from "@/lib/supabase/repository";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredVehicles, allVehicles, reviews, maintenanceServices] =
    await Promise.all([
      getFeaturedVehicles(),
      getAllVehicles(),
      getPublishedReviews(),
      getMaintenanceServices(),
    ]);

  return (
    <HomeClient
      featuredVehicles={featuredVehicles}
      totalInventoryCount={allVehicles.length}
      reviews={reviews}
      maintenanceServices={maintenanceServices}
    />
  );
}
