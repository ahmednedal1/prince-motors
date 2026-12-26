import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllVehicles,
  getSimilarVehicles,
  getVehicleBySlug,
} from "@/lib/supabase/repository";
import { VehicleDetailClient } from "@/components/inventory/VehicleDetailClient";
import { formatCurrency } from "@/lib/dealership";

export const revalidate = 60;

export async function generateStaticParams() {
  const vehicles = await getAllVehicles();
  return vehicles.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) return { title: "Vehicle Not Found" };

  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model} — ${formatCurrency(vehicle.price)}`,
    description: vehicle.description,
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);

  if (!vehicle) {
    notFound();
  }

  const similarVehicles = await getSimilarVehicles(vehicle, 4);

  return (
    <VehicleDetailClient
      vehicle={vehicle}
      similarVehicles={similarVehicles}
    />
  );
}
