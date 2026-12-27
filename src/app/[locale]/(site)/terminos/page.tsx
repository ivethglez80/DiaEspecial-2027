import type { Metadata } from "next";
import { BusinessData, LegalPage } from "@/components/legal-page";
import { DRAFT_HOURS } from "@/contract/order";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCatalog } from "@/lib/catalog";

const title = "Términos y condiciones";
export const metadata: Metadata = { title };

export default async function TermsPage({ params }: PageProps<"/[locale]/terminos">) {
  const locale = (await params).locale as Locale;
  const catalog = await getCatalog();
  return (
    <LegalPage locale={locale} title={title}>
      <p>Estas son las condiciones para usar Día Especial y comprar una invitación digital. Al crear una cuenta, las aceptás.</p>

      <h2>Quiénes somos</h2>
      <BusinessData business={catalog?.business} />
      <p>
        Para cualquier consulta o reclamo, escribinos desde <Link href="/contacto">Contacto</Link>.
      </p>

      <h2>Qué ofrecemos</h2>
      <p>
        Una invitación digital de boda, que armás en línea y compartís con un link. Qué incluye, cuánto cuesta y cuánto tiempo queda en línea
        depende del plan, y se muestra antes de pagar.
      </p>

      <h2>Tu cuenta</h2>
      <ul>
        <li>Tenés que ser mayor de 18 años y dar datos verdaderos.</li>
        <li>Cuidá tu contraseña: lo que se haga desde tu cuenta es tu responsabilidad.</li>
        <li>Para pagar necesitás confirmar tu email.</li>
      </ul>

      <h2>Precio y pago</h2>
      <ul>
        <li>Es un pago único por invitación, en pesos argentinos. No es una suscripción.</li>
        <li>Podés pagar con los medios que se ofrecen al momento de la compra. No vemos ni guardamos los datos de tu tarjeta.</li>
        <li>Si pagás por transferencia, subís el comprobante y lo revisamos. La invitación se habilita cuando lo aprobamos.</li>
        <li>Una invitación sin pagar se guarda {DRAFT_HOURS} horas desde que la creás y después la borramos. El plazo se pausa mientras revisamos un comprobante.</li>
        <li>Podés pasar a un plan superior pagando la diferencia. No se puede pasar a uno menor.</li>
      </ul>

      <h2>Arrepentimiento y devoluciones</h2>
      <p>
        Podés cancelar la compra dentro de los 10 días corridos desde el pago, sin explicar el motivo y sin costo, desde el{" "}
        <Link href="/arrepentimiento">Botón de arrepentimiento</Link>. Te damos un código en el momento, resolvemos el pedido dentro de las 24 horas y
        te devolvemos el importe completo por el mismo medio de pago. La invitación deja de estar en línea.
      </p>
      <p>Pasado ese plazo, devolvemos el dinero si el servicio no funciona como se ofreció y no podemos solucionarlo.</p>

      <h2>Lo que subís</h2>
      <ul>
        <li>Los textos, las fotos y la música siguen siendo tuyos. Nos das permiso para guardarlos y mostrarlos solo en tu invitación.</li>
        <li>Tenés que tener derecho a usarlos y el permiso de las personas que aparecen, en especial si son menores.</li>
        <li>No se permite contenido ilegal, ofensivo o que dañe a otras personas. Podemos quitarlo y dar de baja la invitación.</li>
      </ul>

      <h2>Tus invitados</h2>
      <p>
        Vos decidís a quién invitás y qué preguntás. Usá las respuestas solo para organizar tu boda. Las fotos que suben tus invitados se muestran en la
        invitación, y podés ocultar las que no quieras.
      </p>

      <h2>Cuánto se conserva</h2>
      <p>
        La invitación queda en línea durante el plazo de tu plan. Las fotos de tus invitados se guardan, como mínimo, los días que indica el plan
        después de la boda: descargalas antes de esa fecha. Vencidos los plazos, podemos borrar los archivos.
      </p>

      <h2>Funcionamiento</h2>
      <p>
        Trabajamos para que el servicio esté siempre disponible, pero puede haber interrupciones por mantenimiento o por fallas de terceros, como el
        alojamiento o los medios de pago. Nada de esto limita los derechos que te da la ley.
      </p>

      <h2>Cambios y ley aplicable</h2>
      <p>
        Si cambiamos estas condiciones, publicamos la versión nueva en esta página. A tu compra se le aplican las que estaban vigentes cuando pagaste.
        Rigen las leyes de la República Argentina. También podés reclamar ante{" "}
        <a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener">
          Defensa del Consumidor
        </a>
        .
      </p>
    </LegalPage>
  );
}
