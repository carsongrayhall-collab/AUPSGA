export type DropdownItem = {
  label: string;
  href: string;
  external?: boolean;
};

export type NavItem = {
  label: string;
  href?: string;
  items?: DropdownItem[];
};

export const navItems: NavItem[] = [
  { label: "HOME", href: "/" },
  {
    label: "YOUR STUDENT GOVERNMENT",
    items: [
      { label: "THE EXECUTIVE TEAM", href: "/execs" },
      { label: "SENATORS", href: "/reps" },
      { label: "COMMITTEES", href: "/committees" },
      { label: "VOTING RECORDS", href: "/student-government/voting-records" },
      { label: "BOOK AN APPOINTMENT", href: "/student-government/book-an-appointment" },
    ],
  },
  {
    label: "TREASURY",
    items: [
      { label: "THE TREASURER", href: "/treasury/treasurer" },
      { label: "TREASURY RECORDS", href: "/treasury/records" },
      { label: "BUDGET APPROVALS HISTORY", href: "/treasury/budget-approvals-history" },
      { label: "HOW DO I GET MY MONEY?", href: "/treasury/how-do-i-get-my-money" },
      { label: "TREASURY TIMELINE", href: "/treasury/timeline" },
      { label: "BOOK AN APPOINTMENT", href: "https://calendly.com/a120125-aup/30min", external: true },
    ],
  },
  {
    label: "RESOURCES",
    items: [
      { label: "OUR CONSTITUTION & BYLAWS", href: "/resources/constitution-bylaws" },
      { label: "AGENDAS & MINUTES", href: "/resources/agendas-minutes" },
      { label: "RESOLUTIONS", href: "/resources/resolutions" },
      { label: "VOTING RECORDS", href: "/resources/voting-records" },
      { label: "FORMS & TEMPLATES", href: "/resources/forms-templates" },
      { label: "CLUB INFORMATION", href: "/resources/club-information" },
      { label: "OMBUDSPERSON", href: "/resources/ombudsperson" },
    ],
  },
  {
    label: "ENGAGEMENT",
    items: [
      { label: "CALENDAR", href: "/engagement/calendar" },
      { label: "INITIATIVES", href: "/engagement/initiatives" },
      { label: "MERCH SHOP", href: "/engagement/merch-shop" },
    ],
  },
];

function validLink(value: unknown): value is string {
  if (typeof value !== "string" || !value || value.length > 2048 || /[\s\\\u0000-\u001f]/.test(value)) return false;
  if (/^\/(?!\/)/.test(value)) return true;
  try { return ["https:", "http:", "mailto:", "tel:"].includes(new URL(value).protocol); } catch { return false; }
}

export function parseNavigation(value: unknown): NavItem[] | null {
  if (!Array.isArray(value) || value.length > 20) return null;
  const result: NavItem[] = [];
  const label = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= 120;
  for (const raw of value) {
    if (!raw || typeof raw !== "object" || !label(raw.label)) return null;
    const items: DropdownItem[] = [];
    if (raw.items !== undefined) {
      if (!Array.isArray(raw.items) || raw.items.length > 40) return null;
      for (const child of raw.items) {
        if (!child || !label(child.label) || !validLink(child.href)) return null;
        items.push({ label: child.label.trim(), href: child.href, external: /^https?:/i.test(child.href) });
      }
    }
    if (raw.href !== undefined && raw.href !== "" && !validLink(raw.href)) return null;
    if (!raw.href && !items.length) return null;
    result.push({ label: raw.label.trim(), ...(raw.href ? { href: raw.href } : {}), ...(items.length ? { items } : {}) });
  }
  return result;
}
