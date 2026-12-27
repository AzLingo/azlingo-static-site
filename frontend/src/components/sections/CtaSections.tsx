import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
export default function CtaSections({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const d = dict.sovereignty;
  return (
    <section className="frame block-space pair panel-pair" id="results">
      <div>
        <h2>{d.title}</h2>
        <p>{d.text}</p>
        <div className="flex flex-wrap gap-3 mt-7">
          <Link href={`/${locale}/contact-us`} className="action secondary">
            {d.ctaContact}
          </Link>
          <Link href={`/${locale}/talk-to-sales`} className="action primary">
            {d.ctaFree}
          </Link>
        </div>
      </div>
      <img
        src="/images/voice/local.svg"
        alt=""
        loading="lazy"
        width="490"
        height="540"
      />
    </section>
  );
}
