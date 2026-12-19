/* ==========================================================================
   app.js: la pantalla. Dibuja la calculadora, las teclas y la cinta, y
   reacciona a los toques. Los precios vienen de config.js y las cuentas
   de core.js; aquí solo se arma lo que ve el cliente.

   Orden del archivo:
   1. Piezas básicas (utilidades y la tecla)
   2. Qué teclas muestra cada paso
   3. Pantalla, pestañas, botones y cinta
   4. Eventos (toques y escritura)
   5. Arranque
   ========================================================================== */

(function () {
  'use strict';
  var C = window.CONFIG, Core = window.Core;
  var T = C.textos, R = C.reglas;

  var PASO = { PLAN: 1, CANTIDAD: 2, EXTRAS: 3, PAGO: 4, RESUMEN: 5 };
  var ULTIMO = T.pasos.length;
  var minimoPaquete = Core.paqueteMinimo();
  var textoPaquetes = C.paquetes.slice().reverse().map(function (p) { return p.desde + ' videos ' + p.pct + '%'; }).join(', ');

  var S = Core.nuevo();      // estado: lo que el cliente va eligiendo
  var textoResumen = '';     // el mensaje listo para WhatsApp o copiar

  /* ---------- 1. Piezas básicas ---------- */
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* Una tecla. o = { act, id, k1, k2, on, dis, cls, badge, full }
       act   acción que se dispara al tocarla
       k1/k2 texto principal y texto chico de abajo
       on    true/false si es una tecla que se enciende y apaga
       full  descripción larga que aparece en la franja de ayuda */
  function tecla(o) {
    var pressed = o.on === undefined ? '' : ' aria-pressed="' + (o.on ? 'true' : 'false') + '"';
    return '<button type="button" class="key' + (o.cls ? ' ' + o.cls : '') + (o.on ? ' on' : '') +
      '" data-act="' + o.act + '" data-id="' + esc(o.id === undefined ? '' : o.id) +
      '" data-full="' + esc(o.full || '') + '"' + pressed + (o.dis ? ' disabled' : '') + '>' +
      (o.badge ? '<span class="badge">' + o.badge + '</span>' : '') +
      '<span class="' + (o.k1cls || 'k1') + '">' + o.k1 + '</span>' +
      (o.k2 ? '<span class="k2">' + o.k2 + '</span>' : '') + '</button>';
  }

  /* ---------- 2. Qué teclas muestra cada paso ---------- */
  function tecladoPlan(f) {
    var V = C.formatos.vertical, H = C.formatos.horizontal;
    var h = '<div class="grid" style="--cols:2">' +
      tecla({ act: 'fmt', id: 'vertical', k1: V.label, k2: V.sub, on: S.format === 'vertical', full: 'Formato vertical: TikTok, Reels y Shorts.' }) +
      tecla({ act: 'fmt', id: 'horizontal', k1: H.label, k2: H.sub, on: S.format === 'horizontal', full: 'Formato horizontal: YouTube y otras plataformas.' }) + '</div>';
    h += '<p class="cap">Plan</p><div class="grid" style="--cols:3">' + f.plans.map(function (p) {
      return tecla({ act: 'plan', id: p.id, k1: '$' + p.price, k1cls: 'big', k2: p.name, on: S.plan === p.id,
        badge: p.id === f.recomendado ? 'Recomendado' : '',
        full: 'Plan ' + p.name + ' · entrega ' + p.days + '. ' + p.desc });
    }).join('') + '</div>';
    return h;
  }

  function tecladoCantidad(f, c) {
    var q = c.q, h = '<p class="cap">Cantidad de videos</p><div class="grid" style="--cols:3">';
    for (var d = 1; d <= 9; d++) h += tecla({ act: 'digit', id: d, k1: d, cls: 'digit' });
    h += tecla({ act: 'clear', k1: 'C', cls: 'digit ghost', full: 'Borra la cantidad y vuelve a 1.' }) +
      tecla({ act: 'digit', id: 0, k1: '0', cls: 'digit' }) +
      tecla({ act: 'back', k1: '⌫', cls: 'digit ghost', full: 'Borra el último número.' }) + '</div>';

    var pct = Core.descuento(q);
    h += '<div class="grid" style="--cols:1">' + tecla({ act: 'monthly', k1: 'Paquete mensual',
      k2: q < minimoPaquete ? 'Desde ' + minimoPaquete + ' videos al mes, con descuento' : (pct + '% de descuento sobre el plan · pago adelantado'),
      on: S.monthly, dis: q < minimoPaquete,
      full: 'Paquete mensual: ' + textoPaquetes + ' de descuento sobre el precio del plan. Se paga por adelantado al inicio del mes.' }) + '</div>';

    h += '<p class="cap">Material en bruto, por video</p><div class="grid" style="--cols:2">' + C.material.map(function (m, i) {
      var precio = i === 0 ? 'Incluido' : (i === 3 ? '+$' + f.raw[3] + ' por hora' : '+$' + f.raw[i] + ' por video');
      return tecla({ act: 'raw', id: i, k1: m.tc, k2: precio, on: S.raw === i,
        full: 'Material sin editar ' + m.nombre + ': ' + (i === 0 ? 'incluido en el plan.' : precio + '.') });
    }).join('') + '</div>';

    if (S.raw === 3) {
      h += '<p class="cap">Horas de material por video</p><div class="stepper">' +
        tecla({ act: 'hminus', k1: '−', cls: 'digit', full: 'Una hora menos (mínimo 1.5 h).' }) +
        '<div class="val">' + Core.horas(S) + ' h</div>' +
        tecla({ act: 'hplus', k1: '+', cls: 'digit', full: 'Una hora más.' }) + '</div>';
    }
    return h;
  }

  function tecladoExtras(f) {
    var h = '<p class="cap">Opcional · extras ' + f.label.toLowerCase() + '</p><div class="grid" style="--cols:3">' + f.extras.map(function (e) {
      return tecla({ act: 'extra', id: e.id, k1: e.k, k2: '+$' + e.p, on: S.extras.has(e.id), full: e.name + ': +$' + e.p + ' por video.' });
    }).join('') + '</div>';
    h += '<p class="cap">Opcional · servicios adicionales</p><div class="grid" style="--cols:3">' +
      tecla({ act: 'svc', id: 'rapida', k1: 'Entrega rápida', k2: '+' + R.rapidaPct + '%', on: S.rapida,
        full: 'Entrega rápida (24-48 horas): +' + R.rapidaPct + '% del precio del plan, mínimo +$' + R.rapidaMin + ' por video.' }) +
      tecla({ act: 'svc', id: 'asesoria', k1: 'Asesoría', k2: '+$' + R.asesoria, on: S.asesoria,
        full: 'Asesoría de contenido (ideas y guion): +$' + R.asesoria + ' por video.' }) +
      tecla({ act: 'svc', id: 'ilimitadas', k1: 'Revisiones ∞', k2: '+$' + f.ilimitadas, on: S.ilimitadas,
        full: 'Revisiones ilimitadas para todo el proyecto: +$' + f.ilimitadas + '. Sin esto, cada video incluye ' + R.revisionesIncluidas + ' revisiones.' }) + '</div>';
    h += '<p class="cap">Opcional · proyectos especiales</p><div class="grid" style="--cols:3">' + C.especiales.map(function (s) {
      return tecla({ act: 'sp', id: s.id, k1: s.k, k2: s.from ? 'desde +$' + s.from : 'a cotizar', on: S.special.has(s.id),
        full: s.name + ': ' + (s.from ? 'desde +$' + s.from + ' por video, el precio final se confirma al ver el material.' : 'se cotiza según el material.') });
    }).join('') + '</div>';
    return h;
  }

  function tecladoPago() {
    var h = '<div class="grid" style="--cols:2">' +
      tecla({ act: 'pay', id: 'split', k1: '50% / 50%', k2: 'Al iniciar y al entregar', on: S.pay === 'split' || S.monthly, dis: S.monthly,
        full: 'Pagas la mitad al aceptar el proyecto y la otra mitad al recibir el video final.' }) +
      tecla({ act: 'pay', id: 'full', k1: 'Todo adelantado', k2: R.pagoCompletoPct + '% de descuento', on: S.pay === 'full' && !S.monthly, dis: S.monthly,
        full: 'Pago completo al aceptar el proyecto, con ' + R.pagoCompletoPct + '% de descuento.' }) + '</div>';
    if (S.monthly) h += '<p class="status">El paquete mensual se paga por adelantado al inicio del mes.</p>';
    h += '<p class="status">' + esc(T.mediosDePago) + '</p>';
    return h;
  }

  function panelResumen() {
    return '<div class="fld"><label for="cli-nombre">Tu nombre (opcional)</label><input id="cli-nombre" type="text" maxlength="60" autocomplete="name" value="' + esc(S.nombre) + '"></div>' +
      '<div class="fld"><label for="cli-nota">Nota para ' + esc(C.contacto.nombreCorto) + ' (opcional)</label><textarea id="cli-nota" rows="3" maxlength="400" placeholder="Ej.: quiero videos con un estilo parecido a esta cuenta de TikTok">' + esc(S.nota) + '</textarea></div>' +
      '<a class="key accent" id="wa" href="' + esc(Core.urlWhatsApp(textoResumen)) + '" target="_blank" rel="noopener"><span class="k1">Enviar por WhatsApp</span><span class="k2">Se abre el chat con tu cotización escrita</span></a>' +
      tecla({ act: 'copy', k1: 'Copiar resumen', k2: 'Para pegarlo donde quieras' }) +
      '<p class="status" id="status" role="status"></p>' +
      '<details id="det"><summary>Ver resumen en texto</summary><textarea id="ta" readonly rows="10" aria-label="Resumen en texto">' + esc(textoResumen) + '</textarea></details>' +
      '<div class="fld"><label for="fx">Ver en soles: S/ por US$ (opcional)</label><input id="fx" class="mono" type="text" inputmode="decimal" placeholder="Escribe el del día" autocomplete="off" value="' + (S.fx ? S.fx : '') + '"></div>' +
      tecla({ act: 'reset', k1: 'Empezar de nuevo', cls: 'ghost' });
  }

  function teclado(c) {
    var f = Core.formato(S);
    if (S.step === PASO.PLAN) return tecladoPlan(f);
    if (S.step === PASO.CANTIDAD) return tecladoCantidad(f, c);
    if (S.step === PASO.EXTRAS) return tecladoExtras(f);
    if (S.step === PASO.PAGO) return tecladoPago();
    return panelResumen();
  }

  /* ---------- 3. Pantalla, pestañas, botones y cinta ---------- */
  function dibujarPestanas() {
    $('#tabs').innerHTML = T.pasos.map(function (n, i) {
      var actual = S.step === i + 1;
      return '<button type="button" class="tab' + (S.step > i + 1 ? ' done' : '') + '" data-act="go" data-id="' + (i + 1) + '"' + (actual ? ' aria-current="step"' : '') + '><b>' + (i + 1) + '</b>' + esc(n) + '</button>';
    }).join('');
  }

  function dibujarBotonesDeNavegacion() {
    var h = '';
    if (S.step > 1) h += tecla({ act: 'prev', k1: 'Atrás', cls: 'ghost' });
    if (S.step < ULTIMO) h += tecla({ act: 'next', k1: S.step === ULTIMO - 1 ? '=  Ver resumen' : 'Siguiente', cls: 'accent' + (S.step === 1 ? ' only' : '') });
    else h = tecla({ act: 'prev', k1: 'Atrás', cls: 'ghost only' });
    $('#nav').innerHTML = h;
  }

  /* Pantalla de arriba + cinta de recibo. */
  function dibujarPantallaYCinta(c) {
    var etiquetaTotal = c.special ? 'Total desde' : 'Total estimado';
    $('#d-label').textContent = etiquetaTotal;
    $('#d-total').textContent = Core.dinero(c.total);
    $('#d-tape').textContent = c.q + ' × ' + c.plan.name + ' · ' + Core.formato(S).label.toLowerCase() +
      (c.lines.length > 1 ? ' + ' + (c.lines.length - 1) + (c.lines.length === 2 ? ' ajuste' : ' ajustes') : '');
    $('#d-sol').textContent = S.fx > 0 ? '≈ S/ ' + (c.total * S.fx).toFixed(2) : '';

    $('#t-lines').innerHTML = c.lines.map(function (l) {
      // "Nombre · 8 × $10.00" se parte en nombre (arriba) y cuenta (abajo, gris)
      var i = l.label.lastIndexOf(' · '), nombre = l.label, cuenta = '';
      if (i > 0 && l.label.slice(i + 3).indexOf('×') !== -1) { nombre = l.label.slice(0, i); cuenta = l.label.slice(i + 3); }
      return '<li><div class="l"><span class="n">' + esc(nombre) + '</span>' + (cuenta ? '<span class="m">' + esc(cuenta) + '</span>' : '') + '</div>' +
        '<span class="amt' + (l.cls ? ' ' + l.cls : '') + '">' + (l.amt < 0 ? Core.negativo(l.amt) : Core.dinero(l.amt)) + '</span></li>';
    }).join('');
    $('#t-total-label').textContent = etiquetaTotal;
    $('#t-total').textContent = Core.dinero(c.total);
    $('#t-pay').textContent = Core.textoPago(S, c);
    $('#t-days').textContent = Core.textoEntrega(S, c);

    var avisos = '';
    if (c.special) avisos += '<p class="note">Incluye proyectos especiales. Los valores "desde" son una referencia y el precio final se confirma después de revisar el material.</p>';
    if (c.quote.length) avisos += '<p class="note">A cotizar, no suma al total: ' + esc(c.quote.join(', ')) + '.</p>';
    $('#t-notes').innerHTML = avisos;
  }

  /* Actualiza solo los textos del resumen (sin redibujar, para no perder el cursor al escribir). */
  function refrescarTextoResumen() {
    textoResumen = Core.resumen(S, Core.calcular(S));
    var ta = $('#ta'); if (ta) ta.value = textoResumen;
    var wa = $('#wa'); if (wa) wa.href = Core.urlWhatsApp(textoResumen);
  }

  /* Redibuja todo. Se llama después de cada toque. */
  function dibujar() {
    if (Core.cantidad(S) < minimoPaquete && S.monthly) S.monthly = false;
    var c = Core.calcular(S);
    textoResumen = Core.resumen(S, c);

    // recordar qué tecla tenía el foco para devolvérselo después de redibujar
    var a = document.activeElement;
    var foco = a && a.dataset && a.dataset.act ? a.dataset.act + '|' + (a.dataset.id || '') : '';

    dibujarPantallaYCinta(c);
    dibujarPestanas();
    $('#hint').textContent = S.hint || T.ayudas[S.step - 1];
    $('#pad').innerHTML = teclado(c);
    dibujarBotonesDeNavegacion();

    if (foco) {
      var todas = document.querySelectorAll('button[data-act]');
      for (var i = 0; i < todas.length; i++) {
        if (todas[i].dataset.act + '|' + (todas[i].dataset.id || '') === foco && !todas[i].disabled) { todas[i].focus(); break; }
      }
    }
  }

  /* ---------- 4. Eventos ---------- */
  function alternar(set, id) { if (set.has(id)) set.delete(id); else set.add(id); }
  function irAlPaso(n) {
    S.step = Math.min(ULTIMO, Math.max(1, n));
    S.hint = '';
    if (S.step === PASO.CANTIDAD) S.isFresh = true;
  }

  function copiar() {
    var st = $('#status');
    var listo = function () { st.textContent = 'Resumen copiado. Pégalo en un mensaje para ' + C.contacto.nombreCorto + '.'; };
    var fallo = function () {
      $('#det').open = true;
      var ta = $('#ta'); ta.focus(); ta.select();
      st.textContent = 'No pude copiar solo. El texto quedó seleccionado: cópialo con Ctrl+C o mantén presionado.';
    };
    try { navigator.clipboard.writeText(textoResumen).then(listo, fallo); } catch (err) { fallo(); }
  }

  /* Cada tecla tiene data-act; aquí se decide qué hace cada una. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-act]') : null;
    if (!b || b.disabled) return;
    var act = b.dataset.act, id = b.dataset.id;
    if (b.dataset.full) S.hint = b.dataset.full;

    if (act === 'copy') { copiar(); return; }

    if (act === 'go') irAlPaso(parseInt(id, 10));
    else if (act === 'next') irAlPaso(S.step + 1);
    else if (act === 'prev') irAlPaso(S.step - 1);
    else if (act === 'fmt') {
      if (S.format !== id) { S.format = id; S.plan = C.formatos[id].recomendado; S.extras.clear(); }
    }
    else if (act === 'plan') S.plan = id;
    else if (act === 'digit') {
      var siguiente = S.isFresh ? id : (S.qtyStr === '0' ? id : S.qtyStr + id);
      if (parseInt(siguiente, 10) <= 200) { S.qtyStr = String(parseInt(siguiente, 10)); S.isFresh = false; }
    }
    else if (act === 'clear') { S.qtyStr = '1'; S.isFresh = true; }
    else if (act === 'back') {
      S.qtyStr = S.qtyStr.slice(0, -1);
      if (!S.qtyStr) { S.qtyStr = '1'; S.isFresh = true; }
    }
    else if (act === 'monthly') S.monthly = !S.monthly;
    else if (act === 'raw') S.raw = parseInt(id, 10);
    else if (act === 'hplus') S.hours = Math.min(24, S.hours + 1);
    else if (act === 'hminus') S.hours = Math.max(1.5, S.hours - 1);
    else if (act === 'extra') alternar(S.extras, id);
    else if (act === 'svc') S[id] = !S[id];
    else if (act === 'sp') alternar(S.special, id);
    else if (act === 'pay') S.pay = id;
    else if (act === 'reset') S = Core.nuevo();

    dibujar();
  });

  /* Campos de texto del resumen: no se redibuja para no perder el cursor. */
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'fx') {
      var v = parseFloat(String(t.value).replace(',', '.'));
      S.fx = v > 0 && v < 100 ? v : 0;
      dibujarPantallaYCinta(Core.calcular(S));
    }
    else if (t.id === 'cli-nombre') { S.nombre = t.value; refrescarTextoResumen(); }
    else if (t.id === 'cli-nota') { S.nota = t.value; refrescarTextoResumen(); }
  });

  /* ---------- 5. Arranque ---------- */
  $('#encabezado').textContent = T.encabezado;
  $('#titulo').textContent = T.titulo;
  $('#pie').textContent = T.pie.replace('{revisiones}', R.revisionesIncluidas).replace('{extra}', R.revisionExtra);

  // Claude guarda el estado cuando se republica la página; fuera de Claude esto no hace nada.
  function guardable() { return Object.assign({}, S, { extras: Array.from(S.extras), special: Array.from(S.special) }); }
  function iniciar(d) {
    if (d && d.step) {
      S = Object.assign(Core.nuevo(), d, { extras: new Set(d.extras || []), special: new Set(d.special || []) });
      S.step = Math.min(ULTIMO, Math.max(1, S.step));
      if (!C.formatos[S.format]) S = Core.nuevo();
    }
    dibujar();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(guardable);
  if (hot && hot.ready) hot.ready(iniciar); else iniciar((hot && hot.data) || {});
})();
