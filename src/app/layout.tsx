import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { FirebaseAnalytics } from "@/components/FirebaseAnalytics";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "JustNest — Verified PGs Only in Delhi NCR",
  description:
    "Delhi NCR's dedicated PG-only platform. Discover verified Boys, Girls, and Co-Living PGs in Delhi, Gurugram, Noida, Greater Noida, Ghaziabad, Faridabad & Meerut.",
  openGraph: {
    title: "JustNest — Verified PGs Only in Delhi NCR",
    description:
      "100% Paying Guest accommodations only. Transparent rent, weekly food menu, verified owners, zero brokerage.",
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
      <body className="min-h-screen flex flex-col bg-[#faf9f6] text-slate-900">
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
