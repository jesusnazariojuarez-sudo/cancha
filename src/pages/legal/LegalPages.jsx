import React from 'react'
import { Link } from 'react-router-dom'
import LegalLayout from './LegalLayout.jsx'
import {
  COMMUNITY_RULES_VERSION,
  PRIVACY_VERSION,
  TERMS_VERSION,
  LEGAL_ADDRESS,
  LEGAL_CONTROLLER,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_LABEL,
} from './legalContent.js'

function ContactChannels({ subject = 'Privacidad Acancha' } = {}) {
  return (
    <>
      <a href={`tel:${SUPPORT_PHONE}`}>{SUPPORT_PHONE_LABEL}</a>
      {SUPPORT_EMAIL && <> o <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`}>{SUPPORT_EMAIL}</a></>}
    </>
  )
}

// Aviso integral operativo. El domicilio y la revisión jurídica siguen siendo gates de publicación.
export function Privacy() {
  return (
    <LegalLayout
      title="Aviso de privacidad"
      version={PRIVACY_VERSION}
      intro="Aviso integral sobre los datos personales tratados por Acancha, sus finalidades y los medios para ejercer tus derechos."
    >
      {!LEGAL_ADDRESS && (
        <div className="legal-note" role="note">
          <strong>Borrador previo a publicación.</strong>
          <p>Falta incorporar el domicilio del responsable. El servicio no debe recibir datos reales hasta completar ese dato y publicar este aviso en el dominio final.</p>
        </div>
      )}

      <h2>1. Responsable y contacto</h2>
      <p><strong>{LEGAL_CONTROLLER}</strong>, persona física, es responsable del tratamiento de los datos personales recabados mediante Acancha.</p>
      <p>Domicilio para efectos de este aviso: <strong>{LEGAL_ADDRESS || '[pendiente de confirmación por el responsable]'}</strong>.</p>
      <p>Contacto de privacidad y soporte: <ContactChannels />. El responsable atiende directamente las solicitudes de datos personales.</p>

      <h2>2. Datos que tratamos</h2>
      <ul>
        <li><strong>Identificación y contacto:</strong> nombre, correo electrónico, teléfono opcional, identificador de cuenta y, cuando una persona adulta administre la cuenta de un menor, nombre y declaración del padre, madre o tutor.</li>
        <li><strong>Perfil deportivo:</strong> nivel, modalidad, zona declarada manualmente, disponibilidad, fotografía opcional, estadísticas, ELO, resultados y ranking.</li>
        <li><strong>Actividad en la plataforma:</strong> invitaciones, mensajes breves, bloqueos, reportes, reservas, inscripciones, partidos, torneos, clubes y solicitudes de soporte.</li>
        <li><strong>Datos técnicos y de seguridad:</strong> registros de acceso, eventos de auditoría, dispositivo y versión de la app cuando sean entregados por la infraestructura necesaria para operar y proteger el servicio.</li>
      </ul>
      <p>Acancha no solicita datos financieros, ubicación GPS, contactos, micrófono, identificadores publicitarios ni datos personales sensibles en esta versión. No publiques información sensible propia o de terceros en mensajes, fotografías o reportes.</p>

      <h2>3. Finalidades necesarias</h2>
      <ul>
        <li>Crear, autenticar y proteger tu cuenta.</li>
        <li>Crear el perfil deportivo, mostrar compatibilidad y facilitar invitaciones entre personas usuarias.</li>
        <li>Gestionar reservas, torneos, partidos, resultados y rankings.</li>
        <li>Atender soporte, reportes y derechos ARCO; prevenir fraude, abuso y riesgos para la comunidad.</li>
        <li>Enviar comunicaciones estrictamente operativas sobre la cuenta y su actividad.</li>
        <li>Cumplir obligaciones legales y conservar evidencia mínima de seguridad, consentimiento y atención de solicitudes.</li>
      </ul>
      <p>No utilizamos los datos para publicidad, marketing, venta de perfiles, seguimiento entre aplicaciones ni decisiones automatizadas con efectos jurídicos. Si se añade una finalidad secundaria, se informará y, cuando corresponda, se solicitará un consentimiento separado.</p>

      <h2>4. Base y consentimiento</h2>
      <p>El tratamiento se realiza para prestar las funciones solicitadas, cumplir la relación con la persona usuaria, proteger la plataforma, atender obligaciones aplicables y con el consentimiento manifestado al registrarse. Retirar un consentimiento opcional no afecta tratamientos previos lícitos; si el dato es indispensable, retirarlo puede impedir la función correspondiente.</p>

      <h2>5. Proveedores y transferencias</h2>
      <p>Utilizamos proveedores de infraestructura, autenticación, base de datos, almacenamiento, correo transaccional y distribución móvil que pueden procesar datos en México u otros países siguiendo instrucciones del responsable. En la versión actual se contempla Supabase como infraestructura y Apple/Google para distribuir la app. Deben recibir únicamente lo necesario y sujetarse a obligaciones de confidencialidad y seguridad.</p>
      <p>No vendemos datos personales. Una transferencia distinta a un encargado o a los supuestos permitidos por la ley se informará y, cuando sea obligatorio, solicitará consentimiento.</p>

      <h2>6. Visibilidad dentro de la comunidad</h2>
      <p>Tu nombre de perfil, nivel, zona, fotografía, estadísticas y disponibilidad pueden mostrarse a otras personas para habilitar la comunidad. Puedes desactivar descubrimiento y ranking desde el perfil. Las cuentas administradas por tutor permanecen fuera del descubrimiento, invitaciones, Open Match y ranking. Correo, teléfono, credenciales y datos del padre, madre o tutor no forman parte del perfil público.</p>

      <h2>7. Conservación</h2>
      <ul>
        <li><strong>Cuenta, perfil, avatar e historial deportivo:</strong> mientras la cuenta esté activa; se eliminan del sistema activo al confirmar la eliminación.</li>
        <li><strong>Invitaciones:</strong> pendientes hasta 180 días; respondidas o canceladas hasta 90 días posteriores a la respuesta.</li>
        <li><strong>Reservas sin pago:</strong> hasta 24 meses después de la fecha reservada para soporte y disputas, salvo eliminación previa o deber legal.</li>
        <li><strong>Reportes de seguridad y moderación:</strong> 24 meses desde su cierre; podrán bloquearse por más tiempo si existe investigación, litigio u obligación legal.</li>
        <li><strong>Auditoría de seguridad:</strong> 12 meses desde el evento.</li>
        <li><strong>Evidencia de solicitud de eliminación:</strong> disociada y hasta 24 meses desde su cierre.</li>
        <li><strong>Backups cifrados:</strong> ciclo rodante máximo de 35 días, sin uso ordinario y sujetos a sobrescritura.</li>
        <li><strong>Incumplimientos contractuales:</strong> como máximo 72 meses cuando resulte aplicable.</li>
      </ul>
      <p>Al vencer cada periodo, la información se elimina o disocia. Una obligación legal o procedimiento vigente puede suspender temporalmente la eliminación sólo respecto de la evidencia necesaria.</p>

      <h2>8. Tus opciones y derechos</h2>
      <p>Puedes ejercer gratuitamente los derechos de acceso, rectificación, cancelación u oposición (ARCO), limitar el uso o divulgación y revocar consentimientos. Presenta tu solicitud desde <Link to="/eliminar-cuenta">Eliminar cuenta</Link>, cuando corresponda, o mediante <ContactChannels subject="Solicitud ARCO Acancha" />.</p>
      <p>Indica nombre, medio para recibir respuesta, derecho que deseas ejercer, descripción de los datos y documentos para acreditar identidad o representación. Comunicaremos la determinación en un máximo de 20 días hábiles y, si procede, la haremos efectiva dentro de los 15 días hábiles siguientes. Los plazos podrán ampliarse una vez en los casos permitidos por la ley.</p>

      <h2>9. Seguridad</h2>
      <p>Aplicamos controles de acceso por rol, cifrado en tránsito, aislamiento por usuario, validación de archivos, auditoría y borrado autenticado. Ningún sistema puede prometer seguridad absoluta. Si una vulneración afecta significativamente tus derechos, se comunicará por el contacto de la cuenta y se indicarán medidas de protección.</p>

      <h2>10. Personas menores de edad</h2>
      <p>Acancha no establece una edad mínima de participación deportiva. Sin embargo, una persona menor de edad no puede crear ni administrar su cuenta por sí sola: la cuenta debe ser creada, consentida y supervisada por su madre, padre o tutor, quien será el titular de las credenciales y del contacto.</p>
      <p>No se permite que una persona adulta contacte a menores fuera del propósito deportivo ni que solicite información privada. Los reportes relacionados con menores reciben prioridad. El responsable puede suspender cuentas y comunicar riesgos a las autoridades cuando corresponda.</p>

      <h2>11. Cambios</h2>
      <p>Los cambios se publicarán en <Link to="/privacidad">esta misma dirección</Link> con nueva versión y fecha. Si son materiales, se mostrará un aviso en la app y se solicitará renovar el consentimiento cuando corresponda.</p>
    </LegalLayout>
  )
}

// Borrador operativo: revisar con asesoría jurídica antes de su publicación definitiva.
export function Terms() {
  return (
    <LegalLayout
      title="Términos de uso"
      version={TERMS_VERSION}
      intro="Estas reglas describen el uso responsable de Acancha y las condiciones básicas de sus funciones."
    >
      <h2>1. Aceptación</h2>
      <p>Al crear una cuenta o utilizar Acancha aceptas estos términos, el <Link to="/privacidad">Aviso de privacidad</Link> y las <Link to="/normas-comunidad">Normas de comunidad</Link>. Si no estás de acuerdo, no uses el servicio.</p>

      <h2>2. Tu cuenta</h2>
      <p>Debes proporcionar información correcta, mantener seguras tus credenciales y avisarnos si detectas acceso no autorizado. Eres responsable de la actividad realizada desde tu cuenta, salvo que nos notifiques oportunamente un uso ajeno.</p>

      <h2>3. Cuentas de personas menores de edad</h2>
      <p>No existe una edad mínima deportiva para participar. Si el perfil corresponde a una persona menor de edad, su madre, padre o tutor debe crear y administrar la cuenta, aceptar estos documentos, conservar las credenciales y supervisar las interacciones. Al seleccionar esa modalidad, la persona adulta declara contar con facultades suficientes para autorizar el uso y tratamiento descrito.</p>
      <p>La persona adulta responsable debe evitar que el menor comparta teléfono, domicilio, escuela, ubicación en tiempo real u otra información privada y debe reportar inmediatamente cualquier contacto o contenido inseguro.</p>

      <h2>4. Perfil y compatibilidad deportiva</h2>
      <p>Los niveles, porcentajes de compatibilidad, estadísticas y rankings son herramientas informativas para organizar partidos. No garantizan una experiencia, resultado deportivo o conducta específica de otras personas.</p>

      <h2>5. Reservas, inscripciones y pagos</h2>
      <p>Antes de confirmar una operación mostraremos, cuando esté disponible, el club, cancha, fecha, horario, precio y condiciones aplicables. Una reserva o inscripción solo queda confirmada cuando la plataforma muestra una confirmación válida después de procesar la operación. Las reglas de cancelación, reembolso y acceso podrán variar por club o torneo y deben mostrarse antes del pago.</p>

      <h2>6. Resultados y ranking</h2>
      <p>Solo registra resultados reales y completos. Las personas participantes podrán tener que confirmar un marcador antes de que afecte el ranking. Podemos corregir, poner en revisión o anular resultados cuando existan errores, duplicados o indicios de abuso.</p>

      <h2>7. Conducta permitida</h2>
      <p>Debes tratar con respeto a otras personas, clubes y personal. No puedes acosar, discriminar, amenazar, suplantar identidades, enviar spam, manipular resultados, intentar vulnerar la plataforma ni utilizar datos de otras personas fuera del propósito del servicio.</p>

      <h2>8. Contenido de personas usuarias</h2>
      <p>Conservas los derechos sobre el contenido que compartes. Nos autorizas a alojarlo, mostrarlo y procesarlo únicamente en lo necesario para operar las funciones que elegiste. Debes contar con permiso para publicar ese contenido.</p>

      <h2>9. Disponibilidad y cambios</h2>
      <p>Trabajamos para mantener Acancha disponible, pero pueden existir interrupciones por mantenimiento, conectividad, proveedores o causas fuera de nuestro control. Podemos modificar funciones para mejorar seguridad, cumplimiento o experiencia, informando cambios relevantes cuando corresponda.</p>

      <h2>10. Moderación y suspensión</h2>
      <p>Podemos limitar contenido o acceso cuando sea razonablemente necesario para investigar incumplimientos, proteger a la comunidad o atender una obligación aplicable. Podrás solicitar revisión a través de <Link to="/soporte">Soporte</Link>.</p>

      <h2>11. Eliminación de cuenta</h2>
      <p>Puedes iniciar la eliminación desde <Link to="/eliminar-cuenta">Eliminar cuenta</Link>. La eliminación no cancela automáticamente obligaciones, disputas o pagos ya generados, y cierta información podrá conservarse cuando sea necesario por seguridad o cumplimiento.</p>

      <h2>12. Contacto</h2>
      <p>Para preguntas sobre estos términos, comunícate al <ContactChannels subject="Términos Acancha" />.</p>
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
        <li>No uses datos obtenidos en Acancha para publicidad, hostigamiento o fines ajenos al partido.</li>
        <li>Para un primer encuentro, elige un club conocido, informa a alguien de confianza y evita enviar dinero fuera de los flujos autorizados.</li>
        <li>No solicites a una persona menor teléfono, domicilio, escuela, ubicación en tiempo real, fotografías privadas ni contacto fuera de Acancha.</li>
        <li>Una persona menor debe participar bajo supervisión de su madre, padre o tutor.</li>
      </ul>

      <h2>Reportes y medidas</h2>
      <p>Reporta una conducta preocupante desde el perfil correspondiente o mediante <ContactChannels subject="Reporte de seguridad Acancha" /> con la información necesaria para revisarla. Los reportes que involucren a una persona menor se priorizan. Podemos advertir, limitar funciones, anular resultados o suspender cuentas según la gravedad y recurrencia. En una emergencia, contacta primero a los servicios locales correspondientes.</p>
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
        <p>Comunícate al <ContactChannels subject="Soporte Acancha" />. Incluye el correo de tu cuenta, la pantalla donde ocurrió el problema y, si aplica, el identificador de reserva o torneo. Nunca envíes tu contraseña ni datos completos de tarjeta.</p>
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
