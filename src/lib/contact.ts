// Les clés sont les valeurs transmises par le formulaire et stockées par PostgreSQL.
export const contactSubjects = {
  membership: "Devenir membre",
  partnership: "Proposer un partenariat",
  volunteer: "Devenir bénévole",
  info: "Demande d’information",
  event: "Proposition d’activité",
  other: "Autre",
} as const;

export const contactRegions = {
  montreal: "Montréal",
  capitale: "Capitale-Nationale",
  centre: "Centre-du-Québec",
  estrie: "Estrie",
  autre: "Autre région",
} as const;

// Le navigateur et la validation serveur réutilisent les mêmes longueurs maximales.
export const contactLimits = {
  name: 150,
  email: 254,
  phone: 50,
  message: 5000,
};

export type ContactSubject = keyof typeof contactSubjects;
export type ContactRegion = keyof typeof contactRegions;

export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  region: ContactRegion | "";
  subject: ContactSubject;
  message: string;
};
