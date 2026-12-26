/** `localStorage` sin sorpresas: en modo privado puede no estar. */
export function readStored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Sin permiso para guardar: vale solo hasta cerrar la página.
  }
}

/** Donde queda quien solo dejó su nombre para participar. */
export const participantKey = (slug: string | null) => `participant:${slug}`;

/** Donde queda el link de quien respondió por el link general. */
export const replyKey = (slug: string | null) => `rsvp:${slug}`;
