import React from "react";
import type { Metadata } from "next";
import { DEALERSHIP } from "@/lib/dealership";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy and Canadian PIPEDA data protection standards for ${DEALERSHIP.legalName}.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
          Legal &amp; Compliance
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#023016]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-[#6b7d72]">
          Effective Date: January 1, 2026 • {DEALERSHIP.legalName}
        </p>

        <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#43574b]">
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#023016]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you inquire about a vehicle, book a test drive, submit a trade-in valuation, or apply for auto financing through Prince Motors, we collect only the contact, vehicle, and financial details you voluntarily provide to deliver our concierge automotive services.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#023016]">
              2. How We Protect Your Data
            </h2>
            <p className="mt-2">
              All client inquiries and applications are encrypted in transit and stored securely using Row-Level Security policies in compliance with Canada&apos;s Personal Information Protection and Electronic Documents Act (PIPEDA). We never sell your personal information to unrelated third parties.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#023016]">
              3. Contact Our Privacy Officer
            </h2>
            <p className="mt-2">
              To access, correct, or request deletion of your personal information, email{" "}
              <a
                href={DEALERSHIP.emailHref}
                className="font-semibold text-[#023016] underline decoration-[#b08831]"
              >
                {DEALERSHIP.email}
              </a>{" "}
              or call {DEALERSHIP.phone}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
