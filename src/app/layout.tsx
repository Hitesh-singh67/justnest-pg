import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { FirebaseAnalytics } from "@/components/FirebaseAnalytics";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "JustNest — Verified PGs, Apartments & Independent Houses Across India",
  description:
    "India's curated residential discovery platform. Explore field-verified PGs, Co-Living suites, furnished Apartments & Independent Houses across Bengaluru, Mumbai, Delhi NCR, Pune, Hyderabad & more.",
  openGraph: {
    title: "JustNest — Verified PGs, Apartments & Independent Houses",
    description:
      "Curated PGs, designer Apartments & Independent Houses across India. Transparent rent, verified owners, zero brokerage.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#f6efe4] text-[#201814] selection:bg-brand-100 selection:text-brand-900">
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FirebaseAnalytics />
        </AppProvider>
      </body>
    </html>
  );
}
