/**
 * Content for the five service pages (one shared layout: src/components/service/ServicePage.tsx).
 *
 *   /meta-ads · /video-production · /influencer-marketing · /web-development · /ecom-sales
 *
 * Keep the language simple – short sentences, no marketing jargon.
 * Prices match src/components/Pricing.tsx. If you change one, change both.
 */
import type { BookingServiceId } from "@/components/BookingProvider";

export interface Plan {
  id: string;
  /** Name in the dropdown */
  label: string;
  /** Missing price = "Price on request" */
  price?: number;
  /** Real regular price. The discount % is worked out from it. Leave empty if there is no discount. */
  was?: number;
  per?: string;
  /** One short line under the price: only what a buyer must know. */
  note?: string;
  service?: BookingServiceId;
}

export interface Point {
  title: string;
  text: string;
}

export interface ServicePageData {
  slug: string;
  name: string;
  /** H1. `highlight` is shown in the brand colour. */
  heading: string;
  highlight?: string;
  intro: string;
  /** Lines in the offer card (the box that stays on screen). */
  cardPoints: string[];
  /** Plan id (see PLAN_GROUPS) picked in the dropdown when the page opens. */
  defaultPlan: string;
  /** Plan id used for the "From ₹…" price on /services. */
  fromPlan: string;
  bonus: { title: string; text: string; tag?: string; link?: { label: string; to: string } }[];
  bonusHeading: string;
  getHeading: string;
  get: string[];
  stepsHeading: string;
  steps: Point[];
  forHeading: string;
  forYou: string[];
  notForYou: string[];
  faqs: { q: string; a: string }[];
}

// ---------------------------------------------------------------------------
// Prices (INR)
// ---------------------------------------------------------------------------
const VIDEOS = 65000;
const WEBSITE = 19500;
const META = 42465;
const META_REGULAR = 45750;
const META_WITH_VIDEOS = 35271;
const FULL_COMBO = 107794;
const VIDEO_META_COMBO = 90244;

/** Every service and package. The same dropdown is shown on all service pages. */
export const PLAN_GROUPS: { name: string; plans: Plan[] }[] = [
  {
    name: "Videos",
    plans: [
      { id: "studio-videos", label: "10 studio videos", price: VIDEOS, note: "₹6,500 per video.", service: "studio" },
      { id: "home-videos", label: "30 home style videos", price: 30 * 2600, note: "₹2,600 per video.", service: "ugc" },
      { id: "influencer-videos", label: "Influencer videos", service: "influencer" },
    ],
  },
  {
    name: "Meta Ads",
    plans: [
      { id: "ads-only", label: "Meta Ads", price: META, was: META_REGULAR, per: "/month", note: "For 4 months, then 12% of sales. Ad budget is extra.", service: "meta" },
      { id: "with-videos", label: "Meta Ads with our videos", price: META_WITH_VIDEOS, was: META_REGULAR, per: "/month", note: "Videos are charged separately. For 4 months, then 12% of sales. Ad budget is extra.", service: "combo" },
    ],
  },
  {
    name: "Combos",
    plans: [
      { id: "full", label: "Website + Videos + Ads", price: FULL_COMBO, was: VIDEOS + WEBSITE + META, note: "Ad budget is extra.", service: "combo" },
      { id: "videos-meta", label: "Videos + Ads", price: VIDEO_META_COMBO, was: VIDEOS + META, note: "Ad budget is extra.", service: "combo" },
      { id: "starter", label: "Quick Scale Starter", price: 64999, per: "one time", note: "10 home style videos, website improvements and free Meta Ads management. Ad budget is extra.", service: "combo" },
    ],
  },
  {
    name: "Website",
    plans: [
      { id: "website", label: "New website", price: WEBSITE, per: "one time", service: "unsure" },
      { id: "website-changes", label: "Website changes", price: 9750, service: "unsure" },
    ],
  },
  {
    name: "More services",
    plans: [
      { id: "influencer", label: "Influencer marketing", service: "influencer" },
      { id: "google-ads", label: "Google Ads", service: "unsure" },
      { id: "podcast", label: "Podcast branding", service: "unsure" },
    ],
  },
];

export const ALL_PLANS = PLAN_GROUPS.flatMap((g) => g.plans);
export const getPlan = (id: string) => ALL_PLANS.find((p) => p.id === id) as Plan;

const GUARANTEE = {
  title: "Clear & All-Inclusive: 60-Day Guarantee",
  text: "If our video doesn't perform within 60 days, we'll manage your Meta Ads FREE for one month (worth ₹45,750). You just pay your ad spend, zero agency fee!",
  tag: "₹45,750",
};

const SALES_POINTS = [
  "₹15.9 Cr+ Revenue Generated",
  "263+ E-Commerce Brands Trust Us",
  "Major Focus on Actual Sales, Not Just Clicks",
  "Prepaid Orders Priority",
  "360° Sales Ecosystem (Ads + Creatives + Website)",
  "End-to-End Growth & Daily Tracking",
];

const FAQ_99 = {
  q: "What is the ₹99 for?",
  a: "It books your one-to-one call with our team. It is not the price of the service. On the call we look at your brand and tell you what we would do.",
};
const FAQ_AD_BUDGET = {
  q: "Is the ad budget included in the price?",
  a: "No. The ad budget is the money you pay to Facebook and Instagram to show your ads. It is separate from our fee.",
};

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------
export const META_PAGE: ServicePageData = {
  slug: "meta-ads",
  name: "Meta Ads",
  heading: "Meta Ads that work 24/7 to bring you",
  highlight: "regular orders and real profit.",
  intro: "We run your Facebook and Instagram ads from start to finish. You get orders. We handle the rest.",
  cardPoints: SALES_POINTS,
  defaultPlan: "ads-only",
  fromPlan: "ads-only",
  bonusHeading: "Included in your plan",
  bonus: [
    { title: "Order tracking setup", text: "We connect your store to Meta, so every order from your ads is counted." },
    { title: "Take videos with your ads", text: "Your monthly fee drops to ₹35,271, and our videos come with a 60-day guarantee.", link: { label: "See video plans", to: "/video-production" } },
  ],
  getHeading: "What we do for you",
  get: [
    "Plan your ads around your product, price and profit",
    "Find people who are likely to buy from you",
    "Test different ads and keep the ones that sell",
    "Move your budget to the ads that bring orders",
    "Bring back people who visited but did not buy",
    "Check your ads every day",
    "Tell you if your website is losing orders",
    "Send a simple report: money spent, orders, sales",
  ],
  stepsHeading: "How it works",
  steps: [
    { title: "We check your account", text: "We see what is working, what is wasting money and what is missing." },
    { title: "We make a plan", text: "You know what we will run, how much to spend and what we want to achieve." },
    { title: "We start your ads", text: "We test a few ads first, with a small budget on each." },
    { title: "We grow what sells", text: "Ads that bring orders get more budget. Ads that don't are stopped." },
  ],
  forHeading: "Is this right for you?",
  forYou: ["You sell products online", "You want more orders every month", "You run ads now, but profit is low"],
  notForYou: ["You only want likes and followers", "You have no budget for ads yet"],
  faqs: [
    { q: "How soon will I see results?", a: "Small improvements usually show in 2 to 4 weeks. Bigger changes usually take 8 to 12 weeks. It depends on your product, price and market, so we don't promise a fixed number." },
    FAQ_AD_BUDGET,
    { q: "How much should I spend on ads?", a: "It depends on your product price and profit. We will suggest a starting budget on the call." },
    { q: "Who makes the ads?", a: "We can. Our team makes home style, studio and influencer videos. You can also use your own videos and photos." },
    { q: "What happens after 4 months?", a: "Our fee changes from a fixed monthly price to 12% of sales." },
    FAQ_99,
  ],
};

export const VIDEO_PAGE: ServicePageData = {
  slug: "video-production",
  name: "Video Production",
  heading: "Videos that make people",
  highlight: "stop, trust and buy.",
  intro: "We write, shoot and edit videos for your product. Use them in ads, on Instagram and on your website.",
  cardPoints: ["Home style, studio and influencer videos", "You approve every script before we shoot", "Creators and shoot managed by us", "Made for Reels and Meta Ads", "60-Day Guarantee"],
  defaultPlan: "videos-meta",
  fromPlan: "studio-videos",
  bonusHeading: "Bonus resources",
  bonus: [GUARANTEE],
  getHeading: "What you get",
  get: [
    "Video ideas made for your product",
    "Scripts written to answer your buyer's questions",
    "The right creator for your brand",
    "Shoot at home, in a studio or with an influencer",
    "Editing with captions, ready to post",
    "Different openings, so you can test which one sells",
  ],
  stepsHeading: "How it works",
  steps: [
    { title: "Tell us about your product", text: "What it does, who buys it and why they like it." },
    { title: "Approve the scripts", text: "We send ideas and scripts. We shoot only after you say yes." },
    { title: "We shoot and edit", text: "Our team manages the creators, the shoot and the editing." },
    { title: "Post or run as ads", text: "You get ready-to-use videos. We can run them as Meta Ads too." },
  ],
  forHeading: "Is this right for you?",
  forYou: ["You sell a product people need to see in use", "Your current ads look old or get ignored", "You need new videos regularly"],
  notForYou: ["You only want one video to go viral", "You need a film or TV serial made"],
  faqs: [
    { q: "What kind of videos do you make?", a: "Three kinds. Home style: real people using your product at home. Studio: clean, premium product videos. Influencer: known creators talking about your product." },
    { q: "How does the 60-day guarantee work?", a: "If our video doesn't perform within 60 days, we manage your Meta Ads free for one month (worth ₹45,750). You pay only your ad spend." },
    { q: "Do I need to find the creators?", a: "No. We find the right creator, share the brief and manage the shoot." },
    { q: "How long does it take?", a: "It depends on the type and number of videos. We give you clear dates on the call." },
    { q: "Can you also run the ads?", a: "Yes. Take videos and ads together and you pay less than buying them separately." },
    FAQ_99,
  ],
};

export const INFLUENCER_PAGE: ServicePageData = {
  slug: "influencer-marketing",
  name: "Influencer Marketing",
  heading: "Influence that turns viral reach into",
  highlight: "actual sales.",
  intro: "We connect your brand with the right creators, celebrities and pages. We manage everything from first call to final post.",
  cardPoints: ["20,000+ PAN India Creators", "511+ Celebrities", "31 Cr+ Meme & Social Page Reach", "75+ IPL & Sports Icons", "Multi-Language Campaign Reach"],
  defaultPlan: "influencer",
  fromPlan: "influencer",
  bonusHeading: "Use the same videos again",
  bonus: [
    { title: "Turn influencer videos into ads", text: "A good influencer video can keep bringing orders as a Meta Ad. Our ads team can run it for you.", link: { label: "See Meta Ads", to: "/meta-ads" } },
  ],
  getHeading: "What we do for you",
  get: [
    "Find creators who match your product and buyer",
    "Talk to them and agree on the price",
    "Write the brief, so your product is shown the right way",
    "Plan posts in the languages your buyers speak",
    "Manage shoots, dates and approvals",
    "Share the results after the posts go live",
  ],
  stepsHeading: "How it works",
  steps: [
    { title: "Tell us your goal", text: "New launch, more sales or more people knowing your brand." },
    { title: "Choose your creators", text: "We send a list that fits your budget. You pick." },
    { title: "We manage the work", text: "Brief, script, shoot, approval and posting dates." },
    { title: "See what worked", text: "We share the numbers and tell you who to work with again." },
  ],
  forHeading: "Is this right for you?",
  forYou: ["You want people to trust a new brand", "You are launching a product", "You want to reach buyers in different states"],
  notForYou: ["You want fake followers or fake views", "Your product is not ready to sell yet"],
  faqs: [
    { q: "How much does it cost?", a: "It depends on the creator. A small creator costs much less than a celebrity. Tell us your budget and we will suggest who fits." },
    { q: "Can I choose the influencer?", a: "Yes. We send you options and you decide." },
    { q: "Do you work with celebrities and cricketers?", a: "Yes. Our network has 511+ celebrities and 75+ IPL and sports icons. Dates and price depend on each person." },
    { q: "Which languages do you cover?", a: "We have creators from all over India, so we can plan your campaign in more than one language." },
    { q: "Will it bring sales?", a: "We choose creators for buyers, not only for views. Sales also depend on your product, price and website, so we don't promise a fixed number." },
    FAQ_99,
  ],
};

export const WEBSITE_PAGE: ServicePageData = {
  slug: "web-development",
  name: "Website Development",
  heading: "A website that makes it",
  highlight: "easy to buy from you.",
  intro: "We build online stores that open fast, look trustworthy and take orders without confusion.",
  cardPoints: ["Shopify and custom stores", "Made for mobile first", "Fast loading pages", "Simple, short checkout", "Reviews and trust badges in the right place"],
  defaultPlan: "full",
  fromPlan: "website",
  bonusHeading: "Get more from your new website",
  bonus: [
    { title: "Bring buyers to your store", text: "Take the full combo and we also make your videos and run your ads.", link: { label: "See E-com Sales", to: "/ecom-sales" } },
  ],
  getHeading: "What you get",
  get: [
    "A clean design that matches your brand",
    "Product pages that answer buyer questions",
    "Pages that open quickly on mobile",
    "A clear Buy Now button on every product",
    "A short checkout with fewer steps",
    "Reviews, return policy and safety details shown clearly",
  ],
  stepsHeading: "How it works",
  steps: [
    { title: "Share your details", text: "Your products, photos, prices and brand colours." },
    { title: "See the design", text: "We show you how the store will look and make changes." },
    { title: "We build and test", text: "We check every page and place test orders on mobile and desktop." },
    { title: "Go live", text: "Your store opens and you can start taking orders." },
  ],
  forHeading: "Is this right for you?",
  forYou: ["You are starting an online store", "People visit your site but don't buy", "Your site is slow or hard to use on mobile"],
  notForYou: ["You need a mobile app", "You sell only offline and want to keep it that way"],
  faqs: [
    { q: "How much does a website cost?", a: "₹19,500 one time for a new website. If you need changes or updates later, they cost ₹9,750." },
    { q: "Do you build on Shopify?", a: "Yes. We build Shopify stores and custom websites." },
    { q: "Can you fix my current website?", a: "Yes. Book a call and share your link. We will tell you what is stopping people from buying." },
    { q: "Can you also run my ads?", a: "Yes. The full combo has your website, videos and Meta Ads together at a lower price." },
    FAQ_99,
  ],
};

export const ECOM_PAGE: ServicePageData = {
  slug: "ecom-sales",
  name: "E-com Sales",
  heading: "360° Sales Ecosystem:",
  highlight: "ads, videos and website from one team.",
  intro: "Good ads need good videos. Good videos need a good website. We do all three, so you get more orders.",
  cardPoints: SALES_POINTS,
  defaultPlan: "full",
  fromPlan: "starter",
  bonusHeading: "Bonus resources",
  bonus: [GUARANTEE],
  getHeading: "What we do for you",
  get: [
    "Ads: we bring people who are likely to buy",
    "Videos: we show why your product is worth it",
    "Website: we make it easy to place an order",
    "Prepaid orders: we give them priority",
    "Daily tracking: we watch spend, orders and sales",
    "One team: no running between three agencies",
  ],
  stepsHeading: "How it works",
  steps: [
    { title: "We find the problem", text: "Is it the ads, the videos or the website? We check all three." },
    { title: "We fix the website", text: "So the people who visit can buy without trouble." },
    { title: "We make videos and start ads", text: "We test different videos to see which one brings orders." },
    { title: "We track and grow", text: "We check daily and put more money on what sells." },
  ],
  forHeading: "Is this right for you?",
  forYou: ["You have a product and want steady online orders", "You get visitors but few orders", "You are tired of managing many agencies"],
  notForYou: ["You want overnight results", "You don't have stock ready to sell"],
  faqs: [
    { q: "What is included in the full combo?", a: "Website setup, video production and Meta Ads management. All three are done by our team." },
    { q: "I already have a website. Do I need the full combo?", a: "No. Choose Videos + Ads in the price box. If your website needs small changes, we will tell you on the call." },
    { q: "Why do you focus on prepaid orders?", a: "When buyers pay first, fewer orders come back. That saves your delivery cost and protects your profit." },
    FAQ_AD_BUDGET,
    { q: "Do you promise a fixed number of sales?", a: "No. Sales depend on your product, price and market. We share your real numbers with you, good or bad." },
    FAQ_99,
  ],
};

export const SERVICE_PAGES: ServicePageData[] = [ECOM_PAGE, META_PAGE, VIDEO_PAGE, INFLUENCER_PAGE, WEBSITE_PAGE];
