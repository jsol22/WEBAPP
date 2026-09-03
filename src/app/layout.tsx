import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { FinanceProvider } from "@/lib/store";
import BottomNav from "@/components/BottomNav";
import PinGate from "@/components/PinGate";
import SwRegister from "@/components/SwRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Finanzas",
    template: "%s · Finanzas",
  },
  description:
    "Gestión financiera personal: ingresos, gastos por categoría, presupuestos y avisos. App privada.",
  applicationName: "Finanzas",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Finanzas",
  },
  formatDetection: {
    telephone: false,
  },
  // URL privada: pide a los buscadores que no la indexen
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#10181D" },
  ],
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <FinanceProvider>
          <PinGate>
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col px-4 pt-safe pb-28">
              {children}
            </div>
            <BottomNav />
          </PinGate>
        </FinanceProvider>
        <SwRegister />
      </body>
    </html>
  );
}
