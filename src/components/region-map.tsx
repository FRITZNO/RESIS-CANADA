"use client";

import "ol/ol.css";
import Feature from "ol/Feature.js";
import Map from "ol/Map.js";
import View from "ol/View.js";
import ScaleLine from "ol/control/ScaleLine.js";
import CircleGeometry from "ol/geom/Circle.js";
import LineString from "ol/geom/LineString.js";
import Point from "ol/geom/Point.js";
import TileLayer from "ol/layer/Tile.js";
import VectorLayer from "ol/layer/Vector.js";
import { fromLonLat } from "ol/proj.js";
import VectorSource from "ol/source/Vector.js";
import OSM from "ol/source/OSM.js";
import CircleStyle from "ol/style/Circle.js";
import Fill from "ol/style/Fill.js";
import Stroke from "ol/style/Stroke.js";
import Style from "ol/style/Style.js";
import Text from "ol/style/Text.js";
import { useEffect, useRef, useState } from "react";
import { regions, type Region } from "@/lib/regions";
import { contactDetails } from "@/lib/site";

function zoomToRegion(map: Map, region: Region) {
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 750;
  map
    .getView()
    .animate({ center: fromLonLat(region.center), zoom: 9, duration });
}

// Le fond de carte externe reçoit trois couches locales. Elles représentent les zones, les liaisons et les repères.
function regionLayers(source: OSM) {
  const office = regions.find((region) => region.office)!;
  const zones = regions.map((region) => {
    const feature = new Feature(
      new CircleGeometry(fromLonLat(region.center), region.radius),
    );
    feature.set("region", region);
    feature.setStyle(
      new Style({
        stroke: new Stroke({ color: region.color, width: 2, lineDash: [8, 6] }),
        fill: new Fill({ color: `${region.color}20` }),
      }),
    );
    return feature;
  });
  const connections = regions
    .filter((region) => !region.office)
    .map(
      (region) =>
        new Feature(
          new LineString([
            fromLonLat(office.center),
            fromLonLat(region.center),
          ]),
        ),
    );
  const markers = regions.map((region) => {
    const feature = new Feature(new Point(fromLonLat(region.center)));
    feature.set("region", region);
    feature.setStyle(
      new Style({
        image: new CircleStyle({
          radius: region.office ? 20 : 14,
          fill: new Fill({ color: region.office ? "#004080" : region.color }),
          stroke: new Stroke({
            color: region.office ? "#fcbf49" : "#fff",
            width: region.office ? 3 : 2,
          }),
        }),
        text: new Text({
          font: 'bold 12px "Segoe UI", Arial',
          fill: new Fill({ color: "#1a1a1a" }),
          stroke: new Stroke({ color: "#fff", width: 2 }),
          offsetY: region.office ? -25 : -18,
          text: region.office ? "🏢 Siège social" : region.name,
        }),
      }),
    );
    return feature;
  });

  return [
    new TileLayer({
      source,
      preload: 0,
    }),
    new VectorLayer({ source: new VectorSource({ features: zones }) }),
    new VectorLayer({
      source: new VectorSource({ features: connections }),
      style: new Style({
        stroke: new Stroke({ color: "#fcbf49", width: 1.5, lineDash: [6, 8] }),
      }),
    }),
    new VectorLayer({ source: new VectorSource({ features: markers }) }),
  ];
}

export default function RegionMap({
  selection,
  onSelect,
}: {
  selection?: { region: Region };
  onSelect: (selection: { region: Region } | undefined) => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const map = useRef<Map | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<Region>();
  const [failed, setFailed] = useState(false);
  const visibleRegion = hoveredRegion ?? selection?.region;

  useEffect(() => {
    if (!target.current) return;

    // React fournit le conteneur. OpenLayers crée et gère la carte à l’intérieur de cet élément.
    const source = new OSM({ referrerPolicy: "origin-when-cross-origin" });
    source.on("tileloaderror", () => setFailed(true));
    const instance = new Map({
      target: target.current,
      layers: regionLayers(source),
      view: new View({
        center: fromLonLat([-72.4, 46.1]),
        zoom: 7,
        minZoom: 6,
        maxZoom: 10,
      }),
    });
    instance.addControl(new ScaleLine());
    instance.on("pointermove", (event) => {
      const region = event.dragging
        ? undefined
        : instance.forEachFeatureAtPixel(
            event.pixel,
            (feature) => feature.get("region") as Region | undefined,
          );
      setHoveredRegion(region);
    });
    instance.on("singleclick", (event) => {
      const region = instance.forEachFeatureAtPixel(
        event.pixel,
        (feature) => feature.get("region") as Region | undefined,
      );
      onSelect(region ? { region } : undefined);
    });
    map.current = instance;

    return () => {
      // Libère la carte et ses écouteurs quand on quitte la page Contact.
      map.current = null;
      instance.setTarget(undefined);
      instance.dispose();
    };
  }, [onSelect]);

  useEffect(() => {
    // Un changement de sélection, depuis la carte ou les cartes de région, déclenche le zoom.
    if (selection && map.current) zoomToRegion(map.current, selection.region);
  }, [selection]);

  return (
    <div
      className="relative bg-blue-50"
      onPointerLeave={() => setHoveredRegion(undefined)}
    >
      <div
        ref={target}
        id="regions-map"
        tabIndex={0}
        aria-label="Carte interactive des régions du RESIS"
      />
      {failed && (
        <p role="status" className="bg-white p-3">
          Fond de carte partiellement indisponible. Utilisez le lien
          d’itinéraire ci-dessous.
        </p>
      )}
      {visibleRegion && (
        <div
          role="status"
          className="pointer-events-none absolute top-3 right-3 m-0 max-w-[70%] rounded-lg border-0 border-l-4 border-solid border-resis-gold bg-white p-2 text-sm shadow-md"
        >
          <strong>{visibleRegion.name}</strong>
          <p>
            {visibleRegion.office
              ? contactDetails.address
              : visibleRegion.description}
          </p>
        </div>
      )}
    </div>
  );
}
