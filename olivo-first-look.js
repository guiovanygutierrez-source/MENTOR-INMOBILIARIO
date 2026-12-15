/* Pistas sin puntaje del apartamento de práctica; no leen ni guardan datos del estudiante. */
function olivoFirstLookMarkup(id) {
  const cases = {
    1: {
      title: 'Empieza por lo que necesitas',
      cue: '<span>OBJETIVO · VIVIR</span><strong>2 habitaciones</strong><span>TRAYECTO · MÁX. 35 MIN</span>',
      setup: 'El hogar quiere comprar para vivir. El anuncio menciona dos habitaciones y el hogar necesita llegar al trabajo en 35 minutos o menos.',
      reveal: 'Ver qué conviene inspeccionar',
      explanation: 'Visita las habitaciones o revisa un plano para ver si sirven para el uso previsto. Comprueba el recorrido en el horario en que viajarías. La distancia en el mapa y las fotos no confirman ninguno de esos dos criterios.'
    },
    2: {
      title: 'El mismo inmueble, dos áreas',
      cue: '<span>ANUNCIO</span><strong>78 m²</strong><span>SIN TIPO DE ÁREA</span><span class="olivo-first-divider"></span><span>SOPORTE DIDÁCTICO</span><strong>68 m²</strong><span>ÁREA PRIVADA</span>',
      setup: 'El anuncio muestra 78 m² sin decir de qué tipo son. El soporte didáctico registra 68 m² privados; no sabemos qué incluye la primera cifra.',
      reveal: 'Ver qué dato usar al comparar',
      explanation: 'Usa 68 m² solo contra anuncios que también especifiquen área privada. Elige la misma microzona: calles y entorno de características parecidas. Comprueba estado, parqueadero y fecha; no trates un precio anunciado como precio de venta.'
    },
    3: {
      title: 'El precio no es todo el presupuesto',
      cue: '<span>PRECIO PEDIDO</span><strong>$280 M</strong><span>COP · CASO FICTICIO</span>',
      setup: 'Estos $280 millones son el precio pedido en el caso. No incluyen gastos de cierre, reserva ni costos mensuales de vivienda.',
      reveal: 'Ver cómo llevar la cifra al simulador',
      explanation: 'En el simulador de compra, usa «Calcular ejemplo del caso» para ver el cierre y los escenarios mensuales con cifras ficticias. Ese botón no cambia los valores que hayas ingresado para tu propio caso.',
      action: '<a class="text-link olivo-first-link" href="#herramientas/compra">Abrir el simulador de compra <span aria-hidden="true">→</span></a>'
    }
  };
  if (id !== 1 && id !== 2 && id !== 3) return '';
  const item = cases[id];
  return `<section class="olivo-first-look" aria-labelledby="olivo-first-title">
    <div class="olivo-first-cue" aria-hidden="true">${item.cue}</div>
    <div class="olivo-first-body">
      <p class="olivo-first-label">CASO FICTICIO · PISTA OPCIONAL</p>
      <h2 id="olivo-first-title">${item.title}</h2>
      <p>${item.setup}</p>
      <details><summary>${item.reveal}</summary><p>${item.explanation}</p></details>
      ${item.action || ''}
    </div>
  </section>`;
}
