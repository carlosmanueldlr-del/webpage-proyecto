/* Estado local y motor de reservas. Sin backend: se guarda en localStorage. */
const LLAVE = 'tyrano-demo-1';
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* ---------- fechas ---------- */
const dos = n => String(n).padStart(2, '0');
const aFecha = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const aIso = f => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
const sumaDias = (iso, n) => { const f = aFecha(iso); f.setDate(f.getDate() + n); return aIso(f); };
const horarioDe = iso => HORARIO[aFecha(iso).getDay()];
const hora = m => `${dos(Math.floor(m / 60) % 24)}:${dos(m % 60)}`;
const fechaLarga = iso => { const f = aFecha(iso); return `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`; };
const mayus = s => s[0].toUpperCase() + s.slice(1);

function relojReal() {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date())) p[x.type] = x.value;
  let dia = `${p.year}-${p.month}-${p.day}`, min = +p.hour * 60 + +p.minute;
  /* Pasada la medianoche seguimos en el servicio de ayer hasta el cierre. */
  const ayer = sumaDias(dia, -1), h = horarioDe(ayer);
  if (h && min + 1440 < h[1]) { dia = ayer; min += 1440; }
  return { dia, min };
}
/* "Servicio en vivo" fija el reloj en el viernes a las 20:15 para presentar a cualquier hora. */
function ahora() {
  const r = relojReal();
  if (!S.vivo) return r;
  return { dia: sumaDias(r.dia, (5 - aFecha(r.dia).getDay() + 7) % 7), min: 1215 };
}
const proximoAbierto = iso => { while (!horarioDe(iso)) iso = sumaDias(iso, 1); return iso; };

/* ---------- cupo ---------- */
let S = { dia: '', vivo: false, reservas: [], espera: [], menu: [] };
let indice = null;
const delDia = iso => {
  if (!indice) { indice = {}; for (const r of S.reservas) (indice[r.fecha] ??= []).push(r); }
  return indice[iso] || [];
};
const activa = r => r.estado !== 'cancelada' && r.estado !== 'noshow';
const franjas = iso => { const h = horarioDe(iso), a = []; if (h) for (let t = h[0]; t <= h[1] - REGLAS.ultima; t += REGLAS.paso) a.push(t); return a; };
const ocupados = (iso, t, zona) => delDia(iso).reduce((s, r) => s + (activa(r) && (!zona || r.zona === zona) && r.hora <= t && t < r.hora + REGLAS.duracion ? r.pax : 0), 0);
const cupoTotal = Object.values(ZONAS).reduce((s, z) => s + z.cupo, 0);

/* Lugares libres durante toda la estancia: manda la franja más llena. */
function libres(iso, zona, t) {
  let n = ZONAS[zona].cupo;
  for (let x = t; x < t + REGLAS.duracion; x += REGLAS.paso) n = Math.min(n, ZONAS[zona].cupo - ocupados(iso, x, zona));
  return Math.max(0, n);
}
const yaPaso = (iso, t) => { const a = ahora(); return iso < a.dia || (iso === a.dia && t < a.min + REGLAS.anticipacion); };
const cabe = (iso, zona, t, pax) => pax <= ZONAS[zona].max && franjas(iso).includes(t) && libres(iso, zona, t) >= pax;

function folio(prefijo = 'TYR') {
  const abc = 'ABCDEFGHJKMNPQRTUVWXYZ2346789';
  for (;;) {
    let f = prefijo + '-';
    for (let i = 0; i < 4; i++) f += abc[Math.floor(Math.random() * abc.length)];
    if (![...S.reservas, ...S.espera].some(r => r.folio === f)) return f;
  }
}

/* ---------- datos demo ---------- */
function azar(texto) {
  let a = 2166136261;
  for (const c of texto) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function demanda(dow, t, zona, distancia) {
  const comida = t >= 870 && t <= 960, cena = t >= 1200 && t <= 1290;
  let d = comida ? 0.5 : cena ? 0.85 : t > 1290 ? 0.4 : 0.25;
  if (dow === 5 || dow === 6) d = cena ? 1 : comida ? 0.6 : 0.45;
  if (dow === 0) d = comida ? 1 : 0.5;
  if (dow === 2 || dow === 3) d *= 0.75;
  if (distancia === 0 && zona === 'terraza' && cena) d = 1;
  if (zona === 'barra') d *= 0.6;
  return d * (distancia > 6 ? 0.45 : distancia > 2 ? 0.8 : 1);
}
/* Cruza nombres y apellidos para no repetir a nadie en el mismo día. */
const nombreDemo = n => NOMBRES[n % 40].replace(/ \S+$/, '') + ' ' + NOMBRES[(n * 3 + Math.floor(n / 40) * 11) % 40].split(' ').pop();
function estadoDemo(r, reloj) {
  const paso = r.fecha < reloj.dia || (r.fecha === reloj.dia && r.hora <= reloj.min - 5);
  if (r.extra) return 'cancelada';
  if (paso && r.fecha === reloj.dia && r.hora > reloj.min - 50 && r.r > 0.82) return 'confirmada'; // unas pocas vienen tarde
  if (paso) return r.r < 0.06 ? 'noshow' : 'llego';
  return r.r > 0.8 ? 'pendiente' : 'confirmada';
}
function siembra() {
  const reloj = ahora(), propias = S.reservas.filter(r => !r.demo && r.fecha >= sumaDias(reloj.dia, -7));
  S.reservas = propias; S.espera = S.espera.filter(e => !e.demo && e.fecha >= reloj.dia); S.dia = reloj.dia; indice = null;
  for (let d = -10; d <= REGLAS.dias; d++) {
    const fecha = sumaDias(reloj.dia, d), rnd = azar(fecha), dow = aFecha(fecha).getDay(), animo = 0.85 + rnd() * 0.3;
    let n = Math.floor(rnd() * NOMBRES.length);
    const nueva = (hora, zona, pax, extra) => {
      const r = { demo: 1, folio: folio(), fecha, hora, zona, pax, nombre: nombreDemo(n++), tel: `33 5550 ${dos(Math.floor(rnd() * 90) + 10)}${dos(Math.floor(rnd() * 90) + 10)}`,
        ocasion: rnd() < 0.22 ? OCASIONES[1 + Math.floor(rnd() * 5)] : '', notas: rnd() < 0.18 ? NOTAS[Math.floor(rnd() * NOTAS.length)] : '', r: rnd(), extra };
      r.estado = estadoDemo(r, reloj);
      S.reservas.push(r); (indice ??= {}); (indice[fecha] ??= []).push(r);
    };
    delDia(fecha);
    for (const t of franjas(fecha)) for (const zona in ZONAS) {
      const pide = demanda(dow, t, zona, d);
      const meta = Math.round(ZONAS[zona].cupo * (pide === 1 ? 1 : Math.min(0.95, pide * animo * (0.7 + rnd() * 0.6))));
      let llegan = Math.ceil(ZONAS[zona].cupo * 0.42); // nadie sienta el salón entero en una sola franja
      for (let i = 0; i < 12; i++) {
        const falta = Math.min(meta - ocupados(fecha, t, zona), libres(fecha, zona, t), llegan);
        if (falta < 2) break;
        const p = [2, 2, 2, 3, 4, 4, 5, 6][Math.floor(rnd() * 8)];
        const pax = Math.min(p, ZONAS[zona].max, falta);
        const final = falta - pax === 1 && pax < ZONAS[zona].max ? pax + 1 : pax;
        llegan -= final; nueva(t, zona, final);
      }
      if (rnd() < 0.05) nueva(t, zona, 2, 1);
    }
  }
  /* Lista de espera solo en horas que de verdad están llenas. */
  for (let d = 0, puestos = 0; d < 7 && puestos < 5; d++) {
    const fecha = sumaDias(reloj.dia, d), rnd = azar('espera' + fecha);
    const llenas = franjas(fecha).filter(t => !yaPaso(fecha, t)).flatMap(t => ['interior', 'terraza'].filter(z => libres(fecha, z, t) < 2).map(z => [t, z]));
    for (let i = 0; i < 3 && llenas.length; i++, puestos++) {
      const [t, zona] = llenas.splice(Math.floor(rnd() * llenas.length), 1)[0];
      S.espera.push({ demo: 1, folio: folio('LE'), fecha, hora: t, zona, pax: [2, 2, 4][i], nombre: ['Bruno Escandón', 'Inés Mercado', 'Gabriel Nuño', 'Teresa Alatorre', 'Julián Franco', 'Marcela Íñigo', 'Hugo Becerra'][puestos % 7], tel: `33 5550 ${1000 + Math.floor(rnd() * 9000)}`, ocasion: '', notas: '' });
    }
  }
  if (!S.menu.length) S.menu = MENU_DEMO.map((m, i) => ({ id: 'm' + i, cat: m[0], nombre: m[1], desc: m[2], precio: m[3], destacado: !!m[4], agotado: false }));
}
function guarda() { indice = null; try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin almacenamiento la demo sigue en memoria */ } }
function carga() {
  try { S = { ...S, ...JSON.parse(localStorage.getItem(LLAVE) || '{}') }; } catch { /* estado dañado: se vuelve a sembrar */ }
  indice = null;
  const reloj = ahora();
  if (S.dia !== reloj.dia || !S.menu.length) siembra();
  else for (const r of S.reservas) if (r.demo && !r.tocada) r.estado = estadoDemo(r, reloj);
  guarda();
}

/* ---------- acciones ---------- */
function creaReserva(d) {
  if (!cabe(d.fecha, d.zona, d.hora, d.pax)) return null;
  const r = { estado: 'confirmada', ocasion: '', notas: '', ...d, folio: folio() };
  S.reservas.push(r); guarda(); return r;
}
function creaEspera(d) { const e = { ...d, folio: folio('LE') }; S.espera.push(e); guarda(); return e; }
function cambiaEstado(f, estado) {
  const r = S.reservas.find(x => x.folio === f), antes = r.estado;
  /* Reactivar una cancelada solo si su lugar sigue libre. */
  if (!activa(r) && !['cancelada', 'noshow'].includes(estado) && !cabe(r.fecha, r.zona, r.hora, r.pax)) return null;
  r.estado = estado; r.tocada = 1; guarda(); return antes;
}
function asignaEspera(f) {
  const e = S.espera.find(x => x.folio === f);
  const { demo, folio: _, ...datos } = e;
  const r = creaReserva(datos);
  if (r) { S.espera = S.espera.filter(x => x !== e); guarda(); }
  return r;
}
function resumen(iso) {
  const rs = delDia(iso), vivas = rs.filter(activa), fr = franjas(iso);
  const pax = a => a.reduce((s, r) => s + r.pax, 0);
  const porFranja = fr.map(t => ({ t, pax: ocupados(iso, t) }));
  return {
    reservas: vivas.length, comensales: pax(vivas), noshows: rs.filter(r => r.estado === 'noshow').length,
    sentados: pax(rs.filter(r => r.estado === 'llego')), pendientes: rs.filter(r => r.estado === 'pendiente').length,
    porFranja, ocupacion: fr.length ? Math.round(100 * porFranja.reduce((s, f) => s + f.pax, 0) / (cupoTotal * fr.length)) : 0,
  };
}
