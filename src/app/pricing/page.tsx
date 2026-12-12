import type { Metadata } from "next";
import { PricingSection } from "@/features/billing/components/pricing-section";

const siteUrl = "https://deltaflow-lime.vercel.app";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
  alternates: { canonical: "/pricing" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: "DeltaFlow Pricing",
    description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
    url: "/pricing",
  },
  twitter: {
    card: "summary",
    title: "DeltaFlow Pricing",
    description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "DeltaFlow",
  url: siteUrl,
  logo: `${siteUrl}/logos/logo.svg`,
};

const PricingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
    <PricingSection />
  </>
);

export default PricingPage;