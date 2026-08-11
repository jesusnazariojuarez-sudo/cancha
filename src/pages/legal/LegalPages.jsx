import React from 'react'
import { Link } from 'react-router-dom'
import LegalLayout from './LegalLayout.jsx'
import {
  COMMUNITY_RULES_VERSION,
  PRIVACY_VERSION,
  TERMS_VERSION,
  SUPPORT_EMAIL,
} from './legalContent.js'

// Borrador operativo: revisar con asesoría jurídica antes de su publicación definitiva.
export function Privacy() {
  return (
    <LegalLayout
      title="Aviso de privacidad"
      version={PRIVACY_VERSION}
      intro="Aquí explicamos qué datos necesita Cancha, para qué los utiliza y qué opciones tienes sobre tu información."
    >
      <h2>1. Responsable y contacto</h2>
      <p>Cancha es responsable del tratamiento de los datos personales recopilados a través de esta plataforma. Para cualquier solicitud relacionada con privacidad, escribe a <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>

      <h2>2. Datos que tratamos</h2>
      <ul>
        <li>Datos de cuenta, como nombre, correo electrónico y credenciales administradas de forma segura por nuestro proveedor de autenticación.</li>
        <li>Datos de perfil deportivo, como nivel, modalidad de juego, zona, disponibilidad, historial, resultados y posición en rankings.</li>
        <li>Datos de actividad, como invitaciones, inscripciones, reservas, cancelaciones, interacciones con clubes y solicitudes de soporte.</li>
        <li>Datos técnicos necesarios para seguridad y funcionamiento, como registros de acceso, tipo de dispositivo, versión de la app y diagnósticos de errores.</li>
        <li>Contenido que decidas compartir, por ejemplo fotografía de perfil, mensajes o comentarios.</li>
      </ul>

      <h2>3. Para qué usamos los datos</h2>
      <ul>
        <li>Crear, autenticar y proteger tu cuenta.</li>
        <li>Mostrar opciones compatibles de juego y facilitar invitaciones entre personas usuarias.</li>
        <li>Gestionar reservas, torneos, partidos, resultados y rankings.</li>
        <li>Atender soporte, prevenir abuso y mantener la seguridad de la comunidad.</li>
        <li>Enviar avisos operativos relacionados con tu cuenta o actividad. Las comunicaciones promocionales, cuando existan, podrán desactivarse.</li>
        <li>Analizar de forma agregada el uso del servicio para corregir errores y mejorar la experiencia.</li>
      </ul>

      <h2>4. Base y consentimiento</h2>
      <p>Tratamos los datos necesarios para prestar el servicio solicitado, cumplir obligaciones aplicables, proteger la plataforma y, cuando corresponda, con tu consentimiento. Puedes retirar un consentimiento opcional sin afectar tratamientos necesarios para operar tu cuenta.</p>

      <h2>5. Proveedores y transferencias</h2>
      <p>Podemos apoyarnos en proveedores de infraestructura, autenticación, base de datos, almacenamiento, mensajería, análisis y soporte. Solo deben tratar la información necesaria para prestarnos sus servicios y conforme a medidas de confidencialidad y seguridad. Si una función requiere un proveedor de pagos, sus condiciones y aviso se mostrarán antes de completar la operación.</p>

      <h2>6. Visibilidad dentro de la comunidad</h2>
      <p>Tu nombre, nivel, zona, estadísticas deportivas y disponibilidad pueden mostrarse a otras personas usuarias para habilitar los flujos de comunidad. Tu correo electrónico y credenciales no forman parte del perfil público.</p>

      <h2>7. Conservación</h2>
      <p>Conservamos los datos mientras tu cuenta esté activa y durante el tiempo necesario para operar el servicio, resolver disputas, prevenir fraude y cumplir obligaciones aplicables. Al solicitar la eliminación, borraremos o disociaremos la información que ya no debamos conservar.</p>

      <h2>8. Tus opciones y derechos</h2>
      <p>Puedes solicitar acceso, corrección, eliminación u oposición respecto de tus datos. Para protegerte, podremos pedirte verificar que eres titular de la cuenta. Inicia el proceso desde <Link to="/eliminar-cuenta">Eliminar cuenta</Link> o escribe a <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>

      <h2>9. Seguridad</h2>
      <p>Aplicamos controles técnicos y organizativos razonables, pero ningún sistema puede prometer seguridad absoluta. Usa una contraseña única y avísanos si detectas actividad que no reconoces.</p>

      <h2>10. Personas menores de edad</h2>
      <p>Si una persona menor de edad utiliza Cancha, debe hacerlo con autorización y supervisión de su madre, padre o tutor. No envíes información de una persona menor sin esa autorización.</p>

      <h2>11. Cambios</h2>
      <p>Si realizamos cambios materiales, publicaremos una nueva versión con su fecha de vigencia y mostraremos un aviso cuando sea necesario renovar el consentimiento.</p>
    </LegalLayout>
  )
}

// Borrador operativo: revisar con asesoría jurídica antes de su publicación definitiva.
export function Terms() {
  return (
    <LegalLayout
      title="Términos de uso"
      version={TERMS_VERSION}
      intro="Estas reglas describen el uso responsable de Cancha y las condiciones básicas de sus funciones."
    >
      <h2>1. Aceptación</h2>
      <p>Al crear una cuenta o utilizar Cancha aceptas estos términos, el <Link to="/privacidad">Aviso de privacidad</Link> y las <Link to="/normas-comunidad">Normas de comunidad</Link>. Si no estás de acuerdo, no uses el servicio.</p>

      <h2>2. Tu cuenta</h2>
      <p>Debes proporcionar información correcta, mantener seguras tus credenciales y avisarnos si detectas acceso no autorizado. Eres responsable de la actividad realizada desde tu cuenta, salvo que nos notifiques oportunamente un uso ajeno.</p>

      <h2>3. Perfil y compatibilidad deportiva</h2>
      <p>Los niveles, porcentajes de compatibilidad, estadísticas y rankings son herramientas informativas para organizar partidos. No garantizan una experiencia, resultado deportivo o conducta específica de otras personas.</p>

      <h2>4. Reservas, inscripciones y pagos</h2>
      <p>Antes de confirmar una operación mostraremos, cuando esté disponible, el club, cancha, fecha, horario, precio y condiciones aplicables. Una reserva o inscripción solo queda confirmada cuando la plataforma muestra una confirmación válida después de procesar la operación. Las reglas de cancelación, reembolso y acceso podrán variar por club o torneo y deben mostrarse antes del pago.</p>

      <h2>5. Resultados y ranking</h2>
      <p>Solo registra resultados reales y completos. Las personas participantes podrán tener que confirmar un marcador antes de que afecte el ranking. Podemos corregir, poner en revisión o anular resultados cuando existan errores, duplicados o indicios de abuso.</p>

      <h2>6. Conducta permitida</h2>
      <p>Debes tratar con respeto a otras personas, clubes y personal. No puedes acosar, discriminar, amenazar, suplantar identidades, enviar spam, manipular resultados, intentar vulnerar la plataforma ni utilizar datos de otras personas fuera del propósito del servicio.</p>

      <h2>7. Contenido de personas usuarias</h2>
      <p>Conservas los derechos sobre el contenido que compartes. Nos autorizas a alojarlo, mostrarlo y procesarlo únicamente en lo necesario para operar las funciones que elegiste. Debes contar con permiso para publicar ese contenido.</p>

      <h2>8. Disponibilidad y cambios</h2>
      <p>Trabajamos para mantener Cancha disponible, pero pueden existir interrupciones por mantenimiento, conectividad, proveedores o causas fuera de nuestro control. Podemos modificar funciones para mejorar seguridad, cumplimiento o experiencia, informando cambios relevantes cuando corresponda.</p>

      <h2>9. Moderación y suspensión</h2>
      <p>Podemos limitar contenido o acceso cuando sea razonablemente necesario para investigar incumplimientos, proteger a la comunidad o atender una obligación aplicable. Podrás solicitar revisión a través de <Link to="/soporte">Soporte</Link>.</p>

      <h2>10. Eliminación de cuenta</h2>
      <p>Puedes iniciar la eliminación desde <Link to="/eliminar-cuenta">Eliminar cuenta</Link>. La eliminación no cancela automáticamente obligaciones, disputas o pagos ya generados, y cierta información podrá conservarse cuando sea necesario por seguridad o cumplimiento.</p>

      <h2>11. Contacto</h2>
      <p>Para preguntas sobre estos términos, escribe a <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </LegalLayout>
  )
}

// Borrador operativo: revisar con asesoría jurídica antes de su publicación definitiva.
export function CommunityRules() {
  return (
    <LegalLayout
      title="Normas de comunidad"
      version={COMMUNITY_RULES_VERSION}
      intro="El pádel se disfruta más cuando cada persona puede jugar con respeto, claridad y seguridad."
    >
      <h2>Respeto dentro y fuera de la cancha</h2>
      <ul>
        <li>Trata con respeto a partners, rivales, clubes, personal y equipo de soporte.</li>
        <li>No se permite acoso, discriminación, amenazas, lenguaje de odio ni contenido sexual no solicitado.</li>
        <li>Respeta nombres, pronombres, límites personales y decisiones de no continuar una conversación o partido.</li>
      </ul>

      <h2>Juego limpio</h2>
      <ul>
        <li>Registra marcadores reales y confirma resultados solo si participaste.</li>
        <li>No coordines resultados falsos, cuentas duplicadas o conductas destinadas a manipular rankings.</li>
        <li>Selecciona un nivel honesto y actualízalo cuando tu juego cambie.</li>
      </ul>

      <h2>Compromiso con reservas y partidos</h2>
      <ul>
        <li>Llega a tiempo y cancela tan pronto como sepas que no podrás asistir.</li>
        <li>Respeta las reglas, instalaciones y políticas del club.</li>
        <li>No publiques partidos, torneos o espacios que no puedas ofrecer.</li>
      </ul>

      <h2>Privacidad y seguridad</h2>
      <ul>
        <li>No compartas información privada de otras personas sin permiso.</li>
        <li>No uses datos obtenidos en Cancha para publicidad, hostigamiento o fines ajenos al partido.</li>
        <li>Para un primer encuentro, elige un club conocido, informa a alguien de confianza y evita enviar dinero fuera de los flujos autorizados.</li>
      </ul>

      <h2>Reportes y medidas</h2>
      <p>Reporta una conducta preocupante desde el perfil correspondiente o a <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> con la información necesaria para revisarla. Podemos advertir, limitar funciones, anular resultados o suspender cuentas según la gravedad y recurrencia. En una emergencia, contacta primero a los servicios locales correspondientes.</p>
    </LegalLayout>
  )
}

export function Support() {
  return (
    <LegalLayout
      title="Soporte"
      intro="Cuéntanos qué ocurrió y te ayudaremos a identificar el siguiente paso."
    >
      <div className="legal-note">
        <h2 style={{ marginTop: 0 }}>Contacto</h2>
        <p>Escríbenos a <a href={`mailto:${SUPPORT_EMAIL}?subject=Soporte%20Cancha`}>{SUPPORT_EMAIL}</a>. Incluye el correo de tu cuenta, la pantalla donde ocurrió el problema y, si aplica, el identificador de reserva o torneo. Nunca envíes tu contraseña ni datos completos de tarjeta.</p>
      </div>

      <h2>Accesos rápidos</h2>
      <ul>
        <li><Link to="/recuperar-contrasena">Recuperar contraseña</Link></li>
        <li><Link to="/eliminar-cuenta">Solicitar eliminación de cuenta</Link></li>
        <li><Link to="/privacidad">Consultar privacidad y derechos sobre datos</Link></li>
        <li><Link to="/normas-comunidad">Consultar o reportar una conducta</Link></li>
      </ul>

      <h2>Problemas con una operación</h2>
      <p>Si una reserva, inscripción o pago no muestra una confirmación válida, evita repetir la operación hasta verificar su estado. Envíanos fecha, club, importe y cualquier comprobante disponible; no incluyas información bancaria sensible.</p>

      <h2>Seguridad</h2>
      <p>Si crees que alguien accedió a tu cuenta, cambia tu contraseña y contáctanos. Si existe riesgo inmediato para una persona, utiliza los servicios locales de emergencia antes de comunicarte con soporte.</p>
    </LegalLayout>
  )
}
