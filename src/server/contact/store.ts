import "server-only";
import {
  contactRegions,
  contactSubjects,
  type ContactMessage,
} from "@/lib/contact";
import { getDatabase } from "@/server/db";
import { privateConfig, withPrivateDatabase } from "@/server/private-space";
import type { Pool } from "pg";

// Force l’interprétation en texte des valeurs commençant par des caractères de formule courants.
function plainSpreadsheetText(value: string) {
  return /^[=+@-]/.test(value) ? `'${value}` : value;
}

async function storeInDatabase(database: Pool, message: ContactMessage) {
  await database.query(
    `INSERT INTO contact_messages (name, email, phone, region, subject, message)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [message.name, message.email, message.phone || null, message.region || null, message.subject, message.message],
  );
  return true;
}

export async function storeContact(message: ContactMessage): Promise<boolean> {
  // Le formulaire d’essai refuse tout repli vers une destination de production.
  if (process.env.RESIS_PRIVATE_MODE === "local" || process.env.RESIS_PRIVATE_MODE === "preview") {
    const config = privateConfig();
    return config ? withPrivateDatabase(config, (database) => storeInDatabase(database, message)) : false;
  }

  // La configuration PostgreSQL est prioritaire. Une erreur PostgreSQL remonte à la route HTTP.
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    // La requête paramétrée transmet les valeurs séparément et enregistre les champs facultatifs vides à NULL.
    if (process.env.RESIS_PRIVATE_MODE === "production") {
      return withPrivateDatabase({ connectionString: databaseUrl }, (database) => storeInDatabase(database, message));
    }
    return storeInDatabase(getDatabase(databaseUrl), message);
  }

  // Le mode Google utilise le format du script historique, avec les libellés attendus par la feuille.
  const scriptUrl = process.env.CONTACT_GOOGLE_SCRIPT_URL;
  if (!scriptUrl) return false;

  const response = await fetch(scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...message,
      name: plainSpreadsheetText(message.name),
      email: plainSpreadsheetText(message.email),
      phone: plainSpreadsheetText(message.phone),
      message: plainSpreadsheetText(message.message),
      region: message.region ? contactRegions[message.region] : "",
      subjectLabel: contactSubjects[message.subject],
    }),
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });

  if (!response.ok)
    throw new Error(`Réponse du script de contact (${response.status})`);

  // Le statut HTTP du script indique que l’appel a abouti. La réponse JSON confirme l’écriture.
  const result = await response.json();
  if (result?.success !== true)
    throw new Error("Le script de contact n’a pas confirmé l’enregistrement");
  return true;
}
