import { readdirSync } from "node:fs";
import path from "node:path";

import Image from "next/image";

import { CvViewer } from "@/components/cv-viewer";
import { LocalTime } from "@/components/local-time";
import { Reveal } from "@/components/reveal";
import { brand, SocialIcon } from "@/components/social-icon";
import { ACCENT, GUTTER } from "@/lib/layout";
import { site, socials } from "@/lib/site";

/* Bigger than About's tags: these are targets you have to hit, not labels. */
const PILL =
  "inline-flex items-center rounded-full border px-5 py-3 text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

/**
 * Looks for a file in /public by name, trying each base against each extension
 * in order of preference. Returns the URL, or null when nothing is there.
 *
 * A filesystem check rather than a path in the config because it runs once, at
 * build, in a server component: the file is either present or it isn't, and
 * neither case can produce the broken image or dead link that a hardcoded path
 * would give you before the asset lands. Drop the file in and it appears.
 *
 * Deliberately reads the directory instead of testing candidate paths. Windows
 * filesystems are case-insensitive, so `existsSync("public/me.png")` answers
 * *true* for a file actually named `Me.png` — and the `/me.png` URL that
 * follows from it then 404s on a Linux host. Matching case-insensitively but
 * emitting the real entry is what makes the two agree.
 */
function readPublic(dir = "") {
  try {
    return readdirSync(path.join(process.cwd(), "public", dir));
  } catch {
    return [];
  }
}

/* Filenames become URLs, and these are hand-dropped assets — spaces and
   accents are entirely likely. Encoding the segment costs nothing and is the
   difference between a link that works and one that quietly 404s. */
const urlFor = (dir: string, file: string) =>
  `/${dir ? `${dir}/` : ""}${encodeURIComponent(file)}`;

function findInPublic(bases: string[], extensions: string[]) {
  const entries = readPublic();
  for (const base of bases) {
    for (const ext of extensions) {
      const found = entries.find((e) => e.toLowerCase() === base + ext);
      if (found) return urlFor("", found);
    }
  }
  return null;
}

/**
 * The CV, in both the forms the viewer needs.
 *
 * `public/files` is checked first and by extension rather than by name: a CV
 * arrives called whatever the export was called — `Jhonatan_Cardenas_Resume` —
 * and demanding it be renamed to match a list is a rule nobody remembers. One
 * document in a folder called `files` is unambiguous.
 *
 * The image is the mobile answer. Phones can't render an embedded PDF — iOS
 * shows one unscrollable page, Android usually refuses outright — so a picture
 * of the same page is what makes an in-page view possible there at all.
 */
const CV_DOCS = [".pdf", ".docx", ".doc"];
const CV_IMAGES = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

function findCv() {
  const entries = readPublic("files");
  const pick = (extensions: string[]) =>
    entries.find((e) => extensions.some((ext) => e.toLowerCase().endsWith(ext)));

  const doc = pick(CV_DOCS);
  const image = pick(CV_IMAGES);

  return {
    doc: doc
      ? urlFor("files", doc)
      : findInPublic(["cv", "resume", "curriculum"], CV_DOCS),
    image: image ? urlFor("files", image) : null,
  };
}

export function Footer() {
  const portrait = findInPublic(
    ["me", "portrait"],
    [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  );

  /* The button is shown whether or not a document is found, so this falls back
     to a canonical name — the CTA can be positioned before the asset exists. */
  const cv = findCv();

  /* The page is statically prerendered, so this is the build year. That's the
     right behaviour for a copyright line — it should change when the site is
     redeployed, not silently at midnight on New Year in the visitor's zone. */
  const year = new Date().getFullYear();

  /* Same mailto the header's "Let's talk" uses, so every route to contact
     lands in the same place. */
  const mailto = `mailto:${site.email}`;

  return (
    /* Two elements, because the fill has to be full-bleed while the content
       stays on the page's measure — `GUTTER` carries `max-w-6xl mx-auto`, so
       colouring that element would paint a stripe down the middle of the page
       instead of a footer. Outer takes the background, inner takes the column. */
    <footer id="contact" className="w-full bg-ink-700">
      <div className={`${GUTTER} pt-28 pb-10 sm:pt-36`}>
        <Reveal>
          {/* The portrait sits inside the heading rather than above it, so it
              reads as part of the line. Sized in `em`, so it scales with the
              heading's own clamp instead of needing its own breakpoints —
              which is also why the flex lives on the heading itself now that
              the line no longer wraps. */}
          <h2 className="flex items-center gap-4 text-[clamp(2.5rem,8.5vw,6rem)] leading-[0.95] font-medium tracking-[-0.04em] sm:gap-7">
            {portrait ? (
              <span className="relative size-[0.9em] shrink-0 overflow-hidden rounded-full ring-1 ring-white/12">
                <Image
                  src={portrait}
                  alt={site.name}
                  fill
                  sizes="(max-width: 640px) 96px, 160px"
                  /* Framed off the upper middle: the crop is a circle and the
                     source is a portrait, so centring it would cut the face in
                     favour of the chest. */
                  className="object-cover object-[50%_28%]"
                />
              </span>
            ) : (
              /* `ink-500`, not `ink-700` — that used to read as a raised disc
                 against the page, and now that the footer itself is `ink-700`
                 it would be the same colour as its own background. */
              <span
                aria-hidden
                className="grid size-[0.9em] shrink-0 place-items-center rounded-full border border-white/12 bg-ink-500 font-mono text-[0.22em] tracking-[0.14em] text-haze-300"
              >
                JC
              </span>
            )}
            Let&rsquo;s talk
          </h2>
        </Reveal>

        {/* The rule and the button share a box so the circle can sit centred on
            the line, the way it does when a designer draws it. The button
            overhangs by half its own height, which the margin below accounts
            for. */}
        <div className="relative mt-16 sm:mt-24">
          <div className="h-px w-full bg-white/12" />
          <a
            href={mailto}
            className="absolute top-1/2 right-0 grid size-28 -translate-y-1/2 place-items-center rounded-full bg-neon-cyan text-center text-sm font-medium text-ink-900 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-cyan sm:size-36"
          >
            Get in touch
          </a>
        </div>

        <Reveal className="mt-24 sm:mt-32">
          {/* Contact pills carry the accents rather than the neutral
              `btn-ghost` they had. Written out instead of layered over that
              utility: it sets its own border and text colour, and both live in
              the same Tailwind layer, so which one wins comes down to generated
              source order rather than the order they're listed here. */}
          <div className="flex flex-wrap gap-3">
            <a
              href={mailto}
              className={`${PILL} ${ACCENT.cyan} hover:border-neon-cyan/60 hover:bg-neon-cyan/16`}
            >
              {site.email}
            </a>
            {site.phone && (
              <a
                /* `tel:` wants digits, not the spacing that makes a number
                   readable on screen. */
                href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}
                className={`${PILL} ${ACCENT.lime} hover:border-neon-lime/60 hover:bg-neon-lime/16`}
              >
                {site.phone}
              </a>
            )}

            {/* Reads it on the page instead of handing over a file. The pill
                styling is passed in so all three stay one set — only the
                behaviour differs. */}
            <CvViewer
              doc={cv.doc ?? "/cv.pdf"}
              image={cv.image}
              className={`${PILL} ${ACCENT.amber} hover:border-neon-amber/60 hover:bg-neon-amber/16`}
            />
          </div>

          {/* Sits with the contact details, where someone who has decided to
              get in touch is already looking — rather than in the small print
              at the very bottom. */}
          {socials.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-3">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    /* The mark carries no text, so the name has to reach
                       assistive tech some other way — the icon itself is
                       `aria-hidden` and this label is what gets announced. */
                    aria-label={social.label}
                    /* `outline-current` so the focus ring picks up the brand
                       colour too, instead of one fixed accent sitting oddly
                       against three different marks. */
                    className={`grid size-12 place-items-center rounded-full border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${brand[social.icon]}`}
                  >
                    <SocialIcon
                      icon={social.icon}
                      className="size-[1.125rem]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        {/* Only two items left down here now that the socials have moved up, so
            a flex row rather than a grid built for three columns. */}
        <div className="mt-24 flex flex-wrap gap-x-14 gap-y-8 border-t border-white/10 pt-8">
          <div>
            <p className="eyebrow mb-2">Version</p>
            <p className="text-sm text-haze-300">{year} © Edition</p>
          </div>

          <div>
            <p className="eyebrow mb-2">Local time</p>
            <p className="text-sm text-haze-300 tabular-nums">
              <LocalTime />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
