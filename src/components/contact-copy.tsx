"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { SocialIcon, brand } from "@/components/social-icon";
import { site, socials } from "@/lib/site";

/* ------------------------------------------------------------------
   Copying text, in a browser that may not have a clipboard.

   `navigator.clipboard` only exists in a secure context — HTTPS, or
   `localhost`. The moment this site is opened from another device on the
   network, which is how it gets looked at on a phone, the origin is a bare
   IP over http and the whole API is simply `undefined`. Not a rejected
   promise: not there at all. A button that quietly does nothing on every
   device except the one it was built on is worse than no button.

   So: the real API when it exists, and the deprecated one when it doesn't.
   `execCommand("copy")` has no secure-context requirement and still works
   everywhere that matters.

   The iOS branch is not superstition. Safari will not select the contents of
   a `readonly` textarea, so `execCommand` copies an empty selection and
   reports success; making the node editable and selecting a Range over it is
   what actually puts the text on the pasteboard.

   Returns whether it worked, because the caller has to be able to say so —
   silently pretending is the failure mode this whole comment exists to avoid.
------------------------------------------------------------------- */
async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Permission refused, or the document wasn't focused. Fall through. */
    }
  }

  if (typeof document === "undefined") return false;

  const field = document.createElement("textarea");
  field.value = text;
  /* Off-screen rather than `display: none` — a hidden node has no selectable
     text. Fixed and zero-opacity keeps it out of the way without the page
     jumping to it. */
  field.setAttribute("aria-hidden", "true");
  field.style.cssText =
    "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none;";
  document.body.appendChild(field);

  let ok = false;
  try {
    const isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);
    if (isIOS) {
      field.contentEditable = "true";
      field.readOnly = false;
      const range = document.createRange();
      range.selectNodeContents(field);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      field.setSelectionRange(0, text.length);
    } else {
      field.select();
    }
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(field);
  }

  return ok;
}

type Contact = {
  id: string;
  /** Spoken and shown. "Email", not "Copy email" — the verb is the button's. */
  label: string;
  value: string;
  mark: "mail" | "phone" | "linkedin";
};

/* Solid marks on the same 24-unit grid as `SocialIcon`, so the three sit at
   one weight — a hairline envelope next to LinkedIn's filled tile reads as
   two sets of icons that happened to end up together. From Heroicons (MIT). */
const marks: Record<"mail" | "phone" | "check", string[]> = {
  mail: [
    "M1.5 8.67v8.58A2.25 2.25 0 0 0 3.75 19.5h16.5a2.25 2.25 0 0 0 2.25-2.25V8.67l-9.47 5.69a2.25 2.25 0 0 1-2.06 0L1.5 8.67Z",
    "M22.5 6.908V6.75A2.25 2.25 0 0 0 20.25 4.5H3.75A2.25 2.25 0 0 0 1.5 6.75v.158l10.03 6.02a.75.75 0 0 0 .69 0L22.5 6.908Z",
  ],
  phone: [
    "M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z",
  ],
  check: [
    "M19.916 4.626a.75.75 0 0 1 .208 1.04l-9 13.5a.75.75 0 0 1-1.154.114l-6-6a.75.75 0 0 1 1.06-1.06l5.353 5.353 8.493-12.74a.75.75 0 0 1 1.04-.207Z",
  ],
};

/* ------------------------------------------------------------------
   Colour.

   Not invented here: the footer already answers this question, and two
   different schemes for the same three contacts on one page is the kind of
   thing you feel before you can name it. Email is cyan and phone is lime
   there, and the socials take `brand`, which carries LinkedIn's own #0a66c2
   — a value that comment block already records as clearing 3:1 against
   `ink-900`, the ratio an icon has to meet to be carrying meaning rather
   than decorating.

   Written out per contact rather than assembled from a hue, because Tailwind
   only generates what it can read in the source: a class built at runtime
   produces no CSS at all.
------------------------------------------------------------------- */
const TONE: Record<string, string> = {
  email:
    "text-neon-cyan border-neon-cyan/30 hover:border-neon-cyan/60 hover:bg-neon-cyan/12",
  phone:
    "text-neon-lime border-neon-lime/30 hover:border-neon-lime/60 hover:bg-neon-lime/12",
  linkedin: brand.linkedin,
};

/* The confirmed state, and it has to override the tone rather than sit beside
   it — phone is already lime, so a lime tick on a lime button would be no
   change at all. The fill is what reads, at every tone. */
const DONE =
  "border-neon-lime bg-neon-lime/18 text-neon-lime hover:border-neon-lime hover:bg-neon-lime/18";

function Mark({ name }: { name: "mail" | "phone" | "check" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className="size-4"
    >
      {marks[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * The three contacts, in the bar's right-hand column.
 *
 * That column has always been there and has always been empty — it was a
 * counterweight, an equal `1fr` holding the nav centred against the wordmark.
 * It still does that job; it just has something in it now.
 *
 * Clicking copies rather than navigating. A `mailto:` is a gamble on what the
 * machine has configured and a dead end on plenty of desktops; the address
 * itself is what someone actually wants, and the footer still carries real
 * `mailto:` and `tel:` links for anyone who'd rather launch something.
 */
export function ContactCopy({
  className = "",
  variant = "icon",
}: {
  className?: string;
  /**
   * `icon`: bare circular buttons for the bar, where space is the constraint
   * and a `title` can carry the value.
   *
   * `pill`: icon and label, for the mobile drawer. A touch device has no
   * hover and therefore no tooltip, so an unlabelled circle there is a button
   * that does something unsignposted to your clipboard. The label is not
   * decoration — it is the only thing saying what the button is.
   */
  variant?: "icon" | "pill";
}) {
  const linkedin = socials.find((s) => s.icon === "linkedin")?.href;

  const contacts: Contact[] = [
    { id: "email", label: "Email", value: site.email, mark: "mail" },
    ...(site.phone
      ? [
          {
            id: "phone",
            label: "Phone",
            value: site.phone,
            mark: "phone" as const,
          },
        ]
      : []),
    ...(linkedin
      ? [
          {
            id: "linkedin",
            label: "LinkedIn",
            value: linkedin,
            mark: "linkedin" as const,
          },
        ]
      : []),
  ];

  /* `null` is the resting state. `ok: false` is a real outcome and has to be
     shown — see `copyText`. */
  const [result, setResult] = useState<{
    id: string;
    label: string;
    ok: boolean;
  } | null>(null);

  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const run = useCallback(async (contact: Contact) => {
    const ok = await copyText(contact.value);
    setResult({ id: contact.id, label: contact.label, ok });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(null), 1900);
  }, []);

  return (
    <div className={`relative items-center gap-1 ${className}`}>
      {contacts.map((contact) => {
        const state = result?.id === contact.id ? result : null;
        const done = state?.ok === true;

        const glyph = done ? (
          <Mark name="check" />
        ) : contact.mark === "linkedin" ? (
          <SocialIcon icon="linkedin" className="size-4 shrink-0" />
        ) : (
          <Mark name={contact.mark} />
        );

        return (
          <button
            key={contact.id}
            type="button"
            onClick={() => void run(contact)}
            /* The value in the native tooltip, so it can be read without
               being copied — and so anyone can see what they're about to
               get. Pointer devices only, which is the other half of why the
               pill variant spells the label out. */
            title={contact.value}
            aria-label={`Copy ${contact.label}: ${contact.value}`}
            className={`flex items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
              variant === "pill" ? "gap-2.5 px-4 py-2.5 text-sm" : "size-9"
            } ${done ? DONE : TONE[contact.id]}`}
          >
            {glyph}
            {variant === "pill" && (
              <span className="whitespace-nowrap">
                {done ? "Copied" : state ? "Couldn't copy" : contact.label}
              </span>
            )}
          </button>
        );
      })}

      {/* Absolutely placed, so the bar's height can't change under the
          confirmation — the nav would jump every time anyone copied.

          Only in the bar. A pill says "Copied" on its own face, which is
          where someone who has just tapped it is already looking, and a
          second floating confirmation over a drawer would be two answers to
          one question. */}
      <AnimatePresence>
        {variant === "icon" && result && (
          <motion.span
            key={result.id + String(result.ok)}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden
            className={`pointer-events-none absolute top-full right-0 mt-2 rounded-full px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.16em] whitespace-nowrap uppercase ${
              result.ok
                ? "bg-neon-lime/12 text-neon-lime ring-1 ring-neon-lime/30"
                : "bg-neon-amber/12 text-neon-amber ring-1 ring-neon-amber/30"
            }`}
          >
            {result.ok
              ? `${result.label} copied`
              : `${result.label} is in the footer`}
          </motion.span>
        )}
      </AnimatePresence>

      {/* The same news, for anyone not looking at the bar. Separate from the
          pill above, which is `aria-hidden` decoration — a `motion` element
          that mounts and unmounts is not a reliable live region. */}
      <span role="status" aria-live="polite" className="sr-only">
        {result ? (result.ok ? `${result.label} copied` : "Copy failed") : ""}
      </span>
    </div>
  );
}
