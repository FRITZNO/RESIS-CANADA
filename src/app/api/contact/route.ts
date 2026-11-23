import { storeContact } from "@/server/contact/store";
import { validateContact } from "@/server/contact/validate";

// Le pilote PostgreSQL utilise le runtime Node.js.
export const runtime = "nodejs";

const unavailable =
  "Le formulaire est indisponible pour le moment. Vous pouvez nous écrire à info@resis.ca.";

export async function POST(request: Request) {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return Response.json(
      { message: "Format de requête non pris en charge." },
      { status: 415 },
    );
  }

  // Le corps JSON reste de type inconnu jusqu’à sa validation côté serveur.
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Requête invalide." }, { status: 400 });
  }

  const message = validateContact(input);
  if (!message) {
    return Response.json(
      { message: "Veuillez vérifier les champs du formulaire." },
      { status: 400 },
    );
  }

  try {
    // Le statut 201 est émis après l’écriture ou la confirmation explicite du script distant.
    if (await storeContact(message)) {
      return Response.json(
        { message: "Merci ! Votre message a bien été reçu." },
        { status: 201 },
      );
    }
  } catch (error) {
    // Le journal garde le type d’erreur. Le contenu du message reste dans la couche de stockage.
    console.error(
      "RESIS: échec de l’enregistrement du formulaire",
      error instanceof Error ? error.name : "Erreur inconnue",
    );
  }

  return Response.json({ message: unavailable }, { status: 503 });
}
