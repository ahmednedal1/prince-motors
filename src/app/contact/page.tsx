import React from "react";
import type { Metadata } from "next";
import { ContactClient } from "@/components/forms/ContactClient";

export const metadata: Metadata = {
  title: "Contact Prince Motors | Mississauga Showroom",
  description:
    "Call, email, or visit Prince Motors at 700 Burnhamthorpe Rd W Unit 2 in Mississauga, ON. Open six days a week.",
};

export default function ContactPage() {
  return <ContactClient />;
}
