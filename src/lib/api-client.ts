export type ApiError =
  | "session"
  | "missing"
  | "conflict"
  | "invalid"
  | "unexpected";
type Result = { ok: true; data: unknown } | { ok: false; error: ApiError };

const errors: Record<number, ApiError> = {
  401: "session",
  403: "session",
  404: "missing",
  409: "conflict",
  413: "invalid",
  422: "invalid",
};

/** Llama al back desde el navegador. Nunca lanza: siempre dice cómo salió. */
export async function apiSend(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<Result> {
  const isFile = body instanceof Blob;
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers:
        body === undefined
          ? undefined
          : { "content-type": isFile ? body.type : "application/json" },
      body: body === undefined || isFile ? body : JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, error: errors[res.status] ?? "unexpected" };
    return { ok: true, data: res.status === 204 ? null : await res.json() };
  } catch {
    return { ok: false, error: "unexpected" };
  }
}
