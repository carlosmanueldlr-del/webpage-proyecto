/* Rutas, eventos y piezas compartidas. */
const $ = id => document.getElementById(id);
const VISTAS = { inicio: vistaInicio, menu: vistaMenu, reservar: vistaReservar, panel: vistaPanel, carta: vistaCarta, resumen: vistaResumen };
const EQUIPO = ['panel', 'carta', 'resumen'];
let vista = '';

/* Repinta sin perder el foco ni el desplazamiento horizontal. */
function pinta(id, html) {
  const el = $(id); if (!el) return;
  const f = el.contains(document.activeElement) ? document.activeElement : null, tira = el.querySelector('.dias')?.scrollLeft;
  el.innerHTML = html;
  if (tira) el.querySelector('.dias').scrollLeft = tira;
  if (f?.dataset.act) [...el.querySelectorAll('[data-act]')].find(b => b.dataset.act === f.dataset.act && b.dataset.v === f.dataset.v)?.focus({ preventScroll: true });
}
function marco() {
  const eq = EQUIPO.includes(vista), en = v => vista === v ? 'aria-current="page"' : '';
  pinta('demo', `<div><b>Demo de Notable Labs</b><nav aria-label="Demo"><a href="#inicio" ${eq ? '' : 'aria-current="true"'}>Cliente</a><a href="#panel" ${eq ? 'aria-current="true"' : ''}>Equipo</a></nav>
    <button data-act="vivo" aria-pressed="${S.vivo}" title="Fija el reloj en viernes a las 20:15">Simular viernes 20:15</button><button data-act="reinicia">Reiniciar</button></div>`);
  $('cabeza').className = eq ? 'eq' : '';
  $('cabeza').innerHTML = `<div class="ancho"><a class="logo" href="#${eq ? 'panel' : 'inicio'}">Tyrano</a><nav aria-label="Principal">${eq
    ? `<a href="#panel" ${en('panel')}>Reservas</a><a href="#carta" ${en('carta')}>Menú</a><a href="#resumen" ${en('resumen')}>Resumen</a>`
    : `<a href="#menu" ${en('menu')}>Menú</a><a class="opc" href="#ubicacion">Ubicación</a><a class="btn chico" href="#reservar" ${en('reservar')}>Reservar</a>`}</nav></div>`;
  $('pie').innerHTML = eq ? '' : `<div class="ancho"><span class="logo">Tyrano</span><p>${RESTAURANTE.direccion}<br><a href="tel:${RESTAURANTE.telLink}">${RESTAURANTE.tel}</a></p><p>Demo de Notable Labs. Las fotos, las reservas, el menú y los precios son de muestra y se guardan solo en este navegador.</p></div>`;
}
function ruta(arriba = true) {
  let h = location.hash.slice(1), ancla = '';
  if (h === 'ubicacion') { ancla = h; h = 'inicio'; }
  if (h === 'vista') return $('vista').focus();
  if (!VISTAS[h]) h = 'inicio';
  if (h === 'reservar' && vista !== 'reservar') hecha = null;
  if (h === 'panel' && vista !== 'panel') P = { fecha: null, filtro: 'llegar', zona: '', q: '', t: null };
  const cambia = vista !== h; vista = h;
  dibuja();
  if (cambia) { $('vista').classList.remove('entra'); void $('vista').offsetWidth; $('vista').classList.add('entra'); }
  if (ancla) $(ancla).scrollIntoView(); else if (arriba) scrollTo(0, 0);
}
function dibuja() { marco(); $('vista').innerHTML = VISTAS[vista](); if (vista === 'panel') pintaPanel(); }

let relojAviso;
function avisa(texto, deshacer) {
  const a = $('aviso'); a.innerHTML = `<span>${esc(texto)}</span>`;
  if (deshacer) { const b = document.createElement('button'); b.textContent = 'Deshacer'; b.onclick = () => { deshacer(); a.className = ''; }; a.append(b); }
  a.className = 'ver'; clearTimeout(relojAviso); relojAviso = setTimeout(() => { a.className = ''; }, 6000);
}
function abreDlg(html) { $('dlg').innerHTML = html; $('dlg').showModal(); }

/* ---------- reserva del cliente ---------- */
function ajustaB(cambio) {
  const h = B.hora; Object.assign(B, { aviso: '' }, cambio);
  if (B.pax > ZONAS[B.zona].max) { B.aviso = `${ZONAS[B.zona].nombre} recibe hasta ${ZONAS[B.zona].max} personas. Te pasamos a interior.`; B.zona = 'interior'; }
  const abiertas = franjas(B.fecha).filter(t => !yaPaso(B.fecha, t)), llena = t => !cabe(B.fecha, B.zona, t, B.pax);
  if (B.modo === 'espera' && !abiertas.some(llena)) B.modo = 'reserva';
  if (B.hora && (!abiertas.includes(B.hora) || llena(B.hora) !== (B.modo === 'espera'))) {
    B.hora = null; if (h && !('modo' in cambio)) B.aviso ||= `Las ${hora(h)} ya no ${B.modo === 'espera' ? 'requieren lista de espera' : 'están disponibles'} con ese cambio. Elige otra hora.`;
  }
  pinta('pasos', pasos()); pinta('resumen', resumenB());
}
function envia() {
  const nombre = $('f-nombre').value.trim(), dig = $('f-tel').value.replace(/\D/g, '').replace(/^52(?=\d{10}$)/, '');
  const eN = nombre.length < 2 ? 'Escribe el nombre de la reserva.' : '', eT = dig.length !== 10 ? 'Escribe los 10 dígitos de tu teléfono.' : '';
  $('e-nombre').textContent = eN; $('e-tel').textContent = eT;
  $('f-nombre').setAttribute('aria-invalid', !!eN); $('f-tel').setAttribute('aria-invalid', !!eT);
  if (!B.hora) { B.aviso = 'Falta elegir la hora.'; pinta('pasos', pasos()); return document.querySelector('.alerta').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  if (eN || eT) return $(eN ? 'f-nombre' : 'f-tel').focus();
  const oc = $('f-ocasion').value;
  const d = { fecha: B.fecha, hora: B.hora, zona: B.zona, pax: B.pax, nombre, tel: `${dig.slice(0, 2)} ${dig.slice(2, 6)} ${dig.slice(6)}`, ocasion: oc === OCASIONES[0] ? '' : oc, notas: $('f-notas').value.trim() };
  const r = yaPaso(d.fecha, d.hora) ? null : B.modo === 'espera' ? creaEspera(d) : creaReserva(d);
  if (!r) { ajustaB({}); B.aviso = 'Esa hora se acaba de ocupar. Elige otra, por favor.'; return pinta('pasos', pasos()); }
  hecha = r; B = null; dibuja(); scrollTo(0, 0); $('vista').focus({ preventScroll: true });
}

/* ---------- acciones ---------- */
const ACC = {
  rapida(v) { const [fecha, zona, t] = v.split('|'); hecha = null; B = { ...nuevaB(), fecha, zona, hora: +t }; location.hash = 'reservar'; },
  cat(v) { $('cat-' + v).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  pax: v => ajustaB({ pax: +v }), fecha: v => ajustaB({ fecha: v }), zona: v => ajustaB({ zona: v }), hora: v => ajustaB({ hora: +v }),
  modo: v => ajustaB({ modo: v, hora: null }), otra: v => ajustaB({ modo: 'reserva', zona: v }),
  ics: () => descargaIcs(hecha),
  'otra-reserva'() { hecha = null; B = null; dibuja(); scrollTo(0, 0); },
  'cancelar-mia'() { const f = hecha.folio, antes = cambiaEstado(f, 'cancelada'); dibuja(); avisa('Reserva cancelada.', () => { if (cambiaEstado(f, antes) === null) avisa('Ese lugar ya se ocupó.'); dibuja(); }); },
  dia(v) { P.fecha = v === '0' ? null : sumaDias(diaPanel(), +v); P.t = null; pintaPanel(); },
  filtro(v) { P.filtro = v; if (P.q) { P.q = ''; $('buscar').value = ''; } pintaPanel(); },
  franja(v) { P.t = P.t === +v ? null : +v; if (P.t !== null) P.filtro = 'todas'; pintaPanel(); },
  estado(v) {
    const [f, e] = v.split('|'), r = S.reservas.find(x => x.folio === f), antes = cambiaEstado(f, e);
    if (antes === null) return avisa('No se puede reabrir: ese lugar ya se ocupó.');
    pintaPanel();
    const libera = (e === 'cancelada' || e === 'noshow') && S.espera.find(x => x.fecha === r.fecha && cabe(x.fecha, x.zona, x.hora, x.pax));
    avisa(`${r.nombre}: ${ESTADOS[e].nombre.toLowerCase()}.${libera ? ` Hay lugar para ${libera.nombre}, en lista de espera.` : ''}`, () => { if (cambiaEstado(f, antes) === null) avisa('Ese lugar ya se ocupó.'); pintaPanel(); });
  },
  asignar(v) { const r = asignaEspera(v); pintaPanel(); avisa(r ? `Mesa para ${r.nombre} a las ${hora(r.hora)}. Folio ${r.folio}. Avísale al ${r.tel}.` : 'Ese lugar se acaba de ocupar.'); },
  quitar(v) { const i = S.espera.findIndex(e => e.folio === v), [e] = S.espera.splice(i, 1); guarda(); pintaPanel(); avisa(`${e.nombre} salió de la lista de espera.`, () => { S.espera.splice(i, 0, e); guarda(); pintaPanel(); }); },
  nueva() { if (!horarioDe(diaPanel())) return avisa('Los lunes no hay servicio.'); if (diaPanel() < ahora().dia) return avisa('Ese día ya pasó.'); dlgNueva(); },
  platillo: v => dlgPlatillo(v),
  agotar(v) { const m = S.menu.find(x => x.id === v); m.agotado = !m.agotado; guarda(); redibuja('agotar', v); avisa(`${m.nombre}: ${m.agotado ? 'agotado' : 'disponible'}.`); },
  borrar(v) { const i = S.menu.findIndex(m => m.id === v), [m] = S.menu.splice(i, 1); guarda(); $('dlg').close(); dibuja(); avisa(`${m.nombre} se eliminó del menú.`, () => { S.menu.splice(i, 0, m); guarda(); dibuja(); }); },
  cierra: () => $('dlg').close(),
  vivo() { S.vivo = !S.vivo; siembra(); guarda(); B = hecha = null; P.fecha = P.t = null; dibuja(); avisa(S.vivo ? 'Reloj en viernes, 20:15: el servicio está en marcha.' : 'Reloj en hora real.'); },
  reinicia() {
    const antes = JSON.stringify(S); S = { dia: '', vivo: S.vivo, reservas: [], espera: [], menu: [] };
    siembra(); guarda(); B = hecha = null; P.fecha = P.t = null; dibuja(); avisa('La demo volvió a sus datos iniciales.', () => { S = JSON.parse(antes); guarda(); dibuja(); });
  },
};
function redibuja(act, v) { dibuja(); [...document.querySelectorAll(`#vista [data-act="${act}"]`)].find(b => b.dataset.v === v)?.focus({ preventScroll: true }); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && b.dataset.act !== 'enviar') return ACC[b.dataset.act](b.dataset.v);
  if (e.target === $('dlg')) $('dlg').close();
  const a = e.target.closest('a[href="#ubicacion"], a[href="#reservar"]');
  if (a && a.hash === location.hash) { e.preventDefault(); if (a.hash === '#reservar') hecha = null; ruta(); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  if (e.target.id === 'datos') return envia();
  if (e.target.id === 'alta') {
    const r = v('a-nombre') && creaReserva({ fecha: diaPanel(), hora: +v('a-hora'), zona: v('a-zona'), pax: +v('a-pax'), nombre: v('a-nombre'), tel: v('a-tel') || 'Sin teléfono' });
    if (!r) return avisa('Revisa el nombre y la hora.');
    $('dlg').close(); pintaPanel(); avisa(`Reserva de ${r.nombre} a las ${hora(r.hora)}. Folio ${r.folio}.`);
  }
  if (e.target.id === 'platillo') {
    if (!v('m-nombre')) return $('m-nombre').focus();
    const id = e.target.dataset.id, d = { nombre: v('m-nombre'), desc: v('m-desc'), cat: v('m-cat'), precio: Math.round(+v('m-precio')), destacado: $('m-dest').checked };
    if (id) Object.assign(S.menu.find(m => m.id === id), d); else S.menu.push({ id: 'm' + Date.now(), agotado: false, ...d });
    guarda(); $('dlg').close(); dibuja(); avisa(`${d.nombre} guardado.`);
  }
});
document.addEventListener('input', e => { if (e.target.id === 'buscar') { P.q = e.target.value; pintaPanel(); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'f-zona') { P.zona = t.value; pintaPanel(); }
  if (t.id === 'a-pax' || t.id === 'a-zona') horasAlta();
  if (t.dataset.precio) {
    const m = S.menu.find(x => x.id === t.dataset.precio), n = Math.round(+t.value);
    if (n >= 1 && n <= 99999) { m.precio = n; guarda(); avisa(`${m.nombre}: ${pesos(n)}.`); }
    t.value = m.precio;
  }
});
/* Etiqueta flotante de las barras. */
const muestraTip = e => {
  const b = e.target.closest?.('[data-tip]'), t = $('tip'); t.hidden = !b; if (!b) return;
  t.textContent = b.dataset.tip; const r = b.getBoundingClientRect(), w = t.offsetWidth;
  t.style.left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8) + 'px'; t.style.top = r.top - t.offsetHeight - 6 + 'px';
};
document.addEventListener('pointerover', muestraTip); document.addEventListener('focusin', muestraTip);
addEventListener('scroll', () => { $('tip').hidden = true; }, { passive: true });
addEventListener('hashchange', () => ruta());
/* Dos ventanas abiertas (cliente y equipo) se mantienen al día entre sí. */
addEventListener('storage', e => {
  if (e.key !== LLAVE || !e.newValue) return;
  S = JSON.parse(e.newValue); indice = null;
  if ($('dlg').open) return;
  if (vista === 'panel') pintaPanel(); else if (vista === 'reservar' && !hecha && B) ajustaB({}); else dibuja();
});
setInterval(() => { if (ahora().dia !== S.dia) { siembra(); guarda(); } if (vista === 'panel' && !$('dlg').open) pintaPanel(); }, 60000);

carga(); ruta(false);
