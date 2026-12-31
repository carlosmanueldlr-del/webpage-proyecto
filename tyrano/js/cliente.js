/* Vistas del cliente: inicio, menú y reservas. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pesos = n => '$' + Number(n).toLocaleString('es-MX');
const personas = n => n === 1 ? '1 persona' : `${n} personas`;
const lugares = n => n === 1 ? '1 lugar' : `${n} lugares`;

function abierto() {
  const a = ahora(), h = horarioDe(a.dia);
  if (h && a.min >= h[0] && a.min < h[1]) return `Abierto ahora, hasta las ${hora(h[1])}`;
  if (h && a.min < h[0]) return `Abrimos hoy a las ${hora(h[0])}`;
  const d = proximoAbierto(sumaDias(a.dia, 1));
  return `Cerrado ahora. Abrimos el ${DIAS[aFecha(d).getDay()]} a las ${hora(horarioDe(d)[0])}`;
}
const HORARIO_TEXTO = [['Lunes', 'Cerrado', [1]], ['Martes a jueves', '14:00 a 23:00', [2, 3, 4]], ['Viernes y sábado', '14:00 a 00:30', [5, 6]], ['Domingo', '14:00 a 19:00', [0]]];

/* ---------- inicio ---------- */
function vistaInicio() {
  const hoy = aFecha(ahora().dia).getDay();
  const destacados = S.menu.filter(m => m.destacado && !m.agotado).slice(0, 4);
  return `
  <section class="hero ${FOTOS.hero ? 'con-foto' : ''}">
    <div class="hero-img">${FOTOS.hero ? `<img src="${FOTOS.hero}" alt="${FOTOS.heroAlt}">` : '<img class="plato" src="img/plato.svg" alt="Ilustración de un plato de spaghetti con jitomate y albahaca">'}</div>
    <div class="hero-txt">
      <h1>Pasta, vino y una mesa en la Americana</h1>
      <p>Cocina italiana en Pedro Moreno 1212. Elige tu hora, tu zona y listo: tu mesa queda confirmada al momento.</p>
      <div class="fila"><a class="btn" href="#reservar">Reservar mesa</a><a class="btn linea" href="#menu">Ver el menú</a></div>
      <p class="abierto">${abierto()}</p>
    </div>
  </section>
  ${mesasProximas()}
  <section class="banda crema">
    <div class="ancho">
      <div class="titulo"><h2>De la cocina</h2><a href="#menu">Ver menú completo</a></div>
      <div class="platos">${destacados.map(m => `<article>${FOTOS.platos[m.nombre] ? `<img src="${FOTOS.platos[m.nombre]}" alt="${esc(m.nombre)}" loading="lazy">` : ''}
        <h3>${esc(m.nombre)}</h3><p>${esc(m.desc)}</p><strong>${pesos(m.precio)}</strong></article>`).join('')}</div>
    </div>
  </section>
  <section class="banda" id="ubicacion">
    <div class="ancho visita">
      <div>
        <h2>Pedro Moreno 1212</h2>
        <p>Colonia Americana, Guadalajara, Jalisco.</p>
        <div class="fila"><a class="btn linea" href="${RESTAURANTE.mapa}" target="_blank" rel="noopener">Cómo llegar</a></div>
        <ul class="contacto">
          <li><span>Teléfono</span><a href="tel:${RESTAURANTE.telLink}">${RESTAURANTE.tel}</a></li>
          <li><span>Instagram</span><a href="${RESTAURANTE.instagram}" target="_blank" rel="noopener">@tyranomx</a></li>
          <li><span>¿Dudas?</span><a href="${RESTAURANTE.whatsapp}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></li>
        </ul>
      </div>
      <div class="horario">
        ${FOTOS.salon ? `<img src="${FOTOS.salon}" alt="Interior de un restaurante de noche" loading="lazy">` : '<img class="olivo" src="img/olivo.svg" alt="">'}
        <h3>Horario</h3>
        <dl>${HORARIO_TEXTO.map(([d, h, n]) => `<div class="${n.includes(hoy) ? 'hoy' : ''}"><dt>${d}${n.includes(hoy) ? ' <em>hoy</em>' : ''}</dt><dd>${h}</dd></div>`).join('')}</dl>
      </div>
    </div>
  </section>`;
}
/* Disponibilidad real para dos en la próxima noche abierta. */
function mesasProximas() {
  let dia = proximoAbierto(ahora().dia), op = [];
  for (let i = 0; i < 7 && !op.length; i++) {
    op = franjas(dia).filter(t => !yaPaso(dia, t)).map(t => ({ t, zona: ['terraza', 'interior', 'barra'].find(z => cabe(dia, z, t, 2)) })).filter(x => x.zona);
    if (!op.length) dia = proximoAbierto(sumaDias(dia, 1));
  }
  const cenas = op.filter(x => x.t >= 1140), lista = (cenas.length >= 3 ? cenas : op).slice(0, 6);
  return `<section class="banda oliva"><div class="ancho mesas">
    <h2>Mesas para dos, ${dia === ahora().dia ? 'hoy' : 'el ' + fechaLarga(dia)}</h2>
    <div class="chips">${lista.map(x => `<button data-act="rapida" data-v="${dia}|${x.zona}|${x.t}"><b>${hora(x.t)}</b> ${ZONAS[x.zona].nombre}</button>`).join('')}<a href="#reservar">Otra fecha o más personas</a></div>
  </div></section>`;
}

/* ---------- menú ---------- */
function vistaMenu() {
  return `<section class="carta"><div class="ancho">
    <img class="plato-carta" src="img/plato.svg" alt="">
    <img class="olivo" src="img/olivo.svg" alt="">
    <h1>Menú</h1>
    <p class="nota">Precios en pesos mexicanos. Platillos y precios de muestra.</p>
    <nav class="cats" aria-label="Categorías">${Object.entries(CATEGORIAS).map(([k, n]) => `<button data-act="cat" data-v="${k}">${n}</button>`).join('')}</nav>
    <div class="secciones">${Object.entries(CATEGORIAS).map(([k, n]) => {
      const it = S.menu.filter(m => m.cat === k);
      return it.length ? `<section id="cat-${k}"><h2>${n}</h2>${it.map(m => `<article class="${m.agotado ? 'agotado' : ''}"><div><h3>${esc(m.nombre)}</h3><i></i><span>${m.agotado ? 'Agotado hoy' : pesos(m.precio)}</span></div><p>${esc(m.desc)}</p></article>`).join('')}</section>` : '';
    }).join('')}</div>
    <p class="cierre"><a class="btn oscuro" href="#reservar">Reservar mesa</a></p>
  </div></section>`;
}

/* ---------- reservas ---------- */
let B = null, hecha = null;
const nuevaB = () => ({ pax: 2, fecha: proximoAbierto(ahora().dia), zona: 'interior', hora: null, modo: 'reserva', aviso: '' });

function vistaReservar() {
  if (hecha) return vistaConfirmacion();
  B ??= nuevaB();
  if (B.fecha < ahora().dia) B.fecha = proximoAbierto(ahora().dia);
  while (!franjas(B.fecha).some(t => !yaPaso(B.fecha, t))) B.fecha = proximoAbierto(sumaDias(B.fecha, 1));
  return `<section class="reserva ancho">
    <h1>Reserva tu mesa</h1>
    <div class="rejilla">
      <div>
        <div id="pasos">${pasos()}</div>
        <form id="datos" novalidate>
          <h2>Tus datos</h2>
          <div class="campos">
            <label>Nombre<input id="f-nombre" autocomplete="name" maxlength="60" aria-describedby="e-nombre"><small id="e-nombre"></small></label>
            <label>Teléfono a 10 dígitos<input id="f-tel" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="18" placeholder="33 1234 5678" aria-describedby="e-tel"><small id="e-tel"></small></label>
            <label>Ocasión<select id="f-ocasion">${OCASIONES.map(o => `<option>${o}</option>`).join('')}</select></label>
            <label>Notas para el equipo<textarea id="f-notas" rows="2" maxlength="200" placeholder="Alergias, silla para bebé, accesibilidad"></textarea></label>
          </div>
        </form>
      </div>
      <aside id="resumen" aria-live="polite">${resumenB()}</aside>
    </div>
  </section>`;
}
function pasos() {
  const hoy = ahora().dia, z = ZONAS[B.zona];
  const fr = franjas(B.fecha).filter(t => !yaPaso(B.fecha, t));
  const llenas = fr.filter(t => !cabe(B.fecha, B.zona, t, B.pax));
  const espera = B.modo === 'espera';
  const turnos = [['Comida', t => t < 1080], ['Cena', t => t >= 1080]];
  const otra = espera && B.hora ? Object.keys(ZONAS).filter(k => k !== B.zona && cabe(B.fecha, k, B.hora, B.pax)) : [];
  return `
  <fieldset><legend>¿Cuántas personas?</legend><div class="nums">${[...Array(12)].map((_, i) => `<button type="button" data-act="pax" data-v="${i + 1}" aria-pressed="${B.pax === i + 1}">${i + 1}</button>`).join('')}</div></fieldset>
  <fieldset><legend>¿Qué día?</legend><div class="dias">${[...Array(REGLAS.dias)].map((_, i) => {
    const d = sumaDias(hoy, i), f = aFecha(d), cerrado = !horarioDe(d), tarde = !cerrado && !franjas(d).some(t => !yaPaso(d, t));
    return `<button type="button" data-act="fecha" data-v="${d}" aria-pressed="${B.fecha === d}" ${cerrado || tarde ? 'disabled' : ''} aria-label="${fechaLarga(d)}${cerrado ? ', cerrado' : ''}"><span>${i ? DIAS[f.getDay()].slice(0, 3) : 'hoy'}</span><b>${f.getDate()}</b><span>${cerrado ? 'cerrado' : tarde ? 'terminó' : MESES[f.getMonth()].slice(0, 3)}</span></button>`;
  }).join('')}</div></fieldset>
  <fieldset><legend>¿En qué zona?</legend><div class="zonas">${Object.entries(ZONAS).map(([k, v]) => {
    const n = fr.filter(t => cabe(B.fecha, k, t, B.pax)).length;
    return `<button type="button" data-act="zona" data-v="${k}" aria-pressed="${B.zona === k}" ${B.pax > v.max ? 'disabled' : ''}><b>${v.nombre}</b><span>${B.pax > v.max ? v.nota : n ? `${n} ${n === 1 ? 'hora libre' : 'horas libres'}` : 'Sin lugar este día'}</span></button>`;
  }).join('')}</div></fieldset>
  <fieldset><legend>${espera ? '¿A qué hora te gustaría?' : '¿A qué hora?'}</legend>
    ${B.aviso ? `<p class="alerta">${B.aviso}</p>` : ''}
    ${espera ? `<p class="ayuda">Estas horas ya están llenas en ${z.nombre.toLowerCase()}. Elige una y te llamamos si se libera.</p>` : ''}
    ${turnos.map(([n, f]) => { const g = fr.filter(f); return g.length ? `<div class="turno"><h3>${n}</h3><div class="horas">${g.map(t => {
      const lleno = llenas.includes(t), q = libres(B.fecha, B.zona, t);
      return `<button type="button" data-act="hora" data-v="${t}" aria-pressed="${B.hora === t}" class="${lleno ? 'lleno' : ''}" ${lleno === espera ? '' : 'disabled'}><b>${hora(t)}</b><span>${lleno ? 'Lleno' : q < B.pax + 5 ? (q === 1 ? 'Queda 1' : `Quedan ${q}`) : 'Libre'}</span></button>`;
    }).join('')}</div></div>` : ''; }).join('')}
    ${otra.length ? `<p class="ayuda otra">A las ${hora(B.hora)} sí hay lugar en ${otra.map(k => `<button type="button" class="enlace" data-act="otra" data-v="${k}">${ZONAS[k].nombre.toLowerCase()}</button>`).join(' y ')}.</p>` : ''}
    ${espera ? '<button type="button" class="enlace" data-act="modo" data-v="reserva">Volver a las horas disponibles</button>'
      : llenas.length ? '<div class="fila lista-e"><span>¿Tu hora está llena?</span><button type="button" class="enlace" data-act="modo" data-v="espera">Anótate en la lista de espera</button></div>' : ''}
  </fieldset>`;
}
function resumenB() {
  const e = B.modo === 'espera';
  return `<h2>${e ? 'Lista de espera' : 'Tu reserva'}</h2>
  <dl><div><dt>Personas</dt><dd>${B.pax}</dd></div><div><dt>Fecha</dt><dd>${mayus(fechaLarga(B.fecha))}</dd></div><div><dt>Zona</dt><dd>${ZONAS[B.zona].nombre}</dd></div><div><dt>Hora</dt><dd>${B.hora ? hora(B.hora) : 'Elige una hora'}</dd></div></dl>
  <button class="btn" type="submit" form="datos" data-act="enviar">${e ? 'Anotarme en la lista' : 'Confirmar reserva'}</button>
  <p>${e ? 'Anotarte no garantiza mesa. Te llamamos en cuanto se libere un lugar.' : `Guardamos tu mesa ${REGLAS.tolerancia} minutos. La mesa es tuya por hora y media.`}</p>`;
}
function vistaConfirmacion() {
  const h = hecha, r = [...S.reservas, ...S.espera].find(x => x.folio === h.folio) || h, e = h.folio.startsWith('LE');
  const cancelada = r.estado === 'cancelada';
  const turno = e ? S.espera.filter(x => x.fecha === r.fecha && x.hora === r.hora && x.zona === r.zona).findIndex(x => x.folio === r.folio) + 1 : 0;
  return `<section class="confirma ancho"><div class="boleto ${cancelada ? 'nula' : ''}">
    <img class="olivo" src="img/olivo.svg" alt="">
    <h1>${cancelada ? 'Reserva cancelada' : e ? 'Estás en la lista' : `Te esperamos, ${esc(r.nombre.split(' ')[0])}`}</h1>
    <p>${cancelada ? 'Tu lugar ya quedó libre para alguien más.' : e ? `${turno ? `Eres el número ${turno} para esa hora. ` : ''}Te llamamos al ${esc(r.tel)} si se libera una mesa.` : 'Tu mesa está confirmada. Muestra este folio al llegar.'}</p>
    <div class="folio"><span>Folio</span><strong>${r.folio}</strong></div>
    <dl><div><dt>Fecha</dt><dd>${mayus(fechaLarga(r.fecha))}</dd></div><div><dt>Hora</dt><dd>${hora(r.hora)}</dd></div><div><dt>Personas</dt><dd>${r.pax}</dd></div><div><dt>Zona</dt><dd>${ZONAS[r.zona].nombre}</dd></div>${r.ocasion ? `<div><dt>Ocasión</dt><dd>${esc(r.ocasion)}</dd></div>` : ''}${r.notas ? `<div><dt>Notas</dt><dd>${esc(r.notas)}</dd></div>` : ''}</dl>
    <p class="dir">${RESTAURANTE.direccion}</p>
    <div class="fila">${cancelada || e ? '' : '<button class="btn oscuro" data-act="ics">Guardar en mi calendario</button>'}<button class="btn borde" data-act="otra-reserva">Hacer otra reserva</button></div>
    ${cancelada || e ? '' : '<button class="enlace" data-act="cancelar-mia">Cancelar esta reserva</button>'}
  </div></section>`;
}
function descargaIcs(r) {
  const base = aFecha(r.fecha), u = m => { const f = new Date(Date.UTC(base.getFullYear(), base.getMonth(), base.getDate(), 6, m)); return f.toISOString().replace(/[-:]|\.\d+/g, ''); }; // Guadalajara es UTC-6 todo el año
  const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Notable Labs//Tyrano//ES', 'BEGIN:VEVENT', `UID:${r.folio}@tyrano-demo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${u(r.hora)}`, `DTEND:${u(r.hora + REGLAS.duracion)}`, `SUMMARY:Mesa en Tyrano para ${r.pax}`, `LOCATION:${RESTAURANTE.direccion.replace(/,/g, '\\,')}`, `DESCRIPTION:Folio ${r.folio}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `tyrano-${r.folio}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
