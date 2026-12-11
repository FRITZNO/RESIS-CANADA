import "server-only";
import type { Pool } from "pg";
import { emptyAnnouncement, type Announcement, type ContactStatus, type StatusFilter } from "@/lib/private-space";
import type { ContactRegion, ContactSubject } from "@/lib/contact";

export async function directory(database: Pool) {
  const { rows } = await database.query<{ display_name: string; approved_function: string | null }>(
    `SELECT display_name, approved_function FROM public.resis_member_profiles
      WHERE active ORDER BY display_name, user_id`,
  );
  return rows;
}

export const contactPageSize = 20;

export async function contacts(database: Pool, filter: StatusFilter, page: number) {
  const { rows } = await database.query<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    region: ContactRegion | null;
    subject: ContactSubject;
    message: string;
    created_at: Date;
    processing_status: ContactStatus | null;
  }>(
    `SELECT id::text, name, email, phone, region, subject, message, created_at, processing_status
       FROM public.contact_messages
      WHERE processing_status IS NOT DISTINCT FROM $1::text
      ORDER BY created_at DESC, contact_messages.id DESC LIMIT $2 OFFSET $3`,
    [filter === "historical" ? null : filter, contactPageSize + 1, (page - 1) * contactPageSize],
  );
  return { rows: rows.slice(0, contactPageSize), hasMore: rows.length > contactPageSize };
}

export async function announcement(database: Pool, publicOnly = false): Promise<Announcement> {
  const { rows } = await database.query<Announcement>(
    `SELECT title, body, visible FROM public.resis_home_announcement
      WHERE singleton AND (NOT $1::boolean OR visible)`,
    [publicOnly],
  );
  return rows[0] ?? emptyAnnouncement;
}
