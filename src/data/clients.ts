/**
 * Client and product marks shown in the Trusted by strip. The source files vary
 * in proportion, so the strip gives each one a consistent visual frame.
 */
type Client = {
  name: string;
  logo: string;
  /** Used when the official identity pairs a small symbol with a text wordmark. */
  wordmark?: string;
  wordmarkStyle?: "terminal" | "product";
  /** Converts dark artwork to white so it remains legible on the ink surface. */
  invert?: boolean;
};

export const clients: readonly Client[] = [
  { name: "DoIt Hellas", logo: "/logos/doit.png" },

  { name: "Plug & Play", logo: "/logos/plugandplay.png", invert: true },

  { name: "CSSIgniter", logo: "/logos/cssigniter.svg" },
  { name: "Welcome", logo: "/logos/welcome.svg" },
  { name: "Angels", logo: "/logos/angels.png" },
  {
    name: "Trilateral Research",
    logo: "/logos/trilateral-research.svg",
    invert: true,
  },
  { name: "Helic", logo: "/logos/helic.svg" },
  {
    name: "Funded",
    logo: "/logos/funded-mark.svg",
    wordmark: "Funded",
    wordmarkStyle: "product",
  },
  { name: "Comvest", logo: "/logos/comvest.jpg" },

  { name: "Racing Manual", logo: "/logos/racing-manual.png" },

  { name: "Lekso", logo: "/logos/lekso.png" },
  { name: "Gatime", logo: "/logos/gatime.png" },
];
