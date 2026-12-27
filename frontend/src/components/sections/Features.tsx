import type { Dictionary } from "@/i18n/get-dictionary";
import Reveal from "@/components/ui/Reveal";

const HIGHLIGHT_WORDS = ["rəqəmsal", "dünyada", "digital", "world", "цифровом", "мире"];

const CARD_COL_SPANS = [
  "min-[901px]:col-span-4",
  "min-[901px]:col-span-8",
  "min-[901px]:col-span-6",
  "min-[901px]:col-span-6",
  "min-[901px]:col-span-8",
  "min-[901px]:col-span-4",
];

const CARD_ASPECTS = [
  "aspect-[795/640]",
  "aspect-[16/9]",
  "aspect-[1177/640]",
  "aspect-[1177/640]",
  "aspect-[16/9]",
  "aspect-[789/640]",
];

export default function Features({ dict }: { dict: Dictionary }) {
  const titleWords = dict.features.title.split(" ");
  const subtitleWords = dict.features.subtitle.split(" ");

  return (
    <section
      id="features"
      aria-labelledby="simplify-business-title"
      className="container mx-auto mt-10 scroll-mt-[120px] sm:mt-[100px] sm:scroll-mt-[130px]"
    >
      <div className="rounded-[32px] border-b-8 border-[#032E1E] bg-[#0E6D57] px-[6px] py-10 sm:rounded-[56px] sm:py-16 min-[901px]:rounded-[74px] min-[901px]:py-[82px]">
        <div className="mx-auto max-w-[1220px] px-3 sm:px-6">
          <div className="mb-8 flex flex-col gap-4 sm:mb-12 md:flex-row md:items-start md:justify-between md:gap-10">
            <h2
              id="simplify-business-title"
              className="max-w-[560px] text-[28px] font-medium leading-[1.35] text-white sm:text-[40px] lg:text-[48px]"
              style={{ display: "flex", flexWrap: "wrap" }}
            >
              <span className="sr-only">{dict.features.title}</span>
              {titleWords.map((w, i) => (
                <span
                  key={`title-${i}`}
                  aria-hidden="true"
                  className={`az-word-reveal${HIGHLIGHT_WORDS.includes(w) ? " font-semibold text-[#C8F169]" : ""}`}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {w}
                  {i < titleWords.length - 1 ? "\u00A0" : null}
                </span>
              ))}
            </h2>
            <p
              className="max-w-[460px] text-[15px] leading-[1.5] text-white/90 sm:text-[18px]"
              style={{ display: "flex", flexWrap: "wrap" }}
            >
              <span className="sr-only">{dict.features.subtitle}</span>
              {subtitleWords.map((w, i) => (
                <span
                  key={`subtitle-${i}`}
                  aria-hidden="true"
                  className="az-word-reveal"
                  style={{ animationDelay: `${400 + i * 20}ms` }}
                >
                  {w}
                  {i < subtitleWords.length - 1 ? "\u00A0" : null}
                </span>
              ))}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-5 min-[901px]:grid-cols-12">
            {dict.features.items.map((f, i) => (
              <Reveal key={f.title} className={CARD_COL_SPANS[i] ?? "min-[901px]:col-span-4"}>
                <article className="flex h-full flex-col rounded-[24px] bg-white p-2.5 sm:rounded-[32px] sm:p-3">
                  <div
                    className={`flex ${CARD_ASPECTS[i] ?? "aspect-[16/9]"} items-center justify-center overflow-hidden rounded-[18px] bg-[#EEF0FD] sm:aspect-auto sm:h-[300px] sm:rounded-[24px]`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.image}
                      alt={f.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center sm:object-contain sm:object-bottom"
                    />
                  </div>
                  <div className="px-3 pb-4 pt-5 sm:px-5 sm:pb-6">
                    <h3 className="text-[20px] font-medium leading-[1.4] text-[#111111] sm:text-[24px]">
                      {f.title}
                    </h3>
                    <p className="mt-2 max-w-[520px] text-[14px] leading-[1.5] text-[#515151] sm:text-[16px]">
                      {f.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
