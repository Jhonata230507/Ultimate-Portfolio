export const site = {
  name: "Jhonatan Cárdenas",
  role: "Product Designer & Front-End Engineer",
  email: "jhonatan.cardenas@alegra.com",
} as const;

export type NavItem = {
  /** Element id of the section this links to. */
  id: string;
  label: string;
  /** Two-digit index rendered next to the label. */
  index: string;
};

export const navItems: NavItem[] = [
  { id: "about", label: "About", index: "01" },
  { id: "work", label: "Work", index: "02" },
  { id: "process", label: "Process", index: "03" },
];

export type Project = {
  id: string;
  index: string;
  title: string;
  /** Short kicker under the title — discipline, client, year. */
  meta: string;
  /** Which of the palette's accents colours this project's card. */
  tint: "cyan" | "amber" | "lime";
  /**
   * Path under /public/work. Leave it off and the card draws a tinted panel
   * instead, the same way the monitor falls back to a boot screen with no
   * clips — the layout never depends on the asset being there yet.
   */
  image?: string;
};

/**
 * PLACEHOLDERS. The titles below are generic slots, not real case studies —
 * swap in actual project names, and drop cover images into /public/work.
 * The section reads its length from this array, so a fourth entry extends the
 * stack and its scroll runway on its own.
 */
export const projects: Project[] = [
  { id: "design-system", index: "01", title: "Design system", meta: "Product design · Front-end", tint: "cyan" },
  { id: "checkout-flow", index: "02", title: "Checkout flow", meta: "UX research · UI design", tint: "amber" },
  { id: "mobile-onboarding", index: "03", title: "Mobile onboarding", meta: "Product design · Prototyping", tint: "lime" },
];
