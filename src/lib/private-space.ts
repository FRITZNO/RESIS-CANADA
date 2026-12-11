export const announcementLimits = { title: 100, body: 600 };
export const emptyAnnouncement = { title: "", body: "", visible: false };
export type Announcement = typeof emptyAnnouncement;

export const statusLabels = {
  new: "Nouveaux",
  processed: "Traités",
  historical: "Historique",
};

export type ContactStatus = "new" | "processed";
export type StatusFilter = keyof typeof statusLabels;

export function statusLabel(status: ContactStatus | null) {
  if (status === null) return "Historique · suivi inconnu";
  return status === "processed" ? "Traité" : "Nouveau";
}

export function privateDestination(value: unknown) {
  return value === "/admin" ? "/admin" : "/membres";
}
