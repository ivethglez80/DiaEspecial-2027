import { notFound } from "next/navigation";

// Lleva cualquier ruta inexistente al `not-found` traducido.
export default function UnknownPage() {
  notFound();
}
