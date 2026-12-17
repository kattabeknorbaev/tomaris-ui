// Canonical production origin. www is canonical (apex 308-redirects to www at
// the Cloudflare edge), so every canonical tag, sitemap entry, robots ref, and
// OpenGraph URL must resolve here — NOT the tomaris-ui.vercel.app deploy domain,
// which would split ranking signal across two hosts.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://www.tomaris.ai";

export const SITE_NAME = "Tomaris";

// Founder Telegram profiles double as authoritative sameAs links for the
// Organization knowledge graph.
const SAME_AS = [
  "https://t.me/NorbayevKattabek",
  "https://t.me/javohir_matniyazov",
];

// Organization + WebSite structured data, injected once in the root layout.
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: "Tomaris AI",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        description:
          "Ask questions, draft replies and read documents in Uzbek, Russian or English.",
        foundingDate: "2025",
        founders: [
          { "@type": "Person", name: "Kattabek Norbayev" },
          { "@type": "Person", name: "Javohir Matniyazov" },
        ],
        areaServed: ["Uzbekistan", "Central Asia"],
        sameAs: SAME_AS,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["uz", "ru", "en"],
      },
    ],
  };
}
