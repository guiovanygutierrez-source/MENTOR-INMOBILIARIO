# Mentor con Gemini en Vercel

La app y el mentor local siguen disponibles sin Gemini. No activamos Gemini por la mera presencia de una llave.

## Activación opcional por entorno

- `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: el proyecto alojado en `*.supabase.co` y su llave **publicable**. No usar llaves secretas o de servicio. El servidor confirma la sesión del usuario registrado con Supabase Auth; no admite sesiones anónimas.
- `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`: conexión HTTPS a un Redis de Upstash con permiso para la operación atómica EVAL. Guardar el token solo como secreto de Vercel, no en el repositorio, en el navegador o en una variable pública. Usar almacenes separados para Preview y Production si se habilitan ambos, o compartir deliberadamente los presupuestos.
- `GEMINI_API_KEY`: llave opcional y solo en servidor. **No copiar** la de producción a Preview. Si no existe, solo puede funcionar una llave aportada por el usuario después de habilitar los controles anteriores. La llave aportada viaja en el encabezado de esa petición, no se guarda ni se devuelve.
- `GEMINI_MODEL`: opcional; debe ser un nombre de modelo de Gemini admitido por la llave.

Presupuesto: 12 intentos de respuesta por usuario por hora UTC y 24 por día UTC; 250 intentos totales al día, de los cuales como máximo 100 pueden usar la llave compartida. Verificar una llave aportada tiene un presupuesto separado de 4 intentos por usuario por hora y 80 en total por día. Los fallos del proveedor después de admitir la solicitud también consumen un intento. Los límites cuentan intentos, no gasto facturado; se complementan con alertas y límites de cuota del proyecto Gemini. No se envía la identidad del usuario a Google. El almacén usa un identificador seudónimo derivado y contadores de corta duración, no preguntas ni llaves Gemini.

Si faltan variables o la verificación de sesión o del contador resulta indisponible, no se llama al proveedor. `/api/status` indica configuración local, no prueba que los servicios estén operativos ni garantiza disponibilidad. No se hacen comprobaciones externas desde ese endpoint.

Las peticiones de generación requieren `Authorization: Bearer <access-token de Supabase>` y solo admiten `{ "question": "...", "webSearch": false }`. No se aceptan historial, perfil ni otros campos. El filtro de texto limita patrones comunes de datos sensibles, pero no sustituye la decisión de no compartir información personal. La búsqueda web solo se activa con `webSearch: true`.

Referencias: [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-getuser), [JWT de Supabase](https://supabase.com/docs/guides/auth/jwts), [Upstash Redis REST](https://upstash.com/docs/redis/features/restapi), [Gemini API](https://ai.google.dev/api/generate-content).
