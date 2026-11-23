"use client";

import { useEffect, useState, type ReactNode } from "react";

// Les chemins correspondent aux fichiers de public/slide et les libellés servent de légendes.
const slides = [
  {
    src: "/slide/retrouvaille.jpg",
    label: "Activité de retrouvaille à Capitale nationale (Québec)",
  },
  {
    src: "/slide/Monmorancy.png",
    label:
      "Activité de retrouvaille réalisée à la chute Monmorency à Québec (juin 2025)",
  },
  {
    src: "/slide/victoriaville.jpg",
    label:
      "Activités de pique-nique réalisée à l’intention des membre de la région du centre du Québec (mai 2026)",
  },
];

export function HeroCarousel({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);

  // Chaque changement d’image redémarre le délai. Le survol, la pause et la préférence de mouvement le suspendent.
  useEffect(() => {
    if (
      hovered ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const timer = window.setTimeout(
      () => setIndex((index + 1) % slides.length),
      3000,
    );
    return () => window.clearTimeout(timer);
  }, [hovered, paused, index]);

  // Le modulo fait boucler les flèches entre la première et la dernière photo.
  function step(offset: number) {
    setIndex((current) => (current + offset + slides.length) % slides.length);
  }

  return (
    <section className="hero-slider" aria-label="Activités du RESIS en images">
      <div
        className="slider-container"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {children}
        <div className="slider-images">
          {slides.map(({ src, label }, position) => (
            <img
              key={src}
              src={src}
              alt={position === index ? label : ""}
              className={`slider-image${position === index ? " active" : ""}`}
            />
          ))}
        </div>
        <div className="image-info">
          <i className="fas fa-info-circle" aria-hidden="true" />{" "}
          <span>{slides[index].label}</span>
        </div>
        <button
          type="button"
          className="slider-btn prev"
          aria-label="Image précédente"
          onClick={() => step(-1)}
        >
          <i className="fas fa-chevron-left" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="slider-btn next"
          aria-label="Image suivante"
          onClick={() => step(1)}
        >
          <i className="fas fa-chevron-right" aria-hidden="true" />
        </button>
        <div className="slider-dots">
          {slides.map(({ src }, position) => (
            <button
              key={src}
              type="button"
              className={`dot${position === index ? " active" : ""}`}
              aria-label={`Afficher l’image ${position + 1}`}
              aria-current={position === index ? "true" : undefined}
              onClick={() => setIndex(position)}
            />
          ))}
          <button
            type="button"
            className="ml-1 cursor-pointer rounded-full border border-solid border-white/70 bg-black/45 px-2 py-1 text-white motion-reduce:hidden"
            aria-label={
              paused ? "Relancer le défilement" : "Suspendre le défilement"
            }
            onClick={() => setPaused(!paused)}
          >
            <i
              className={`fas ${paused ? "fa-play" : "fa-pause"}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
