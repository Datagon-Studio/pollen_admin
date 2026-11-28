export const CLIENT_ROLES = [
  { id: "admin", label: "Admin" },
  { id: "officer", label: "Officer" },
  { id: "collector", label: "Collector" },
] as const;

export type ClientRole = (typeof CLIENT_ROLES)[number]["id"];

export const CLIENT_PAGES = [
  { id: "dashboard", label: "Dashboard" },
  { id: "members", label: "Members" },
  { id: "funds", label: "Funds" },
  { id: "contributions", label: "Contributions" },
  { id: "expenses", label: "Expenses" },
  { id: "settlements", label: "Settlements" },
  { id: "public-settings", label: "Public settings" },
  { id: "reports", label: "Reports" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
] as const;

export type ClientPageId = (typeof CLIENT_PAGES)[number]["id"];

export function defaultPagesForRole(role: ClientRole): ClientPageId[] {
  if (role === "admin") return CLIENT_PAGES.map((page) => page.id);
  if (role === "officer") {
    return [
      "dashboard",
      "members",
      "funds",
      "contributions",
      "expenses",
      "settlements",
      "reports",
      "activity",
    ];
  }
  return ["dashboard", "members", "contributions", "expenses"];
}

export function roleLabel(role: string): string {
  return CLIENT_ROLES.find((item) => item.id === role)?.label ?? role;
}
