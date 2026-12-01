import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServicesGrid from "@/components/ServicesGrid";
import { useEffect } from "react";
import {
  MetaAdsHero,
  MetaProblems,
  MetaServices,
  MetaOptimisation,
  MetaResults,
  MetaWhyUs,
  MetaFinalCTA,
} from "@/components/landing/MetaAdsSections";

/**
 * Meta Ads management page – served at /meta-ads (and the original /performance-marketing).
 * Upgraded from the original "Data-Driven Precision" page: the profit-first message and the
 * real Ads Manager / Shopify screenshots are kept; title & description come from the CMS page SEO.
 */
export default function PerformanceMarketing() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 overflow-x-hidden">
        <MetaAdsHero />
        <MetaProblems />
        <MetaServices />
        <MetaOptimisation />
        <MetaResults />
        <MetaWhyUs />
        {/* Existing ad packages with checkout (from /admin products) */}
        <ServicesGrid filterKeyword="ad" title="Ad management packages" subtitle="Prefer a fixed package? Pick one below – or book a strategy session and we'll recommend the right fit." />
        <MetaFinalCTA />
      </main>
      <Footer />
    </div>
  );
}
