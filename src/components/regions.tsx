"use client";

import { contactDetails } from "@/lib/site";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { regions, type Region } from "@/lib/regions";

// OpenLayers utilise le DOM. Son composant est chargé dans le navigateur avec une indication d’attente.
const RegionMap = dynamic(() => import("./region-map"), {
  ssr: false,
  loading: () => (
    <div
      id="regions-map"
      className="grid place-items-center bg-blue-50"
      role="status"
    >
      Chargement de la carte…
    </div>
  ),
});

export function Regions() {
  const [selection, setSelection] = useState<{ region: Region }>();
  const mapSection = useRef<HTMLElement>(null);

  // Les cartes de région redirigent le regard vers la carte et partagent la même sélection que ses repères.
  function selectRegion(region: Region) {
    setSelection({ region });
    mapSection.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <>
      <section className="map-section scroll-mt-20" ref={mapSection}>
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-map-marked-alt" aria-hidden="true" /> Nos
              zones d&apos;intervention
            </h2>
            <p>
              Le RESIS rayonne dans 4 régions du Québec.{" "}
              <strong>
                Cliquez sur une région pour zoomer et découvrir plus de détails.
              </strong>
            </p>
          </div>
          <div className="map-container">
            <RegionMap selection={selection} onSelect={setSelection} />
          </div>
          <p className="mb-4 text-center">
            Siège social · {contactDetails.address}, QC G6P 4B2 ·{" "}
            <a
              href={
                "https://www.google.com/maps/dir/?api=1&destination=" +
                encodeURIComponent(
                  contactDetails.address + ", QC G6P 4B2, Canada",
                )
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Obtenir l’itinéraire
            </a>
          </p>
          <div className="map-legend">
            <div className="legend-item">
              <span className="legend-marker office" /> Siège social
              (Victoriaville)
            </div>
            {regions.map(({ id, name, color }) => (
              <div key={id} className="legend-item">
                <span
                  className="legend-marker region"
                  style={{ backgroundColor: color }}
                />{" "}
                {name}
              </div>
            ))}
            <div className="legend-item">
              <span className="legend-marker zone" /> Zone d&apos;influence
              (25-45 km)
            </div>
            <div className="legend-item">
              <span className="legend-marker connection" /> Liaison régionale
            </div>
          </div>
        </div>
      </section>
      <section className="regions-showcase">
        <div className="site-container">
          <h2>
            <i className="fas fa-city" aria-hidden="true" /> Découvrez nos
            régions
          </h2>
          <p>
            Cliquez sur une région pour voir plus de détails sur nos
            interventions
          </p>
          <div className="regions-grid">
            {regions.map((region) => (
              <div className="region-card relative" key={region.id}>
                <div
                  className="region-icon"
                  style={{ backgroundColor: region.color }}
                >
                  <i className={`fas ${region.icon}`} aria-hidden="true" />
                </div>
                <h3>{region.name}</h3>
                <p>{region.description}</p>
                <div className="region-stats">
                  <span>
                    <i className="fas fa-users" aria-hidden="true" /> Plus de 10
                    membres
                  </span>
                </div>
                <button
                  type="button"
                  className="region-link cursor-pointer border-0 bg-transparent after:absolute after:inset-0"
                  aria-label={`Zoomer sur ${region.name}`}
                  onClick={() => selectRegion(region)}
                >
                  Cliquez pour zoomer →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
