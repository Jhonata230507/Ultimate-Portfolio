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
