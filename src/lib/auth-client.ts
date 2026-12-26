import { createAuthClient } from "better-auth/react";

// Sin dirección: usa /api/auth de este mismo sitio, que lo reenvía al back.
export const authClient = createAuthClient();
