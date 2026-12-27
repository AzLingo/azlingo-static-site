"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import LocaleSwitcher from "./LocaleSwitcher";

const navItems = [
  { key: "features", href: "#features" },
  { key: "whyUs", href: "/why-us" },
  { key: "plans", href: "#plans" },
  { key: "contact", href: "/contact-us" },
] as const;

type NavKey = (typeof navItems)[number]["key"];

const primaryBtnClass =
  "group/button cursor-pointer inline-flex shrink-0 items-center justify-center border bg-clip-padding whitespace-nowrap outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 relative isolate overflow-hidden border-solid border-green border-t-[0.2px] border-x-[0.2px] border-b bg-white text-green-text shadow-[2px_5px_16px_0px_rgba(0,0,0,0.12)] transition-colors duration-0 hover:duration-300 hover:ease-in-out before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[linear-gradient(269.99deg,#0FA36D_0.01%,#1DEDA1_99.99%)] before:opacity-0 before:[clip-path:circle(0%_at_0%_50%)] before:[transition:clip-path_300ms_ease-out,opacity_150ms_ease-out] before:content-[''] hover:text-white hover:before:opacity-100 hover:before:[clip-path:circle(150%_at_0%_50%)] hover:before:[transition:clip-path_300ms_ease-out,opacity_0ms] h-[42px] gap-2 rounded-[24px] px-[36px] py-[8px] text-[16px] leading-[150%] font-medium";

const tertiaryBtnClass =
  "group/button cursor-pointer inline-flex shrink-0 items-center justify-center bg-clip-padding whitespace-nowrap outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 relative isolate overflow-hidden border border-solid border-[#169A6A] bg-green text-white! shadow-[2px_4px_16px_0px_#0FA36D3D] transition-all ease-in-out duration-300 before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[linear-gradient(179.08deg,#0FA36D_0.79%,#21FFAE_99.21%)] before:opacity-0 before:transition-opacity before:duration-300 before:ease-in-out before:content-[''] hover:border-[#427D68] hover:shadow-[2px_4px_16px_0px_#0FA36D3D] hover:before:opacity-100 h-[42px] gap-2 rounded-[24px] px-[36px] py-[8px] text-[16px] leading-[150%] font-medium min-w-[184px]";

function navLabel(dict: Dictionary, key: NavKey): string {
  switch (key) {
    case "features":
      return dict.nav.features;
    case "whyUs":
      return dict.nav.whyUs;
    case "plans":
      return dict.nav.plans;
    case "contact":
      return dict.nav.contact;
  }
}

function navHref(locale: Locale, href: string): string {
  return `/${locale}${href}`;
}

export default function Header({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="container sticky top-0 mx-auto">
      <header className="relative isolate rounded-[24px] bg-transparent shadow-[0px_12px_32px_-10px_rgba(3,46,30,0.25)] backdrop-blur-[32px] backdrop-saturate-[1.8] backdrop-brightness-[1.04] supports-[not(backdrop-filter:blur(0))]:bg-white z-[100]">
        <div className="flex w-full items-center justify-between px-5 py-5 sm:px-10">
          {/* Logo */}
          <div className="flex min-w-0 items-center">
            <Link href={`/${locale}`} className="shrink-0" aria-label="AzLingo">
              <span
                className="flex h-[39px] w-[138px] items-center gap-2"
                aria-hidden="true"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-azlingo.png"
                  alt="AzLingo"
                  className="h-[39px] w-auto shrink-0 object-contain"
                />
                <span className="flex h-[39px] w-[90px] shrink-0 items-center whitespace-nowrap text-[20px] font-bold leading-[150%] tracking-tight text-dark">
                  AzLingo
                </span>
              </span>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav
            className="ml-16 hidden min-w-0 xl:block"
            aria-label="Primary navigation"
          >
            <ul className="flex items-center justify-start whitespace-nowrap gap-3 2xl:gap-6">
              {navItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={navHref(locale, item.href)}
                    className="inline-flex items-center py-2 align-middle font-sans text-[16px] font-normal leading-[150%] tracking-normal text-dark transition-colors hover:text-green-text"
                  >
                    {navLabel(dict, item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop actions */}
          <div className="hidden min-w-0 items-center justify-end gap-3 2xl:gap-4 xl:flex">
            <LocaleSwitcher dict={dict} locale={locale} />
            <Link
              href={`/${locale}/login`}
              data-slot="button"
              data-variant="primary"
              data-size="header"
              className={primaryBtnClass}
            >
              {dict.nav.login}
            </Link>
            <Link
              href={`/${locale}/talk-to-sales`}
              data-slot="button"
              data-variant="tertiary"
              data-size="header"
              className={tertiaryBtnClass}
            >
              {dict.nav.startFree}
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="ml-auto flex shrink-0 items-center gap-2 xl:hidden">
            <LocaleSwitcher dict={dict} locale={locale} />
            <button
              type="button"
              aria-label={
                mobileOpen
                  ? "Naviqasiya menyusunu bağla"
                  : "Naviqasiya menyusunu aç"
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen((v) => !v)}
              className={`flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 ${
                mobileOpen
                  ? "bg-green text-white"
                  : "bg-bg-gray text-dark hover:bg-[#EEF5F1] hover:text-green-text"
              }`}
            >
              <span className="relative block h-3.5 w-5" aria-hidden="true">
                <span
                  className={`absolute left-0 top-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-[350ms] ${
                    mobileOpen ? "translate-y-[6px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute left-0 top-[6px] h-[2px] w-5 origin-left rounded-full bg-current transition-all duration-[250ms] ${
                    mobileOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  }`}
                />
                <span
                  className={`absolute left-0 top-[12px] h-[2px] w-5 rounded-full bg-current transition-transform duration-[350ms] ${
                    mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile navigation panel */}
        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-[calc(100%-24px)] -z-10 overflow-hidden rounded-b-[24px] bg-white shadow-[0px_18px_30px_-8px_#00000029] will-change-transform xl:hidden"
          >
            <div className="max-h-[calc(100dvh-140px)] overflow-y-auto px-5 pb-5 pt-[24px] sm:px-10 sm:pb-8">
              <div className="h-px origin-left bg-gradient-to-r from-green/60 via-black/10 to-transparent" />
              <nav
                className="flex flex-col pt-3"
                aria-label="Mobile primary navigation"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.key}
                    href={navHref(locale, item.href)}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-2xl px-3 py-3.5 font-sans text-[18px] font-normal leading-[150%] text-dark transition-colors duration-300 hover:bg-[#EEF8F3] hover:text-green-text active:bg-[#EEF8F3]"
                  >
                    {navLabel(dict, item.key)}
                  </Link>
                ))}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={`/${locale}/login`}
                    onClick={() => setMobileOpen(false)}
                    className={`${primaryBtnClass} w-full justify-center`}
                  >
                    {dict.nav.login}
                  </Link>
                  <Link
                    href={`/${locale}/talk-to-sales`}
                    onClick={() => setMobileOpen(false)}
                    className={`${tertiaryBtnClass} w-full justify-center`}
                  >
                    {dict.nav.startFree}
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
