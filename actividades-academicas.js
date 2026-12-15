// Casos didácticos ficticios del expediente del apartamento de práctica. No intervienen en la nota oficial.
const ACTIVIDADES_ACADEMICAS = {
  "1": {
    "titulo": "Empezar con un objetivo",
    "intro": "Un hogar ficticio busca vivienda para vivir: necesita dos habitaciones utilizables y llegar al trabajo en 35 minutos como máximo. El apartamento de práctica anuncia dos habitaciones; solo hay fotos. La promotora agrega que hoy recibe una separación, pero no ha probado su autorización.",
    "pasos": [
      {
        "id": "proposito",
        "pregunta": "¿Qué verificarías para saber si el apartamento de práctica cumple el propósito del hogar?",
        "opciones": [
          {
            "id": "a",
            "texto": "Tomar la distancia del mapa como prueba de que el trayecto dura menos de 35 minutos.",
            "correcta": false,
            "feedback": "La distancia no prueba el tiempo de viaje ni las conexiones a la hora de trabajo."
          },
          {
            "id": "b",
            "texto": "Medir el trayecto a la hora de trabajo y comprobar distribución y medidas en visita o plano.",
            "correcta": true,
            "feedback": "Correcto. Son dos comprobaciones ligadas al propósito de vivir. Las fotos y el anuncio solo orientan."
          },
          {
            "id": "c",
            "texto": "Elegirlo por su canon de arriendo estimado.",
            "correcta": false,
            "feedback": "Un canon no responde si el apartamento de práctica cumple las necesidades del hogar que quiere vivir allí."
          }
        ]
      },
      {
        "id": "actores",
        "pregunta": "¿Y antes de entregar una separación a la promotora?",
        "opciones": [
          {
            "id": "a",
            "texto": "Pagar si la publicación dice que la promotora trabaja para el dueño.",
            "correcta": false,
            "feedback": "Publicar o intermediar no acredita autorización para vender o recibir dinero."
          },
          {
            "id": "b",
            "texto": "Basta consultar el recibo predial que mande la promotora.",
            "correcta": false,
            "feedback": "El predial es tributario; no acredita por sí solo la titularidad ni la representación."
          },
          {
            "id": "c",
            "texto": "Identificar a quien puede vender, pedir evidencia registral y verificar la autorización del intermediario y destinatario antes de un compromiso.",
            "correcta": true,
            "feedback": "Correcto. Define qué debe probar cada actor; evidencia registral e identidad o representación cumplen funciones distintas."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Ficha de propósito del apartamento de práctica",
      "campos": [
        {
          "id": "proposito",
          "etiqueta": "Propósito y dos criterios observables",
          "placeholder": "Ej.: vivir / dos habitaciones utilizables / 35 minutos al trabajo"
        },
        {
          "id": "fuente",
          "etiqueta": "Quién o qué aporta la evidencia",
          "placeholder": "Ej.: verifico trayecto y distribución; pido soporte al vendedor"
        }
      ]
    }
  },
  "2": {
    "titulo": "El precio detrás del anuncio",
    "intro": "Apartamento de práctica: $280 millones, 78 m² sin tipo en el anuncio y 68 m² privados en un extracto ficticio. Cuatro anuncios comparables: A, $270 M / 68 m² privados; B, $287 M / 70 m² privados; C, $260 M / 65 m² privados; D, $275 M / 70 m² sin tipo.",
    "pasos": [
      {
        "id": "comparable",
        "pregunta": "¿Qué anuncios usarías para comparar sobre la misma base de área?",
        "opciones": [
          {
            "id": "a",
            "texto": "A, B y C; dejaría D pendiente hasta confirmar el tipo de área.",
            "correcta": true,
            "feedback": "Correcto. Separa área privada y construida; luego verifica zona, fecha, estado y qué incluye cada anuncio."
          },
          {
            "id": "b",
            "texto": "Los cuatro: D se parece a B por tener 70 m².",
            "correcta": false,
            "feedback": "Un número similar no prueba que ambos metrajes correspondan a la misma medición."
          },
          {
            "id": "c",
            "texto": "Solo D: su precio es el más cercano al apartamento de práctica.",
            "correcta": false,
            "feedback": "Un precio parecido no soluciona que no sepamos qué tipo de área reporta D."
          }
        ]
      },
      {
        "id": "precio",
        "pregunta": "¿Cuál es el intervalo anunciado de A, B y C por m² privado?",
        "opciones": [
          {
            "id": "a",
            "texto": "Entre $3,59 y $4,10 millones; incluyo los 78 m² anunciados del apartamento de práctica.",
            "correcta": false,
            "feedback": "Los 78 m² no tienen el tipo verificado y el apartamento de práctica no es parte de A, B o C."
          },
          {
            "id": "b",
            "texto": "Aproximadamente $3,97 a $4,10 millones; no es el rango de precios de cierre.",
            "correcta": true,
            "feedback": "Correcto. A ≈ $3,97 M; B = $4,10 M; C = $4 M. Son ofertas, no transacciones cerradas ni un avalúo."
          },
          {
            "id": "c",
            "texto": "$4 millones exactos como único valor posible del apartamento de práctica.",
            "correcta": false,
            "feedback": "El método orienta; no elimina diferencias ni documenta un negocio cerrado."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Ficha de comparables",
      "campos": [
        {
          "id": "comparable",
          "etiqueta": "Rango por m², tipo de área y procedencia",
          "placeholder": "Ej.: $3,97–4,10 M/m² privado; anuncios A, B y C"
        },
        {
          "id": "limite",
          "etiqueta": "Exclusión y detalle pendiente",
          "placeholder": "Ej.: D sin tipo de área; verificar fecha, parqueadero y estado"
        }
      ]
    }
  },
  "3": {
    "titulo": "Separar la plata del cierre y la del mes",
    "intro": "El apartamento de práctica cuesta $280 M. El hogar tiene $60 M ahorrados, debe cubrir $56 M de inicial y $8,4 M de otros gastos de cierre, y quiere proteger $10 M de reserva. La cuota simulada es $2.440.916 al mes, sin seguros. Son supuestos ficticios, no cotizaciones.",
    "pasos": [
      {
        "id": "cierre",
        "pregunta": "¿Cuánto efectivo adicional necesita para cerrar y conservar la reserva?",
        "opciones": [
          {
            "id": "a",
            "texto": "$4,4 millones: solo comparo ahorros con los pagos del cierre.",
            "correcta": false,
            "feedback": "Eso cubre el faltante de cierre sin proteger los $10 millones de reserva."
          },
          {
            "id": "b",
            "texto": "Nada si le sobra dinero en el presupuesto mensual.",
            "correcta": false,
            "feedback": "El margen mensual no es efectivo ya disponible para el cierre."
          },
          {
            "id": "c",
            "texto": "$14,4 millones: $56 M + $8,4 M + $10 M − $60 M.",
            "correcta": true,
            "feedback": "Correcto. Son $4,4 M para completar el cierre y $10 M para no tocar la reserva."
          }
        ]
      },
      {
        "id": "estres",
        "pregunta": "Sin sumar todavía seguros, ¿qué margen queda en base ($8 M de ingreso, $3,2 M de gastos y deudas, $500.000 de vivienda recurrente) y adverso ($7 M de ingreso y $800.000 de vivienda recurrente)?",
        "opciones": [
          {
            "id": "a",
            "texto": "Cerca de $1,86 M en base y $559.000 en adverso. Debo cotizar seguros y demás costos antes de decidir.",
            "correcta": true,
            "feedback": "Correcto. El margen cae $1,3 M; son escenarios, no autorización de crédito, y queda pendiente el efectivo al cierre."
          },
          {
            "id": "b",
            "texto": "$1,86 M en ambos: la cuota del préstamo no cambia.",
            "correcta": false,
            "feedback": "La cuota se mantiene, pero el ingreso baja $1 M y el gasto recurrente sube $300.000."
          },
          {
            "id": "c",
            "texto": "El escenario adverso deja $1,56 M porque solo cambia la administración.",
            "correcta": false,
            "feedback": "En adverso también baja $1 M el ingreso. Incluye los dos cambios."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Presupuesto base y adverso",
      "campos": [
        {
          "id": "cierre",
          "etiqueta": "Efectivo de cierre y reserva",
          "placeholder": "Ej.: faltan $4,4 M al cierre, o $14,4 M sin tocar reserva"
        },
        {
          "id": "estres",
          "etiqueta": "Margen base, margen adverso y cotización pendiente",
          "placeholder": "Ej.: $1,86 M / $559.000, antes de seguros"
        }
      ]
    }
  },
  "4": {
    "titulo": "Dos anuncios, dos clasificaciones",
    "intro": "El apartamento de práctica es usado y se puede visitar; el anuncio dice «VIS». El Proyecto B (ficticio) está sobre planos y su folleto dice «VIP». No tienes respaldo documental de la categoría de ninguno.",
    "pasos": [
      {
        "id": "clasificar",
        "pregunta": "¿Cómo registras la información en la ficha?",
        "opciones": [
          {
            "id": "a",
            "texto": "Apartamento usado, No VIS porque es usado; Proyecto B, VIP porque es nuevo.",
            "correcta": false,
            "feedback": "La fase y la categoría normativa son criterios distintos."
          },
          {
            "id": "b",
            "texto": "Apartamento usado, VIS anunciada; Proyecto B, sobre planos, VIP anunciada. Deja ambas categorías por verificar.",
            "correcta": true,
            "feedback": "Correcto. Pide soporte de categoría y revisa la norma, municipio, tope y excepción aplicables. La publicidad no basta."
          },
          {
            "id": "c",
            "texto": "Proyecto B, VIP con subsidio automático; apartamento usado, descartado por ser usado.",
            "correcta": false,
            "feedback": "Ni el folleto ni la categoría garantizan una ayuda; cada programa tiene reglas de elegibilidad."
          }
        ]
      },
      {
        "id": "mirar",
        "pregunta": "¿Qué revisarías primero en cada caso?",
        "opciones": [
          {
            "id": "a",
            "texto": "Las mismas fotos; en ambos casos muestran exactamente lo que se entrega.",
            "correcta": false,
            "feedback": "Un folleto o render no garantiza la unidad final. Y en una visita puedes contrastar una unidad usada con su anuncio."
          },
          {
            "id": "b",
            "texto": "Solo el tope en salarios mínimos; con eso sabes la fecha de entrega y el estado.",
            "correcta": false,
            "feedback": "El tope no prueba la fase, el estado, el plazo o la entrega."
          },
          {
            "id": "c",
            "texto": "En el apartamento de práctica, inspecciona la unidad y sus costos; en el Proyecto B, contrasta planos, especificaciones y condiciones de entrega por escrito.",
            "correcta": true,
            "feedback": "Correcto. La fase define qué puedes comprobar hoy y qué debes pedir por escrito."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Ficha de categoría y etapa",
      "campos": [
        {
          "id": "olivo",
          "etiqueta": "Apartamento usado: fase, categoría anunciada y evidencia pendiente",
          "placeholder": "Ej.: usada / VIS anunciada / por verificar con soporte y norma"
        },
        {
          "id": "lirio",
          "etiqueta": "Proyecto B: fase, categoría anunciada y evidencia pendiente",
          "placeholder": "Ej.: sobre planos / VIP anunciada / planos, especificaciones y entrega"
        }
      ]
    }
  },
  "5": {
    "titulo": "Subsidio anunciado no es dinero en caja",
    "intro": "Al hogar del caso de práctica le faltan $14,4 millones al cierre sin tocar su reserva. El apartamento de práctica es usado. Una asesora menciona una ayuda ficticia «preasignada» de $15 millones, pero no hay prueba de que la convocatoria admita el inmueble, ni acto de asignación ni fecha de giro.",
    "pasos": [
      {
        "id": "caja",
        "pregunta": "¿Cuánto falta cubrir para el pago en el escenario base?",
        "opciones": [
          {
            "id": "a",
            "texto": "Todavía $14,4 millones. La ayuda queda en un escenario condicional, no en la caja de hoy.",
            "correcta": true,
            "feedback": "Correcto. Hasta verificar aplicación, asignación y desembolso respecto a ese pago, no la cuentes como disponible."
          },
          {
            "id": "b",
            "texto": "Nada; incluso sobran $600.000.",
            "correcta": false,
            "feedback": "La resta sería teórica. La preasignación no es un giro ni prueba que aplique a una vivienda usada."
          },
          {
            "id": "c",
            "texto": "$14,4 millones, porque nunca existen ayudas para el tipo de inmueble del apartamento de práctica.",
            "correcta": false,
            "feedback": "El faltante es correcto, pero el motivo no. Hay que contrastar la modalidad con la convocatoria oficial, no generalizar."
          }
        ]
      },
      {
        "id": "prueba",
        "pregunta": "¿Qué evidencia podría cambiar tu decisión?",
        "opciones": [
          {
            "id": "a",
            "texto": "Un mensaje del asesor que confirme que el trámite va bien.",
            "correcta": false,
            "feedback": "El mensaje no acredita asignación, modalidad ni cronograma; tampoco justifica pagar por acelerar el trámite."
          },
          {
            "id": "b",
            "texto": "El acto oficial de asignación vigente, por sí solo, aunque el giro se prevea después del vencimiento.",
            "correcta": false,
            "feedback": "Asignación y desembolso son pasos distintos. Si el giro llega después, no cubre ese pago a tiempo."
          },
          {
            "id": "c",
            "texto": "Canal oficial, elegibilidad del hogar y vivienda, acto de asignación si corresponde y condiciones, destinatario y fecha del giro compatibles con el pago.",
            "correcta": true,
            "feedback": "Correcto. Si una pieza falta, conserva la ayuda como condicional y ajusta o aplaza el compromiso."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Semáforo de ayuda y faltante",
      "campos": [
        {
          "id": "faltante",
          "etiqueta": "Faltante sin ayuda",
          "placeholder": "Ej.: $14,4 millones con reserva"
        },
        {
          "id": "condicion",
          "etiqueta": "Estado y evidencia antes de contar con el giro",
          "placeholder": "Ej.: preasignación sin verificar; falta confirmar modalidad usada y cronograma"
        }
      ]
    }
  },
  "8": {
    "titulo": "Arriendo no es flujo de caja",
    "intro": "Para invertir, el apartamento de práctica cuesta $280 M. Supón un canon de $2 M al mes, operación fija de $450.000 al mes y deuda con seguro de $1,25 M al mes. Compara un mes sin arrendar con tres. La ruta de inversión es distinta del presupuesto del hogar; los cálculos no incluyen impuesto sobre la renta.",
    "pasos": [
      {
        "id": "neto",
        "pregunta": "Con un mes vacío, ¿cuál es el rendimiento bruto potencial y el ingreso operativo antes de deuda?",
        "opciones": [
          {
            "id": "a",
            "texto": "$24 M de ingreso operativo porque hay 12 meses de canon.",
            "correcta": false,
            "feedback": "$24 M es ingreso potencial; para el operativo descuentas la vacancia y $5,4 M de operación anual."
          },
          {
            "id": "b",
            "texto": "8,57 % bruto potencial y $16,6 M operativos.",
            "correcta": true,
            "feedback": "Correcto: $24 M ÷ $280 M ≈ 8,57 %. Operación: $22 M cobrados menos $5,4 M de costos."
          },
          {
            "id": "c",
            "texto": "8,57 % y $1,6 M operativos.",
            "correcta": false,
            "feedback": "$1,6 M es el flujo después de deuda; no es ingreso operativo."
          }
        ]
      },
      {
        "id": "flujo",
        "pregunta": "¿Qué pasa con el flujo después de deuda si pasas de uno a tres meses vacíos?",
        "opciones": [
          {
            "id": "a",
            "texto": "No cambia; el canon mensual y el rendimiento bruto potencial siguen iguales.",
            "correcta": false,
            "feedback": "El potencial no cambia, pero el ingreso efectivo cae $4 M y los gastos fijos continúan."
          },
          {
            "id": "b",
            "texto": "Pasa de $16,6 M a $12,6 M.",
            "correcta": false,
            "feedback": "Esas son cifras operativas antes de deuda. Resta $15 M de pagos anuales para calcular el flujo."
          },
          {
            "id": "c",
            "texto": "Pasa de +$1,6 M a −$2,4 M.",
            "correcta": true,
            "feedback": "Correcto. Puedes tener operación positiva y flujo negativo. Prueba si podrías sostener esa diferencia."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Flujo base y adverso",
      "campos": [
        {
          "id": "base",
          "etiqueta": "Rendimiento bruto, neto operativo y flujo base",
          "placeholder": "Ej.: 8,57 %; $16,6 M; +$1,6 M"
        },
        {
          "id": "adverso",
          "etiqueta": "Flujo adverso y supuesto por verificar",
          "placeholder": "Ej.: −$2,4 M con tres meses vacíos; contrastar canon y vacancia"
        }
      ]
    }
  },
  "9": {
    "titulo": "Negociar sin comprar un problema",
    "intro": "El inmueble se anuncia por $280 M. Solo conoces precios anunciados, no cierres. Quedan dudas sobre el área, el parqueadero y la reparación del piso; con reserva protegida faltan $14,4 M de liquidez en el escenario base. El asesor pide transferir un anticipo a un tercero para mantener el precio.",
    "pasos": [
      {
        "id": "respuesta",
        "pregunta": "¿Cómo procedes ante el anticipo?",
        "opciones": [
          {
            "id": "a",
            "texto": "Pauso el anticipo; preparo un borrador sin envío, con evidencias, responsables, plazos y qué haré si falta algo.",
            "correcta": true,
            "feedback": "Correcto. Verifica identidad, destinatario y términos antes de pagar. Es viable dejar el precio pendiente mientras falta liquidez."
          },
          {
            "id": "b",
            "texto": "Igualo lo pedido y transfiero a quien indique el asesor para ganar tiempo.",
            "correcta": false,
            "feedback": "La presión no acredita representación, destinatario ni condiciones de devolución; tampoco resuelve el faltante de cierre."
          },
          {
            "id": "c",
            "texto": "Descuento una reparación estimada y oferto esa cifra de una vez.",
            "correcta": false,
            "feedback": "El costo sin verificar sirve para preguntar, no para fijar un tope ni resolver el déficit de caja."
          }
        ]
      },
      {
        "id": "tope",
        "pregunta": "¿Qué justifica tu tope y una propuesta condicionada?",
        "opciones": [
          {
            "id": "a",
            "texto": "El promedio de los anuncios es el valor comprobado del inmueble y el máximo que puedes pagar.",
            "correcta": false,
            "feedback": "Los anuncios documentan precios pedidos, no cierres. Tu tope depende del costo total y de tu presupuesto."
          },
          {
            "id": "b",
            "texto": "El costo total que puedes pagar sin sacrificar la reserva; las condiciones precisan evidencia, plazo y qué harás si no se cumplen.",
            "correcta": true,
            "feedback": "Correcto. Las verificaciones reducen riesgos, no los eliminan. No propongas un precio en firme si el cierre aún no es viable."
          },
          {
            "id": "c",
            "texto": "Con un certificado sin anotaciones, la operación queda absolutamente protegida.",
            "correcta": false,
            "feedback": "Ningún documento garantiza por sí solo toda una operación. Verifica cada riesgo y busca revisión profesional cuando proceda."
          }
        ]
      }
    ],
    "entregable": {
      "titulo": "Borrador de oferta condicionada",
      "campos": [
        {
          "id": "tope",
          "etiqueta": "Tope con soporte, o razón para dejarlo pendiente",
          "placeholder": "Ej.: sin tope final hasta aclarar efectivo de cierre y reparación"
        },
        {
          "id": "condiciones",
          "etiqueta": "Soporte, responsable, plazo y salida",
          "placeholder": "Ej.: sin anticipo hasta verificar destinatario e inspección; si falta evidencia, pauso"
        }
      ]
    }
  }
};
