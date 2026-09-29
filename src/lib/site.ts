export const site: {
  name: string;
  role: string;
  /** The short form, on its own — used by About and the preloader. */
  discipline: string;
  email: string;
  /** IANA zone for the footer clock. */
  timeZone: string;
  /** Rendered beside the email in the footer. Omit and the pill isn't drawn. */
  phone?: string;
} = {
  name: "Jhonatan Cárdenas",
  role: "Product Designer & Front-End Engineer",
  discipline: "Product Designer Who Codes",
  email: "jhonatancardenasq@gmail.com",
  phone: "+57 300 443 0678",
  /* The footer clock is meant to tell a client what time it is *for you*, so a
     wrong zone is worse than no clock. Kept at Bogotá, which matches the
     country code above — change it if you're elsewhere. */
  timeZone: "America/Bogota",
};

export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "behance" | "linkedin";
};

export const socials: SocialLink[] = [
  /* Read off this repo's git remote, so it's your actual account. */
  { label: "GitHub", href: "https://github.com/Jhonata230507", icon: "github" },
  /* ---------------------------------------------------------------------
     THESE TWO ARE PLATFORM HOMEPAGES, NOT YOUR PROFILES.
     I don't have your handles, and I'm not guessing them. Paste the real
     URLs in — a social link that lands on a logged-out homepage is worse
     than no link at all.
  --------------------------------------------------------------------- */
  { label: "Behance", href: "https://www.behance.net", icon: "behance" },
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: "linkedin" },
];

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
export type ProcessStep = {
  index: string;
  emoji: string;
  title: string;
  body: string;
};

export const processSteps: ProcessStep[] = [
  {
    index: "01",
    emoji: "🕵️",
    title: "The Detective",
    body: "Every project starts with curiosity. I dig into the idea, inspect every detail, and ask the uncomfortable questions before drawing a single pixel. A good solution begins with understanding the real problem.",
  },
  {
    index: "02",
    emoji: "📚",
    title: "The Researcher",
    body: "I never reinvent the wheel without checking if someone already built a better one. I explore previous work, competitors, industry patterns, and visual references to learn what works—and what doesn't.",
  },
  {
    index: "03",
    emoji: "💡",
    title: "The Inventor",
    body: "Now the fun begins. I connect the dots, brainstorm possibilities, and imagine how the experience should feel. This is where strategy meets creativity.",
  },
  {
    index: "04",
    emoji: "✏️",
    title: "The Builder",
    body: "I quickly sketch low-fidelity wireframes to validate ideas instead of polishing assumptions. Fast iterations beat perfect guesses every time.",
  },
  {
    index: "05",
    emoji: "💬",
    title: "The Sidekick Checkpoint",
    body: "I share the concept early, gather feedback, challenge my own thinking, and refine the direction. Great products are built through collaboration, not ego.",
  },
  {
    index: "06",
    emoji: "🎨",
    title: "The Hero Reveal",
    body: "With validated ideas and clear direction, I craft the final interface—turning rough concepts into polished, user-centered experiences that are ready for development.",
  },
];

export const projects: Project[] = [
  { id: "design-system", index: "01", title: "Design system", meta: "Product design · Front-end", tint: "cyan" },
  { id: "checkout-flow", index: "02", title: "Checkout flow", meta: "UX research · UI design", tint: "amber" },
  { id: "mobile-onboarding", index: "03", title: "Mobile onboarding", meta: "Product design · Prototyping", tint: "lime" },
];
