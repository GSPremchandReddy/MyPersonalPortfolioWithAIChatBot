import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import PWARegistry from "@/components/PWARegistry";

export const metadata: Metadata = {
  title: "Siva Premchand Reddy G. | Salesforce Developer & Architect",
  description: "Portfolio of Siva Premchand Reddy Goluguri (Prem), a Salesforce Developer specializing in LWC, Apex, Omnistudio, Field Service Lightning, and API integrations.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "180x180", type: "image/png" }],
  },
  keywords: [
    "Salesforce Developer", 
    "Salesforce Administrator", 
    "Lightning Web Components", 
    "LWC", 
    "Apex", 
    "Omnistudio", 
    "OmniScripts", 
    "FlexCards", 
    "DataMappers", 
    "Integration Procedures", 
    "CRM Analytics", 
    "Field Service Lightning", 
    "FSL", 
    "Service Cloud",
    "Omni-Channel",
    "Entitlements & Milestones",
    "Copado",
    "IDEEO",
    "Tech Mahindra", 
    "Salesforce Architect", 
    "Hyderabad"
  ],
  authors: [{ name: "Siva Premchand Reddy Goluguri" }],
  creator: "Siva Premchand Reddy Goluguri",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col font-body bg-slate-50 dark:bg-[#0A0A0F] text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <PWARegistry />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
