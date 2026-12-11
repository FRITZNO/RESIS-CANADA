import { connection } from "next/server";
import { AnnouncementCard } from "./announcement";
import { announcement } from "@/server/private-data";
import { privateConfig, withPrivateDatabase } from "@/server/private-space";

export async function HomeAnnouncement() {
  const config = privateConfig();
  if (!config) return null;
  await connection();
  try {
    const item = await withPrivateDatabase(config, (database) => announcement(database, true));
    if (!item.visible) return null;
    return <div className="site-container pt-7"><AnnouncementCard title={item.title} body={item.body} /></div>;
  } catch {
    // Une panne de l’espace privé ne doit pas rendre l’accueil indisponible.
    return null;
  }
}
