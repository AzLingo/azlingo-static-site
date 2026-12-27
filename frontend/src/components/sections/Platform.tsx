import type { Dictionary } from "@/i18n/get-dictionary";
import Reveal from "@/components/ui/Reveal";

/* Image column wrapper per block (verbatim from the original design) */
const IMAGE_WRAP = [
  "relative mb-[14%] w-full md:mb-0 md:ml-auto md:w-[85%]",
  "relative mb-[12%] w-full md:mb-[10%] md:ml-[4%] md:w-[90%]",
  "relative w-full md:ml-auto md:w-[80%]",
];

/* Floating decorative images — placements per block (verbatim) */
const FLOATS: string[][] = [
  [
    "absolute z-10 left-[4%] top-[78%] w-[38%] md:left-[-15%] md:top-[77%] md:w-[34%]",
  ],
  [
    "absolute z-10 left-[58%] top-[55%] w-[42%] md:left-[72%] md:top-[62%] md:w-[35%]",
    "absolute z-10 left-0 top-[88%] w-[42%] md:left-[-4%] md:top-[92%] md:w-[37%]",
  ],
  [
    "absolute z-10 left-0 top-[27%] w-[42%] md:left-[-19%] md:top-[27%] md:w-[37%]",
    "absolute z-10 bottom-[3%] right-[2%] w-[42%] md:w-[37%]",
  ],
];

/** Mobile variant of an image (the original ships `-mobile` twins for ≤767px). */
function mobileSrc(src: string) {
  return src.endsWith(".png") ? `${src.slice(0, -4)}-mobile.png` : src;
}

export default function Platform({ dict }: { dict: Dictionary }) {
  const blocks = dict.platform.blocks;

  return (
    <section
      id="platform"
      aria-label={blocks[0]?.title}
      className="mt-10 sm:mt-[100px]"
    >
      <div className="container mx-auto flex flex-col gap-10 sm:gap-[100px]">
        {blocks.map((block, i) => {
          const titleWords = block.title.split(" ");
          const textWords = block.text.split(" ");
          const floats = FLOATS[i] ?? FLOATS[0];
          const reversed = i === 1;

          return (
            <div
              key={block.title}
              className="flex flex-col items-center justify-between gap-8 lg:flex-row lg:gap-16"
            >
              <div
                className={`flex w-full flex-col items-start justify-center gap-4 lg:w-[43%] lg:gap-6${
                  reversed ? " lg:order-2" : ""
                }`}
              >
                <h2
                  className="text-[32px] font-medium leading-[1.3] lg:text-[40px]"
                  style={{ display: "flex", flexWrap: "wrap" }}
                >
                  <span className="sr-only">{block.title}</span>
                  {titleWords.map((w, j) => (
                    <span
                      key={`title-${j}`}
                      aria-hidden="true"
                      className={`az-word-reveal${
                        j >= titleWords.length - 2 ? " italic text-green" : ""
                      }`}
                      style={{ animationDelay: `${j * 80}ms` }}
                    >
                      {w}
                      {j < titleWords.length - 1 ? "\u00A0" : null}
                    </span>
                  ))}
                </h2>
                <p
                  className="text-[14px] leading-[1.6] text-[#858585] lg:text-[16px]"
                  style={{ display: "flex", flexWrap: "wrap" }}
                >
                  <span className="sr-only">{block.text}</span>
                  {textWords.map((w, j) => (
                    <span
                      key={`text-${j}`}
                      aria-hidden="true"
                      className="az-word-reveal"
                      style={{ animationDelay: `${400 + j * 20}ms` }}
                    >
                      {w}
                      {j < textWords.length - 1 ? "\u00A0" : null}
                    </span>
                  ))}
                </p>
              </div>

              <div
                className={`w-full lg:w-[57%]${reversed ? " lg:order-1" : ""}`}
              >
                <div className={IMAGE_WRAP[i] ?? IMAGE_WRAP[0]}>
                  <Reveal>
                    <picture>
                      <source
                        media="(max-width: 767px)"
                        srcSet={mobileSrc(block.images[0])}
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={block.images[0]}
                        alt={block.title}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full"
                      />
                    </picture>
                  </Reveal>

                  {block.images.slice(1).map((src, j) => (
                    <Reveal
                      key={src}
                      className={floats[j] ?? floats[floats.length - 1]}
                    >
                      <picture>
                        <source
                          media="(max-width: 767px)"
                          srcSet={mobileSrc(src)}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="h-auto w-full"
                        />
                      </picture>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
