import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GarageProvider } from "@/components/providers/GarageProvider";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getSiteSettings } from "@/lib/supabase/repository";
import { DEALERSHIP } from "@/lib/dealership";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#023016",
};

export const metadata: Metadata = {
  title: {
    default: `${DEALERSHIP.name} | Mississauga Luxury & Pre-Owned Car Dealership`,
    template: `%s | ${DEALERSHIP.name}`,
  },
  description:
    "Buy or sell your next vehicle online or in person at Prince Motors in Mississauga, Ontario. Curated American Muscle, Ford F-Series, luxury SUVs, and full Prince Auto Care maintenance with 2-minute pre-approval.",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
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
