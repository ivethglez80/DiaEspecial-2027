/** Llama al back desde el navegador. Nunca lanza: siempre dice cómo salió. */
export async function apiSend(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<"ok" | "session" | "missing" | "invalid" | "unexpected"> {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.ok) return "ok";
    if (res.status === 401 || res.status === 403) return "session";
    if (res.status === 404) return "missing";
    return res.status === 422 ? "invalid" : "unexpected";
  } catch {
    return "unexpected";
  }
}
