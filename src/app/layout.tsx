import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import PWARegistry from "@/components/PWARegistry";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Siva Premchand Reddy G. | Salesforce Developer & Architect",
  description: "Portfolio of Siva Premchand Reddy Goluguri (Prem), a Salesforce Developer specializing in LWC, Apex, Omnistudio, Field Service Lightning, and API integrations.",
  manifest: "/manifest.json",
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
      className={`${outfit.variable} ${jakarta.variable} h-full scroll-smooth`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-body bg-slate-50 dark:bg-[#0A0A0F] text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <PWARegistry />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
