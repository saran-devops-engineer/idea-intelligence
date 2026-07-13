export const APP_ROUTES = {
  home: "/",
  record: "/record",
  search: "/search",
  library: "/library",
  settings: "/settings",
  interview: (ideaId: string) => `/ideas/${ideaId}/interview`,
  knowledge: (ideaId: string) => `/ideas/${ideaId}/knowledge`,
} as const;

export type NavLabel = "Home" | "Library" | "Record" | "Search" | "Settings";

export const NAV_ITEMS: ReadonlyArray<{ href: string; label: NavLabel }> = [
  { href: APP_ROUTES.home, label: "Home" },
  { href: APP_ROUTES.library, label: "Library" },
  { href: APP_ROUTES.record, label: "Record" },
  { href: APP_ROUTES.search, label: "Search" },
  { href: APP_ROUTES.settings, label: "Settings" },
];
