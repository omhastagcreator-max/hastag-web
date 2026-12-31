import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronRight, Gift, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OfferCard from "./OfferCard";
import { ClientReviews, DashboardProof } from "./ProofBoxes";
import { FinalBookingCTA } from "@/components/site/primitives";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getPlan, type ServicePageData } from "@/data/servicePages";

export function Block({ id, title, intro, children }: { id?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-border pt-10 md:pt-12">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground md:text-[1.9rem]">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/**
 * Shared layout for every service page: content on the left, offer card on the right.
 * On desktop the card stays on screen while you scroll; on phones it comes right after the first picture.
 */
export default function ServicePage({ page, media, work }: { page: ServicePageData; media: ReactNode; work?: ReactNode }) {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pb-4 pt-32 md:pt-36">
        <div className="container-main">
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] xl:gap-x-14 xl:grid-cols-[minmax(0,1fr)_360px]">
            <header className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground">
                <Link to="/services" className="inline-flex min-h-[32px] items-center hover:text-primary">
                  Services
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span aria-current="page" className="font-semibold text-foreground">
                  {page.name}
                </span>
              </nav>
              <h1 className="mt-3 text-balance font-display text-[2.1rem] font-extrabold leading-[1.08] tracking-tight text-foreground md:text-[3rem]">
                {page.heading} {page.highlight && <span className="text-primary">{page.highlight}</span>}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{page.intro}</p>
              <div className="mt-7">{media}</div>
            </header>

            <aside aria-label="Price and booking" className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="mx-auto max-w-md lg:sticky lg:top-28 lg:max-w-none">
                <OfferCard page={page} />
              </div>
            </aside>

            <div className="min-w-0 space-y-10 md:space-y-12">
              <section className="rounded-3xl bg-primary/[0.06] p-5 md:p-7">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold text-foreground">
                  <Gift className="h-5 w-5 text-primary" /> {page.bonusHeading}
                </h2>
                <div className="mt-4 grid gap-3">
                  {page.bonus.map((b) => (
                    <div key={b.title} className="rounded-2xl bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                        <h3 className="font-display text-base font-bold text-foreground md:text-lg">{b.title}</h3>
                        {b.tag && (
                          <span className="text-sm font-semibold text-muted-foreground">
                            <s>{b.tag}</s> <span className="font-bold text-emerald-700">FREE</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{b.text}</p>
                      {b.link && (
                        <Link to={b.link.to} onClick={() => window.scrollTo(0, 0)} className="mt-2 inline-flex min-h-[32px] items-center gap-1 text-sm font-bold text-primary hover:underline">
                          {b.link.label} <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <Block id="what-you-get" title={page.getHeading}>
                <ul className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
                  {page.get.map((g) => (
                    <li key={g} className="flex gap-3 text-[15px] font-medium leading-snug text-foreground">
                      <Check className="mt-px h-5 w-5 shrink-0 text-primary" /> {g}
                    </li>
                  ))}
                </ul>
              </Block>

              {work}

              <Block id="results" title="Real results from Meta Ads and Shopify" intro="These screenshots are from real client accounts.">
                <DashboardProof />
              </Block>

              <Block id="how-it-works" title={page.stepsHeading}>
                <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                  {page.steps.map((s, i) => (
                    <li key={s.title} className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-white">{i + 1}</span>
                      <div>
                        <h3 className="font-display text-base font-bold text-foreground">{s.title}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Block>

              <Block id="who-its-for" title={page.forHeading}>
                <div className="grid gap-6 sm:grid-cols-2">
                  {[
                    { t: "Yes, if", items: page.forYou, Icon: Check, c: "text-emerald-600" },
                    { t: "Not yet, if", items: page.notForYou, Icon: X, c: "text-red-600" },
                  ].map(({ t, items, Icon, c }) => (
                    <div key={t}>
                      <h3 className="font-display text-base font-bold text-foreground">{t}</h3>
                      <ul className="mt-3 space-y-2.5">
                        {items.map((i) => (
                          <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-foreground">
                            <Icon className={`mt-px h-5 w-5 shrink-0 ${c}`} /> {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Block>

              <Block id="reviews" title="Reviews and client reports">
                <ClientReviews />
              </Block>

              <Block id="faq" title="Common questions">
                <Accordion type="single" collapsible className="border-t border-border">
                  {page.faqs.map((f, i) => (
                    <AccordionItem key={f.q} value={`q${i}`}>
                      <AccordionTrigger className="gap-4 text-left text-[15px] font-bold hover:text-primary hover:no-underline">{f.q}</AccordionTrigger>
                      <AccordionContent className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </Block>
            </div>
          </div>
        </div>
        <FinalBookingCTA
          source={`${page.slug}_final`}
          service={getPlan(page.defaultPlan).service}
          title="Let's talk about your brand."
          text="Book a one-to-one call. We will look at your product, tell you what is stopping your sales and suggest the right plan."
        />
      </main>
      <Footer />
    </div>
  );
}
