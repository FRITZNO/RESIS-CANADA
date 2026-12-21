export const sections = {
  newsHeader: "Page Actualités",
  activitiesHeader: "Page Activités",
  news: "Actualité",
  activities: "Activité",
  notice: "Annonce",
  pdf: "Document",
};
export const defaults = {
  newsHeader: {
    title: "Actualités & Événements",
    body: "Restez informés sur les dernières nouvelles, les événements à venir et les projets structurants du réseau RESIS.",
  },
  activitiesHeader: {
    title: "Nos activités",
    body: "Découvrez nos programmes, ateliers et événements pour favoriser l'intégration et la solidarité.",
  },
};
export type Kind = keyof typeof sections;
export type Edition = {
  id: string;
  series: string;
  kind: Kind;
  state: "draft" | "published" | "archived";
  title: string;
  body: string;
  category: string;
  day: string;
  version: string;
  internal: boolean;
  revision: string;
  blocks: Record<string, string>;
};
export type Profile = {
  user_id: string;
  display_name: string;
  approved_function: string | null;
  active: boolean;
  access_role: "member" | "admin";
};
export type RegistryEntry = {
  given_name: string;
  family_name: string;
  membership: "régulier" | "associé";
};
export type PanelData = {
  simulation: boolean;
  editions: Edition[];
  members: Profile[];
  registry: RegistryEntry[] | null;
  log: { name: string; actor: string; action: string; day: string }[];
  campaigns: {
    edition: string;
    subject: string;
    recipient: string | null;
    unsubscribe_id: string | null;
  }[];
  subscribers: number;
};
export const statuses = {
  draft: "Brouillon",
  published: "En ligne",
  archived: "Archivé",
};
export const emptyPanel: PanelData = {
  simulation: false,
  editions: [],
  members: [],
  registry: null,
  log: [],
  campaigns: [],
  subscribers: 0,
};
export const maxFile = 1024 * 1024;
