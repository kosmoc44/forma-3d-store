"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getProduct } from "@/lib/products";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const SOFA = getProduct("halden-velvet-sofa")!;

const StoryScene = dynamic(() => import("./three/story-scene"), { ssr: false });

const STEPS = [
  { kicker: "01 — Turn it", title: "See every side before it arrives.", text: "Scroll and the Halden sofa turns a full circle. On every product page you can drag it yourself." },
  { kicker: "02 — Recolour it", title: "Try each velvet on the real shape.", text: "Five colours of the same sofa. The sheen and the shadows change with the fabric, not just a flat swatch." },
  { kicker: "03 — Look closer", title: "See the velvet up close.", text: "Move in and the pile of the fabric catches the light, right down to the brass caps on the legs." },
];

/**
 * A pinned 3D story: the section is three screens tall, the scene stays in place,
 * and scroll position drives the sofa: a turn, then its five velvets, then a close-up.
 */
export function StorySection() {

  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const active = useInView(section, "200px");
  // Start the scene about a screen early and keep it once made: making a WebGL scene
  // again each time it scrolls into view cost a long pause before the sofa showed up.
  const near = useInView(section, "100% 0px");
  const [made, setMade] = useState(false);
  useEffect(() => {
    if (near) setMade(true);
  }, [near]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(Math.max(-r.top / total, 0), 1);
      progress.current = p;
      setStep(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
      const n = SOFA.colors.length;
      const c = p < 0.36 ? 0 : Math.min(n - 1, Math.floor(((p - 0.36) / 0.28) * n));
      setColorIndex(c);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const color = SOFA.colors[colorIndex];

  return (
    <section ref={section} className="relative mt-24 h-[320vh] bg-[#15120f] text-white" aria-label="The Halden sofa in 3D">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">{made && <StoryScene progress={progress} variant={color.variant!} active={active} />}</div>

        <div className="pointer-events-none relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:justify-center lg:pb-0">
          <div className="relative min-h-[12.5rem] max-w-sm sm:min-h-[13rem]">
            {STEPS.map((s, i) => (
              <div
                key={s.kicker}
                className={cn(
                  "absolute inset-x-0 bottom-0 transition-all duration-700 ease-out lg:bottom-auto lg:top-0",
                  i === step ? "translate-y-0 opacity-100" : i < step ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0",
                )}
                aria-hidden={i !== step}
              >
                <p className="font-mono text-xs uppercase tracking-widest text-[#f0a46b]">{s.kicker}</p>
                <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl">{s.title}</h2>
                <p className="mt-3 text-white/70 text-pretty">{s.text}</p>
                {i === 1 && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
                    {SOFA.colors.map((c, k) => (
                      <span
                        key={c.name}
                        className={cn("size-4 rounded-full border border-white/30 transition", k === colorIndex && "ring-2 ring-white ring-offset-2 ring-offset-[#15120f]")}
                        style={{ background: c.hex }}
                      />
                    ))}
                    <span className="ml-1">{color.name}</span>
                  </p>
                )}
                {i === 2 && (
                  <Link href={`/product/${SOFA.slug}`} className="pointer-events-auto mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/90">
                    Open the Halden sofa <ArrowRight className="size-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-3 sm:flex sm:right-6">
          {STEPS.map((s, i) => (
            <span key={s.kicker} className={cn("h-8 w-[3px] rounded-full transition-colors duration-500", i === step ? "bg-white" : "bg-white/20")} />
          ))}
        </div>
      </div>
    </section>
  );
}
