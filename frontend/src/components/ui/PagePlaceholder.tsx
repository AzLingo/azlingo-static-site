import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";

export default function PagePlaceholder({
  dict,
  locale,
  title,
}: {
  dict: Dictionary;
  locale: string;
  title: string;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[720px] flex-col items-center justify-center px-4 py-24 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-[var(--color-brand-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-azlingo.png" alt="" className="size-10 object-contain" />
      </span>
      <h1 className="mt-6 text-[28px] font-semibold tracking-tight text-[var(--color-ink)] sm:text-[34px]">
        {title}
      </h1>
      <p className="mt-3 text-[15px] text-[var(--color-ink-muted)]">{dict.placeholder.description}</p>
      <p className="mt-1 inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-white px-3 py-1 text-[12px] font-medium text-[var(--color-brand-primary)]">
        <span className="size-1.5 animate-pulse rounded-full bg-[var(--color-brand-primary)]" />
        {dict.placeholder.comingSoon}
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-[var(--color-brand-primary)] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        {dict.placeholder.backHome}
      </Link>
    </main>
  );
}
