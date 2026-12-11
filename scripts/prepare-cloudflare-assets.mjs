import { spawnSync } from "node:child_process";
import { renameSync, statSync } from "node:fs";
import { randomUUID } from "node:crypto";

const relativeVideo = "image/pique-nique.mp4";
const asset = `.cloudflare/output/v1/workers/default/assets/${relativeVideo}`;
const limit = 25 * 1024 * 1024;

if (statSync(asset).size > limit) {
  const encoded = `${asset}.${randomUUID()}.mp4`;
  const args = [
    "-nostdin", "-v", "error", "-n", "-i", `public/${relativeVideo}`,
    "-map", "0:v:0", "-map", "0:a:0?", "-c:v", "libx264", "-preset", "fast",
    "-b:v", "1850k", "-maxrate", "1900k", "-bufsize", "2000k", "-pix_fmt", "yuv420p",
    "-c:a", "copy", "-movflags", "+faststart", encoded,
  ];
  const result = spawnSync(process.env.RESIS_FFMPEG || "ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0 || statSync(encoded).size > limit) {
    throw new Error("La vidéo ne respecte pas la limite de taille de Cloudflare.");
  }
  // Seule la copie de l’artefact Cloudflare est remplacée.
  renameSync(encoded, asset);
}
