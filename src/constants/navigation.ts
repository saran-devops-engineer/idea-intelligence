export const APP_ROUTES = {
  home: "/",
  record: "/record",
  search: "/search",
  settings: "/settings",
} as const;

export const NAV_ITEMS = [
  { href: APP_ROUTES.home, label: "Home" },
  { href: APP_ROUTES.record, label: "Record" },
  { href: APP_ROUTES.search, label: "Search" },
  { href: APP_ROUTES.settings, label: "Settings" },
] as const;
