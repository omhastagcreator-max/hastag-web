import { HERO_REELS } from "./heroReels";
import { createSection } from "./registry";
import type { CmsDoc, PageDoc, SectionInstance, ThemeDoc } from "./types";
import { FOOTER_SLUG, HEADER_SLUG, PRODUCT_SLUG, THEME_SLUG } from "./types";
import { FREE_CTA_LABEL, NEW_SERVICE_PAGES as ON, ROUTES } from "@/config/launch";

/**
 * Built-in content = exactly what the site looked like before the editor.
 * Used until you save/publish your own version of a page (and as the
 * "Reset to original" target). Section ids are fixed so drafts stay stable.
 */

const s = (id: string, type: string, extra: Partial<SectionInstance> = {}) => createSection(type, { id, ...extra });

const page = (slug: string, title: string, sections: SectionInstance[], seo: PageDoc["seo"] = {}): PageDoc => ({
  kind: "page",
  slug,
  title,
  seo,
  sections,
});

export const BUILTIN_PAGES: Record<string, PageDoc> = {
  // Home = the two offerings (Video Production + Meta Ads Management), every section leading to the ₹99 strategy session.
  // Sections replaced in Dec 2026 are kept below, hidden – turn any back on with the eye icon in /admin/editor.
  home: page(
    "home",
    "Home",
    [
      // 1. Hero
      s("home-video-hero", "video-hero", {
        settings: {
          source: "manual",
          videos: HERO_REELS,
          eyebrow: "Video production + Meta Ads for D2C brands",
          heading: "Videos that sell.",
          highlight: "Ads that scale them.",
          subheading:
            "We create UGC, studio and influencer videos – and run them as Meta Ads built for profitable growth. One team, from the first frame to the final sale.",
          buttons: [
            ON ? { label: "Book Your Strategy Session · ₹99", link: "#book", style: "primary" } : { label: FREE_CTA_LABEL, link: "#audit", style: "primary" },
            { label: "See our video work", link: "#work", style: "outline" },
          ],
          stats: [
            { value: "11 yrs", label: "Experience" },
            { value: "20,000+", label: "Creator network" },
            { value: "5.0★", label: "Google (36 reviews)" },
          ],
        },
      }),
      s("home-trusted-brands", "trusted-brands"),
      // 2. Agency intro – the two offerings
      s("home-offerings", "home-offerings"),
      // 3. Video production preview
      s("home-video-formats", "features", {
        name: "Video formats",
        advanced: { anchorId: "video-formats" },
        settings: {
          heading: "Three video formats. One goal: sales.",
          subheading: "Pick the format that fits your product and budget – every video is scripted for buyers and built to run as an ad.",
          headingAlign: "center",
          items: [
            { icon: "Users", title: "Home Style UGC", text: "Real people using your product at home. Native, trustworthy videos that feel like a recommendation, not an ad.", linkLabel: "See UGC videos", link: ROUTES.videoSection("home-ugc") },
            { icon: "Camera", title: "Studio Shoot", text: "Clean, premium product videos shot in our studio. Show every detail, answer objections and position your brand as premium.", linkLabel: "See studio videos", link: ROUTES.videoSection("studio-shoot") },
            { icon: "Megaphone", title: "Influencer Videos", text: "Creators from our network of 20,000+ influencers introducing your product to audiences who already trust them.", linkLabel: "See influencer videos", link: ROUTES.videoSection("influencer-videos") },
          ],
          columns: 3,
          columnsTablet: 1,
          columnsMobile: 1,
          cards: true,
          itemAlign: "left",
        },
      }),
      // 4. Real portfolio (Video Library sheet)
      s("home-video-portfolio", "video-portfolio"),
      // 5. Meta Ads preview
      s("home-performance", "home-meta-ads"),
      // 6. Results
      s("home-results", "home-results"),
      // 7. Why brands choose us (credibility + the redesigned "11 Years" section)
      s("home-why", "features", {
        name: "Why brands choose us",
        settings: {
          heading: "Why brands choose HastagCreator",
          subheading: "Creative and performance under one roof – focused on business outcomes, not views.",
          headingAlign: "center",
          items: [
            { icon: "Target", title: "Strategy first", text: "We start with your buyer, your margins and your goals – then decide what to make and where to run it." },
            { icon: "Camera", title: "Content and ads, one team", text: "The people scripting your videos work next to the people running your ads." },
            { icon: "TrendingUp", title: "Judged on sales", text: "Purchases, cost per purchase and ROAS – not likes and views." },
            { icon: "Users", title: "A creator network ready to go", text: "20,000+ influencers, 511+ celebrities and 75 IPL players in our existing network." },
          ],
          columns: 4,
          columnsTablet: 2,
          columnsMobile: 1,
          cards: true,
          itemAlign: "left",
          compact: true,
        },
      }),
      s("home-network-stats", "network-stats"),
      s("home-google-ranking", "google-ranking"),
      // 8. Working process
      s("home-video-process", "features", {
        name: "Working process",
        settings: {
          heading: "How we work with you",
          subheading: "From your first strategy session to ads that keep improving.",
          headingAlign: "center",
          items: [
            { icon: "Search", title: "1. Strategy session", text: "We learn your product, audience, numbers and goals – and recommend the right mix." },
            { icon: "Lightbulb", title: "2. Concepts & scripts", text: "Hooks, angles and scripts built for buyers. You approve every script before we shoot." },
            { icon: "Camera", title: "3. Produce & launch", text: "UGC, studio or influencer videos produced and launched as structured Meta Ads tests." },
            { icon: "TrendingUp", title: "4. Optimise & scale", text: "Daily monitoring, weekly reviews – we scale the winners and replace what doesn't sell." },
          ],
          columns: 4,
          columnsTablet: 2,
          columnsMobile: 1,
          cards: false,
          itemAlign: "left",
          compact: true,
        },
      }),
      // 9. Client proof – real WhatsApp screenshots
      s("home-whatsapp-testimonials", "whatsapp-testimonials"),
      s("home-pricing", "pricing"),
      // 10. Book your strategy session
      // ₹99 booking CTA – shown once the new pages launch; until then the free strategy form below is used.
      s("home-booking-cta", "booking-cta", { enabled: ON, advanced: { anchorId: "book" } }),
      s("home-lead-form", "lead-form", {
        enabled: !ON,
        name: ON ? "Old free-strategy form (replaced by ₹99 booking)" : "Free video strategy form",
        settings: {
          formId: "audit-form",
          location: "home_video_form",
          heading: "Get videos that sell for your brand",
          subheading: "Tell us about your product – we'll reply on WhatsApp with video ideas built to drive orders, plus a free review of your current ads.",
          buttonLabel: "Get My Free Video Strategy",
        },
      }),
      s("home-faq", "faq", {
        settings: {
          heading: "Frequently Asked Questions",
          items: [
            ...(ON ? [{ q: "What does the ₹99 strategy session include?", a: "A 1-on-1 call with a strategist who has reviewed your answers beforehand. You'll get a clear recommendation on video formats, Meta Ads approach and budget for your brand. The ₹99 is a reservation fee for your slot – it is not the price of our services." }] : []),
            { q: "What kind of videos do you make?", a: "Three formats: Home Style UGC (real people using your product at home), Studio Shoots (premium product videos) and Influencer Videos (creators from our network). All of them are made to sell, not just to get views." },
            { q: "Do you also run the ads?", a: "Yes. Our performance team manages Meta (Facebook & Instagram) ads end to end – strategy, creative testing, budget optimisation, retargeting, tracking and reporting." },
            { q: "Do you provide creators and influencers?", a: "Yes. We work with a network of 20,000+ influencers across India and handle the brief, scripts, shoot coordination and editing." },
            { q: "How much does it cost?", a: "UGC video production is ₹65,000 for 10 studio quality videos (₹6,500/video), or 30 home style videos at ₹2,600/video. Meta ads management is ₹42,465/month (₹35,271/month with our videos). Our Quick Scale Starter bundle is ₹64,999 one-time. See the pricing section for combos." },
            { q: "How long does a video project take?", a: "It depends on the format and number of videos. We'll share a clear timeline in your strategy session." },
          ],
        },
      }),

      // ---- replaced / older homepage sections (hidden, content kept) ----
      s("home-video-showcase", "video-showcase", { enabled: false, name: "Old video showcase (/admin videos)" }),
      s("home-video-sales-proof", "video-sales-proof", { enabled: false }),
      s("home-dashboard-results", "dashboard-results", { enabled: false }),
      s("home-google-reviews", "google-reviews", { enabled: false, name: "Google reviews (verify quotes before re-enabling)" }),
      s("home-hero", "hero", { enabled: false, name: "Old hero (ads-focused)" }),
      s("home-perf-glimpse", "perf-glimpse", { enabled: false }),
      s("home-influencer-glimpse", "influencer-glimpse", { enabled: false }),
      s("home-how-it-works", "how-it-works", { enabled: false }),
      s("home-webdev-glimpse", "webdev-glimpse", { enabled: false }),
      s("home-marketing-breakdown", "marketing-breakdown", { enabled: false }),
      s("home-why-choose-us", "why-choose-us", { enabled: false }),
      s("home-final-cta", "final-cta", { enabled: false }),
    ],
    {
      title: "HastagCreator | Video Production & Meta Ads Agency for D2C Brands",
      description:
        `HastagCreator creates UGC, studio and influencer videos and runs them as Meta Ads for D2C brands, e-commerce and Shopify stores.${ON ? " Book a ₹99 strategy session." : ""}`,
    },
  ),
  contact: page("contact", "Contact", [s("contact-body", "page-contact")]),
  portfolio: page("portfolio", "Portfolio", [s("portfolio-body", "page-portfolio")]),
  services: page("services", "Services", [s("services-body", "page-services")], { title: "Our Services and Prices | HastagCreator", description: "Meta Ads, product videos, influencer marketing, websites and full e-commerce sales support. See prices and real results." }),
  "web-development": page("web-development", "Web Development", [s("webdev-body", "page-web-development")], { title: "Online Store and Website Development | HastagCreator", description: "Fast, simple online stores that make it easy to buy from you. Shopify and custom websites from ₹19,500." }),
  "influencer-marketing": page("influencer-marketing", "Influencer Marketing", [s("influencer-marketing-body", "page-influencer-marketing")], { title: "Influencer Marketing Across India | HastagCreator", description: "20,000+ creators, 511+ celebrities and 75+ IPL and sports icons. We manage your influencer campaign from start to finish." }),
  "ecom-sales": page("ecom-sales", "E-com Sales", [s("ecom-sales-body", "page-ecom-sales")], { title: "E-commerce Sales: Ads, Videos and Website | HastagCreator", description: "One team for your ads, videos and website. See combo prices, real Meta Ads and Shopify screenshots, and book a call." }),
  "performance-marketing": page("performance-marketing", "Performance Marketing", [s("perf-body", "page-performance-marketing")], ON ? { title: "Meta Ads for Online Stores | HastagCreator", description: "We run your Facebook and Instagram ads to bring regular orders and real profit. See prices, real Meta Ads and Shopify screenshots, and book a call." } : {}),
  // New pages – only routable once NEW_SERVICE_PAGES is on (src/config/launch.ts).
  ...(ON ? {"meta-ads": page("meta-ads", "Meta Ads", [s("meta-ads-body", "page-performance-marketing")], { title: "Meta Ads for Online Stores | HastagCreator", description: "We run your Facebook and Instagram ads to bring regular orders and real profit. See prices, real Meta Ads and Shopify screenshots, and book a call." }) } : {}),
  careers: page("careers", "Careers", [s("careers-body", "page-careers")]),
  "influencer-ugc": page("influencer-ugc", "Influencer & UGC", [s("ugc-body", "page-influencer-ugc")], ON ? { title: "Product Videos for Ads and Instagram | HastagCreator", description: "Home style, studio and influencer videos made to sell your product. 60-day guarantee. See real brand videos and prices." } : {}),
  ...(ON ? {"video-production": page("video-production", "Video Production", [s("video-production-body", "page-influencer-ugc")], { title: "Product Videos for Ads and Instagram | HastagCreator", description: "Home style, studio and influencer videos made to sell your product. 60-day guarantee. See real brand videos and prices." }) } : {}),
  ...(ON
    ? {
      "book-session": page("book-session", "Book a Strategy Session", [s("book-session-body", "page-book-session")], {
    title: "Book Your Strategy Session – ₹99 | HastagCreator",
    description: "Answer a few quick questions and reserve a 1-on-1 strategy session for video production and Meta Ads. ₹99 reservation fee.",
  })
      }
    : {}),
  "privacy-policy": page("privacy-policy", "Privacy Policy", [s("privacy-body", "page-privacy")]),
  "terms-and-conditions": page("terms-and-conditions", "Terms & Conditions", [s("terms-body", "page-terms")]),
  [PRODUCT_SLUG]: {
    kind: "group",
    slug: PRODUCT_SLUG,
    title: "Product page template",
    seo: {},
    sections: [s("product-body", "page-product")],
  },
};

export const BUILTIN_HEADER: PageDoc = {
  kind: "group",
  slug: HEADER_SLUG,
  title: "Header",
  seo: {},
  sections: [
    s("header-main", "header", {
      settings: {
        topBarEnabled: true,
        ...(ON
          ? {
              topBarText: "HastagCreator · Video Production & Meta Ads for D2C Brands · Reserve a strategy session for ₹99",
              topBarMobileText: "#Creator · Videos & Meta Ads",
              links: [
                {
                  label: "Video Production",
                  to: "/video-production",
                  dropdown: [
                    { label: "Home Style UGC", to: "/video-production#home-ugc" },
                    { label: "Studio Shoots", to: "/video-production#studio-shoot" },
                    { label: "Influencer Videos", to: "/video-production#influencer-videos" },
                  ],
                },
                { label: "Meta Ads", to: "/meta-ads" },
                { label: "Influencers", to: "/influencer-marketing" },
                { label: "Websites", to: "/web-development" },
                { label: "E-com Sales", to: "/ecom-sales" },
                { label: "Pricing", to: "/#pricing" },
              ],
              ctaEnabled: true,
              ctaLabel: "Book Strategy Session · ₹99",
              mobileCtaLabel: "Book Your Strategy Session · ₹99",
            }
          : {
              // Menu as it was before the redesign (Results now points at the homepage results section)
              topBarText: "HastagCreator · Sales-Focused Video Ads · Home Style UGC · Studio Shoots · Influencer Reels",
              topBarMobileText: "#Creator · Videos That Sell",
              links: [
                { label: "Our Work", to: "/#work" },
                { label: "Results", to: "/#results" },
                { label: "Pricing", to: "/#pricing" },
                { label: "UGC & Influencers", to: "/influencer-ugc" },
                { label: "Performance Marketing", to: "/performance-marketing" },
              ],
              ctaEnabled: true,
              ctaLabel: "Get Video Strategy →",
              mobileCtaLabel: "Get My Free Video Strategy →",
            }),
        ctaLink: "",
      },
    }),
  ],
};

export const BUILTIN_FOOTER: PageDoc = {
  kind: "group",
  slug: FOOTER_SLUG,
  title: "Footer",
  seo: {},
  sections: [
    s("footer-main", "footer", {
      settings: {
        about:
          ON
            ? "Video production and Meta Ads management for D2C brands, e-commerce and growing businesses – Home Style UGC, Studio Shoots and Influencer Videos, run as ads built for profitable growth."
            : "India-based studio making sales-focused videos for D2C brands – Home Style UGC, Studio Shoots and Influencer Reels – backed by performance marketing that turns videos into orders.",
        columns: [
          ON
            ? {
                title: "Services",
                links: [
                  { label: "Video Production", to: "/video-production" },
                  { label: "Home Style UGC", to: "/video-production#home-ugc" },
                  { label: "Studio Shoots", to: "/video-production#studio-shoot" },
                  { label: "Influencer Videos", to: "/video-production#influencer-videos" },
                  { label: "Meta Ads Management", to: "/meta-ads" },
                  { label: "Influencer Marketing", to: "/influencer-marketing" },
                  { label: "Website Development", to: "/web-development" },
                  { label: "E-com Sales", to: "/ecom-sales" },
                  { label: "Results", to: "/meta-ads#results" },
                  { label: "Book a Strategy Session", to: "/book-session" },
                ],
              }
            : {
                title: "Video",
                links: [
                  { label: "Home Style UGC", to: "/#video-formats" },
                  { label: "Studio Shoot", to: "/#video-formats" },
                  { label: "Influencer Reels", to: "/#video-formats" },
                  { label: "Our Work", to: "/#work" },
                  { label: "Results", to: "/#results" },
                  { label: "Pricing", to: "/#pricing" },
                ],
              },
          {
            title: "Company",
            links: [
              { label: "Home", to: "/" },
              ...(ON ? [{ label: "Our Work", to: "/#work" }, { label: "Pricing", to: "/#pricing" }] : [{ label: "Performance Marketing", to: "/performance-marketing" }]),
              ...(ON ? [] : [{ label: "Web Development", to: "/web-development" }]),
              { label: "Portfolio", to: "/portfolio" },
              { label: "Careers", to: "/careers" },
              { label: "Privacy Policy", to: "/privacy-policy" },
              { label: "Terms & Conditions", to: "/terms-and-conditions" },
            ],
          },
        ],
      },
    }),
    s("footer-whatsapp", "floating-whatsapp"),
    s("footer-mobile-cta", "mobile-sticky-cta"),
  ],
};

/** Current site colors (from src/index.css). Empty value = keep the stylesheet's color. */
export const THEME_COLOR_FIELDS: { key: string; label: string; value: string }[] = [
  { key: "primary", label: "Brand / primary", value: "#0033FF" },
  { key: "primary-foreground", label: "Text on primary", value: "#FFFFFF" },
  { key: "background", label: "Page background", value: "#FCFCFA" },
  { key: "foreground", label: "Main text", value: "#09090B" },
  { key: "secondary", label: "Soft background", value: "#F3F4F6" },
  { key: "muted-foreground", label: "Muted text", value: "#61616B" },
  { key: "card", label: "Card background", value: "#FFFFFF" },
  { key: "border", label: "Borders", value: "#E1E4EF" },
  { key: "charcoal", label: "Footer background", value: "#09090B" },
  { key: "charcoal-foreground", label: "Footer text", value: "#FFFFFF" },
];

export const BUILTIN_THEME: ThemeDoc = {
  kind: "theme",
  slug: THEME_SLUG,
  title: "Theme settings",
  colors: {},
  headingFont: "",
  bodyFont: "",
  radius: "",
  baseFontSize: "",
  customCss: "",
  customJs: "",
  headHtml: "",
};

export function builtinDoc(slug: string): CmsDoc | undefined {
  if (slug === HEADER_SLUG) return BUILTIN_HEADER;
  if (slug === FOOTER_SLUG) return BUILTIN_FOOTER;
  if (slug === THEME_SLUG) return BUILTIN_THEME;
  return BUILTIN_PAGES[slug];
}

export const isBuiltinPage = (slug: string) => !!BUILTIN_PAGES[slug];

/** URL path → page slug */
export const pathToSlug = (path: string) => {
  const clean = path.replace(/^\/+|\/+$/g, "").toLowerCase();
  return clean === "" ? "home" : clean;
};
export const slugToPath = (slug: string) => (slug === "home" ? "/" : slug === PRODUCT_SLUG ? "/product/…" : `/${slug}`);

export const RESERVED_SLUGS = ["admin", "editor", "__cms", "product", "api", "assets"];
