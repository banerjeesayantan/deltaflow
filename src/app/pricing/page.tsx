import type { Metadata } from "next";
import { PricingSection } from "@/features/billing/components/pricing-section";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
  alternates: { canonical: "/pricing" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "DeltaFlow Pricing",
    description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
    url: "/pricing",
  },
  twitter: {
    title: "DeltaFlow Pricing",
    description: "Explore DeltaFlow plans and choose the workflow automation features that fit your needs.",
  },
};

const PricingPage = () => <PricingSection />;

export default PricingPage;