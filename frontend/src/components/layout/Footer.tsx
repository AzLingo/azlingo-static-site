import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

type FooterLink = { label: string; href: string; external?: boolean };

const LINK_CLASS =
  "inline-flex min-h-6 items-center transition-colors hover:text-[#20c997]";

const CTA_BUTTON_CLASS =
  "group/button cursor-pointer inline-flex shrink-0 items-center justify-center bg-clip-padding whitespace-nowrap outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 relative isolate overflow-hidden border border-solid border-[#169A6A] bg-green text-white! shadow-[2px_4px_16px_0px_#0FA36D3D] transition-all ease-in-out duration-300 before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[linear-gradient(179.08deg,#0FA36D_0.79%,#21FFAE_99.21%)] before:opacity-0 before:transition-opacity before:duration-300 before:ease-in-out before:content-[''] hover:border-[#427D68] hover:shadow-[2px_4px_16px_0px_#0FA36D3D] hover:before:opacity-100 h-[42px] gap-2 rounded-[24px] py-[8px] text-[16px] leading-[150%] font-medium w-full px-6 sm:w-auto";

const SOCIAL_LINK_CLASS =
  "inline-flex size-6 shrink-0 items-center justify-center rounded-sm transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20c997]";

const STORE_LINK_CLASS =
  "relative flex min-w-0 flex-1 items-center justify-center rounded-[6px] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#20c997]";

export default function Footer({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const L = dict.footer.links;
  const base = `/${locale}`;

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: dict.footer.columns.company,
      links: [
        { label: L.contact, href: `${base}/contact-us` },
        { label: L.whyUs, href: `${base}/why-us` },
        { label: L.faq, href: `${base}/why-us#faq` },
      ],
    },
    {
      title: dict.footer.columns.legal,
      links: [
        { label: L.privacy, href: `${base}/privacy-policy` },
        { label: L.cookies, href: `${base}/cookie-policy` },
        { label: L.terms, href: `${base}/terms-of-service` },
        { label: L.subprocessors, href: `${base}/subprocessors` },
        { label: L.dpa, href: `${base}/data-processing-agreement` },
        { label: L.security, href: `${base}/security` },
      ],
    },
    {
      title: dict.footer.columns.resources,
      links: [
        { label: L.signup, href: `${base}/talk-to-sales` },
        { label: L.help, href: `${base}/why-us` },
        { label: L.status, href: `${base}/security` },
      ],
    },
    {
      title: dict.footer.columns.contact,
      links: [
        { label: L.bot, href: "https://t.me/azlingobot", external: true },
        { label: L.api, href: "https://api.azlingo.ai", external: true },
        { label: L.email, href: "mailto:hello@azlingo.ai" },
      ],
    },
  ];

  const socials: { label: string; href: string; icon: string }[] = [
    { label: "Instagram", href: "https://www.instagram.com/azlingo/", icon: "/footer/instagram.svg" },
    { label: "Facebook", href: "https://www.facebook.com/azlingo/", icon: "/footer/facebook.svg" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/azlingo/", icon: "/footer/linkedin.svg" },
    { label: "YouTube", href: "https://www.youtube.com/@azlingo", icon: "/footer/youtube.svg" },
  ];

  // Accent the leading phrase of the CTA heading, like the reference
  // (`<span class="text-[#ffd02b]">…</span> …`).
  const titleWords = dict.cta.title.split(" ");
  const titleAccent = titleWords.slice(0, 3).join(" ");
  const titleRest = titleWords.slice(3).join(" ");

  function renderFooterLink(link: FooterLink) {
    if (link.href.startsWith("mailto:")) {
      return (
        <a href={link.href} className={LINK_CLASS}>
          {link.label}
        </a>
      );
    }
    if (link.external) {
      return (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {link.label}
        </a>
      );
    }
    return (
      <Link href={link.href} className={LINK_CLASS}>
        {link.label}
      </Link>
    );
  }

  return (
    <footer className="mt-20 overflow-hidden rounded-t-[30px] bg-[#080808] text-[#f7f7f7] md:rounded-t-[40px]">
      {/* Top CTA banner */}
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-12 pt-6 sm:pt-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[12px] border border-[#1c1e20] bg-[#121416] px-5 py-6 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-[20px] font-medium leading-[1.3] sm:text-[24px]">
              <span className="text-[#ffd02b]">{titleAccent}</span> {titleRest}
            </h2>
            <p className="mt-1.5 text-[12px] leading-[1.5] text-[#d9d9d9] sm:text-[13px]">
              {dict.cta.text}
            </p>
          </div>
          <Link
            href={`${base}/talk-to-sales`}
            className={CTA_BUTTON_CLASS}
          >
            {dict.cta.button}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-right size-5"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Link grid + bottom bar */}
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-12 mt-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-[#1c1c1c] py-8 sm:grid-cols-4 xl:grid-cols-[minmax(360px,1.6fr)_repeat(4,auto)] xl:gap-x-14">
          {/* Brand */}
          <div className="col-span-2 flex flex-col sm:col-span-4 xl:col-span-1">
            <Link href={base} aria-label="AzLingo home" className="w-fit">
              <span className="flex h-[39px] w-[138px] items-center gap-2" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-azlingo.png"
                  alt="AzLingo"
                  width={40}
                  height={52}
                  className="h-[52px] w-[40px] shrink-0 -translate-y-1 object-contain"
                />
              </span>
            </Link>
            <p className="mt-4 text-[14px] font-normal leading-[1.5] text-[#e0e0e0] md:text-[16px]">
              {dict.footer.tagline1}
              <br />
              {dict.footer.tagline2}
            </p>

            {/* Social icons */}
            <div className="mt-5 flex items-center gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  aria-label={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SOCIAL_LINK_CLASS}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={social.icon}
                    alt=""
                    loading="lazy"
                    width={24}
                    height={24}
                    decoding="async"
                    className="block size-6 object-contain"
                  />
                </a>
              ))}
            </div>

            {/* Store badges */}
            <div className="mt-8 flex w-[360px] max-w-full gap-3 xl:mt-auto xl:pt-10">
              <a
                href="https://play.google.com/store/search?q=AzLingo&c=apps"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Play"
                title="Google Play"
                className={STORE_LINK_CLASS}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/footer/google-play-badge.png"
                  alt="Google Play"
                  loading="lazy"
                  width={2048}
                  height={721}
                  decoding="async"
                  className="h-auto w-full"
                />
              </a>
              <a
                href="https://apps.apple.com/us/search?term=azlingo"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="App Store"
                title="App Store"
                className={STORE_LINK_CLASS}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/footer/app-store-badge.png"
                  alt="App Store"
                  loading="lazy"
                  width={2048}
                  height={721}
                  decoding="async"
                  className="h-auto w-full"
                />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="xl:pt-[46px]">
              <h3 className="mb-3 text-[14px] font-semibold leading-[150%] md:text-[16px]">
                {col.title}
              </h3>
              <ul className="space-y-2 text-[14px] font-normal md:text-[16px] xl:whitespace-nowrap leading-[150%] tracking-normal text-[#e0e0e0]">
                {col.links.map((link) => (
                  <li key={link.label + link.href}>
                    {renderFooterLink(link)}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-[#1c1c1c] py-5 pb-24 md:flex-row md:pb-5">
          <div className="flex flex-col items-center gap-3 md:items-start">
            <p className="text-center text-[14px] leading-5 text-[#e0e0e0] md:text-left">
              {dict.footer.copyright}
            </p>
            <p className="flex items-center gap-3 text-[14px] leading-5 text-[#e0e0e0]">
              {dict.footer.techLabel}{" "}
              <span className="font-medium">Next.js · PostgreSQL</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
