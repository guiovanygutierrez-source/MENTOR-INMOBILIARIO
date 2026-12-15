# Mentor Inmobiliario Colombia

Plataforma educativa responsive en español para aprender a evaluar y comprar vivienda en Colombia. Requiere una cuenta de Supabase para entrar y sincronizar el avance académico. El mentor local siempre está disponible; conectar IA es opcional y requiere una clave propia configurada en el servidor.

## Iniciar

Requisitos: [Node.js compatible con Vite 8](https://vite.dev/guide/) (20.19+ dentro de la serie 20, o 22.12+) y Python 3 para el servidor local y sus pruebas. Instala primero las dependencias del proyecto:

```sh
npm ci
```

**Recorrido local completo.** Crea un archivo `.env` privado a partir de `.env.example`, con los valores de tu entorno de prueba según `SUPABASE-SETUP.md`. Ejecuta `python iniciar.py` o abre `ABRIR MENTOR.bat` en Windows. El lanzador compila la web en `dist/`, inicia el servidor Python y muestra la URL local. No necesitas activar Gemini para probar el simulador.

**Desarrollo con recarga automática.** Ejecuta `npm start` para iniciar Vite en el puerto 5173. Vite no inicia el servidor Python: para que funcione `/api`, ejecuta por separado `MENTOR_PORT=18765 python mentor_server.py` (sintaxis de shell POSIX). Asegúrate de que el servidor use el puerto 18765 que espera el proxy de `vite.config.js`. Si usas autenticación con confirmación por correo, configura también la URL local correspondiente en Supabase.

**Verificación antes de publicar:**

```sh
npm test
npm run build
```

## Lo que incluye

- Evaluación de entrada y ruta personalizable según objetivo, horizonte y experiencia.
- Diagnóstico de cinco preguntas con sugerencias para elegir temas de repaso.
- Búsqueda global de módulos, conceptos del glosario y herramientas; guía de uso junto a cada simulador.
- Marcadores para guardar lecciones, notas de casos prácticos y respaldo JSON con opción de restaurar. El respaldo contiene nombre, objetivo de aprendizaje, avance, resultados y notas libres; no incluye ingresos/ahorros, datos de simuladores, créditos registrados ni chat de IA. Revisa las notas antes de compartir el archivo. La restauración valida el formato, pide confirmación y conserva las cifras privadas y datos de simuladores que ya estén guardados en ese dispositivo.
- Diez módulos de unos 15 minutos con cinco temas, objetivos de aprendizaje, diagramas SVG locales, ejemplos colombianos, actividades, notas y una evaluación de dos preguntas. El avance académico se sincroniza en una cuenta Supabase; las cifras y simuladores se quedan en ese navegador.
- Simulador de cuota en pesos, comparación de escenarios de crédito, comparación de propiedades y análisis básico de ingresos de arriendo y flujo de caja.
- Visita guiada en el módulo 6: una panorámica ficticia del apartamento Olivo y tres decisiones con retroalimentación. Las decisiones correctas se guardan en una ficha local, sin afectar las notas ni sincronizar con la cuenta. La escena se carga al abrirla, no requiere WebGL ni servicios externos y no presenta una propiedad real en venta.
- Revisión documental del módulo 7: el caso Olivo recupera las verificaciones de visita guardadas en el mismo navegador y plantea dos discrepancias ficticias (área y parqueadero). El estudiante guarda las comprobaciones que debe pedir, no documentos reales.
- Glosario con búsqueda y filtro alfabético.
- “Mi mentor” ofrece reglas locales y Gemini opcional. En la web publicada cada persona puede ingresar su propia llave y validarla en la página: queda en memoria de la pestaña actual, no se guarda en la cuenta, almacenamiento del navegador ni archivos, y se debe volver a ingresar después de recargar. Para validar y consultar, la llave viaja por HTTPS a la función de Mentor en Vercel y de allí a Google; no se escribe en los logs de la aplicación. La pregunta y hasta cuatro mensajes previos se envían a Google al activar la IA. La búsqueda web con Google Search tiene una casilla independiente por consulta, muestra enlaces citados y marca los dominios oficiales colombianos `.gov.co`. En Gemini 3.x no está disponible en el nivel Free de la API; en proyectos con facturación, Google incluye 5.000 solicitudes mensuales de búsqueda entre Gemini 3 y modelos posteriores; luego cobra US$14 por cada 1.000 búsquedas, con un límite diario predeterminado de 1.500 solicitudes por proyecto. Una petición puede generar varias búsquedas y cada búsqueda puede contar por separado; verifica la tarifa vigente antes de activarla: https://ai.google.dev/gemini-api/docs/pricing. Si la búsqueda alcanza su cuota o Google no devuelve citas, la app muestra un aviso en vez de presentar afirmaciones de mercado sin verificar. El nivel gratuito de Gemini tiene cuotas sujetas a cambios y Google puede usar el contenido gratuito para mejorar sus productos; evita datos personales.
- Enlaces a entidades oficiales y aviso de vigencia para datos variables. Tasas, subsidios, topes y requisitos requieren confirmación en la fuente oficial al tomar decisiones.
- El pie de página indica que la app no comprueba automáticamente la vigencia del contenido. `FUENTES-REVISION.md` registra qué fuentes y afirmaciones se contrastaron, la fecha de consulta y las revisiones que siguen pendientes; no equivale a una auditoría jurídica ni a una actualización automática.

## Arquitectura actual

`index.html` aporta el punto de entrada semántico, `styles.css` y `premium.css` el diseño adaptable, `app.js` gestiona vistas y progreso de la cuenta, `supabase-auth.js` administra Auth y sincronización, `mentor-engine.js` contiene las reglas explícitas del mentor, `core.js` los cálculos reutilizables y `mentor_server.py` el servidor local y endpoint opcional de IA. Vite compila la app; React, Three.js y Framer Motion aportan las visualizaciones. El cliente oficial `supabase-js` se carga por CDN. El progreso académico se almacena en Supabase y se separa por usuario mediante RLS. La sesión de autenticación queda en el navegador; datos de simuladores y chats no se sincronizan.

## Camino para una versión multiusuario

1. Definir política de privacidad, retención y borrado antes de recoger datos personales o financieros.
2. Mantener RLS y revisar políticas cada vez que se agreguen nuevas tablas expuestas. El avance anterior solo se migra después de una confirmación explícita.
3. En producción, cada usuario puede conectar su propia llave Gemini desde Mi mentor; permanece solo en memoria de esa pestaña y se envía por HTTPS a la función Vercel y a Google, sin guardarse en Supabase o el navegador. La vuelve a ingresar después de recargar. En uso local sigue disponible el almacenamiento temporal en memoria del servidor.
4. Usar tareas de sincronización editorial para enlaces, tasas y programas. Guardar fuente y fecha comprobada, con revisión humana para contenido legal o financiero variable.

La opción de IA queda apagada por defecto. El mentor local funciona sin clave. La llave personal se mantiene en memoria de la pestaña en producción, o en memoria del servidor local cuando se usa el servidor de desarrollo; no se persiste. La búsqueda web también queda apagada por defecto y se activa por pregunta. Revisa los precios y condiciones de Grounding con Google Search; Gemini 3.x Search no está disponible en el nivel Free; en proyectos con facturación se incluyen 5.000 solicitudes de búsqueda al mes entre Gemini 3 y modelos posteriores; luego cuestan US$14 por cada 1.000 búsquedas, con un límite predeterminado de 1.500 solicitudes diarias por proyecto. Una consulta puede generar varias búsquedas y cada búsqueda puede contar por separado. Confirma la tarifa vigente en https://ai.google.dev/gemini-api/docs/pricing. En el nivel gratuito Google puede usar el contenido para mejorar productos y hay cuotas limitadas. El servidor local escucha solo en `127.0.0.1`; el endpoint de configuración local entrega únicamente URL y publishable key. Sigue sin persistir conversaciones.

## Configurar cuenta y sincronización

Antes del primer uso, ejecuta el SQL de `supabase-schema.sql` una vez en el SQL Editor del proyecto y configura `SUPABASE-SETUP.md`. La app requiere internet para descargar el cliente oficial de Supabase desde CDN. La publishable key puede entregarse al cliente; RLS protege las filas. No copies `.env` al compartir el proyecto: distribuye solo `.env.example` y cada instalación debe crear su propio `.env` con los datos del proyecto. La sesión de acceso queda en el almacenamiento local del navegador; el progreso académico sincronizado queda en Supabase. Cada usuario necesita su propia cuenta.

## Copia de aprendizaje

En **Ruta de aprendizaje**, descarga el respaldo antes de cambiar de navegador o equipo. Para moverlo, lleva el JSON a tu otro equipo y selecciona **Restaurar respaldo**. La app valida la estructura antes de aceptar el archivo y confirma antes de reemplazar el perfil básico, las evaluaciones, notas y marcadores. Los datos de ingresos, ahorros y simuladores quedan en el navegador actual y no se exportan. Los nombres y notas libres sí aparecen en el archivo: revísalos antes de compartirlo.

## Pruebas de interfaz

La suite automatizada comprueba vistas, rutas de aprendizaje, cálculos, respaldo/restauración y reglas CSS para tamaños pequeños. Antes de publicar una versión, sigue también `REVISION-QA.md` en Chrome de escritorio y en un ancho de teléfono; la suite de Node no sustituye una prueba visual en navegador real.
