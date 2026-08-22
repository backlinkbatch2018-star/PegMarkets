export const site = {
  name: "PEG Markets",
  shortName: "PEG",
  tagline: "Pinpoint the setup. Read the market.",
  description: "Turn any ticker into a clear read on trend, momentum, relative strength and risk.",
  url: process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://pegmarkets.com",
  productionUrl: "https://pegmarkets.com",
  twitter: "@pegmarkets",
} as const;

export const disclaimer =
  "PEG Markets provides market research and educational information only. Nothing on this platform constitutes investment advice or a recommendation to buy, sell or hold any security. Market data may be delayed.";

export const nav = [
  { label: "Markets", href: "/#analyze" },
  { label: "Pulse", href: "/pulse" },
  { label: "Compare", href: "/compare" },
  { label: "Method", href: "/method" },
  { label: "Pricing", href: "/pricing" },
] as const;

export const limits = {
  anonymousDailyAnalyses: 3,
  proDailyAnalyses: 100,
  deskDailyAnalyses: 500,
  anonymousCompare: 2,
  proCompare: 4,
} as const;
