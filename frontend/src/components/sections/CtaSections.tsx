import type { Dictionary } from "@/i18n/get-dictionary";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

/* Floating logo columns — same slugs/cycles as the reference decorations. */
const columnA = [
  "telegram",
  "shopify",
  "instagram",
  "outlook",
  "facebook",
  "youtube",
  "google-play",
];
const columnB = [
  "tiktok",
  "calendar",
  "whatsapp",
  "linear",
  "messenger",
  "google-translate",
  "app-store",
  "google-maps",
];
/* Icons rendered smaller inside the "moveDown" / "moveRight" columns. */
const smallIcons = ["linear", "messenger", "google-translate"];

function DeskIcon({
  slug,
  circleClass,
  shrink,
}: {
  slug: string;
  circleClass: string;
  shrink: boolean;
}) {
  const small = shrink && smallIcons.includes(slug);
  return (
    <div
      className={`flex size-[92px] items-center justify-center rounded-full ${circleClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/social/${slug}.png`}
        alt=""
        loading="lazy"
        width={small ? 48 : 64}
        height={small ? 48 : 64}
        className={`${small ? "size-12" : "size-16"} object-contain`}
      />
    </div>
  );
}

function MobIcon({ slug, shrink }: { slug: string; shrink: boolean }) {
  const small = shrink && smallIcons.includes(slug);
  return (
    <div className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-white/85">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/social/${slug}.png`}
        alt=""
        loading="lazy"
        width={small ? 32 : 44}
        height={small ? 32 : 44}
        className={`${small ? "size-8" : "size-11"} object-contain`}
      />
    </div>
  );
}

export default function CtaSections({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const s = dict.sovereignty;
  const titleWords = s.title.split(" ");

  return (
    <section
      id="results"
      aria-labelledby="performance-title"
      className="scroll-mt-[100px] px-[18px] pb-7 pt-16 sm:scroll-mt-[110px] sm:px-10 sm:pb-8 sm:pt-20"
    >
      <Reveal className="container relative mx-auto min-h-[620px] overflow-hidden rounded-[30px] border border-[#bce8d8] bg-[linear-gradient(180deg,rgba(175,255,226,0.32)_0%,rgba(9,115,76,0.32)_99.9%)] px-4 pb-10 pt-14 shadow-[2px_4px_12px_0px_#0FA36D40] sm:min-h-[416px] sm:px-[78px] sm:pb-12 sm:pt-[82px] lg:pb-[82px]">
        <div
          className="pointer-events-none absolute -right-[30px] -top-[170px] h-[330px] w-[470px] rounded-full bg-white/70 blur-[72px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-[190px] right-[70px] h-[340px] w-[480px] rounded-full bg-[#dffff3]/70 blur-[76px]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[570px] text-center sm:mx-0 sm:text-left">
          <h2
            id="performance-title"
            className="mx-auto max-w-[260px] justify-center text-[24px] font-medium leading-[1.3] tracking-[-0.02em] text-[#111111] sm:mx-0 sm:max-w-none sm:justify-start sm:text-[36px]"
            style={{ display: "flex", flexWrap: "wrap" }}
          >
            <span className="sr-only">{s.title}</span>
            {titleWords.map((word, i) => (
              <span
                key={`${word}-${i}`}
                aria-hidden="true"
                className="az-word-reveal"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                {word}
                {i < titleWords.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </h2>

          <Reveal>
            <p className="mx-auto mt-4 max-w-[295px] text-[14px] leading-[1.45] text-[#111111] sm:mx-0 sm:mt-5 sm:max-w-[565px] sm:text-[16px]">
              {s.text}
            </p>
          </Reveal>

          <Reveal className="mx-auto mt-9 flex w-full max-w-[320px] flex-col justify-center gap-3 sm:mx-0 sm:mt-[64px] sm:max-w-[430px] sm:flex-row sm:justify-start sm:gap-4">
            <Link
              href={`/${locale}/contact-us`}
              className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border border-[#111111] bg-transparent px-5 py-2 text-center text-[13px] font-medium leading-[1.3] text-[#111111] transition-colors hover:bg-white/40 sm:text-[14px]"
            >
              {s.ctaContact}
            </Link>
            <Link
              href={`/${locale}/talk-to-sales`}
              className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border border-black bg-black px-5 py-2 text-center text-[13px] font-medium leading-[1.3] text-white transition-all duration-700 ease-out [background-image:radial-gradient(circle_at_0,#0fa36d_0_49%,transparent_50%)] [background-repeat:no-repeat] [background-size:0_0] hover:-translate-y-px hover:[background-size:260%_520%] sm:text-[14px]"
            >
              {s.ctaFree}
            </Link>
          </Reveal>
        </div>

        {/* Decorative floating logo column (up) */}
        <Reveal className="pointer-events-none absolute -top-2 right-[249px] hidden lg:block">
          <div aria-hidden="true" className="vwyvtG_moveUp flex flex-col gap-2">
            {[0, 1, 2].map((cycle) => (
              <div key={cycle} className="flex flex-col gap-2">
                {columnA.map((slug) => (
                  <DeskIcon
                    key={slug}
                    slug={slug}
                    circleClass="bg-[#ffffffba]"
                    shrink={false}
                  />
                ))}
              </div>
            ))}
          </div>
        </Reveal>

        {/* Decorative floating logo column (down) */}
        <Reveal className="pointer-events-none absolute -top-[77px] right-[99px] hidden lg:block">
          <div aria-hidden="true" className="vwyvtG_moveDown flex flex-col gap-2">
            {[0, 1, 2].map((cycle) => (
              <div key={cycle} className="flex flex-col gap-2">
                {columnB.map((slug) => (
                  <DeskIcon
                    key={slug}
                    slug={slug}
                    circleClass="bg-[#ffffffbf]"
                    shrink
                  />
                ))}
              </div>
            ))}
          </div>
        </Reveal>

        {/* Decorative marquee rows (mobile) */}
        <Reveal className="relative -mx-4 mt-12 flex flex-col gap-3 sm:-mx-[78px] lg:hidden">
          <div aria-hidden="true" className="vwyvtG_moveLeft flex w-max gap-3">
            {[0, 1, 2].flatMap((cycle) =>
              columnA.map((slug) => (
                <MobIcon key={`${cycle}-${slug}`} slug={slug} shrink={false} />
              )),
            )}
          </div>
          <div aria-hidden="true" className="vwyvtG_moveRight flex w-max gap-3">
            {[0, 1, 2].flatMap((cycle) =>
              columnB.map((slug) => (
                <MobIcon key={`${cycle}-${slug}`} slug={slug} shrink />
              )),
            )}
          </div>
        </Reveal>
      </Reveal>
    </section>
  );
}
