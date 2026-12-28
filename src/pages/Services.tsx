import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BookSessionButton } from "@/components/site/primitives";
import { SERVICE_PAGES } from "@/data/servicePages";
import { whatsappUrl } from "@/lib/track";

// Lowest price anyone can buy on its own ("with-videos" needs a second purchase, so it is skipped)
const priceLine = (plans: (typeof SERVICE_PAGES)[number]["plans"]) => {
  const priced = plans.filter((p) => p.price && p.id !== "with-videos").sort((a, b) => a.price! - b.price!)[0];
  return priced ? `From ₹${priced.price!.toLocaleString("en-IN")}${priced.per === "/month" ? " a month" : ""}` : "Price on request";
};

/** /services – one row per service, each linking to its own page */
export default function Services() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="container-main flex-1 pb-20 pt-36">
        <h1 className="max-w-3xl text-balance font-display text-[2.1rem] font-extrabold leading-[1.08] tracking-tight md:text-[3rem]">What do you need help with?</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">Pick one service, or let us handle everything. Each page shows the price, what you get and real results.</p>
        <ul className="mt-10 border-t border-border">
          {SERVICE_PAGES.map((s) => (
            <li key={s.slug} className="border-b border-border">
              <Link to={`/${s.slug}`} className="group grid gap-x-8 gap-y-2 py-7 md:grid-cols-[260px_1fr_auto] md:items-center">
                <h2 className="font-display text-xl font-extrabold group-hover:text-primary md:text-2xl">{s.name}</h2>
                <p className="max-w-xl text-[15px] leading-relaxed text-muted-foreground">{s.intro}</p>
                <span className="flex items-center gap-2 text-sm font-bold text-primary md:justify-end">
                  {priceLine(s.plans)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] text-muted-foreground">
          We also do Google Ads and podcast branding.{" "}
          <a href={whatsappUrl("Hi HastagCreator, I want to know about Google Ads / podcast branding.")} target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline">
            Ask us on WhatsApp
          </a>
        </p>
        <div className="mt-12">
          <BookSessionButton source="services_page" label="Not sure? Book a Call" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
