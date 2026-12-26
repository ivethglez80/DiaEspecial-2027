const url =
  process.env.API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:4000" : undefined);

if (!url) {
  throw new Error("Falta API_URL: la dirección del back. Ver .env.example");
}

/** Dirección del back. Solo para código que corre en el servidor. */
export const apiUrl: string = url;
