import "server-only";
import { Pool } from "pg";

// Le pool est créé au premier envoi puis réutilisé par le même processus serveur.
let pool: Pool | undefined;

export function getDatabase(connectionString: string) {
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5000,
      statement_timeout: 5000,
    });
    pool.on("error", (error) =>
      console.error(
        "RESIS: connexion PostgreSQL inactive interrompue",
        error.name,
      ),
    );
  }
  return pool;
}
