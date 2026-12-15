/* Videos de aprendizaje por módulo. Los MP4 locales se excluyen de Git; en Vercel
   el reproductor carga la copia pública de Supabase Storage. */
const LESSON_VIDEOS = {
  1: [{ title: 'Entender el mundo inmobiliario', duration: '5:57', file: '01-sector-inmobiliario.mp4' }],
  2: [{ title: 'Cómo leer un mercado local', duration: '4:38', file: '02-mercado-inmobiliario.mp4' }],
  3: [{ title: '¿Cuánto puedes destinar a vivienda?', duration: '5:21', file: '03-finanzas-vivienda.mp4' }],
  4: [{ title: 'VIS, VIP, nueva, usada y sobre planos', duration: '4:56', file: '04-vivienda-colombia.mp4' }],
  5: [{ title: 'Verifica un subsidio antes de contarlo', duration: '4:37', file: '05-guia-subsidios.mp4' }],
  6: [{ title: 'De la búsqueda a la entrega', duration: '6:43', file: '06-compra-inmuebles.mp4' }],
  7: [
    { title: 'Documentos que conviene verificar', duration: '4:49', file: '07-seguridad-legal.mp4' },
    { title: 'Cómo verificar una vivienda antes de comprar', duration: '1:10', file: '07b-verificar-vivienda.mp4', label: 'VIDEO COMPLEMENTARIO' },
  ],
  8: [{ title: 'Evalúa una inversión más allá del canon', duration: '9:36', file: '08-inversion-inmobiliaria.mp4' }],
  9: [{ title: 'Negocia con evidencia y cautela', duration: '7:46', file: '09-negociacion-analisis.mp4' }],
  10: [{ title: 'Tu plan de compra informado', duration: '6:35', file: '10-expediente-definitivo.mp4' }],
};

const LESSON_VIDEO_REMOTE_BASE = 'https://vjlnbhikfnmdiewxguro.supabase.co/storage/v1/object/public/mentor-videos';

const LESSON_VIDEO_GUIDES = {
  '01': {
    chapters: [[0,'El sector'],[113,'Quién interviene'],[199,'Vivir o invertir'],[295,'Verificar antes de decidir']],
    correction: 'La notaría autoriza la escritura. La tradición del dominio de un inmueble se realiza con la inscripción del título. El avalúo estima valor; no fija el precio negociado.',
    reading: ['Antes de comparar inmuebles, define para qué lo quieres. Si es para vivir, prueba el trayecto en el horario que usarás y verifica que la distribución responda a tu hogar.','Separa quién aporta datos y quién los verifica. Un anuncio afirma; una visita permite observar; un soporte oficial documenta lo que consta en él.'],
  },
  '02': {
    chapters: [[0,'Mercado local'],[102,'Anuncio y transacción'],[153,'Precio por m²'],[217,'Armar la lista corta']],
    correction: 'Un anuncio sí documenta un precio pedido; no prueba el de cierre. El COP/m² no es universal: contrasta área del mismo tipo, zona, fecha, estado e inclusiones.',
    reading: ['Compara por microzona y usa solo anuncios con bases compatibles. Si no identificas el tipo de área, deja el dato pendiente en lugar de mezclarlo.','El rango de una muestra te ayuda a formular preguntas; no predice el precio de cierre ni constituye un avalúo.'],
  },
  '03': {
    chapters: [[0,'Contexto'],[64,'Capacidad mensual'],[145,'Comparar la financiación'],[198,'Efectivo y gastos de cierre'],[269,'Prueba de estrés']],
    correction: 'La UVR es una unidad de cuenta que varía con el IPC, no una tasa de interés. Compara ofertas al mismo monto y plazo, con amortización, seguros y cargos identificados.',
    reading: ['Al cierre, resta inicial y gastos a los ahorros; conserva por separado la reserva. En el mes, resta a los ingresos los gastos, la cuota y los costos recurrentes de vivienda.','Prueba qué pasa con menos ingreso o mayores gastos. Un resultado con margen mensual no resuelve el dinero que falta para cerrar.'],
  },
  '04': {
    chapters: [[0,'Tipos de vivienda'],[39,'Fase del inmueble'],[112,'VIS y VIP'],[167,'Subsidio y verificación']],
    correction: 'La categoría y la fase son ejes distintos. Que un inmueble sea VIS o VIP no garantiza una ayuda. Confirma topes, condiciones y excepciones con fecha y ubicación.',
    reading: ['Primero registra si la vivienda es usada, nueva terminada o sobre planos/en construcción. En una columna aparte registra VIP, VIS no VIP o No VIS solo si tienes soporte.','Una vivienda sobre planos requiere contrastar planos, especificaciones y entrega pactada; una usada permite inspección física, sin que eso pruebe la clasificación.'],
  },
  '05': {
    chapters: [[0,'El hogar y su presupuesto'],[57,'Fuentes oficiales'],[110,'Postulación y asignación'],[156,'Presupuesto con y sin ayuda']],
    correction: 'Ni la preasignación ni una asignación por sí solas significan que el dinero llegará a tiempo. Revisa condiciones, destinatario y fecha de giro. La cápsula no acredita convocatorias abiertas; usa las fuentes fechadas de esta lección.',
    reading: ['Distingue elegibilidad, postulación, preasignación, asignación y giro. Un operador oficial debe poder indicar qué estado se alcanzó y a qué inmueble y pago aplica.','Arma un presupuesto conservador que funcione sin el subsidio y, por separado, un escenario condicionado a su desembolso oportuno. No pagues por supuestos cupos.'],
  },
  '06': {
    chapters: [[0,'Mapa de la compra'],[90,'Visita'],[155,'Antes de pagar'],[217,'Escritura e inscripción'],[286,'Entrega física']],
    correction: 'La escritura, la inscripción y la entrega de llaves no equivalen entre sí. La inscripción del título es el medio de tradición del dominio; no es una garantía absoluta.',
    reading: ['En la visita, separa lo que observaste, lo que te dijeron y lo que falta probar. Usa una lista de área, luz y estado físico, ya sea con la escena panorámica o con sus tarjetas de texto.','Antes de una separación revisa identidad, destinatario, documento, condiciones y consecuencias. Para la entrega física contrasta con un inventario y deja constancia de pendientes.'],
  },
  '07': {
    chapters: [[0,'Punto de partida'],[48,'Leer los documentos'],[150,'Cruzar identificadores'],[270,'Certificado y estudio de títulos']],
    correction: 'Un Certificado de Tradición y Libertad informa lo inscrito en un folio. No reemplaza un estudio jurídico ni prueba por sí solo que el anuncio describe la unidad correcta.',
    reading: ['Contrasta unidad, matrícula, área privada e inclusiones en los soportes. Dos documentos con la misma dirección general pueden corresponder a apartamentos diferentes.','Pide el certificado de la unidad por canal oficial y revisa cómo se acredita el parqueadero. Si discrepan, pausa y pide aclaración profesional en lugar de inferir la causa.'],
  },
  '07b': {
    chapters: [[0,'Qué revisar'],[17,'Comprar para vivir'],[28,'Comprar para arrendar']],
    correction: 'En Colombia usa «cuota de administración», «avalúo» y «oficina de registro» según lo que verifiques. El avalúo, la notaría y el registro cumplen funciones diferentes.',
    reading: ['Para vivir, revisa estado físico, cuota y gastos recurrentes. Para arrendar, también verifica canon sostenible, meses vacíos y costos de operación.','El precio publicado no garantiza el rendimiento. El soporte adecuado depende de la pregunta que quieras resolver.'],
  },
  '08': {
    chapters: [[0,'La inversión'],[127,'Canon potencial'],[252,'Gastos y vacancia'],[339,'Operación y deuda'],[423,'Riesgos y escenarios']],
    correction: 'Las cifras que usamos en el apartamento de práctica son supuestos, no precios de mercado verificados. No restes dos veces la vacancia ni los seguros ya incluidos en la cuota.',
    reading: ['Rendimiento bruto: canon potencial del año dividido por precio. Neto operativo: ingreso efectivo menos costos de operación. Flujo: neto operativo menos servicio de deuda.','Compara escenarios de vacancia. Un buen bruto puede coexistir con un flujo negativo y ninguno de los dos garantiza el retorno total.'],
  },
  '09': {
    chapters: [[0,'Negociar con evidencia'],[114,'Capacidad y referencias'],[174,'Precio pedido frente a cierre'],[234,'Señales para pausar'],[388,'Condiciones y límites']],
    correction: 'Las condiciones y verificaciones reducen riesgo, no dan protección absoluta. Un certificado sin anotaciones problemáticas aparentes tampoco reemplaza el análisis del caso.',
    reading: ['El tope sale de tu presupuesto completo, no de descontar una reparación al pedido. Los comparables sirven como referencia separada.','Si piden anticipos a un tercero, pausa. En un eventual borrador indica evidencia, plazo, quién verifica y qué pasa si falta. El borrador no se envía desde la actividad.'],
  },
  '10': {
    chapters: [[0,'Expediente de práctica'],[84,'Financiación'],[166,'Sensibilidad'],[239,'Documentos y condiciones'],[344,'Decisión provisional']],
    correction: 'Para este caso colombiano registra cifras en pesos (COP) y usa el Certificado de Tradición y Libertad. La revisión del expediente es educativa; no autoriza una compra.',
    reading: ['Reúne presupuesto base y adverso, comparables con bases homogéneas, soportes y pendientes. Para cada condición anota evidencia, responsable, plazo y acción si no se cumple.','Defiende una decisión provisional y explica qué evidencia la cambiaría. Completar los quizzes no sustituye el expediente.'],
  },
};

function videoMinute(seconds) {
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2, '0')}`;
}

function lessonVideoGuide(video, moduleId, index) {
  const guide = LESSON_VIDEO_GUIDES[video.file.split('-')[0]];
  return `<aside class="lesson-video-correction"><strong>Ten en cuenta al ver el video</strong><p>${esc(guide.correction)}</p></aside>
      <details class="lesson-video-reading" id="lectura-video-${moduleId}-${index}">
        <summary>Leer en lugar de reproducir</summary>
        ${guide.reading.map(point => `<p>${esc(point)}</p>`).join('')}
      </details>
      <details class="lesson-video-reading lesson-video-chapters">
        <summary>Saltar a un capítulo</summary>
        <ul>${guide.chapters.map(([time, title]) => `<li><button type="button" class="button button-outline button-small" data-video-seek="${time}"><span>${videoMinute(time)}</span> ${esc(title)}</button></li>`).join('')}</ul>
        <p class="lesson-video-status" role="status"></p>
      </details>`;
}

function seekLessonVideo(button) {
  const card = button.closest('.lesson-video-card');
  const player = card?.querySelector('video');
  const status = card?.querySelector('.lesson-video-status');
  const time = Number(button.dataset.videoSeek);
  if (!player || !status || !Number.isFinite(time) || time < 0) return;
  const unavailable = 'No se pudo abrir el capítulo. Puedes seguir con la lectura de arriba.';
  if (player.error) {
    status.textContent = unavailable;
    return;
  }
  const setPosition = () => {
    player.currentTime = Math.min(time, Number.isFinite(player.duration) ? player.duration : time);
    status.textContent = `El video quedó en ${videoMinute(time)}. Pulsa reproducir cuando quieras.`;
  };
  if (player.readyState >= 1) {
    setPosition();
  } else {
    status.textContent = 'El video está cargando. Si tarda, puedes continuar con la lectura.';
    player.pendingLessonSeek = time;
    if (player.dataset.lessonSeekBound) return;
    player.dataset.lessonSeekBound = 'true';
    player.addEventListener('loadedmetadata', () => {
      delete player.dataset.lessonSeekBound;
      const target = player.pendingLessonSeek;
      player.currentTime = Math.min(target, Number.isFinite(player.duration) ? player.duration : target);
      status.textContent = `El video quedó en ${videoMinute(target)}. Pulsa reproducir cuando quieras.`;
    }, {once:true});
    player.addEventListener('error', () => { status.textContent = unavailable; }, {once:true});
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest?.('[data-video-seek]');
  if (button) seekLessonVideo(button);
});

const VIDEO_SELF_CHECKS = {
  1:[199,'Antes de mirar otro anuncio, ¿qué dato comprobarías para saber si la vivienda te sirve?','Elige un criterio ligado al uso previsto. Por ejemplo, mide el tiempo real del trayecto si la quieres para vivir.'],
  2:[153,'¿Qué dato haces coincidir antes de comparar dos valores por m²?','El tipo de área, además de zona, fecha, estado e inclusiones. Un aviso con área indefinida queda pendiente.'],
  3:[198,'Si la cuota cabe en el mes, ¿qué falta comprobar antes de cerrar?','Que los ahorros cubran inicial y costos de cierre sin consumir la reserva. Son pruebas distintas.'],
  4:[112,'¿Se confirma que un inmueble es VIS solo por estar sobre planos?','No. La fase y la categoría se registran aparte. Para la categoría pide respaldo.'],
  5:[110,'¿Contarías una ayuda preasignada como efectivo disponible?','No. Confirma estado, fecha de giro, destinatario y aplicación al inmueble antes de incluirla.'],
  6:[90,'Si ves una mancha y te dicen que ya la arreglaron, ¿qué queda pendiente?','Viste la mancha; el arreglo te lo informaron. Pide soporte y verifica el origen y el alcance.'],
  7:[150,'¿Por qué la dirección sola no identifica la unidad correcta?','Un edificio puede tener varias unidades. Cruza unidad y matrícula en los documentos pertinentes.'],
  8:[252,'Si el ingreso anual ya descuenta los meses vacíos, ¿qué haces con la vacancia?','No la restes dos veces. Usa el ingreso efectivo y registra cada costo una sola vez.'],
  9:[234,'Si piden un anticipo y un soporte no coincide, ¿qué haces primero?','Pausa el pago y define qué documento debe aclarar la inconsistencia, quién lo revisa y cuándo.'],
  10:[344,'¿Qué debería explicar tu decisión provisional además de lo que elegiste?','Qué evidencia la respalda, qué falta y qué condición cambiaría tu decisión.'],
};
function lessonVideoSelfCheck(moduleId,index){
  const item=VIDEO_SELF_CHECKS[moduleId];
  if(index || !item)return '';
  const [time,prompt,answer]=item;
  return `<div class="lesson-video-practice"><p><strong>Chequeo sin nota</strong> · después de ${videoMinute(time)} o de la lectura. Intenta responder primero: ${esc(prompt)}</p><details class="lesson-video-reading"><summary>Ver una respuesta razonada</summary><p>${esc(answer)}</p></details></div>`;
}
function lessonVideoCard(moduleId) {
  const videos = LESSON_VIDEOS[moduleId];
  if (!videos?.length) return '';
  const help = 'La cápsula y la lectura son dos maneras de preparar la misma práctica. Los subtítulos en español son automáticos y pueden contener errores.';
  return videos.map((video, index) => {
    const localUrl = `/videos/${video.file}`;
    const remoteUrl = `${LESSON_VIDEO_REMOTE_BASE}/${video.file}`;
    const isLocalApp = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const sourceUrl = isLocalApp ? localUrl : remoteUrl;
    const caption = `/mentor-subtitulos/${video.file.split('-')[0]}.vtt?v=20261215-revision`;
    const label = video.label || (index ? 'AMPLÍA EL TEMA' : 'APRENDE EN VIDEO');
    return `<section class="lesson-video-card" aria-label="${esc(label)}: ${esc(video.title)}">
      <div class="lesson-video-copy"><div class="lesson-video-meta"><span>${esc(label)}</span>${video.duration ? `<span>Duración ${esc(video.duration)}</span>` : ''}</div>
        <h2>${esc(video.title)}</h2><p>${esc(help)}</p>
        ${lessonVideoGuide(video, moduleId, index)}
        <video class="lesson-video-player" controls playsinline preload="metadata" aria-label="${esc(video.title)}" src="${esc(sourceUrl)}" type="video/mp4">
          Tu navegador no puede reproducir este video. Actualiza el navegador para continuar.
          <track kind="captions" srclang="es" label="Español (automáticos)" src="${esc(caption)}">
        </video>
        ${lessonVideoSelfCheck(moduleId,index)}
        ${[2,3,8].includes(moduleId)?`<p class="lesson-video-practice"><a class="button button-outline button-small" href="#herramientas/${{2:'propiedades',3:'compra',8:'inversion'}[moduleId]}">Probar el caso ficticio en la herramienta</a></p>`:''}
        ${moduleId===6?'<p class="lesson-video-practice">Hacia 1:30 empieza la visita del inmueble. Después, <a href="#visita-practica" data-scroll-visit>haz el recorrido interactivo</a>.</p>':moduleId===7&&index===0?'<p class="lesson-video-practice">Después de la cápsula, <a href="#documentos-olivo" data-scroll-visit>contrasta los documentos del apartamento de práctica</a>.</p>':''}
      </div>
    </section>`;
  }).join('');
}
