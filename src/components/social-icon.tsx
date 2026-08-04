import type { SocialLink } from "@/lib/site";

/**
 * Brand marks, as single paths on a 24-unit grid.
 *
 * Inline rather than files or a package: three paths don't justify a
 * dependency, and inline SVG inherits `currentColor`, so the marks pick up
 * their hover state from the link around them instead of needing a second
 * asset for each state.
 *
 * These were rendered and checked by eye before being committed — a brand mark
 * transcribed slightly wrong doesn't error, it just draws something subtly
 * embarrassing.
 */
const paths: Record<SocialLink["icon"], string> = {
  github:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  behance:
    "M7.799 5.698c.589 0 1.12.051 1.606.156.483.102.9.273 1.244.507.343.235.612.548.804.938.188.386.281.871.281 1.443 0 .619-.14 1.137-.421 1.551-.284.417-.7.753-1.245 1.013.75.216 1.31.596 1.68 1.14.365.545.553 1.202.553 1.966 0 .619-.12 1.15-.359 1.604-.234.454-.552.822-.951 1.106-.398.28-.859.489-1.374.629-.512.135-1.031.207-1.586.207H0V5.698h7.799zm-.351 4.972c.482 0 .878-.114 1.189-.343.311-.228.464-.6.464-1.116 0-.286-.051-.522-.152-.708-.104-.187-.239-.33-.409-.435-.171-.104-.36-.174-.581-.213-.221-.038-.442-.058-.663-.058H3.457v2.873h3.991zm.216 5.239c.246 0 .486-.024.703-.075.223-.048.421-.132.594-.243.171-.114.311-.271.415-.464.104-.196.155-.446.155-.75 0-.6-.169-1.028-.508-1.284-.336-.255-.786-.384-1.343-.384H3.457v3.2h4.207zm7.83.246c.446.446 1.09.669 1.929.669.6 0 1.121-.152 1.552-.457.435-.303.699-.622.804-.955h2.409c-.385 1.199-.977 2.056-1.775 2.575-.798.516-1.756.775-2.883.775-.774 0-1.472-.126-2.101-.375-.63-.246-1.169-.598-1.618-1.056-.446-.457-.79-.998-1.032-1.63-.24-.63-.361-1.324-.361-2.079 0-.734.126-1.421.374-2.055.24-.633.585-1.18 1.032-1.639.446-.462.981-.826 1.612-1.093.628-.264 1.315-.398 2.084-.398.849 0 1.586.158 2.216.475.63.315 1.146.735 1.545 1.257.402.526.69 1.126.868 1.804.176.677.24 1.39.19 2.144h-7.639c0 .765.24 1.494.674 1.94zm3.359-5.234c-.362-.396-.94-.607-1.665-.607-.474 0-.868.081-1.181.242-.315.16-.564.36-.759.594-.192.239-.33.487-.407.751-.078.264-.129.501-.147.708h4.719c-.069-.741-.271-1.293-.56-1.688zM14.51 6.394h5.983v1.532H14.51z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

/**
 * Each mark in its own colour, as classes rather than values — Tailwind only
 * generates what it can see written down, so a hex assembled at runtime
 * produces no CSS at all.
 *
 * GitHub is the exception and has to be. Its brand colour is #181717, which on
 * a near-black page is invisible; white is what GitHub itself uses on dark
 * backgrounds, so that's what this uses too.
 *
 * The two blues are the official values and both clear 3:1 against `ink-900`
 * — the threshold that applies to icons, since they carry meaning without
 * being text.
 */
export const brand: Record<SocialLink["icon"], string> = {
  github: "text-haze-100 border-white/20 hover:border-white/45 hover:bg-white/8",
  behance:
    "text-[#1769ff] border-[#1769ff]/35 hover:border-[#1769ff]/70 hover:bg-[#1769ff]/12",
  linkedin:
    "text-[#0a66c2] border-[#0a66c2]/35 hover:border-[#0a66c2]/70 hover:bg-[#0a66c2]/12",
};

export function SocialIcon({
  icon,
  className,
}: {
  icon: SocialLink["icon"];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={className}
    >
      <path d={paths[icon]} />
    </svg>
  );
}
