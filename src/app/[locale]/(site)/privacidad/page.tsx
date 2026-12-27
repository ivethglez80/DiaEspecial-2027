import type { Metadata } from "next";
import { BusinessData, LegalPage } from "@/components/legal-page";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCatalog } from "@/lib/catalog";

const title = "Política de privacidad";
export const metadata: Metadata = { title };

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacidad">) {
  const locale = (await params).locale as Locale;
  const catalog = await getCatalog();
  return (
    <LegalPage locale={locale} title={title}>
      <p>Acá te contamos qué datos guardamos, para qué los usamos y cómo pedir que los borremos. No vendemos tus datos ni los usamos para publicidad.</p>

      <h2>Quién es responsable</h2>
      <BusinessData business={catalog?.business} />
      <p>
        Podés escribirnos desde <Link href="/contacto">Contacto</Link>.
      </p>

      <h2>Si creás una invitación</h2>
      <ul>
        <li>Tu nombre, tu email y tu contraseña cifrada, para tu cuenta. Al ingresar guardamos también la dirección IP y el navegador, por seguridad.</li>
        <li>Lo que cargás en la invitación: nombres, fecha, lugar, textos, fotos y música.</li>
        <li>Tus pedidos y pagos, y el comprobante si pagás por transferencia. No recibimos los datos de tu tarjeta.</li>
      </ul>

      <h2>Si te invitaron a una boda</h2>
      <ul>
        <li>Tu nombre, tu respuesta y los nombres de quienes van con vos. El email es para avisarte sobre esa boda, y podés dejar de recibirlos.</li>
        <li>
          Lo que respondas a las preguntas de la pareja. Algunas pueden ser sobre tu salud, como una alergia: contestarlas es voluntario y solo se usan
          para organizar la boda.
        </li>
        <li>Las fotos, los mensajes y las canciones que decidas compartir. Las fotos las ven quienes tienen el link de la invitación.</li>
      </ul>
      <p>La pareja ve tus respuestas porque es quien organiza la boda. Nosotros las guardamos por cuenta de ella.</p>

      <h2>Si nos escribís</h2>
      <p>Guardamos tu nombre, tu email y tu mensaje para responderte.</p>

      <h2>Con quién los compartimos</h2>
      <p>Solo con los servicios que hacen funcionar el sitio, y nada más que lo necesario:</p>
      <ul>
        <li>Cloudinary, que guarda las fotos, la música y los comprobantes.</li>
        <li>Mercado Pago, que procesa los pagos.</li>
        <li>Resend, que envía los emails.</li>
        <li>Las empresas que alojan el sitio y la base de datos.</li>
      </ul>
      <p>Algunas tienen servidores fuera de la Argentina, así que tus datos pueden guardarse en otros países.</p>

      <h2>Cuánto los guardamos</h2>
      <ul>
        <li>Las invitaciones sin pagar se guardan 24 horas. Después las borramos, con sus archivos.</li>
        <li>Las invitaciones pagadas se conservan durante el plazo del plan. Después podemos borrar sus archivos.</li>
        <li>Los datos de los pagos, el tiempo que exigen las leyes contables.</li>
        <li>El resto, mientras tengas tu cuenta o hasta que pidas borrarlo.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Usamos solo las necesarias: una mantiene tu sesión y otra recuerda el idioma. Tu navegador también guarda el tema claro u oscuro. No usamos
        cookies de publicidad ni de seguimiento, y contamos las visitas sin identificar a nadie.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Podés pedir gratis que te mostremos, corrijamos o borremos tus datos, según la Ley 25.326. Escribinos desde{" "}
        <Link href="/contacto">Contacto</Link>. Si te invitaron a una boda, también podés pedírselo a la pareja.
      </p>
      <p>
        La Agencia de Acceso a la Información Pública es el órgano de control de esa ley y atiende las denuncias y los reclamos de quienes sientan
        afectados sus derechos por el incumplimiento de las normas de protección de datos personales.
      </p>
    </LegalPage>
  );
}
