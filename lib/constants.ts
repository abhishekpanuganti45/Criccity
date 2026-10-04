export const SITE_URL = "https://www.criccity.in"
export const SITE_NAME = "CricCity"
export const SITE_DESCRIPTION =
  "Stats, insights, and cricket culture. CricCity is the fan-first platform for everything cricket."

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ""

export const TWITTER_HANDLE = "@criccityupdates"

export const SOCIAL_URLS = {
  twitter: "https://x.com/criccityupdates",
  instagram: "https://www.instagram.com/criccityupdates",
  facebook: "https://www.facebook.com/thecriccity",
  reddit: "https://www.reddit.com/u/criccity",
  youtube: "https://www.youtube.com/@criccityupdates",
} as const

export const DEFAULT_OG_IMAGE = {
  url: SITE_URL + "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "CricCity — Cricket Stats, Insights & Fan Culture",
}

export const CONTACT_EMAIL = "teamcriccity@gmail.com"

