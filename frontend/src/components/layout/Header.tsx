"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import LocaleSwitcher from "./LocaleSwitcher";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");

const labels = {
  az: ["Görünüşü dəyiş", "Menyu"],
  en: ["Toggle theme", "Menu"],
  ru: ["Сменить тему", "Меню"],
};

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("az-theme", theme);
  } catch {
    /* Private browsing */
  }
}

export default function Header({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [session, setSession] = useState<{ authenticated: boolean; username: string; role: string }>({
    authenticated: false,
    username: "",
    role: "",
  });
  const menu = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const base = "/" + locale;

  useEffect(() => {
    let active = true;
    const loadSession = () => {
      fetch(`${apiBase}/api/review/session`, { credentials: "include", cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { authenticated: false }))
        .then((res) => {
          if (!active) return;
          setSession({
            authenticated: Boolean(res?.authenticated),
            username: res?.username ?? "",
            role: res?.role ?? "",
          });
        })
        .catch(() => {})
        .finally(() => {
          if (active) setSessionLoading(false);
        });
    };
    loadSession();
    window.addEventListener("az-review-session-changed", loadSession);
    window.addEventListener("pageshow", loadSession);
    return () => {
      active = false;
      window.removeEventListener("az-review-session-changed", loadSession);
      window.removeEventListener("pageshow", loadSession);
    };
  }, [pathname]);

  async function handleSignOut() {
    await fetch(`${apiBase}/api/review/logout`, { method: "POST", credentials: "include" }).catch(() => {});
    setSession({ authenticated: false, username: "", role: "" });
    window.dispatchEvent(new Event("az-review-session-changed"));
    setOpen(false);
    window.location.href = `${base}/review`;
  }

  const isAdmin = session.authenticated && session.role === "admin";
  const isVolunteer = session.authenticated && session.role !== "admin";

  const links = session.authenticated
    ? [
        ["/review", locale === "az" ? "Növbə" : locale === "ru" ? "Очередь" : "Review Queue"],
        ["/review?tab=flagged", locale === "az" ? "Şübhəlilər" : locale === "ru" ? "Флаги" : "Flagged"],
        ["/review?tab=history", locale === "az" ? "Tarixçə" : locale === "ru" ? "История" : "History"],
        ...(isAdmin ? [["/review?tab=team", locale === "az" ? "Komanda" : locale === "ru" ? "Команда" : "Team Admin"]] : []),
      ]
    : [
        ["#features", dict.nav.features],
        ["/why-us", dict.nav.whyUs],
        ["#plans", dict.nav.plans],
        ["/contact-us", dict.nav.contact],
      ];

  const nav = links.map(([path, name]) => (
    <Link key={path} href={base + path} onClick={() => setOpen(false)}>
      {name}
    </Link>
  ));

  const actions = sessionLoading ? (
    <div className="az-header-loading" aria-busy="true">
      <span className="az-spinner" style={{ marginRight: 0, borderColor: "var(--accent)", borderTopColor: "transparent" }} />
      <span>{locale === "az" ? "Yoxlanır…" : locale === "ru" ? "Проверка…" : "Loading…"}</span>
    </div>
  ) : session.authenticated ? (
    <div className="flex items-center gap-2.5">
      <Link
        href={base + "/review/profile"}
        onClick={() => setOpen(false)}
        title={locale === "az" ? "Profil və tarixçə" : "Profile & history"}
        className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-85"
        style={{
          borderColor: "var(--color-line)",
          background: "var(--surface)",
          color: "var(--ink)",
        }}
      >
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: isAdmin ? "var(--gold)" : "#22c55e" }}
        />
        <span>{session.username}</span>
        <span
          className="hidden sm:inline rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider"
          style={{ background: "var(--tint)", color: "var(--accent)" }}
        >
          {isAdmin ? "Super Admin" : isVolunteer ? "Volunteer" : session.role}
        </span>
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="login"
      >
        {locale === "az" ? "Çıxış" : locale === "ru" ? "Выход" : "Sign out"}
      </button>
    </div>
  ) : (
    <>
      <Link
        className="login"
        href={base + "/login"}
        onClick={() => setOpen(false)}
      >
        {dict.nav.login}
      </Link>
      <Link
        className="action primary"
        href={base + "/talk-to-sales"}
        onClick={() => setOpen(false)}
      >
        {dict.nav.startFree}
      </Link>
    </>
  );
  return (
    <header
      className="topbar"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="frame flex items-center justify-between gap-3">
        <Link href={base} className="wordmark" onClick={() => setOpen(false)}>
          <span className="brand-mark" />
          AzLingo
        </Link>
        <nav className="hidden lg:flex gap-7">{nav}</nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            aria-label={labels[locale][0]}
            title={labels[locale][0]}
            className="icon-btn"
            onClick={toggleTheme}
          >
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <g className="sun">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
              </g>
              <path
                className="moon"
                d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"
              />
            </svg>
          </button>
          <LocaleSwitcher dict={dict} locale={locale} />
          <div className="hidden lg:flex items-center gap-6 ml-3">
            {actions}
          </div>
          <button
            className="icon-btn lg:hidden!"
            ref={menu}
            aria-controls="mobile-navigation"
            aria-expanded={open}
            aria-label={labels[locale][1]}
            onClick={() => setOpen(!open)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d={open ? "M5 5l14 14M5 19L19 5" : "M3 6h18M3 12h18M3 18h18"}
              />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav lg:hidden!" id="mobile-navigation">
          {nav}
          {actions}
        </nav>
      )}
    </header>
  );
}
