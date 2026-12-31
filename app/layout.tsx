import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "CaterPro | Catering for moments that matter", description: "Discover trusted catering partners and manage memorable events with CaterPro." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }