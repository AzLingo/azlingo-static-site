import type { Dictionary } from "@/i18n/get-dictionary";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-circle-check shrink-0 text-[#3E3E3E]"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Plans({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const d = dict.plans;
  const titleWords = d.title.split(" ");

  return (
    <section
      id="plans"
      aria-labelledby="plans-title"
      className="scroll-mt-[120px] py-10 sm:py-10 lg:py-16"
    >
      <div className="container mx-auto text-center">
        <Reveal className="flex flex-col items-center justify-center gap-[12px]">
          <h2
            id="plans-title"
            className="mx-auto max-w-[620px] justify-center text-[clamp(24px,4vw,32px)] font-medium leading-[1.4]"
            style={{ display: "flex", flexWrap: "wrap" }}
          >
            <span className="sr-only">{d.title}</span>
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
          <p className="text-[14px] text-[#080808] sm:text-[16px]">
            {d.subtitle}
          </p>
        </Reveal>

        <Reveal>
          <div className="mt-[36px] sm:mt-[54px] grid grid-cols-1 gap-[24px] sm:grid-cols-2 xl:grid-cols-4 xl:gap-[28px]">
            {d.items.map((plan) => {
              const featured = Boolean(plan.badge);
              // The reference renders the "/ ay" suffix only for numeric prices
              // (its "Xüsusi" plan shows none) — mirror that per price format.
              const hasPerMonth = /\d/.test(plan.price);

              return (
                <div
                  key={plan.name}
                  style={{
                    borderBottom: "1.53px solid transparent",
                    background:
                      "linear-gradient(#EEF3F1, #EEF3F1) padding-box, linear-gradient(180deg, #3E3E3E 0%, #0FA36D 100%) border-box",
                  }}
                  className={`group relative isolate flex h-full min-w-0 flex-col rounded-[14px] p-1.5 text-left ring-1 ring-transparent transition-[translate,box-shadow] duration-300 hover:ring-green/60 hover:shadow-[0_10px_28px_rgba(15,163,109,0.14)]${
                    featured ? " z-10 xl:-translate-y-2 xl:scale-[1.03]" : ""
                  }`}
                >
                  {featured && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(135deg,#8FCB8F_0%,#2FA672_30%,#179C6C_100%)]"
                      />
                      <span className="absolute right-[18px] top-[-12px] z-20 rounded-[64px] bg-yellow px-[10px] py-[3px] text-[11px] font-medium text-dark shadow-[0_2px_6px_rgba(8,8,8,0.12)]">
                        {d.bestSelling}
                      </span>
                    </>
                  )}

                  <div className="w-full px-[16px] pb-[18px] pt-[18px] sm:px-[18px]">
                    <h2
                      className={`text-[18px] font-medium sm:text-[16px] ${
                        featured ? "text-white" : "text-[#080808]"
                      }`}
                    >
                      {plan.name}
                    </h2>
                    <p
                      className={`min-h-[42px] break-words text-[14px] leading-[1.5] [hyphens:auto] sm:min-h-[39px] sm:text-[13px] ${
                        featured ? "text-white/80" : "text-[#3E3E3E]"
                      }`}
                    >
                      {plan.audience}
                    </p>
                    <div className="mt-[20px] min-h-[58px]">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-[4px]">
                        <p
                          className={`text-[32px] font-medium leading-none sm:text-[30px] ${
                            featured ? "text-white" : "text-[#080808]"
                          }`}
                        >
                          {plan.price}
                        </p>
                        {hasPerMonth && (
                          <p
                            className={`text-[13px] ${
                              featured ? "text-white/70" : "text-[#858585]"
                            }`}
                          >
                            {d.perMonth}
                          </p>
                        )}
                      </div>
                    </div>
                    <Link
                      href={`/${locale}/talk-to-sales`}
                      className={`mt-[14px] flex min-h-[32px] w-full shrink-0 items-center justify-center rounded-[66px] border px-4 py-1.5 text-[13px] font-medium text-[#080808] transition-[background-color,border-color] duration-300 ${
                        featured
                          ? "border-yellow bg-yellow"
                          : "border-[#DADADA] bg-[#F7F9F8] group-hover:border-yellow group-hover:bg-yellow"
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>

                  <ul
                    className={`mt-auto flex w-full flex-col items-start gap-[12px] rounded-[12px] px-[14px] py-[16px] ${
                      featured ? "bg-white" : "bg-[#E6E6E6]"
                    }`}
                  >
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-[8px]">
                        <CheckIcon />
                        <span className="min-w-0 break-words text-[12px] text-[#080808] [hyphens:auto]">
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
