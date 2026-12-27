"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";

type Customer = {
  name: string;
  href: string;
  src: string;
  /** `--w` width hint from the reference design */
  w: number;
  /** image height attribute (the reference renders `width={w * 4}`) */
  h: number;
};

const CUSTOMERS: Customer[] = [
  {
    name: "Code Academy",
    href: "https://code.edu.az/",
    src: "/images/customers/code-academy.png",
    w: 120,
    h: 148,
  },
  { name: "İrşad", href: "https://irshad.az/", src: "/images/customers/irshad.png", w: 76, h: 136 },
  {
    name: "Lilitopia",
    href: "https://lilitopia.com/",
    src: "/images/customers/lilitopia.png",
    w: 116,
    h: 140,
  },
  { name: "Clopos", href: "https://www.clopos.com", src: "/images/customers/clopos.png", w: 128, h: 112 },
  { name: "Emsan", href: "https://serwant.az/", src: "/images/customers/emsan.png", w: 124, h: 112 },
  {
    name: "Hesabat MMC",
    href: "https://hesabatmmc.az/",
    src: "/images/customers/hesabat-mmc.png",
    w: 98,
    h: 160,
  },
  {
    name: "Hostinq Azərbaycan",
    href: "https://hostinq.az/",
    src: "/images/customers/hostinq-azerbaycan.png",
    w: 120,
    h: 148,
  },
  {
    name: "San Tortino",
    href: "https://santortino.com/",
    src: "/images/customers/santartino.png",
    w: 79,
    h: 224,
  },
  {
    name: "Sabah.Hub",
    href: "https://sabahhub.com/",
    src: "/images/customers/sabah-hub.png",
    w: 120,
    h: 68,
  },
  { name: "Barakat", href: "https://barakat.az/az", src: "/images/customers/barakat.png", w: 99, h: 112 },
  { name: "Findex", href: "https://findex.az/", src: "/images/customers/findex.png", w: 126, h: 132 },
  {
    name: "EO Solutions",
    href: "https://eosolutions.co/",
    src: "/images/customers/eo-solutions.png",
    w: 96,
    h: 240,
  },
  { name: "Apar", href: "https://apar.az/", src: "/images/customers/apar.png", w: 93, h: 160 },
  {
    name: "189taxi",
    href: "https://www.189taxi.az/",
    src: "/images/customers/189taxi.png",
    w: 66,
    h: 224,
  },
  {
    name: "Colibri Express",
    href: "https://www.colibri.az/",
    src: "/images/customers/colibri.png",
    w: 53,
    h: 256,
  },
  { name: "Hyper", href: "https://hyper.az/en", src: "/images/customers/hyper.png", w: 129, h: 148 },
];

const CARD_BASE =
  "group flex items-center justify-center rounded-[14px] border-[1.2px] border-white bg-[#F8F8F8] px-3 sm:rounded-[20px]";
const LOGO_CLASS =
  "h-auto w-[calc(var(--w)*0.75px)] max-w-full opacity-[0.78] grayscale transition-[opacity,filter] duration-300 select-none group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0 group-data-pressed:opacity-100 group-data-pressed:grayscale-0 sm:w-[calc(var(--w)*0.9px)] min-[992px]:w-[calc(var(--w)*1px)]";

function LogoCard({
  customer,
  className,
  hidden = false,
}: {
  customer: Customer;
  className: string;
  hidden?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const release = (event: { pointerType: string }) => {
    if (event.pointerType !== "touch") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPressed(false), 600);
  };

  return (
    <a
      href={customer.href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") {
          window.clearTimeout(timer.current);
          setPressed(true);
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className={`${CARD_BASE} ${className}`}
      style={{ "--w": customer.w } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={hidden ? "" : customer.name}
        src={customer.src}
        width={customer.w * 4}
        height={customer.h}
        draggable={false}
        loading="lazy"
        decoding="async"
        className={LOGO_CLASS}
        style={{ color: "transparent" }}
      />
    </a>
  );
}

function LogoRow({ customers, reverse = false }: { customers: Customer[]; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const narrow = window.matchMedia("(max-width: 991px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let prev = 0;
    let pos = el.scrollLeft;
    let paused = false;
    let visible = true;
    let dragged = false;
    let startX = 0;

    // The list is duplicated, so wrapping at half the scroll width loops seamlessly.
    const wrap = (value: number) => {
      const half = el.scrollWidth / 2;
      return half ? ((value % half) + half) % half : value;
    };

    const frame = (time: number) => {
      const dt = prev ? Math.min(time - prev, 64) : 0;
      prev = time;
      if (dt && visible && !paused && !reduce.matches && !narrow.matches) {
        pos = wrap(pos + (reverse ? -1 : 1) * (32 / 1000) * dt);
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(frame);
    };

    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
      pos = el.scrollLeft;
    };
    const onPointerDown = (event: PointerEvent) => {
      startX = event.clientX;
      dragged = false;
      pause();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (paused && Math.abs(event.clientX - startX) > 4) dragged = true;
    };
    const onPointerUp = () => {
      resume();
      // A drag must not activate the logo link underneath the pointer.
      if (dragged) window.setTimeout(() => (dragged = false), 0);
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") pause();
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") resume();
    };
    const onClickCapture = (event: MouseEvent) => {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const onScroll = () => {
      if (paused) pos = el.scrollLeft;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClickCapture, true);
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClickCapture, true);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [reverse]);

  return (
    <div
      ref={ref}
      className="touch-pan-y overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_24px,#000_calc(100%-24px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max">
        {[...customers, ...customers].map((customer, index) => (
          <li key={`${customer.name}-${index}`} className="shrink-0 pr-2 sm:pr-3">
            <LogoCard
              customer={customer}
              hidden={index >= customers.length}
              className="h-[72px] w-[140px] sm:h-[88px] sm:w-[168px]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Customers({ dict }: { dict: Dictionary }) {
  return (
    <section aria-label={dict.customers.alt} id="customers" className="mt-10 sm:mt-[100px]">
      <ul className="mx-auto hidden max-w-[1440px] grid-cols-8 gap-3 px-4 min-[992px]:grid">
        {CUSTOMERS.map((customer) => (
          <li key={customer.name} className="flex min-w-0">
            <LogoCard customer={customer} className="h-[88px] w-full xl:h-[108px] xl:px-4" />
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2 sm:gap-3 min-[992px]:hidden">
        <LogoRow customers={CUSTOMERS.slice(0, 8)} />
        <LogoRow customers={CUSTOMERS.slice(8)} reverse />
      </div>
    </section>
  );
}
