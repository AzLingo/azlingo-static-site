import type { Dictionary } from "@/i18n/get-dictionary";
export default function Features({ dict }: { dict: Dictionary }) {
  const { title, subtitle, items } = dict.features;
  return (
    <section id="features" className="frame block-space">
      <div className="section-heading">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="feature-grid">
        {items.map((f, i) => (
          <article key={f.title}>
            <img src={`/images/voice/feature-${i}.svg`} loading="lazy" alt="" />
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
