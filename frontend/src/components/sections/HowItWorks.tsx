"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import Reveal from "@/components/ui/Reveal";

const CARD_CLASS =
  "relative flex h-full w-full cursor-pointer gap-[12px] rounded-[24px] border-t-[0.4px] border-r-[0.4px] border-b-[0.6px] border-l-[0.6px] border-solid border-[#0FA36D]/80 px-[24px] py-[26px] font-medium transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0FA36D] focus-visible:ring-offset-2 bg-[#EEF3F194]";

const ICON_CLASS =
  "bg-[#F7F7F7] px-3 py-1 rounded-full w-[72px] h-[72px] items-center flex justify-center align-center border-[1.45px] border-[#E8E8E8]";

const STEP_ICONS = [
  <svg
    key="user-round"
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#0FA36D"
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
    stroke="#0FA36D"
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
    stroke="#0FA36D"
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
    stroke="#0FA36D"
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
  "absolute inset-0 flex items-center justify-center p-8 transition-all duration-500 ease-out";

export default function HowItWorks({ dict }: { dict: Dictionary }) {
  const d = dict.howItWorks;
  const words = d.title.split(" ");
  const [active, setActive] = useState(-1);

  return (
    <section className="py-10 sm:py-10 lg:py-16" aria-labelledby="dashboard-stats-title">
      <div className="container mx-auto">
        <h2
          id="dashboard-stats-title"
          className="mx-auto mb-10 justify-center text-center text-[32px] font-medium"
          style={{ display: "flex", flexWrap: "wrap" }}
        >
          <span className="sr-only">{d.title}</span>
          {words.map((w, i) => (
            <span
              key={`${w}-${i}`}
              aria-hidden="true"
              className="az-word-reveal"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              {w}
              {i < words.length - 1 ? "\u00A0" : null}
            </span>
          ))}
        </h2>

        <div className="flex flex-col gap-8 lg:flex-row lg:gap-[48px]">
          {/* Step cards */}
          <div className="flex h-auto w-full flex-col gap-[20px] lg:h-[630px] lg:w-[602px]">
            {d.steps.map((step, i) => (
              <Reveal key={step.title} className={CARD_CLASS}>
                <div
                  tabIndex={0}
                  className="flex h-full w-full gap-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0FA36D] focus-visible:ring-offset-2"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <div className="">
                    <div className={ICON_CLASS}>{STEP_ICONS[i]}</div>
                  </div>
                  <div>
                    <p className="text-[22px] text-[#080808]">{step.title}</p>
                    <p className="mt-[3px] text-[14px] text-[#858585]">{step.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Dashboard visual with per-step overlays */}
          <Reveal className="hidden flex-1 lg:flex">
            <div className="relative h-[630px] w-full overflow-hidden rounded-[32px]">
              <div className={`${OVERLAY_BASE} scale-100 opacity-100`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/dashboard/dashboard.png"
                  alt={d.dashboardAlt}
                  className="h-full w-auto max-w-full object-contain"
                />
              </div>
              {d.steps.map((step, i) => (
                <div
                  key={step.image}
                  className={`${OVERLAY_BASE} ${
                    active === i ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
                  }`}
                >
                  {i === 3 ? (
                    <div className="relative w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={step.image}
                        alt={step.title}
                        className="h-auto w-full object-contain"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/dashboard/dashboard-stats-5.png"
                        alt=""
                        className={`absolute -right-4 -bottom-10 h-auto w-[36%] transition-transform delay-150 duration-500 ${
                          active === i ? "translate-y-0" : "translate-y-4"
                        }`}
                      />
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={step.image}
                      alt={step.title}
                      className={
                        i === 0 ? "h-full w-auto max-w-full object-contain" : "h-auto w-full object-contain"
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
