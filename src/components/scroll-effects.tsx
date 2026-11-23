"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// L’observateur déclenche l’effet à la première entrée à l’écran et respecte la préférence de mouvement.
function useEnterViewport(
  ref: { current: HTMLElement | null },
  enter: () => void,
) {
  useEffect(() => {
    if (
      !ref.current ||
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        enter();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enter, ref]);
}

// Le composant conserve la balise sémantique du contenu et lui applique l’animation à l’entrée.
export function Reveal({
  as: Tag,
  className,
  id,
  children,
}: {
  as: "div" | "section" | "article";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEnterViewport(ref, () => setVisible(true));

  return (
    <Tag
      ref={(element) => {
        ref.current = element;
      }}
      id={id}
      className={`${className ?? ""}${visible ? " motion-safe:animate-[section-enter_0.6s_ease-out]" : ""}`}
    >
      {children}
    </Tag>
  );
}

export function CountUp({
  target,
  className,
  suffix = "",
}: {
  target: number;
  className: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  // La valeur finale figure dans le rendu initial. Le navigateur peut ensuite animer le compteur.
  const [count, setCount] = useState(target);
  const [started, setStarted] = useState(false);
  useEnterViewport(ref, () => setStarted(true));

  useEffect(() => {
    if (!started) return;

    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const progress = Math.min((now - start) / 1000, 1);
      setCount(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);

  return (
    <span ref={ref} className={className} aria-label={`${target}${suffix}`}>
      {count}
      {suffix}
    </span>
  );
}
