import type { Dictionary } from "@/i18n/get-dictionary";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

const CTA_BASE =
  "inline-flex h-[56px] items-center justify-center rounded-[8px] px-7 text-[15px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0FA36D]";
const CTA_PRIMARY = `${CTA_BASE} bg-[#0FA36D] text-white`;
const CTA_SECONDARY = `${CTA_BASE} border border-[#0FA36D] bg-white text-[#0FA36D]`;

const CHIP_CLASS =
  "whitespace-nowrap rounded-[8px] bg-gradient-to-r from-white to-[#E6EFEB] px-4 py-1 text-[12px] font-semibold text-green-text shadow-[0_6px_16px_rgba(0,0,0,0.12)] sm:text-[16px]";

const CHIP_POSITIONS = [
  "absolute z-30 right-[calc(70%-30px)] top-[54%] sm:right-[calc(106%-30px)]",
  "absolute z-30 right-[calc(76%-30px)] top-[63%] sm:right-[calc(112%-30px)]",
];

export default function Telegram({ dict, locale }: { dict: Dictionary; locale: string }) {
  const d = dict.telegram;
  const words = d.title.split(" ");

  const ctas = (
    <>
      <a href="https://t.me/azlingobot" target="_blank" rel="noopener noreferrer" className={CTA_PRIMARY}>
        {d.ctaTelegram}
      </a>
      <Link href={`/${locale}/why-us`} className={CTA_SECONDARY}>
        {d.ctaApi}
      </Link>
    </>
  );

  return (
    <section className="px-[18px] py-10 sm:px-10 sm:py-10 lg:py-16" aria-labelledby="mobile-app-title">
      <div className="container mx-auto flex flex-col items-center gap-12 overflow-hidden rounded-[24px] border-b-2 border-[#0FA36D]/40 bg-[#F2F2F2] px-6 py-10 shadow-[0_4px_18px_0_rgba(15,163,109,0.12)] sm:rounded-[32px] sm:px-[70px] sm:py-[70px] lg:flex-row lg:justify-between lg:gap-10">
        <div className="flex w-full flex-col items-center gap-5 text-center lg:w-1/2 lg:items-start lg:gap-6 lg:text-left">
          <Reveal className="flex h-[34px] items-center justify-center gap-[10px] whitespace-nowrap rounded-[10px] bg-[#E4FFDF] px-5 text-[12px] font-medium text-green-text shadow-[1px_2px_12px_0px_rgba(0,0,0,0.1)] sm:h-[46px] sm:min-w-[202px] sm:text-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/misc/mobile-icon.svg" alt="" width={15} height={22} />
            {d.badge}
          </Reveal>

          <h2 id="mobile-app-title" className="text-[28px] font-semibold leading-[1.3] sm:text-[44px] lg:text-[50px]">
            <span className="justify-center lg:justify-start" style={{ display: "flex", flexWrap: "wrap" }}>
              <span className="sr-only">{d.title}</span>
              {words.map((w, i) => (
                <span
                  key={`${w}-${i}`}
                  aria-hidden="true"
                  className={`az-word-reveal${w === "AzLingo" ? " text-[#0FA36D]" : ""}`}
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  {w}
                  {i < words.length - 1 ? "\u00A0" : null}
                </span>
              ))}
            </span>
          </h2>

          <Reveal>
            <p className="max-w-[460px] text-[14px] leading-[1.5] text-[#3E3E3E] sm:text-[18px] sm:font-medium">
              {d.text}
            </p>
          </Reveal>

          <Reveal className="mt-2 hidden lg:block">
            <div className="flex items-center gap-2">{ctas}</div>
          </Reveal>
        </div>

        <div className="relative flex w-full justify-center lg:w-1/2 lg:justify-end lg:pr-[8%]">
          <div className="relative w-[200px] sm:w-[260px] lg:w-[280px]">
            <Reveal className="absolute left-[-24%] top-[-4%] h-[72%] w-[148%] rounded-[24px] bg-gradient-to-br from-[#0E5A3F] via-[#1F8A62] to-[#5FC79A] sm:rounded-[32px]">
              <div aria-hidden="true" />
            </Reveal>

            <Reveal className="relative z-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/app/mobile-app-image.png" alt={d.appAlt} className="h-auto w-full" />
            </Reveal>

            <Reveal className="absolute left-[-8%] top-[29%] z-20 w-[116%]">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/app/mobile-app-image-2.png"
                  alt=""
                  className="h-auto w-full rounded-[10px] shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
                />
              </div>
            </Reveal>

            {d.features.slice(0, 2).map((feature, i) => (
              <Reveal key={feature} className={CHIP_POSITIONS[i]}>
                <div aria-hidden="true" className={CHIP_CLASS}>
                  {feature}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="lg:hidden">
          <div className="flex items-center justify-center gap-2">{ctas}</div>
        </Reveal>
      </div>
    </section>
  );
}
