import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SellYourCarClient } from "@/components/forms/SellYourCarClient";

export const metadata: Metadata = {
  title: "Sell or Trade Your Car in Mississauga",
  description:
    "Get a fast, transparent cash or trade-in offer from Prince Motors in Mississauga, ON. Upload photos online and receive top GTA market value.",
};

export default function SellYourCarPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-semibold text-[#023016]">
          Loading appraisal studio...
        </div>
      }
    >
      <SellYourCarClient />
    </Suspense>
  );
}
