import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/session";
import NavBar from "./components/NavBar";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mini-Z",
  description: "A tiny z.com demo",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-black text-white">
        {user ? (
          <div className="flex max-w-[1280px] mx-auto">
            <NavBar username={user.username} />
            <div className="flex-1 min-w-0 max-w-[600px] border-x border-white/10 min-h-screen">
              {children}
            </div>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
