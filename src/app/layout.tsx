import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Providers } from "@/components/providers";
import dynamic from 'next/dynamic';
import { LoadingScreen } from "@/components/loading-screen";

const DashboardLayout = dynamic(() => import('@/components/dashboard-layout').then(mod => ({ default: mod.DashboardLayout })), {
  loading: () => <LoadingScreen />,
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "INFNOVA Applicant Desk",
  description: "Internship applicant management dashboard",
  icons: {
    icon: '/infnova.jpg',
    shortcut: '/infnova.jpg',
    apple: '/infnova.jpg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>
          <AuthProvider>{children}</AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
