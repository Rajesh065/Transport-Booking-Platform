import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Meridian Transit | Intercity Booking, Fleet Dispatch & Charter Platform",
  description:
    "Enterprise intercity route booking, fleet dispatch, dynamic fare engine, and charter quote platform.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] antialiased font-sans">
        <Navbar user={user} />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
