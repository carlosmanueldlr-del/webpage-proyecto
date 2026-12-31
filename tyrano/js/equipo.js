/* Vistas del equipo: hostess, menú editable y resumen. */
let P = { fecha: null, filtro: 'llegar', zona: '', q: '', t: null };
const FILTROS = {
  llegar: ['Por llegar', r => r.estado === 'pendiente' || r.estado === 'confirmada'],
  pendiente: ['Pendientes', r => r.estado === 'pendiente'],
  llego: ['Llegaron', r => r.estado === 'llego'],
  noshow: ['No-show', r => r.estado === 'noshow'],
  cancelada: ['Canceladas', r => r.estado === 'cancelada'],
  todas: ['Todas', () => true],
};
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const diaPanel = () => P.fecha ?? proximoAbierto(ahora().dia);
const nombreDia = d => d === ahora().dia ? 'Hoy' : d === sumaDias(ahora().dia, 1) ? 'Mañana' : d === sumaDias(ahora().dia, -1) ? 'Ayer' : mayus(DIAS[aFecha(d).getDay()]);

function barrasHora(dia, act) {
  const f = resumen(dia).porFranja, a = ahora();
  if (!f.length) return '<p class="vacio">Lunes cerrado. No hay servicio este día.</p>';
  return `<div class="barras" role="group" aria-label="Ocupación por hora">${f.map(({ t, pax }) => {
    const pc = Math.round(100 * pax / cupoTotal), ya = dia === a.dia && t <= a.min && a.min < t + REGLAS.paso, tip = `${hora(t)}: ${pax} de ${cupoTotal} lugares, ${pc}%`;
    return `<button ${act ? `data-act="franja" data-v="${t}" aria-pressed="${P.t === t}"` : ''} class="${ya ? 'ya' : ''} ${pc >= 95 ? 'llena' : ''}" data-tip="${tip}" aria-label="${tip}"><i style="height:${Math.max(pc, 1)}%"></i><span>${t % 60 ? '' : Math.floor(t / 60) % 24}</span></button>`;
  }).join('')}</div>`;
}

function vistaPanel() {
  return `<section class="equipo ancho">
    <div class="barra-dia"><div><h1 id="p-dia"></h1><p id="p-sub"></p></div>
      <div class="fila"><button class="btn borde" data-act="dia" data-v="-1" aria-label="Día anterior">←</button><button class="btn borde" data-act="dia" data-v="0">Hoy</button><button class="btn borde" data-act="dia" data-v="1" aria-label="Día siguiente">→</button><button class="btn" data-act="nueva">Nueva reserva</button></div></div>
    <div class="dos">
      <div class="col">
        <div class="filtros"><input id="buscar" type="search" placeholder="Buscar nombre, teléfono o folio" aria-label="Buscar reserva" value="${esc(P.q)}">
          <select id="f-zona" aria-label="Zona"><option value="">Todas las zonas</option>${Object.entries(ZONAS).map(([k, z]) => `<option value="${k}" ${P.zona === k ? 'selected' : ''}>${z.nombre}</option>`).join('')}</select></div>
        <div id="p-chips" class="chips"></div>
        <div id="p-lista"></div>
      </div>
      <div class="col lado"><div class="caja" id="p-ocup"></div><div class="caja" id="p-espera"></div></div>
    </div>
  </section>`;
}
function pintaPanel() {
  const dia = diaPanel(), r = resumen(dia), a = ahora();
  const q = plano(P.q.trim()), qd = P.q.replace(/\D/g, '');
  const base = delDia(dia).filter(x => (!P.zona || x.zona === P.zona) && (P.t === null || x.hora === P.t)
    && (!q || plano(x.nombre).includes(q) || x.folio.toLowerCase().includes(q) || (qd.length > 2 && x.tel.replace(/\D/g, '').includes(qd))));
  /* Al buscar se muestran todos los estados: quien llega a la puerta puede estar en cualquiera. */
  const lista = base.filter(q ? () => true : FILTROS[P.filtro][1]).sort((x, y) => x.hora - y.hora || x.nombre.localeCompare(y.nombre, 'es'));
  pinta('p-dia', `${nombreDia(dia)}, ${aFecha(dia).getDate()} de ${MESES[aFecha(dia).getMonth()]}`);
  pinta('p-sub', horarioDe(dia) ? `${r.reservas} reservas, ${r.comensales} comensales${dia === a.dia ? `. Son las ${hora(a.min)}` : ''}` : 'Cerrado');
  pinta('p-chips', Object.entries(FILTROS).map(([k, [n, f]]) => `<button data-act="filtro" data-v="${k}" aria-pressed="${!q && P.filtro === k}">${n} <b>${base.filter(f).length}</b></button>`).join('')
    + (P.t !== null ? `<button class="quita" data-act="franja" data-v="${P.t}">Solo ${hora(P.t)} ✕</button>` : ''));
  let previa = -1;
  pinta('p-lista', lista.length ? lista.map(x => {
    const cab = x.hora !== previa ? `<h2 class="hora-g">${hora(previa = x.hora)}</h2>` : '';
    const espera = x.estado === 'pendiente' || x.estado === 'confirmada', retraso = dia === a.dia ? a.min - x.hora : 0;
    const b = (e, n, c = '', off = '') => `<button data-act="estado" data-v="${x.folio}|${e}" class="${c}" ${off ? `disabled title="${off}"` : ''}>${n}</button>`;
    const acc = espera ? `${x.estado === 'pendiente' ? b('confirmada', 'Confirmar', 'fuerte') : ''}${b('llego', 'Llegó', x.estado === 'confirmada' ? 'fuerte' : '', dia !== a.dia && 'Disponible el día de la reserva')}${b('noshow', 'No-show', '', (dia > a.dia || (dia === a.dia && retraso < 0)) && 'Disponible a partir de la hora reservada')}${b('cancelada', 'Cancelar')}` : b('confirmada', 'Reabrir');
    return `${cab}<article class="res e-${x.estado}"><div class="quien"><h3>${esc(x.nombre)}</h3><p>${personas(x.pax)}, ${ZONAS[x.zona].nombre.toLowerCase()}<span>${esc(x.tel)}</span><span>${x.folio}</span></p>${x.ocasion || x.notas ? `<p class="obs">${esc([x.ocasion, x.notas].filter(Boolean).join('. '))}</p>` : ''}</div>
      <div class="marca"><span class="est">${ESTADOS[x.estado].icono} ${ESTADOS[x.estado].nombre}</span>${espera && retraso >= REGLAS.tolerancia ? `<span class="tarde">${retraso} min tarde</span>` : ''}</div><div class="acc">${acc}</div></article>`;
  }).join('') : `<p class="vacio">${!horarioDe(dia) ? 'Los lunes no hay servicio.' : q ? 'Nadie coincide con esa búsqueda.' : 'No hay reservas con estos filtros.'}</p>`);
  const f = P.t !== null && r.porFranja.find(x => x.t === P.t);
  pinta('p-ocup', `<h2>Ocupación por hora</h2><p>${f ? `${hora(f.t)}: ${f.pax} de ${cupoTotal} lugares` : 'Toca una barra para ver quién llega a esa hora.'}</p>${barrasHora(dia, true)}`);
  const le = S.espera.filter(e => e.fecha === dia).sort((x, y) => x.hora - y.hora);
  const hayLugar = le.filter(e => cabe(e.fecha, e.zona, e.hora, e.pax)).length, det = document.querySelector('#p-espera details');
  const abre = det ? det.open || hayLugar > 0 : innerWidth >= 1000 || hayLugar > 0;
  pinta('p-espera', `<details ${abre ? 'open' : ''}><summary><h2>Lista de espera${le.length ? ` (${le.length})` : ''}</h2></summary>${le.length ? le.map(e => {
    const ok = cabe(e.fecha, e.zona, e.hora, e.pax);
    return `<article class="${ok ? 'libre' : ''}"><div><h3>${esc(e.nombre)}</h3><p>${hora(e.hora)}, ${personas(e.pax)}, ${ZONAS[e.zona].nombre.toLowerCase()}</p><p>${esc(e.tel)}</p><p class="cupo">${ok ? 'Ya hay lugar' : 'Sigue lleno'}</p></div><div class="acc"><button class="fuerte" data-act="asignar" data-v="${e.folio}" ${ok ? '' : 'disabled'}>Dar mesa</button><button data-act="quitar" data-v="${e.folio}">Quitar</button></div></article>`;
  }).join('') : '<p class="vacio">Nadie en espera este día.</p>'}</details>`);
}

/* Alta rápida para quien llama o llega sin reserva. */
function dlgNueva() {
  const dia = diaPanel();
  abreDlg(`<form id="alta" method="dialog"><h2 id="dlg-t">Nueva reserva</h2><p>${mayus(fechaLarga(dia))}</p>
    <div class="campos"><label>Nombre<input id="a-nombre" required maxlength="60"></label><label>Teléfono<input id="a-tel" type="tel" maxlength="18" placeholder="Opcional si ya está aquí"></label>
    <label>Personas<select id="a-pax">${[...Array(12)].map((_, i) => `<option ${i === 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    <label>Zona<select id="a-zona">${Object.entries(ZONAS).map(([k, z]) => `<option value="${k}">${z.nombre}</option>`).join('')}</select></label>
    <label class="todo">Hora<select id="a-hora"></select></label></div>
    <div class="fila"><button class="btn" id="a-ok">Guardar</button><button class="btn borde" type="button" data-act="cierra">Cerrar</button></div></form>`);
  horasAlta();
}
function horasAlta() {
  const v = id => document.getElementById(id).value, dia = diaPanel(), a = ahora(), sel = document.getElementById('a-hora'), antes = sel.value;
  const op = franjas(dia).filter(t => dia > a.dia || (dia === a.dia && t + REGLAS.paso > a.min)).filter(t => cabe(dia, v('a-zona'), t, +v('a-pax')));
  sel.innerHTML = op.length ? op.map(t => `<option value="${t}">${hora(t)}</option>`).join('') : '<option value="">Sin lugar en esta zona</option>';
  if (op.includes(+antes)) sel.value = antes;
  document.getElementById('a-ok').disabled = !op.length;
}

/* ---------- menú editable ---------- */
function vistaCarta() {
  return `<section class="equipo ancho"><div class="barra-dia"><div><h1>Menú</h1><p>Lo que cambies aquí se ve al momento en el menú del cliente.</p></div><div class="fila"><a class="btn borde" href="#menu">Ver como cliente</a><button class="btn" data-act="platillo" data-v="">Agregar platillo</button></div></div>
  <div class="editor">${Object.entries(CATEGORIAS).map(([k, n]) => { const it = S.menu.filter(m => m.cat === k); return `<section class="caja"><h2>${n}</h2>${it.map(m => `<article class="${m.agotado ? 'agotado' : ''}">
    <button class="nom" data-act="platillo" data-v="${m.id}"><b>${esc(m.nombre)}</b><span>${m.destacado ? 'En portada. ' : ''}Editar</span></button>
    <label class="precio">$<input type="number" min="1" max="99999" step="1" inputmode="numeric" data-precio="${m.id}" value="${m.precio}" aria-label="Precio de ${esc(m.nombre)}"></label>
    <button class="sw" role="switch" aria-checked="${!m.agotado}" data-act="agotar" data-v="${m.id}" aria-label="${esc(m.nombre)} disponible"><i></i><span>${m.agotado ? 'Agotado' : 'Disponible'}</span></button></article>`).join('') || '<p class="vacio">Sin platillos.</p>'}</section>`; }).join('')}</div></section>`;
}
function dlgPlatillo(id) {
  const m = S.menu.find(x => x.id === id) || { id: '', cat: 'entradas', nombre: '', desc: '', precio: '' };
  abreDlg(`<form id="platillo" data-id="${m.id}" method="dialog"><h2 id="dlg-t">${id ? 'Editar platillo' : 'Nuevo platillo'}</h2><div class="campos">
    <label class="todo">Nombre<input id="m-nombre" required maxlength="60" value="${esc(m.nombre)}"></label>
    <label class="todo">Descripción<textarea id="m-desc" rows="2" maxlength="140">${esc(m.desc)}</textarea></label>
    <label>Categoría<select id="m-cat">${Object.entries(CATEGORIAS).map(([k, n]) => `<option value="${k}" ${k === m.cat ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Precio en MXN<input id="m-precio" type="number" min="1" max="99999" step="1" required value="${m.precio}"></label>
    <label class="todo check"><input id="m-dest" type="checkbox" ${m.destacado ? 'checked' : ''}> Mostrar en la portada</label></div>
    <div class="fila"><button class="btn">Guardar</button><button class="btn borde" type="button" data-act="cierra">Cerrar</button>${id ? `<button class="enlace" type="button" data-act="borrar" data-v="${id}">Eliminar</button>` : ''}</div></form>`);
}

/* ---------- resumen ---------- */
function vistaResumen() {
  const dia = proximoAbierto(ahora().dia), hoy = dia === ahora().dia, r = resumen(dia), antes = resumen(sumaDias(dia, -7));
  const dif = (a, b) => a === b ? 'Igual que hace una semana' : `${Math.abs(a - b)} ${a > b ? 'más' : 'menos'} que hace una semana`;
  const ult = []; for (let d = sumaDias(dia, -1); ult.length < 6; d = sumaDias(d, -1)) if (horarioDe(d)) ult.unshift(d);
  const sem = ult.map(d => ({ d, ...resumen(d) })), ns = sem.reduce((s, x) => s + x.noshows, 0), tot = sem.reduce((s, x) => s + x.reservas + x.noshows, 0), max = Math.max(...sem.map(x => x.comensales), 1);
  const pico = r.porFranja.reduce((a, b) => b.pax > a.pax ? b : a, { pax: -1 });
  const kpi = [['Reservas', r.reservas, dif(r.reservas, antes.reservas)], ['Comensales', r.comensales, hoy ? `${r.sentados} ya llegaron` : dif(r.comensales, antes.comensales)], ['No-shows', r.noshows, `${tot ? Math.round(1000 * ns / tot) / 10 : 0}% en los últimos 6 servicios`], ['Ocupación', r.ocupacion + '%', `Pico a las ${hora(pico.t)}, ${Math.round(100 * pico.pax / cupoTotal)}%`]];
  return `<section class="equipo ancho"><div class="barra-dia"><div><h1>${hoy ? 'Así va hoy' : `Así viene el ${DIAS[aFecha(dia).getDay()]}`}</h1><p>${mayus(fechaLarga(dia))}</p></div><div class="fila"><a class="btn borde" href="#panel">Ir a reservas</a></div></div>
    <div class="kpis">${kpi.map(k => `<div><h2>${k[0]}</h2><strong>${k[1]}</strong><p>${k[2]}</p></div>`).join('')}</div>
    <div class="tableros">
      <div class="caja ancha"><h2>Ocupación por hora</h2><p>Porcentaje de los ${cupoTotal} lugares del restaurante.</p>${barrasHora(dia)}</div>
      <div class="caja"><h2>En la hora pico, por zona</h2><p>${hora(pico.t)}</p>${Object.entries(ZONAS).map(([k, z]) => { const n = ocupados(dia, pico.t, k); return `<div class="hbar"><span>${z.nombre}</span><i><b style="width:${100 * n / z.cupo}%"></b></i><em>${n} de ${z.cupo}</em></div>`; }).join('')}</div>
      <div class="caja"><h2>Comensales, últimos 6 servicios</h2><p>${sem.reduce((s, x) => s + x.comensales, 0)} en total</p>${sem.map(x => `<div class="hbar"><span>${DIAS[aFecha(x.d).getDay()].slice(0, 3)} ${aFecha(x.d).getDate()}</span><i><b style="width:${100 * x.comensales / max}%"></b></i><em>${x.comensales}</em></div>`).join('')}</div>
    </div></section>`;
}
