import type { Dictionary } from "@/i18n/get-dictionary";
export default function Telegram({
  dict,
}: {
  dict: Dictionary;
  locale: string;
}) {
  const d = dict.telegram;
  return (
    <section className="frame pair panel-pair block-space">
      <div>
        <span className="eyebrow">{d.badge}</span>
        <h2>{d.title}</h2>
        <p>{d.text}</p>
        <div className="flex gap-3 mt-7 flex-wrap">
          <a
            className="action primary"
            href="https://t.me/azlingobot"
            target="_blank"
            rel="noopener noreferrer"
          >
            {d.ctaTelegram}
          </a>
          <a className="action secondary" href="https://api.azlingo.ai">
            {d.ctaApi}
          </a>
        </div>
      </div>
      <img
        src="/images/app/azlingo-chat.svg"
        loading="lazy"
        width="300"
        height="600"
        alt={d.appAlt}
      />
    </section>
  );
}
