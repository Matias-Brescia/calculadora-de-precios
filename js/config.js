/* ==========================================================================
   config.js: AQUÍ CAMBIAS PRECIOS, TEXTOS Y TU NÚMERO.
   No hace falta tocar ningún otro archivo para subir tarifas.

   Cómo editar:
   - Los precios son números sin signo: price: 10 significa $10.
   - Para un plan, extra o servicio nuevo, copia una línea parecida y cambia
     sus valores. El "id" debe ser único y sin espacios.
   - Si borras un extra, desaparece de la calculadora sola.
   ========================================================================== */

window.CONFIG = {

  /* ---------- Contacto ---------- */
  contacto: {
    whatsapp: '51965458805',     // con código de país, sin + ni espacios
    nombreCorto: 'Matias',       // sale en el saludo del mensaje de WhatsApp
    nombreCompleto: 'Matias Brescia'
  },

  /* ---------- Reglas generales ---------- */
  reglas: {
    pagoCompletoPct: 5,          // % de descuento si paga todo adelantado
    rapidaPct: 30,               // entrega rápida: % del precio del plan
    rapidaMin: 2,                // entrega rápida: mínimo por video (USD)
    asesoria: 5,                 // asesoría de contenido, por video (USD)
    revisionExtra: 5,            // cada revisión adicional (USD)
    revisionesIncluidas: 2
  },

  /* ---------- Paquete mensual (de mayor a menor) ---------- */
  paquetes: [
    { desde: 20, pct: 20 },      // desde 20 videos: 20% de descuento sobre el plan
    { desde: 12, pct: 15 },
    { desde: 8, pct: 10 }
  ],

  /* ---------- Formatos, planes y extras ---------- */
  formatos: {
    vertical: {
      label: 'Vertical',
      sub: 'TikTok · Reels · Shorts',
      recomendado: 'intermedio',          // plan que lleva la etiqueta "Recomendado"
      plans: [
        { id: 'basico', name: 'Básico', price: 5, days: '2-3 días', desc: 'Recorte, ajuste de encuadre y subtítulos automáticos simples.' },
        { id: 'intermedio', name: 'Intermedio', price: 10, days: '3-4 días', desc: 'Todo lo del Básico + zoom, música, efectos de sonido, transiciones simples y corrección de color básica.' },
        { id: 'completo', name: 'Completo', price: 15, days: '4-5 días', desc: 'Todo lo del Intermedio + imágenes extra (memes, gráficos), subtítulos animados, portada y ajuste para la plataforma.' }
      ],
      extras: [                           // k = nombre corto de la tecla, name = nombre completo
        { id: 'v-color', k: 'Color avanzado', name: 'Corrección de color avanzada', p: 2 },
        { id: 'v-subs', k: 'Subtítulos propios', name: 'Subtítulos personalizados', p: 3 },
        { id: 'v-anim', k: 'Animaciones simples', name: 'Animaciones sencillas', p: 3 },
        { id: 'v-gfx', k: 'Gráficos propios', name: 'Gráficos personalizados', p: 5 },
        { id: 'v-cover', k: 'Portada', name: 'Portada / miniatura', p: 2 },
        { id: 'v-copy', k: 'Título y hashtags', name: 'Título, descripción y hashtags', p: 2 }
      ],
      raw: [0, 6, 12, 18],                // recargo por material en bruto: ≤15 min / 15-30 / 30-60 / cada hora extra
      ilimitadas: 10                      // revisiones ilimitadas (una vez por proyecto)
    },
    horizontal: {
      label: 'Horizontal',
      sub: 'YouTube y otros',
      recomendado: 'avanzado',
      plans: [
        { id: 'esencial', name: 'Esencial', price: 20, days: '5-7 días', desc: 'Recorte básico, ajuste de encuadre y subtítulos simples.' },
        { id: 'avanzado', name: 'Avanzado', price: 30, days: '6-8 días', desc: 'Recorte, música, imágenes, efectos de sonido y corrección de color.' },
        { id: 'profesional', name: 'Profesional', price: 40, days: '7-10 días', desc: 'Edición completa: transiciones avanzadas, subtítulos detallados, animaciones básicas y ajuste de color.' }
      ],
      extras: [
        { id: 'h-music', k: 'Música pro', name: 'Música de calidad profesional', p: 4 },
        { id: 'h-trans', k: 'Transiciones', name: 'Transiciones detalladas', p: 4 },
        { id: 'h-subs', k: 'Subtítulos avanzados', name: 'Subtítulos avanzados', p: 5 }
      ],
      raw: [0, 10, 15, 20],
      ilimitadas: 15
    }
  },

  /* ---------- Proyectos especiales ----------
     from: 12  -> suma "desde $12" por video al total.
     from: 0   -> "a cotizar": no suma, solo avisa que se cotiza aparte. */
  especiales: [
    { id: 's-motion', k: 'Motion graphics', name: 'Animaciones personalizadas y motion graphics', from: 12 },
    { id: 's-multi', k: 'Multicámara', name: 'Edición multicámara', from: 7 },
    { id: 's-vfx', k: 'Efectos visuales', name: 'Efectos visuales complejos', from: 10 },
    { id: 's-gfx', k: 'Gráficos avanzados', name: 'Gráficos personalizados avanzados', from: 0 },
    { id: 's-long', k: 'Videos largos', name: 'Videos largos con edición avanzada', from: 0 },
    { id: 's-photo', k: 'Retoque de foto', name: 'Retoque fotográfico avanzado', from: 0 }
  ],

  /* ---------- Duración del material sin editar ----------
     Los precios de cada una están en "raw" de cada formato (arriba). */
  material: [
    { tc: '≤ 15 min', nombre: 'hasta 15 min' },
    { tc: '15–30 min', nombre: '15 a 30 min' },
    { tc: '30–60 min', nombre: '30 a 60 min' },
    { tc: '+ 1 hora', nombre: 'más de 1 hora' }
  ],

  /* ---------- Textos de la página ---------- */
  textos: {
    encabezado: 'Matias Brescia · edición de video',
    titulo: 'Calculadora de precios',
    pasos: ['Plan', 'Cantidad', 'Extras', 'Pago', 'Resumen'],   // no cambies la cantidad de pasos
    ayudas: [                                                    // una por paso, en el mismo orden
      'Elige el formato y luego el plan. Ya dejé marcado el recomendado. Toca una tecla para ver qué incluye.',
      'Escribe cuántos videos necesitas y la duración del material sin editar que me envías, por video.',
      'Este paso es opcional. Si no necesitas nada extra, sigue a Pago.',
      'Elige cómo quieres pagar.',
      'Tu estimado está listo. Envíamelo por WhatsApp o cópialo.'
    ],
    mediosDePago: 'Medios de pago: transferencia bancaria, PayPal, Yape/Plin, Meru o USDT (Binance o Coinbase).',
    saludo: 'Hola {nombre}, quiero esta cotización de edición de video:',
    pie: 'Precios en dólares (USD). Es un estimado referencial: el precio final se confirma después de revisar tu material. Cada video incluye {revisiones} revisiones gratis; las adicionales cuestan ${extra} cada una. Los cambios menores pedidos dentro de las 24 horas posteriores a la entrega final son gratis.'
  }
};
