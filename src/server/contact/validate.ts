import "server-only";
import {
  contactLimits,
  contactRegions,
  contactSubjects,
  type ContactMessage,
  type ContactRegion,
  type ContactSubject,
} from "@/lib/contact";

export function validateContact(value: unknown): ContactMessage | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;

  // Les champs facultatifs absents deviennent des chaînes vides avant normalisation.
  const body = value as Record<string, unknown>;
  const { name, email, phone = "", region = "", subject, message } = body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof message !== "string"
  )
    return null;
  // La validation n’accepte que les clés propres des catalogues de sujets et de régions.
  if (typeof subject !== "string" || !Object.hasOwn(contactSubjects, subject))
    return null;
  if (
    typeof region !== "string" ||
    (region !== "" && !Object.hasOwn(contactRegions, region))
  )
    return null;

  // Les espaces de début et de fin sont retirés avant les vérifications de format et de longueur.
  const fields = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    message: message.trim(),
  };

  if (
    !fields.name ||
    !fields.message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)
  )
    return null;
  for (const field of Object.keys(
    contactLimits,
  ) as (keyof typeof contactLimits)[]) {
    if (
      fields[field].length > contactLimits[field] ||
      fields[field].includes("\0")
    )
      return null;
  }

  return {
    ...fields,
    subject: subject as ContactSubject,
    region: region as ContactRegion | "",
  };
}
