/**
 * Reviews shown on every service page.
 *
 * Only add reviews a real client gave you (Google, WhatsApp, email), in their own words and with
 * their permission. The list appears on the site as soon as there is one review here.
 */
export interface ClientReview {
  name: string;
  /** e.g. "Founder, Brand Name" */
  business: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
}

export const CLIENT_REVIEWS: ClientReview[] = [
  // { name: "", business: "", rating: 5, text: "" },
];

/** Google Business rating, as shown in public/google-ranking-mumbai.jpg */
export const GOOGLE_RATING = { score: "5.0", count: 36 };

/** Reports sent to clients on WhatsApp. Numbers are copied from the screenshots. */
export const CLIENT_CHATS = [
  { brand: "Woodsify", period: "June 2025", result: "₹4,74,306 sales", detail: "from ₹83,442 ad spend", image: "/whatsappss/whatsapp-4.png" },
  { brand: "Ideabaaz, Zee TV", period: "2–8 June 2025", result: "45 units sold", detail: "from ₹13,500 ad spend", image: "/whatsappss/whatsapp-10.png" },
];
