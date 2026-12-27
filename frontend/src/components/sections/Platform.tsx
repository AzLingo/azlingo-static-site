import type { Dictionary } from "@/i18n/get-dictionary";
const images = ["inbox", "training", "voiceguard"];
export default function Platform({ dict }: { dict: Dictionary }) {
  return (
    <section id="platform" className="frame">
      {dict.platform.blocks.map((b, i) => (
        <article key={b.title} className="pair block-space">
          <div>
            <h2>{b.title}</h2>
            <p>{b.text}</p>
          </div>
          <img
            className="rounded-3xl"
            src={`/images/brand/${images[i]}.webp`}
            width={1440}
            height={960}
            loading="lazy"
            alt=""
          />
        </article>
      ))}
    </section>
  );
}
