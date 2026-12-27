import type { Dictionary } from "@/i18n/get-dictionary";
import Link from "next/link";
import { Fragment } from "react";

const avatarMap: Record<string, string> = {
  "Aysel Əliyeva": "/images/avatars/aysel.jpg",
  "Rəşad Quliyev": "/images/avatars/resad.jpg",
  "Fidan İsmayılova": "/images/avatars/fidan.jpg",
  "Nigar Məmmədova": "/images/avatars/nigar.jpg",
  "Elvin Həsənov": "/images/avatars/elvin.jpg",
  "Tural Əliyev": "/images/avatars/tural.jpg",
  "Murad Qasımov": "/images/avatars/murad.jpg",
  "Günel Quliyeva": "/images/avatars/gunel.jpg",
};

const tagDotClasses: Record<string, string> = {
  "stt-ready": "bg-[#3b82f6]",
  "tts-active": "bg-[#ef4444]",
  dataset: "bg-[#eab308]",
  voiceguard: "bg-[#22c55e]",
  "api-access": "bg-[#f97316]",
};

/**
 * Trailing mini-avatar per request row, mirroring the reference:
 * row 0 has none, rows 3/5 show the mascot, the rest show Günel.
 */
const trailingAvatars = ["none", "avatar", "avatar", "mascot", "avatar", "mascot", "avatar"];

function Icon({ name, className }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
      </>
    ),
    inbox: (
      <>
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </>
    ),
    "users-round": (
      <>
        <path d="M18 21a8 8 0 0 0-16 0" />
        <circle cx="10" cy="8" r="5" />
        <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
      </>
    ),
    "chart-column": (
      <>
        <path d="M3 3v16a2 2 0 0 0 2 2h16" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
      </>
    ),
    radio: (
      <>
        <path d="M16.247 7.761a6 6 0 0 1 0 8.478" />
        <path d="M19.075 4.933a10 10 0 0 1 0 14.134" />
        <path d="M4.925 19.067a10 10 0 0 1 0-14.134" />
        <path d="M7.753 16.239a6 6 0 0 1 0-8.478" />
        <circle cx="12" cy="12" r="2" />
      </>
    ),
    "credit-card": (
      <>
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </>
    ),
    settings: (
      <>
        <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    "sliders-horizontal": (
      <>
        <path d="M10 5H3" />
        <path d="M12 19H3" />
        <path d="M14 3v4" />
        <path d="M16 17v4" />
        <path d="M21 12h-9" />
        <path d="M21 19h-5" />
        <path d="M21 5h-7" />
        <path d="M8 10v4" />
        <path d="M8 12H3" />
      </>
    ),
    search: (
      <>
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </>
    ),
    "panel-left": (
      <>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M9 3v18" />
      </>
    ),
    "user-round": (
      <>
        <circle cx="12" cy="8" r="5" />
        <path d="M20 21a8 8 0 0 0-16 0" />
      </>
    ),
    "at-sign": (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
      </>
    ),
    ban: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M4.929 4.929 19.07 19.071" />
      </>
    ),
    plus: (
      <>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </>
    ),
    "chevron-up": <path d="m18 15-6-6-6 6" />,
    "chevron-down": <path d="m6 9 6 6 6-6" />,
    "circle-check": (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    "square-pen": (
      <>
        <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
      </>
    ),
    "check-check": (
      <>
        <path d="M18 6 7 17l-5-5" />
        <path d="m22 10-7.5 7.5L13 16" />
      </>
    ),
    "wand-sparkles": (
      <>
        <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
        <path d="m14 7 3 3" />
        <path d="M5 6v4" />
        <path d="M19 14v4" />
        <path d="M10 2v2" />
        <path d="M7 8H3" />
        <path d="M21 16h-4" />
        <path d="M11 3H9" />
      </>
    ),
    "message-square-text": (
      <>
        <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
        <path d="M7 11h10" />
        <path d="M7 15h6" />
        <path d="M7 7h8" />
      </>
    ),
    smile: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" x2="9.01" y1="9" y2="9" />
        <line x1="15" x2="15.01" y1="9" y2="9" />
      </>
    ),
    paperclip: (
      <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" />
    ),
    folder: (
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    ),
    mic: (
      <>
        <path d="M12 19v3" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <rect x="9" y="2" width="6" height="13" rx="3" />
      </>
    ),
    signature: (
      <>
        <path d="m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284" />
        <path d="M3 21h18" />
      </>
    ),
    send: (
      <>
        <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
        <path d="m21.854 2.147-10.94 10.939" />
      </>
    ),
    sparkles: (
      <>
        <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
        <path d="M20 2v4" />
        <path d="M22 4h-4" />
        <circle cx="4" cy="20" r="2" />
      </>
    ),
    ellipsis: (
      <>
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </>
    ),
    "clock-3": (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6h4" />
      </>
    ),
    phone: (
      <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
    ),
    "notebook-pen": (
      <>
        <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
        <path d="M2 6h4" />
        <path d="M2 10h4" />
        <path d="M2 14h4" />
        <path d="M2 18h4" />
        <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
      </>
    ),
    "text-align-start": (
      <>
        <path d="M21 5H3" />
        <path d="M15 12H3" />
        <path d="M17 19H3" />
      </>
    ),
    "user-round-pen": (
      <>
        <path d="M2 21a8 8 0 0 1 10.821-7.487" />
        <path d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
        <circle cx="10" cy="8" r="5" />
      </>
    ),
    flag: (
      <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
    ),
    "user-plus": (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" x2="19" y1="8" y2="14" />
        <line x1="22" x2="16" y1="11" y2="11" />
      </>
    ),
    "calendar-check": (
      <>
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </>
    ),
    zap: (
      <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l4 2" />
      </>
    ),
    "square-check": (
      <>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    "message-circle": <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
    bot: (
      <>
        <path d="M12 8V4H8" />
        <rect width="16" height="12" x="4" y="8" rx="2" />
        <path d="M2 14h2" />
        <path d="M20 14h2" />
        <path d="M15 13v2" />
        <path d="M9 13v2" />
      </>
    ),
    "volume-2": (
      <>
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </>
    ),
    mail: (
      <>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </>
    ),
    shield: (
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    ),
    cpu: (
      <>
        <rect width="16" height="16" x="4" y="4" rx="2" />
        <rect width="6" height="6" x="9" y="9" rx="1" />
        <path d="M15 2v2" />
        <path d="M15 20v2" />
        <path d="M2 15h2" />
        <path d="M2 9h2" />
        <path d="M20 15h2" />
        <path d="M20 9h2" />
        <path d="M9 2v2" />
        <path d="M9 20v2" />
      </>
    ),
    server: (
      <>
        <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
        <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
        <line x1="6" x2="6.01" y1="6" y2="6" />
        <line x1="6" x2="6.01" y1="18" y2="18" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className ?? "size-3.5"} lucide lucide-${name}`}
      aria-hidden
    >
      {paths[name] ?? paths.grid}
    </svg>
  );
}

export default function Hero({ dict, locale }: { dict: Dictionary; locale: string }) {
  const d = dict.hero.dashboard;

  const headlineWords = [
    ...dict.hero.line1.split(" ").map((text) => ({ text, green: false })),
    ...dict.hero.line2.split(" ").map((text) => ({ text, green: true })),
    ...dict.hero.line3.split(" ").map((text) => ({ text, green: false })),
  ];

  const filters = [
    { label: d.filters.all, count: d.filters.allCount, icon: "inbox", active: true },
    { label: d.filters.mine, count: d.filters.mineCount, icon: "user-round" },
    { label: d.filters.pending, count: d.filters.pendingCount, icon: "user-round" },
    { label: d.filters.errors, count: d.filters.errorsCount, icon: "at-sign" },
    { label: d.filters.blocked, count: "", icon: "ban" },
  ];
  const serviceIcons = ["bot", "mic", "volume-2", "mail", "globe", "globe", "shield", "cpu", "server"];
  const serviceRows = [
    ...d.services,
    ...d.endpoints,
    ...d.products,
  ];

  return (
    <section aria-labelledby="new-hero-title" className="overflow-hidden px-3 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-[1240px]">
        {/* Heading */}
        <div className="mx-auto mb-10 max-w-4xl text-center sm:mb-20">
          <h1
            id="new-hero-title"
            className="text-[24px] font-semibold leading-[1.5] tracking-[-0.04em] text-[#101713]/85 sm:text-[32px] lg:text-[40px]"
          >
            <span className="sr-only">
              {dict.hero.line1} {dict.hero.line2} {dict.hero.line3}
            </span>
            {headlineWords.map((word, i) => (
              <Fragment key={`${word.text}-${i}`}>
                {i > 0 && " "}
                <span
                  aria-hidden="true"
                  className={`az-word-reveal${word.green ? " text-[#0fa36d]" : ""}`}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  {word.text}
                </span>
              </Fragment>
            ))}
          </h1>

          <div className="mt-[30px] mb-[36px] flex justify-center">
            <Link
              href={`/${locale}/talk-to-sales`}
              className="group/button relative isolate inline-flex h-[44px] min-w-[180px] cursor-pointer shrink-0 select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-[24px] border border-solid border-t-[0.6px] border-x-[0.6px] border-b-[1.3px] border-[rgba(15,163,109,0.71)] bg-white px-[40px] py-[10px] text-[16px] leading-[150%] font-medium text-green-text shadow-[2px_5px_16px_0px_rgba(0,0,0,0.12)] outline-none transition-colors duration-0 before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[linear-gradient(269.99deg,#0FA36D_0.01%,#1DEDA1_99.99%)] before:opacity-0 before:[clip-path:circle(0%_at_0%_50%)] before:[transition:clip-path_300ms_ease-out,opacity_150ms_ease-out] before:content-[''] hover:duration-300 hover:ease-in-out hover:text-white hover:before:opacity-100 hover:before:[clip-path:circle(150%_at_0%_50%)] hover:before:[transition:clip-path_300ms_ease-out,opacity_0ms] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
            >
              {dict.hero.ctaDemo}
            </Link>
          </div>

          {/* Partner badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-[40px]">
            {[
              { src: "/images/partners/google-partner.png", alt: "Google Partner" },
              { src: "/images/partners/microsoft-partner.png", alt: "Microsoft Partner" },
              { src: "/images/partners/meta-partner.png", alt: "Meta Partner" },
              { src: "/images/partners/tiktok-partner.png", alt: "TikTok Partner" },
            ].map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.alt}
                src={p.src}
                alt={p.alt}
                className="h-[24px] w-auto opacity-[0.7] transition-opacity duration-300 ease-in-out hover:opacity-100 sm:h-[31px]"
              />
            ))}
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="relative mx-auto max-w-[1080px] pb-6 sm:pb-8">
          <div className="pointer-events-none absolute -inset-x-8 bottom-0 top-12 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(15,163,109,0.15),transparent_68%)] blur-2xl" />

          <div className="relative rounded-[22px] border border-[#cfeadd] bg-[#f3f5f4] p-1.5 shadow-[4px_4px_4px_0px_#0FA36D6E] sm:rounded-[26px] sm:p-2">
            <div className="flex h-[460px] overflow-hidden rounded-[18px] bg-white sm:h-[540px] lg:h-[640px]">
              {/* Icon rail */}
              <div className="hidden shrink-0 border-r border-[#f0f2f1] sm:flex">
                <aside
                  aria-label="Əsas menyu"
                  className="flex w-[40px] flex-col items-center gap-5 border-r border-[#f0f2f1] py-3 text-[#4b5751] lg:w-[46px]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo-azlingo.png"
                    alt="AzLingo"
                    className="size-7 rounded-lg object-contain lg:size-8"
                  />
                  <span className="mt-1 flex size-7 items-center justify-center rounded-lg bg-[#e8f6f0] text-[#0fa36d]">
                    <Icon name="inbox" className="size-[15px]" />
                  </span>
                  <Icon name="users-round" className="size-[15px]" />
                  <Icon name="chart-column" className="size-[15px]" />
                  <Icon name="radio" className="size-[15px]" />
                  <Icon name="credit-card" className="size-[15px]" />
                  <Icon name="settings" className="size-[15px]" />
                  <span className="relative mt-auto">
                    <span className="relative inline-flex shrink-0 size-7">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/avatars/gunel.jpg"
                        alt={d.panel.contactName}
                        className="size-full rounded-full object-cover"
                      />
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[5px] right-0 size-2 rounded-full bg-[#0D9B8A] ring-1 ring-white"
                    />
                  </span>
                </aside>

                {/* Sidebar */}
                <aside className="hidden w-[190px] min-w-0 flex-col px-3 py-3 lg:flex">
                  <div className="mb-4 flex items-center justify-between pl-1 text-[13px] font-semibold text-[#1d2621]">
                    {d.title}
                    <span className="flex items-center gap-2 text-[#56625c]">
                      <Icon name="sliders-horizontal" className="size-[13px]" />
                      <Icon name="search" className="size-[13px]" />
                      <Icon name="panel-left" className="size-3.5" />
                    </span>
                  </div>

                  <div className="space-y-0.5 text-[10px] text-[#4b5751]">
                    {filters.map((f) => (
                      <p
                        key={f.label}
                        className={`flex items-center gap-2 px-2 py-1.5 ${
                          f.active ? "rounded-md bg-[#f1f3f2] font-medium text-[#1d2621]" : ""
                        }`}
                      >
                        <Icon name={f.icon} className="size-3 shrink-0" />
                        {f.label}
                        {f.count && (
                          <span
                            className={`ml-auto rounded border border-[#e2e6e4] px-1 text-[8px] ${
                              f.active ? "bg-white" : ""
                            }`}
                          >
                            {f.count}
                          </span>
                        )}
                      </p>
                    ))}
                  </div>

                  <div className="mb-1.5 mt-5 flex items-center gap-2 px-1 text-[10px] font-medium text-[#2b3530]">
                    {d.servicesTitle}
                    <Icon name="plus" className="ml-auto size-[11px] text-[#7a8580]" />
                    <Icon name="chevron-up" className="size-[11px] text-[#7a8580]" />
                  </div>
                  <div className="space-y-0.5 text-[10px] text-[#3f4a45]">
                    {serviceRows.map((s, i) => (
                      <p
                        key={s}
                        className={`flex items-center gap-2 rounded-md px-1.5 py-1 ${
                          i === 1 ? "bg-[#f1f3f2] text-[#1d2621]" : ""
                        }`}
                      >
                        <Icon name={serviceIcons[i] ?? "grid"} className="size-3 shrink-0" />
                        {s}
                        {i === 1 && (
                          <>
                            <span className="relative ml-auto size-[14px] translate-y-[5px]" />
                            <span className="size-0 border-b-[8px] border-l-[8px] border-b-[#0fa36d] border-l-transparent" />
                          </>
                        )}
                      </p>
                    ))}
                  </div>

                  <div className="mb-1.5 mt-4 flex items-center gap-2 px-1 text-[10px] font-medium text-[#2b3530]">
                    {d.tagsTitle}
                    <Icon name="plus" className="ml-auto size-[11px] text-[#7a8580]" />
                    <Icon name="chevron-up" className="size-[11px] text-[#7a8580]" />
                  </div>
                  <div className="space-y-0.5 text-[10px] text-[#3f4a45]">
                    {d.tags.map((t) => (
                      <p key={t.label} className="flex items-center gap-2 rounded-md px-1.5 py-1">
                        <span className="w-3 text-center text-[9px] leading-none">{t.emoji}</span>
                        {t.label}
                        <span className={`ml-auto size-1.5 rounded-full ${tagDotClasses[t.label] ?? "bg-[#94a3b8]"}`} />
                      </p>
                    ))}
                  </div>
                </aside>
              </div>

              {/* Request list */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="hidden h-10 shrink-0 items-center gap-2 border-b border-[#d5ebe0] bg-[#e3f4ec] px-3 text-[10px] font-medium text-[#24433a] sm:flex lg:h-11 lg:text-[11px]">
                  <Icon name="circle-check" className="size-[15px] shrink-0 fill-[#0f8a5c] text-white" />
                  {d.notice}
                </div>

                <div className="flex min-h-0 flex-1">
                  <aside className="hidden w-[210px] shrink-0 flex-col overflow-hidden border-r border-[#f0f2f1] sm:flex lg:w-[270px]">
                    <div className="flex items-center gap-2 p-2 lg:p-2.5">
                      <div className="flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-[#e7ebea] px-2 text-[10px] text-[#87918c]">
                        <Icon name="search" className="size-3" />
                        {d.search}
                      </div>
                      <span className="flex size-8 items-center justify-center rounded-lg border border-[#e7ebea] text-[#56625c]">
                        <Icon name="sliders-horizontal" className="size-[13px]" />
                      </span>
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#0fa36d] text-white">
                        <Icon name="square-pen" className="size-[13px]" />
                      </span>
                    </div>

                    <div className="mx-2 mb-1 inline-flex w-fit items-center gap-1.5 rounded-md border border-[#e7ebea] px-2 py-1 text-[8px] text-[#3c4742] lg:mx-2.5 lg:text-[9px]">
                      {d.sortLabel}
                      <Icon name="chevron-down" className="size-2.5" />
                    </div>

                    <div className="flex-1 space-y-0.5 overflow-hidden p-1.5 lg:p-2">
                      {d.requests.map((r, i) => {
                        const trailing = trailingAvatars[i] ?? "avatar";
                        return (
                          <div
                            key={r.name + r.time}
                            className={`flex gap-2 rounded-lg px-1.5 py-2 lg:px-2 ${i === 2 ? "bg-[#f1f3f2]" : ""}`}
                          >
                            <span className="relative inline-flex shrink-0 size-[27.5px]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={avatarMap[r.name] ?? "/images/avatars/gunel.jpg"}
                                alt={r.name}
                                className="size-full rounded-full object-cover"
                              />
                              <span className="absolute block -bottom-[2px] -right-[2px] size-[11.5px]">
                                <svg viewBox="0 0 100 100" className="block size-full" aria-hidden="true">
                                  <circle cx="50" cy="50" r="50" fill="#FEFEFE" />
                                  <circle cx="50" cy="50" r="41.30434782608695" fill="#25D366" />
                                </svg>
                              </span>
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-1 text-[9px] font-medium text-[#27312c] lg:text-[11px]">
                                <span className="truncate">{r.name}</span>
                                <span className="shrink-0 text-[6px] font-normal text-[#959d99] lg:text-[7px]">
                                  {r.time}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-1">
                                <p className="min-w-0 flex-1 truncate text-[8px] text-[#7d8681] lg:text-[9px]">
                                  {i >= 3 && (
                                    <Icon name="check-check" className="mr-0.5 inline size-[9px] text-[#6b9fd6]" />
                                  )}
                                  {r.text}
                                </p>
                                {r.badge && (
                                  <span className="flex size-[10px] shrink-0 items-center justify-center rounded-full bg-[#0fa36d] text-[6px] font-semibold leading-none text-white">
                                    <span className="tabular-nums [text-box:trim-both_cap_alphabetic]">{r.badge}</span>
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1 rounded border border-[#e3e7e5] bg-white px-1 py-px text-[7px] text-[#56625c] lg:text-[8px]">
                                  <span className="text-[6px] lg:text-[7px]">{r.emoji}</span>
                                  {r.tag}
                                </span>
                                {trailing === "mascot" ? (
                                  <span className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full size-3.5">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/app/clomni-mascot.png"
                                      alt="AzLingo AI"
                                      className="size-full object-contain"
                                    />
                                  </span>
                                ) : trailing === "avatar" ? (
                                  <span className="relative inline-flex shrink-0 size-3.5">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/avatars/gunel.jpg"
                                      alt={d.panel.contactName}
                                      className="size-full rounded-full object-cover"
                                    />
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </aside>

                  {/* Chat panel */}
                  <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[#f0f2f1] px-3">
                      <span className="relative inline-flex shrink-0 size-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={avatarMap[d.requests[2].name] ?? "/images/avatars/fidan.jpg"}
                          alt={d.requests[2].name}
                          className="size-full rounded-full object-cover"
                        />
                      </span>
                      <span className="min-w-0 truncate text-[10px] font-semibold text-[#27332d] lg:text-[11px]">
                        {d.requests[2].name}
                      </span>
                      <span className="hidden items-center gap-1 rounded-md border border-[#e6eae8] px-1.5 py-0.5 text-[8px] text-[#56625c] md:inline-flex">
                        <span className="text-[7px]">{d.requests[2].emoji}</span>
                        {d.requests[2].tag}
                        <Icon name="chevron-down" className="size-[9px]" />
                      </span>
                      <span className="ml-auto flex items-center gap-2.5 text-[#56625c]">
                        <Icon name="search" className="hidden size-3 md:block" />
                        <Icon name="clock-3" className="hidden size-3 md:block" />
                        <Icon name="phone" className="size-3" />
                        <span className="inline-flex items-center gap-2 rounded-md border border-[#e6eae8] px-2 py-1 text-[9px] font-medium text-[#27332d]">
                          {d.panel.finish}
                          <span className="h-3 w-px bg-[#e6eae8]" />
                          <Icon name="chevron-down" className="size-2.5" />
                        </span>
                        <Icon name="ellipsis" className="size-3.5" />
                      </span>
                    </div>

                    <div className="flex h-8 shrink-0 items-center gap-4 border-b border-[#f0f2f1] px-3 text-[9px] text-[#3c4742]">
                      <span className="flex h-full items-center border-b-2 border-[#0fa36d] font-medium text-[#0fa36d]">
                        {d.panel.voiceFlow}
                      </span>
                      <span className="font-medium">{d.panel.metadata}</span>
                      <span className="ml-auto hidden items-center gap-1 text-[8px] sm:flex">
                        <span className="relative inline-flex shrink-0 size-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/avatars/gunel.jpg"
                            alt={d.panel.contactName}
                            className="size-full rounded-full object-cover"
                          />
                        </span>
                        {d.panel.contactName}
                        <Icon name="chevron-down" className="size-2.5" />
                      </span>
                    </div>

                    <div
                      aria-live="polite"
                      className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-3 pb-3 pt-3 lg:px-4"
                    >
                      <p className="text-center text-[7px] font-medium text-[#6d7772] lg:text-[8px]">
                        {d.panel.day}
                      </p>
                      <div className="flex items-end gap-1.5 animate-[chat-arrive_450ms_ease-out_both]">
                        <span className="relative inline-flex shrink-0 size-5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={avatarMap[d.requests[2].name] ?? "/images/avatars/fidan.jpg"}
                            alt={d.requests[2].name}
                            className="size-full rounded-full object-cover"
                          />
                          <span className="absolute block -bottom-0.5 -right-0.5 size-2.5">
                            <svg viewBox="0 0 100 100" className="block size-full" aria-hidden="true">
                              <circle cx="50" cy="50" r="50" fill="#FEFEFE" />
                              <circle cx="50" cy="50" r="38" fill="#25D366" />
                            </svg>
                          </span>
                        </span>
                        <div className="max-w-[85%] rounded-[10px] rounded-bl-[3px] bg-[#efefef] px-2.5 py-1.5 text-[9px] leading-[1.5] text-[#2c302e] lg:text-[10px]">
                          {d.panel.message}
                          <span className="block text-right text-[6px] text-[#8c9290]">{d.panel.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* Composer */}
                    <div className="mx-2 shrink-0 rounded-[12px] border border-[#e5e9e7] bg-white p-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.06)] lg:mx-2.5 lg:p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-medium text-[#27332d] lg:text-[11px]">
                        <Icon name="mic" className="size-3.5 text-[#25D366]" />
                        {d.panel.sttApi}
                        <Icon name="chevron-down" className="size-[11px] text-[#8b938f]" />
                        <span className="ml-auto flex items-center gap-1 text-[#8b5cf6]">
                          <Icon name="sparkles" className="size-3 fill-[#8b5cf6]" />
                          {d.panel.agent}
                        </span>
                      </div>
                      <div className="h-[56px] text-[9px] leading-4 text-[#26312b] lg:h-[72px] lg:text-[10px]">
                        <span className="text-[#aab1ad]">{d.panel.placeholder}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[#56625c]">
                        <Icon name="wand-sparkles" className="size-3" />
                        <span className="h-3.5 w-px bg-[#e6eae8]" />
                        <Icon name="message-square-text" className="size-3" />
                        <Icon name="smile" className="size-3" />
                        <Icon name="paperclip" className="size-3" />
                        <Icon name="folder" className="hidden size-3 sm:block" />
                        <Icon name="mic" className="size-3" />
                        <Icon name="signature" className="hidden size-3 sm:block" />
                        <Icon name="message-circle" className="size-3" />
                        <span className="ml-auto flex size-6 items-center justify-center rounded-md transition-colors bg-[#f1f3f2] text-[#7e8983]">
                          <Icon name="send" className="size-2.5" />
                        </span>
                      </div>
                    </div>

                    <div className="flex h-7 shrink-0 items-center justify-between px-3 text-[8px] text-[#56625c]">
                      <span className="flex items-center gap-1">
                        <Icon name="notebook-pen" className="size-2.5" />
                        {d.panel.addTranscription}
                      </span>
                      <span className="flex items-center gap-1 text-[#6b5bd6]">
                        <Icon name="text-align-start" className="size-2.5" />
                        {d.panel.voiceAnswer}
                      </span>
                    </div>
                  </div>

                  {/* Right rail */}
                  <aside
                    aria-label="Söhbət alətləri"
                    className="hidden w-[38px] shrink-0 flex-col items-center gap-4 border-l border-[#f0f2f1] pb-2.5 pt-4 text-[#3f4a45] sm:flex lg:w-[44px]"
                  >
                    <Icon name="user-round" className="size-3.5" />
                    <span className="relative">
                      <Icon name="user-round-pen" className="size-3.5" />
                      <span className="absolute -right-2.5 -top-2 rounded-sm bg-[#0fa36d] px-0.5 text-[5px] font-semibold leading-[8px] text-white">
                        {d.panel.new}
                      </span>
                    </span>
                    <Icon name="users-round" className="size-3.5" />
                    <Icon name="flag" className="size-3.5" />
                    <Icon name="user-plus" className="size-3.5" />
                    <Icon name="calendar-check" className="size-3.5" />
                    <Icon name="notebook-pen" className="size-3.5" />
                    <Icon name="zap" className="size-3.5" />
                    <Icon name="history" className="size-3.5" />
                    <Icon name="square-check" className="size-3.5" />
                    <span className="mt-auto">
                      <span className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full size-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/app/clomni-mascot.png"
                          alt="AzLingo AI"
                          className="size-full object-contain"
                        />
                      </span>
                    </span>
                  </aside>
                </div>
              </div>
            </div>
          </div>

          {/* Floating popups */}
          <div className="hero-popup hero-popup-1 absolute -left-3 top-[6%] z-30 hidden w-[260px] rounded-xl border border-[#ecefed] bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,0.14)] md:block lg:-left-12 lg:w-[300px]">
            <div className="flex gap-2.5">
              <span className="relative inline-flex shrink-0 size-9">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/avatars/resad.jpg"
                  alt={d.requests[1].name}
                  className="size-full rounded-full object-cover"
                />
                <span className="absolute block -bottom-0.5 -right-0.5 size-3.5">
                  <svg viewBox="0 0 100 100" className="block size-full" aria-hidden="true">
                    <circle cx="50" cy="50" r="50" fill="#FEFEFE" />
                    <circle cx="50" cy="50" r="38" fill="#25D366" />
                  </svg>
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between text-[11px] font-medium text-[#1d2621] lg:text-[12px]">
                  {d.requests[1].name}
                  <span className="text-[7px] font-normal text-[#959d99]">{d.requests[1].time}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1">
                  <p className="min-w-0 flex-1 truncate text-[9px] text-[#7d8681] lg:text-[10px]">
                    {d.requests[1].text}
                  </p>
                  <span className="flex size-[10px] shrink-0 items-center justify-center rounded-full bg-[#0fa36d] text-[6px] font-semibold leading-none text-white">
                    <span className="tabular-nums [text-box:trim-both_cap_alphabetic]">{d.requests[1].badge}</span>
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded border border-[#e3e7e5] bg-white px-1 py-px text-[7px] text-[#56625c] lg:text-[8px]">
                    <span className="text-[6px] lg:text-[7px]">{d.requests[1].emoji}</span>
                    {d.requests[1].tag}
                  </span>
                  <span className="relative inline-flex shrink-0 size-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/avatars/gunel.jpg"
                      alt={d.panel.contactName}
                      className="size-full rounded-full object-cover"
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-popup hero-popup-2 absolute -right-2 -top-10 z-30 hidden max-w-[300px] rounded-xl border border-[#ecefed] bg-white p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.15)] md:block lg:-right-10 lg:-top-12 lg:max-w-[340px]">
            <div className="flex items-end gap-2">
              <div className="rounded-[10px] rounded-br-[3px] bg-[#d9f4e6] px-3 py-2 text-[11px] leading-[1.55] text-[#1f2a25] lg:text-[13px]">
                {d.panel.reply}
                <span className="mt-0.5 flex items-center justify-end gap-1 text-[7px] text-[#788c82]">
                  {d.panel.time}
                  <Icon name="check-check" className="size-2.5 text-[#6b9fd6]" />
                </span>
              </div>
              <span className="relative flex size-6 shrink-0">
                <span className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full size-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/app/clomni-mascot-2.png" alt="AzLingo AI" className="size-full object-contain" />
                </span>
                <span className="absolute block bottom-0 right-0 size-2.5">
                  <svg viewBox="0 0 100 100" className="block size-full" aria-hidden="true">
                    <circle cx="50" cy="50" r="50" fill="#FEFEFE" />
                    <circle cx="50" cy="50" r="38" fill="#25D366" />
                  </svg>
                </span>
              </span>
            </div>
          </div>

          <div className="hero-popup hero-popup-3 absolute -left-3 bottom-[11%] z-30 hidden w-[210px] rounded-xl border border-[#ecefed] bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,0.14)] md:block lg:-left-12 lg:w-[230px] lg:p-3.5">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-medium text-[#1d2621]">
              {d.tagsTitle}
              <Icon name="plus" className="ml-auto size-3 text-[#56625c]" />
              <Icon name="chevron-up" className="size-3 text-[#56625c]" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {d.tags.map((t, i) => (
                <span
                  key={t.label}
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] text-[#2b3530] ${
                    i === 0 ? "border border-[#e3e7e5] bg-white" : "bg-[#f1f3f2]"
                  }`}
                >
                  <span className="text-[8px]">{t.emoji}</span>
                  {t.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
