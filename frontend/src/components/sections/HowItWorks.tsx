"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import Reveal from "@/components/ui/Reveal";

const ICON_CLASS =
  "bg-[var(--surface)] px-3 py-1 rounded-full size-12 sm:size-16 items-center flex justify-center align-center border-[1.45px] border-[var(--color-line)]";

const STEP_ICONS = [
  <svg
    key="user-round"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#d97706"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-user-round"
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="5" />
    <path d="M20 21a8 8 0 0 0-16 0" />
  </svg>,
  <svg
    key="link-2"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#d97706"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-link2 lucide-link-2"
    aria-hidden="true"
  >
    <path d="M9 17H7A5 5 0 0 1 7 7h2" />
    <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
    <line x1="8" x2="16" y1="12" y2="12" />
  </svg>,
  <svg
    key="users-round"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#d97706"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-users-round"
    aria-hidden="true"
  >
    <path d="M18 21a8 8 0 0 0-16 0" />
    <circle cx="10" cy="8" r="5" />
    <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
  </svg>,
  <svg
    key="chart-no-axes-combined"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#d97706"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-chart-no-axes-combined"
    aria-hidden="true"
  >
    <path d="M12 16v5" />
    <path d="M16 14.639V21" />
    <path d="M20 10.656V21" />
    <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" />
    <path d="M4 18.463V21" />
    <path d="M8 14.656V21" />
  </svg>,
];

const OVERLAY_BASE =
  "absolute inset-0 flex items-center justify-center p-2 transition-all duration-500 ease-out";

export default function HowItWorks({ dict }: { dict: Dictionary }) {
  const d = dict.howItWorks;

  const [active, setActive] = useState(0);

  return (
    <section className="block-space" aria-labelledby="dashboard-stats-title">
      <div className="frame">
        <h2 id="dashboard-stats-title" className="mb-10 text-center">
          {d.title}
        </h2>
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:gap-[48px]">
          {/* Step cards */}
          <div className="flex h-auto w-full flex-col gap-[20px] lg:w-[52%] xl:w-[602px]">
            {d.steps.map((step, i) => (
              <Reveal key={step.title} className="w-full">
                <button
                  type="button"
                  aria-pressed={active === i}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-3xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-500 sm:p-6 ${active === i ? "border-amber-500 bg-[var(--tint)]" : "border-[var(--color-line)] bg-[var(--surface)]"}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  <span className={ICON_CLASS + " shrink-0"}>
                    {STEP_ICONS[i]}
                  </span>
                  <span>
                    <span className="block text-lg font-medium sm:text-xl">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-sm text-[var(--muted)]">
                      {step.text}
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>

          <Reveal className="flex w-full items-center lg:flex-1">
            <div className="relative aspect-[600/490] w-full overflow-hidden rounded-[32px] bg-[var(--raised)]">
              {d.steps.map((step, i) => (
                <div
                  key={step.title}
                  aria-hidden={active !== i}
                  className={`${OVERLAY_BASE} ${active === i ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
                >
                  <img
                    src={`/images/voice/step-${i}.svg`}
                    alt={step.title}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
