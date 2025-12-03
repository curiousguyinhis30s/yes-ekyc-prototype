import type { Metadata, Viewport } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ekyc.yes.my"),
  title: "Yes.my eKYC | Device Eligibility Check",
  description: "Complete your eKYC verification to see all eligible devices based on your credit score. One verification, all devices visible!",
  keywords: ["Yes.my", "eKYC", "telco", "phone", "credit check", "Malaysia", "CTOS", "device financing"],
  authors: [{ name: "Yes.my", url: "https://yes.my" }],
  creator: "YTL Communications",
  publisher: "YTL Communications",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_MY",
    url: "https://ekyc.yes.my",
    siteName: "Yes.my eKYC",
    title: "Yes.my eKYC | Device Eligibility Check",
    description: "Complete your eKYC verification to see all eligible devices based on your credit score. One verification, all devices visible!",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Yes.my eKYC - Device Eligibility Check",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yes.my eKYC | Device Eligibility Check",
    description: "Complete your eKYC verification to see all eligible devices based on your credit score.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#FF0084",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${montserrat.variable} ${openSans.variable} antialiased min-h-screen bg-gray-50`}
      >
        {children}
      </body>
    </html>
  );
}
