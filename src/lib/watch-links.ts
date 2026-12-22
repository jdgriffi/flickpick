import type { WatchOffer } from "./types";

/**
 * Outbound links for the "Where to watch" list.
 *
 * Why search links and not deep links: TMDB's watch/providers data (sourced from
 * JustWatch) says *which* services carry a title, but never the URL of the title on
 * that service, and we hold no service-specific ids (Netflix id, Apple id, ...).
 * JustWatch's deep-link API is a paid partner product, and scraping TMDB/JustWatch
 * pages breaks their terms. So each row links to the service's own search for the
 * title, or to its homepage when it has no reliable search URL. The per-title TMDB
 * watch page (which does carry real deep links) is linked under the list.
 */

type LinkSpec = {
  home: string;
  /** Build a search URL from an already-encoded query. Omit when no stable search URL exists. */
  search?: (q: string) => string;
};

const amazonSearch: LinkSpec = {
  home: "https://www.amazon.com/gp/video/storefront",
  search: (q) => `https://www.amazon.com/s?k=${q}&i=instant-video`,
};

const appleSearch: LinkSpec = {
  home: "https://tv.apple.com",
  search: (q) => `https://tv.apple.com/search?term=${q}`,
};

const fandangoSearch: LinkSpec = {
  home: "https://athome.fandango.com",
  search: (q) => `https://athome.fandango.com/content/browse/search?searchString=${q}`,
};

/** Keyed by lower-cased display name, as WatchOffer.name gives it (brand short names and raw TMDB names). */
const LINKS: Record<string, LinkSpec> = {
  // Subscription
  netflix: { home: "https://www.netflix.com", search: (q) => `https://www.netflix.com/search?q=${q}` },
  prime: amazonSearch,
  "amazon prime video": amazonSearch,
  freevee: amazonSearch,
  // Disney+ has no working search URL; a Google search usually lands on the title
  // with a "Watch on Disney+" button.
  "disney+": {
    home: "https://www.disneyplus.com",
    search: (q) => `https://www.google.com/search?q=${q}+on+disney+plus`,
  },
  "hbo max": { home: "https://www.hbomax.com" },
  hulu: { home: "https://www.hulu.com", search: (q) => `https://www.hulu.com/search?q=${q}` },
  "apple tv+": appleSearch,
  "paramount+": { home: "https://www.paramountplus.com" },
  peacock: {
    home: "https://www.peacocktv.com",
    search: (q) => `https://www.peacocktv.com/watch/search?q=${q}`,
  },
  britbox: { home: "https://www.britbox.com" },
  starz: { home: "https://www.starz.com" },
  "amc+": { home: "https://www.amcplus.com" },
  "mgm+": { home: "https://www.mgmplus.com" },
  criterion: {
    home: "https://www.criterionchannel.com",
    search: (q) => `https://www.criterionchannel.com/search?q=${q}`,
  },
  crunchyroll: {
    home: "https://www.crunchyroll.com",
    search: (q) => `https://www.crunchyroll.com/search?q=${q}`,
  },
  "hallmark+": { home: "https://www.hallmarkplus.com" },
  // Live TV (sign-in required, no public search URL)
  fubotv: { home: "https://www.fubo.tv" },
  fubo: { home: "https://www.fubo.tv" },

  // Free / ad-supported
  tubi: { home: "https://tubitv.com", search: (q) => `https://tubitv.com/search/${q}` },
  pluto: { home: "https://pluto.tv" },
  roku: {
    home: "https://therokuchannel.roku.com",
    search: (q) => `https://therokuchannel.roku.com/search/${q}`,
  },
  plex: { home: "https://watch.plex.tv" },
  crackle: { home: "https://www.crackle.com" },
  vix: { home: "https://vix.com" },

  // Rent / buy stores
  "amazon video": amazonSearch,
  "apple tv store": appleSearch,
  "apple tv": appleSearch,
  "google play movies": {
    home: "https://play.google.com/store/movies",
    search: (q) => `https://play.google.com/store/search?q=${q}&c=movies`,
    },
  youtube: {
    home: "https://www.youtube.com/movies",
    search: (q) => `https://www.youtube.com/results?search_query=${q}`,
    },
  "fandango at home": fandangoSearch,
  vudu: fandangoSearch,
  "microsoft store": {
    home: "https://www.microsoft.com/en-us/store/movies-and-tv",
    search: (q) => `https://www.microsoft.com/en-us/search/shop/movies?q=${q}`,
    },
  "spectrum on demand": { home: "https://ondemand.spectrum.net" },
};

/**
 * TMDB provider ids for when a service's display name drifts (TMDB renames stores
 * now and then). Only consulted after the name lookup misses, because demo-mode
 * offers use placeholder ids.
 */
const ID_KEYS: Record<number, string> = {
  2: "apple tv store",
  3: "google play movies",
  7: "fandango at home",
  10: "amazon video",
  68: "microsoft store",
  192: "youtube",
  257: "fubotv",
  457: "vix",
  486: "spectrum on demand",
};

export type WatchLink = {
  url: string;
  /** True when the URL searches the service for the title; false for a homepage. */
  isSearch: boolean;
};

/**
 * Searches use the title alone: adding the year made store searches (e.g. Google
 * Play) return nothing for titles they carry.
 */
export function watchLink(
  offer: Pick<WatchOffer, "providerId" | "name">,
  title: string,
): WatchLink | null {
  const spec = LINKS[offer.name.toLowerCase()] ?? LINKS[ID_KEYS[offer.providerId] ?? ""];
  if (!spec) return null;
  if (!spec.search) return { url: spec.home, isSearch: false };

  return { url: spec.search(encodeURIComponent(title)), isSearch: true };
}
