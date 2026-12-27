# Base multilingüe con tema claro y oscuro

Punto de partida para proyectos nuevos: Next.js 16, React 19, TypeScript, Tailwind CSS 4 y next-intl.

- **Cinco idiomas:** español, inglés, portugués, italiano y chino simplificado, cada uno con su URL (`/es`, `/en`...).
- **Tema claro, oscuro o según el sistema.** Se recuerda y no parpadea al cargar.
- Fechas, números y plurales según el idioma.
- Página 404 traducida.

Base de proyecto de [codigo27.com.ar](https://codigo27.com.ar).

## Empezar

```bash
npm install
npm run dev
```

Abrir http://localhost:3000

## Conexión con el back

Copiar `.env.example` como `.env.local`. `API_URL` es la dirección de [DiaEspecial-2027-back](https://github.com/ivethglez80/DiaEspecial-2027-back), que tiene que estar corriendo.

En el código se llama siempre a `/api/...`: este sitio lo reenvía al back. Para comprobarlo, abrir http://localhost:3000/api/health

## Al usarla en un proyecto nuevo

1. Cambiar `name` en `package.json`.
2. Cambiar `Site.name` y `Site.description` en cada archivo de `src/messages/`.
3. Cambiar los colores en `src/app/globals.css`.
4. Decidir si se conserva la firma del pie (`src/components/site-footer.tsx`).
5. Reemplazar `src/app/favicon.ico` y el contenido de `src/app/[locale]/page.tsx`.

## Tareas comunes

**Agregar un texto:** sumarlo en todos los archivos de `src/messages/` y usarlo así:

```tsx
const t = useTranslations("Home");
return <h1>{t("title")}</h1>;
```

En componentes `async`, usar `await getTranslations("Home")` de `next-intl/server`.

**Agregar un idioma:** sumarlo en `src/i18n/routing.ts` y crear su archivo en `src/messages/`.

**Quitar un idioma:** borrarlo de los dos lugares. Español es la referencia: para quitarlo, cambiar también `defaultLocale`, `src/global.d.ts` y `scripts/check-messages.mjs`.

**Agregar una página:** crearla dentro de `src/app/[locale]/` y llamar a `setRequestLocale(locale)` para que se genere estática.

**Enlazar páginas:** importar `Link` y `useRouter` desde `@/i18n/navigation`, no desde Next, para conservar el idioma.

**Usar colores:** `bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-border`, `bg-accent`. Cambian solos con el tema. Para casos puntuales sirve `dark:`.

**Fechas:** la zona horaria está fija en UTC en `src/i18n/request.ts`. Cambiarla si el proyecto lo necesita.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` | Compila para producción |
| `npm run lint` | Revisa el código |
| `npm run check:i18n` | Avisa si falta algún texto en un idioma |

## Invitaciones

Modelo + funcionalidades + datos = invitación. Se prueban en `/es/demo`.

- `src/contract`: qué datos tiene cada funcionalidad. Es una copia: el original
  está en el back. Se actualiza con `npm run sync:contract`.
- `src/invitations/base`: versión sencilla de cada sección.
- `src/invitations/templates`: los modelos. Cada uno define solo las secciones
  con diseño propio; el resto sale de `base`.

**Sumar un modelo:** crear su carpeta con `manifest.ts` (nombre y colores) e
`index.tsx` (orden y secciones), y agregarlo en `templates/index.ts`.

El editor de la pareja está en `/panel/[id]` (`src/components/editor`): cada paso
valida con el mismo esquema que el back y se guarda por separado.

Los invitados y las preguntas están en `/panel/[id]/invitados` y `/preguntas`. La
confirmación (`src/invitations/base/rsvp-form.tsx`) es igual en todos los modelos;
en la demo y en la vista previa se puede completar, pero no envía nada.

Las secciones especiales (padrinos, historia, alojamiento…) están en
`base/special-sections.tsx`, y las que usan los invitados (regalos, quiz,
canciones y firmas) en `base/guest-sections.tsx`. Lo que carga la pareja para
ellas, en `/panel/[id]/regalos`, `/quiz`, `/mensajes` y `/traduccion`.

Cada modelo necesita su captura en `public/templates/<clave>/cover.webp`, de
780 × 1400: es la que usa la página de inicio. Los de fondo oscuro, como
`constelacion`, también cambian `color-scheme` y `--inv-error` en su CSS.

**Sumar una funcionalidad:** agregarla al contrato del back, correr
`npm run sync:contract` y crear su sección en `base`. TypeScript avisa qué falta.

## Contacto, legales y buscadores

- `/contacto` y `/arrepentimiento` usan `components/inquiry-form.tsx`. El navegador
  resuelve un cálculo corto (`lib/challenge.ts`) que el back exige: frena a los bots
  sin pedirle nada a la persona.
- `/terminos` y `/privacidad` están solo en español. Al cambiarlos, actualizar la
  fecha en `components/legal-page.tsx`. Los datos del negocio salen de Ajustes.
- Sin `SITE_URL` el sitio pide a los buscadores que no lo muestren.
- Las cabeceras de seguridad están en `next.config.ts`.

## Publicar

Los pasos están en `PUBLICAR.md`, en el repo del back. El sitio necesita `API_URL`
y `PROXY_SECRET`, y `SITE_URL` recién al abrir al público.
