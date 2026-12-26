import React from "react";
import {
  getAllVehicles,
  getFeaturedVehicles,
  getPublishedReviews,
} from "@/lib/supabase/repository";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredVehicles, allVehicles, reviews] = await Promise.all([
    getFeaturedVehicles(),
    getAllVehicles(),
    getPublishedReviews(),
  ]);

  return (
    <HomeClient
      featuredVehicles={featuredVehicles}
      totalInventoryCount={allVehicles.length}
      reviews={reviews}
    />
  );
}
