import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { GarageProvider } from "@/components/providers/GarageProvider";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getSiteSettings } from "@/lib/supabase/repository";
import { DEALERSHIP } from "@/lib/dealership";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: `${DEALERSHIP.name} | Mississauga Luxury & Pre-Owned Car Dealership`,
    template: `%s | ${DEALERSHIP.name}`,
  },
  description:
    "Buy or sell your next vehicle online or in person at Prince Motors in Mississauga, Ontario. Curated Ford F-Series, luxury SUVs & everyday vehicles with 2-minute pre-approval.",
  icons: {
    icon: "/images/prince-motors-crest.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white text-[#0a1d12] antialiased selection:bg-[#023016] selection:text-[#e2c069]">
        <SiteSettingsProvider settings={settings}>
          <GarageProvider>
            <SiteChrome>{children}</SiteChrome>
          </GarageProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
