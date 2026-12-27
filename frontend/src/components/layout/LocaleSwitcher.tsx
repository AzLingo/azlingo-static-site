"use client";

import { usePathname, useRouter } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { useState, useRef, useEffect } from "react";

export default function LocaleSwitcher({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function switchTo(next: Locale) {
    setOpen(false);
    document.cookie = `azlingo-locale=${next};path=/;max-age=31536000;samesite=lax`;
    const segments = pathname.split("/");
    segments[1] = next;
    router.push(segments.join("/") || `/${next}`);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${dict.locale.switch} (${dict.locale.name})`}
        title={dict.locale.switch}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-10 items-center gap-1 text-[var(--ink)] hover:text-[var(--accent)] transition-colors duration-200 cursor-pointer select-none"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 3C10.5 5.5 9.5 8.5 9.5 12s1 6.5 2.5 9M12 3c1.5 2.5 2.5 5.5 2.5 9s-1 6.5-2.5 9"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M3.5 12h17M4 8h16M4 16h16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path
            d="M2.5 4.5L6 8L9.5 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-40 overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--surface)] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
        >
          {locales.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button
                type="button"
                onClick={() => switchTo(l)}
                className={`flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--color-canvas)] ${
                  l === locale
                    ? "font-semibold text-[var(--accent)]"
                    : "text-[var(--ink)]"
                }`}
              >
                <span>
                  {dict.locale.name && l === locale
                    ? dict.locale.name
                    : l === "az"
                      ? "Azərbaycan"
                      : l === "en"
                        ? "English"
                        : "Русский"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
