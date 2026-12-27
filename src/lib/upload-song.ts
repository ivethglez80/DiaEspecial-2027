import { MAX_AUDIO_BYTES, MAX_BODY_BYTES } from "@/contract/draft";
import { apiSend } from "./api-client";

/**
 * Sube una canción y devuelve su dirección, o `null` si no se pudo. Las grandes
 * van directo a Cloudinary, con un permiso del back: Vercel no las deja pasar.
 */
export async function uploadSong(invitationId: string, file: File) {
  if (file.size > MAX_AUDIO_BYTES) return null;
  const path = `/invitations/${invitationId}`;
  const urlOf = (result: Awaited<ReturnType<typeof apiSend>>) => (result.ok ? (result.data as { url: string }).url : null);
  const send = async () => urlOf(await apiSend("POST", `${path}/media?for=music`, file));
  if (file.size <= MAX_BODY_BYTES) return send();

  const extension = /\.mp3$/i.test(file.name) || file.type === "audio/mpeg" ? "mp3" : "m4a";
  const result = await apiSend("POST", `${path}/song/ticket`, { extension });
  if (!result.ok) return null;
  // Sin Cloudinary, como en desarrollo, pasa por el back.
  if (!result.data) return send();
  const { key, url, fields } = result.data as { key: string; url: string; fields: Record<string, string> };
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  form.set("file", file);
  const uploaded = await fetch(url, { method: "POST", body: form }).catch(() => null);
  return uploaded?.ok ? urlOf(await apiSend("POST", `${path}/song`, { key })) : null;
}
