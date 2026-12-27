import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";

export default function PagePlaceholder({
  slug, dict,
  locale,
  title,
}: {
  slug:string; dict: Dictionary;
  locale: string;
  title: string;
}) {
  if(locale!=="ru"){
    const copy:Record<string,string[]>={
      pricing:["For a deployment estimate, share peak concurrent calls, average call length and available GPU capacity.","Qiymət təklifi üçün eyni vaxtda zəng sayını, orta müddəti və GPU imkanlarını bildirin."],
      security:["Run the bot, model and call events inside your network. Test with synthetic records before connecting any internal system.","Botu, modeli və zəng hadisələrini daxili şəbəkədə saxlayın. İnteqrasiyadan əvvəl sınaq məlumatlarından istifadə edin."],
      login:["Operator access is local. Open the admin panel on the demo server at port 8080.","Operator panelini demo serverində 8080 portunda açın."],
      "privacy-policy":["The simulator uses sample transactions. Live events appear in browser memory. Use anonymized data only.","Simulyator nümunə əməliyyatlardan istifadə edir. Canlı hadisələr brauzer yaddaşında göstərilir. Yalnız anonim məlumatlardan istifadə edin."],
      "cookie-policy":["The site reads azlingo-locale for language selection. A language prefix in the address takes priority.","Sayt dil seçimi üçün azlingo-locale kukisini oxuyur. Ünvandakı dil kodu üstünlük təşkil edir."],
      "terms-of-service":["This prototype is for evaluation. Keypresses in the simulation have no effect on real payments.","Bu prototip sınaq üçündür. Simulyasiyada düymələr real ödənişlərə təsir etmir."],
      subprocessors:["The proposed voice path runs locally. Request a supplier review for your deployment before a pilot.","Səs emalı lokal nəzərdə tutulub. Pilotdan əvvəl təchizatçı siyahısını soruşun."],
      "data-processing-agreement":["Contact the team to agree on retention, access and deletion before processing customer records.","Müştəri məlumatlarının saxlanması, giriş və silinmə şərtlərini komanda ilə razılaşdırın."],
      "why-us":["Keep Azerbaijani calls on your server and reuse your SIP infrastructure.","Azərbaycan dilində zəngləri öz serverinizdə emal edin və mövcud SIP infrastrukturundan istifadə edin."]
    }
    return <main className="mx-auto min-h-[60vh] max-w-[820px] px-6 py-24">
      <section>
        <small className="font-semibold text-[var(--accent)]">AZLINGO</small>
        <h1 className="my-5 text-[26px] leading-tight font-semibold [overflow-wrap:anywhere] sm:text-4xl">{title}</h1>
        <p className="mb-8 leading-7 text-[var(--muted)]">{(copy[slug]??["Tell us which call flow you want to test. Include your preferred demo time and leave out customer details.","Sınaqdan keçirmək istədiyiniz zəng ssenarisini və uyğun vaxtı yazın. Müştəri məlumatlarını daxil etməyin."])[locale==="az"?1:0]}</p>{slug==="why-us" && <div id="faq" className="mb-8 scroll-mt-24">
          <details className="mb-4">
            <summary className="cursor-pointer font-medium">{locale==="az"?"İnternet bağlantısı lazımdır?":"Do calls require internet access?"}</summary>
            <p>{locale==="az"?"Lokal SIP şəbəkəsi və serverdə quraşdırılmış model ilə zənglər oflayn işləyir.":"With a local SIP network and a model installed on your server, calls can run offline."}</p>
          </details>
          <Link className="mr-6 text-[var(--accent)] underline" href={`/${locale}/architecture`}>{locale==="az"?"Arxitektura":"Architecture"}</Link>
          <Link className="text-[var(--accent)] underline" href={`/${locale}/demo`}>{locale==="az"?"Canlı demo":"Live demo"}</Link>
        </div>}
        <a className="action primary" href={"mailto:hello@azlingo.ai?subject="+encodeURIComponent(title)}>hello@azlingo.ai ↗</a></section></main>
  }
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[720px] flex-col items-center justify-center px-4 py-24 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-[var(--color-brand-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="brand-mark"/>
      </span>
      <h1 className="mt-6 max-w-full [overflow-wrap:anywhere] text-[28px] font-semibold tracking-tight text-[var(--color-ink)] sm:text-[34px]">
        {title}
      </h1>
      <p className="mt-3 text-[15px] text-[var(--color-ink-muted)]">{dict.placeholder.description}</p>
      <p className="mt-1 inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--surface)] px-3 py-1 text-[12px] font-medium text-[var(--accent)]">
        <span className="size-1.5 animate-pulse rounded-full bg-[var(--color-brand-primary)]" />
        {dict.placeholder.comingSoon}
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 action primary"
      >
        {dict.placeholder.backHome}
      </Link>
    </main>
  );
}
