import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import AdminSessionProvider from "@/components/providers/AdminSessionProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata = {
  title: "ATELIER NOIR — Admin Console",
  description: "Standalone Admin Panel for Atelier Noir E-Commerce",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
        <AdminSessionProvider>{children}</AdminSessionProvider>
      </body>
    </html>
  );
}
