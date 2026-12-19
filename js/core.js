/* ==========================================================================
   core.js: la lógica de precios. No toca la pantalla (no hay HTML aquí).
   Recibe el "estado" de la calculadora (lo que el cliente fue eligiendo)
   y devuelve cuentas y textos. Lee los precios de config.js.

   Si quieres cambiar CÓMO se calcula algo (por ejemplo, que el descuento
   mensual se aplique también a los extras), este es el archivo.
   ========================================================================== */

(function () {
  'use strict';
  var C = window.CONFIG;

  /* ---------- Formato de dinero ---------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function dinero(n) { return '$' + r2(n).toFixed(2); }
  function negativo(n) { return '−' + dinero(Math.abs(n)); }

  /* ---------- Estado inicial ----------
     Ya viene marcado el plan recomendado y 1 video, para que el total
     se vea desde el primer segundo. */
  function nuevo() {
    var primero = Object.keys(C.formatos)[0];
    return {
      step: 1,
      format: primero,
      plan: C.formatos[primero].recomendado,
      qtyStr: '1',            // cantidad escrita con el teclado numérico
      isFresh: true,          // true = el próximo número reemplaza lo escrito
      raw: 0,                 // duración del material (posición en config.material)
      hours: 2,               // horas de material si es "más de 1 hora"
      extras: new Set(),
      special: new Set(),
      rapida: false,
      asesoria: false,
      ilimitadas: false,
      monthly: false,
      pay: 'split',
      fx: 0,                  // tipo de cambio opcional (soles por dólar)
      nombre: '',
      nota: '',
      hint: ''
    };
  }

  /* ---------- Lecturas del estado ---------- */
  function formato(S) { return C.formatos[S.format]; }
  function plan(S) { return formato(S).plans.filter(function (p) { return p.id === S.plan; })[0]; }
  function cantidad(S) { return Math.max(1, parseInt(S.qtyStr, 10) || 1); }
  function horas(S) { return Math.min(24, Math.max(1.5, S.hours)); }
  function descuento(q) {
    for (var i = 0; i < C.paquetes.length; i++) { if (q >= C.paquetes[i].desde) return C.paquetes[i].pct; }
    return 0;
  }
  function paqueteMinimo() { return C.paquetes[C.paquetes.length - 1].desde; }

  /* ---------- El cálculo ----------
     Devuelve las líneas de la cinta, el total y avisos. */
  function calcular(S) {
    var R = C.reglas, f = formato(S), p = plan(S), q = cantidad(S), lineas = [];
    function sumar(label, monto, cls) { lineas.push({ label: label, amt: monto, cls: cls || '' }); }

    sumar('Plan ' + p.name + ' · ' + q + ' × ' + dinero(p.price), p.price * q);

    var pct = S.monthly ? descuento(q) : 0;
    if (pct) sumar('Paquete mensual (' + pct + '% sobre el plan)', -r2(p.price * q * pct / 100), 'neg');

    if (S.raw > 0) {
      var porVideo = S.raw === 3 ? r2(f.raw[3] * horas(S)) : f.raw[S.raw];
      var etiqueta = S.raw === 3 ? 'Material de ' + horas(S) + ' h' : 'Material ' + C.material[S.raw].nombre;
      sumar(etiqueta + ' · ' + q + ' × ' + dinero(porVideo), porVideo * q);
    }

    f.extras.forEach(function (e) {
      if (S.extras.has(e.id)) sumar(e.name + ' · ' + q + ' × ' + dinero(e.p), e.p * q);
    });
    if (S.asesoria) sumar('Asesoría de contenido · ' + q + ' × ' + dinero(R.asesoria), R.asesoria * q);
    if (S.rapida) {
      var rapida = Math.max(R.rapidaMin, r2(p.price * R.rapidaPct / 100));
      sumar('Entrega rápida · ' + q + ' × ' + dinero(rapida), rapida * q);
    }
    if (S.ilimitadas) sumar('Revisiones ilimitadas (todo el proyecto)', f.ilimitadas);

    var aCotizar = [], hayEspeciales = false;
    C.especiales.forEach(function (s) {
      if (!S.special.has(s.id)) return;
      hayEspeciales = true;
      if (s.from) sumar(s.name + ' (desde) · ' + q + ' × ' + dinero(s.from), s.from * q);
      else aCotizar.push(s.name);
    });

    var subtotal = lineas.reduce(function (a, l) { return a + l.amt; }, 0);
    var adelantado = S.pay === 'full' && !S.monthly;
    if (adelantado) sumar('Pago completo por adelantado (' + R.pagoCompletoPct + '%)', -r2(subtotal * R.pagoCompletoPct / 100), 'neg');

    var total = r2(lineas.reduce(function (a, l) { return a + l.amt; }, 0));
    return { lines: lineas, total: total, quote: aCotizar, special: hayEspeciales, plan: p, prepay: adelantado, q: q };
  }

  /* ---------- Textos derivados ---------- */
  function textoPago(S, c) {
    if (S.monthly) return '100% al inicio del mes: ' + dinero(c.total);
    if (c.prepay) return '100% al aceptar: ' + dinero(c.total);
    var mitad = r2(c.total / 2);
    return dinero(mitad) + ' al iniciar y ' + dinero(r2(c.total - mitad)) + ' al entregar';
  }
  function textoEntrega(S, c) { return (S.rapida ? '24-48 horas' : c.plan.days) + ' por video'; }

  /* El mensaje que se envía por WhatsApp o se copia. */
  function resumen(S, c) {
    var R = C.reglas, o = [];
    o.push(C.textos.saludo.replace('{nombre}', C.contacto.nombreCorto));
    if (S.nombre.trim()) o.push('Cliente: ' + S.nombre.trim());
    o.push('Formato: ' + formato(S).label + ' · Plan ' + c.plan.name + ' · ' + c.q + (c.q === 1 ? ' video' : ' videos'));
    o.push('');
    c.lines.forEach(function (l) { o.push('- ' + l.label + ': ' + (l.amt < 0 ? negativo(l.amt) : dinero(l.amt))); });
    c.quote.forEach(function (n) { o.push('- ' + n + ': a cotizar'); });
    o.push('');
    o.push((c.special ? 'Total desde: ' : 'Total estimado: ') + dinero(c.total) + ' USD');
    o.push('Pago: ' + textoPago(S, c));
    o.push('Entrega estándar: ' + textoEntrega(S, c));
    if (c.special) o.push('El precio final se confirma después de revisar el material.');
    o.push(S.ilimitadas ? 'Incluye revisiones ilimitadas.' : 'Cada video incluye ' + R.revisionesIncluidas + ' revisiones; las adicionales cuestan $' + R.revisionExtra + ' cada una.');
    if (S.nota.trim()) { o.push(''); o.push('Nota: ' + S.nota.trim()); }
    return o.join('\n');
  }

  function urlWhatsApp(texto) {
    return 'https://wa.me/' + C.contacto.whatsapp + '?text=' + encodeURIComponent(texto);
  }

  window.Core = {
    dinero: dinero, negativo: negativo,
    nuevo: nuevo, formato: formato, plan: plan, cantidad: cantidad, horas: horas,
    descuento: descuento, paqueteMinimo: paqueteMinimo,
    calcular: calcular, textoPago: textoPago, textoEntrega: textoEntrega,
    resumen: resumen, urlWhatsApp: urlWhatsApp
  };
})();
