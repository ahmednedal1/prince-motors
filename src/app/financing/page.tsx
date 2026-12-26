import React, { Suspense } from "react";
import type { Metadata } from "next";
import { FinancingWizardClient } from "@/components/forms/FinancingWizardClient";

export const metadata: Metadata = {
  title: "Car Financing in Mississauga | Get Pre-Approved in 2 Minutes",
  description:
    "Apply online with Prince Motors' 9-step 2-minute Ontario car financing pre-approval and estimate weekly, bi-weekly, or monthly payments.",
};

export default function FinancingPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm font-semibold text-[#023016]">
          Loading financing studio...
        </div>
      }
    >
      <FinancingWizardClient />
    </Suspense>
  );
}
