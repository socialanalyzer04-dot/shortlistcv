import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { FloatingSupportDrawer } from "@/components/FloatingSupportDrawer";
import { SupportFooter } from "@/components/SupportFooter";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shortlst.cv"),
  title: {
    default: "ShortlistCV (shortlst.cv) — AI Resume Screening & Candidate Ranking",
    template: "%s | ShortlistCV",
  },
  description:
    "Screen and rank multiple PDF resumes against any job description in seconds. Built for global and Indian hiring teams with instant shortlists, notes, and PDF/CSV exports.",
  keywords: [
    "shortlst.cv",
    "shortlistcv",
    "AI resume screening",
    "resume ranker",
    "batch PDF resume screening",
    "AI hiring tool India",
    "global resume screening SaaS",
    "candidate shortlisting software",
    "screen resumes with AI",
    "rank candidates 0-100",
    "hire faster AI tool",
  ],
  alternates: {
    canonical: "https://www.shortlst.cv/",
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: "ZcmLX-ipjA5iDKqOvEVZ2OeRmxKrDaFSPEzTZQSGEVA",
  },
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["en_IN"],
    url: "https://www.shortlst.cv/",
    siteName: "ShortlistCV",
    title: "ShortlistCV — AI Resume Screening & Candidate Ranking",
    description:
      "Batch-screen PDF resumes against job descriptions, rank candidates 0–100, add recruiter notes, and export shortlist PDFs or CSVs.",
    images: [
      {
        url: "/logo.svg",
        width: 512,
        height: 512,
        alt: "ShortlistCV logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShortlistCV — AI Resume Screening & Candidate Ranking",
    description:
      "Rank candidate resumes fast with structured AI scoring, disposition filters, and instant PDF/CSV exports.",
    creator: "@noxvaita",
    images: ["/logo.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.shortlst.cv/#organization",
      name: "ShortlistCV",
      url: "https://www.shortlst.cv/",
      logo: "https://www.shortlst.cv/logo.svg",
      foundingDate: "2021",
      description:
        "Global AI resume screening and candidate ranking platform serving hiring teams worldwide and in India.",
      sameAs: [
        "https://x.com/noxvaita",
        "https://t.me/noxvaita",
        "https://www.facebook.com/share/1AEHrX8Urh/",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        email: "support@shortlst.cv",
        contactType: "customer support",
        availableLanguage: ["en"],
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.shortlst.cv/#software",
      name: "ShortlistCV",
      url: "https://www.shortlst.cv/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: [
        {
          "@type": "Offer",
          price: "4",
          priceCurrency: "USD",
          description: "10 CV Screening Credits pack",
        },
        {
          "@type": "Offer",
          price: "9",
          priceCurrency: "USD",
          description: "25 CV Screening Credits pack (plus 3 starter free credits)",
        },
        {
          "@type": "Offer",
          price: "29",
          priceCurrency: "USD",
          description: "100 CV Screening Credits pack",
        },
      ],
      provider: {
        "@id": "https://shortlst.cv/#organization",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${inter.className} min-h-full flex flex-col bg-slate-50 text-slate-900 antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <main className="flex-1 flex flex-col">{children}</main>
        <SupportFooter />
        <FloatingSupportDrawer />
      </body>
    </html>
  );
}
