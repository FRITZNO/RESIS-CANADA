export type Region = {
  id: string;
  name: string;
  center: [number, number];
  radius: number;
  color: string;
  icon: string;
  description: string;
  office?: boolean;
};

// La légende, les cartes de présentation et les couches OpenLayers lisent ce même catalogue.
export const regions: Region[] = [
  {
    id: "montreal",
    name: "Montréal",
    center: [-73.5673, 45.5019],
    radius: 30000,
    color: "#E63946",
    icon: "fa-city",
    description: "Grand pôle métropolitain, diversité culturelle",
  },
  {
    id: "capitale",
    name: "Capitale-Nationale",
    center: [-71.2071, 46.8139],
    radius: 40000,
    color: "#2A9D8F",
    icon: "fa-landmark",
    description: "Vibrante capitale, riche en patrimoine",
  },
  {
    id: "centre",
    name: "Centre-du-Québec",
    center: [-71.9591, 46.0558],
    radius: 45000,
    color: "#fcbf49",
    icon: "fa-chart-line",
    description: "Siège social, proximité avec les communautés rurales",
    office: true,
  },
  {
    id: "estrie",
    name: "Estrie",
    center: [-71.8925, 45.404],
    radius: 35000,
    color: "#9C27B0",
    icon: "fa-mountain",
    description: "Région dynamique, frontalière, innovation sociale",
  },
];
