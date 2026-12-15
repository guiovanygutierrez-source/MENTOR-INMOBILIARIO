# Recorrido manual de calidad

Ejecuta este recorrido en un perfil de navegador de prueba o antes de crear progreso real, porque aprobar una lección guarda el avance en ese navegador.

## Escritorio

- Abrir la dirección que muestra `iniciar.py`; confirmar que el título dice **Mentor Inmobiliario Colombia**.
- Revisar que la portada muestre la ficha de la próxima lección, sus objetivos desplegables, la acción principal y el plano interactivo sin un lienzo 3D decorativo. Probar los enlaces del plano también con teclado.
- Entrar a **Ruta de aprendizaje**; comprobar diez módulos, candados secuenciales y controles de respaldo.
- Abrir el módulo 1; revisar navegación por secciones, notas y evaluación. En el perfil de prueba, aprobar y confirmar el desbloqueo del módulo 2.
- Entrar a **Herramientas**; cambiar entre compra, créditos, propiedades e inversión. Revisar resultados con cifras ficticias. En compra, probar una reserva que supere el ahorro disponible tras cerrar y costos de vivienda que dejen el saldo mensual en negativo. Confirmar que se muestran ambos avisos y que dejar los campos opcionales vacíos no cambia los cálculos previos.
- Revisar **Glosario**, búsqueda global y **Mi mentor**. No activar IA ni búsqueda web como parte de una prueba visual ordinaria; las consultas envían contexto a Google y la búsqueda puede tener costo.

## Teléfono

Usar Chrome DevTools Responsive Design Mode con 390 px y 320 px de ancho:

- Abrir y cerrar el menú con ratón, teclado y botón accesible; revisar `aria-expanded`.
- Comprobar que la portada, la ilustración, tarjetas, pestañas, avisos y botones no produzcan desplazamiento horizontal.
- Verificar campos de al menos 44 px de alto, texto legible y controles alcanzables por teclado.
- Recorrer lección, simuladores, glosario y mentor; confirmar que columnas apiladas y mensajes largos sigan legibles.
- Activar la preferencia del sistema para reducir movimiento y comprobar que la ilustración deja de flotar.

## Visita de apartamento

- En Módulo 6, comprobar que la visita aparece entre «Buscar y revisar» y «Negociar, separar y prometer». Abrir y probar las tres paradas: una respuesta incorrecta explica el error; una acertada añade una entrada a la ficha local. Cerrar, abrir y recargar para comprobar que la ficha persiste. Confirmar que la práctica no cambia la nota ni desbloquea módulos.
- En móvil, arrastrar lateralmente y desplazar la página en vertical dentro del área de la foto. En escritorio, comprobar navegación mediante teclado y el foco visible.
- Repetir a 320 y 390 px. Sin imagen o con conexión lenta, confirmar que las notas de las tres paradas siguen siendo legibles. Bajo movimiento reducido, no debe haber acercamientos ni transiciones automáticas.

## Revisión documental (M7)

- Abrir M7 con y sin una ficha previa de Olivo. Cuando haya verificaciones guardadas, mostrar solo las completadas de la visita; el caso debe funcionar también sin ficha.
- Comparar anuncio y extracto ficticios. Una respuesta incorrecta no debe añadir un pendiente; una acertada permite recuperarlo al recargar. No cambiar el avance ni la nota.
- Confirmar el acceso desde la cápsula, el diseño a 320 y 390 px y que los documentos ficticios no se confundan con originales.

## Respaldo y restauración

- En un perfil de prueba, registrar avance, marcador y una nota ficticia; descargar el respaldo JSON.
- Confirmar que contiene nombre/objetivo, avance, resultados, notas y marcadores; que excluye ingresos, ahorros, créditos/propiedades de simulador y conversación.
- Intentar restaurar un archivo que no sea JSON de la app y verificar el rechazo sin cambios.
- Restaurar el archivo válido y comprobar la confirmación, el mensaje de éxito y la recuperación de progreso.
- Si ya existían datos privados en ese navegador, confirmar que ingresos/ahorros y simuladores locales se conservan.
