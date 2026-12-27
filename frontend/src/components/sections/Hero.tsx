import Link from "next/link";
import Image from "next/image";
import type { Dictionary } from "@/i18n/get-dictionary";

export default function Hero({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const { line1, line2, line3, ctaDemo } = dict.hero;
  return (
    <section className="frame intro" aria-labelledby="headline">
      <div>
        <div className="eyebrow">
          <span className="audio-bars" aria-hidden="true">
            {[7, 14, 21, 10, 16, 7].map((n, i) => (
              <i key={i} style={{ height: n }} />
            ))}
          </span>{" "}
          STT &amp; TTS <span>·</span> Voice AI
        </div>
        <h1 id="headline">
          {line1} <em>{line2}</em> {line3}
        </h1>
        <p>{dict.meta.description}</p>
        <div className="flex flex-wrap gap-3 mt-8">
          {locale !== "ru" && (
            <Link href={`/${locale}/demo`} className="action primary">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="currentColor"
              >
                <path d="M6 4q0-2 2-1l13 8q2 1 0 2L8 21q-2 1-2-1z" />
              </svg>
              {locale === "az" ? "Demonu sınayın" : "Try the demo"}
            </Link>
          )}
          <Link href={`/${locale}/talk-to-sales`} className="action secondary">
            {ctaDemo}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M5 19 19 5M6 5h13v13" />
            </svg>
          </Link>
        </div>
      </div>
      <div className="recording">
        <Image
          src="/images/brand/studio.webp"
          width={1440}
          height={960}
          preload
          sizes="(min-width: 1000px) 50vw, 100vw"
          alt=""
        />
        <div className="signal" aria-hidden="true">
          <svg
            className="mic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <rect x="9" y="2" width="6" height="13" rx="3" />
            <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3" />
          </svg>
          <svg
            viewBox="0 0 400 46"
            preserveAspectRatio="none"
            className="waveform"
          >
            <defs>
              <linearGradient id="pulse">
                <stop stopColor="#f59e0b" />
                <stop offset="1" stopColor="#facc15" />
              </linearGradient>
            </defs>
            {Array.from({ length: 80 }, (_, i) => {
              const h =
                2 +
                Math.round(
                  19 * Math.abs(Math.sin(i * 0.19) * Math.cos(i * 1.31)),
                );
              return (
                <rect
                  key={i}
                  x={5 * i}
                  y={23 - h}
                  width="3"
                  height={h * 2}
                  rx="1.5"
                  fill="url(#pulse)"
                />
              );
            })}
          </svg>
          <span>AZ · 00:08</span>
        </div>
      </div>
    </section>
  );
}
