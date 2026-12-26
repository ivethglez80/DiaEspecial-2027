import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Sin dirección: usa /api/auth de este mismo sitio, que lo reenvía al back.
export const authClient = createAuthClient({
  plugins: [
    // Campos propios que agrega el back (src/auth.ts).
    inferAdditionalFields({
      user: { role: { type: "string", required: false, input: false } },
    }),
  ],
});
