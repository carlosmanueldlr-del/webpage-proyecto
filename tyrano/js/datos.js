/* Configuración y datos demo. Todo lo que cambia de un restaurante a otro vive aquí. */
const RESTAURANTE = {
  nombre: 'Tyrano',
  direccion: 'Pedro Moreno 1212, Col. Americana, Guadalajara',
  tel: '33 2465 0844',
  telLink: '+523324650844',
  whatsapp: 'https://wa.me/523324650844',
  instagram: 'https://www.instagram.com/tyranomx/',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Tyrano+Pedro+Moreno+1212+Col.+Americana+Guadalajara',
};

/* Minutos desde medianoche. 1470 = 00:30 del día siguiente. Índice 0 = domingo. */
const HORARIO = [[840, 1140], null, [840, 1380], [840, 1380], [840, 1380], [840, 1470], [840, 1470]];

const REGLAS = {
  paso: 30,          // una franja cada 30 min
  duracion: 90,      // cada mesa se ocupa 90 min
  ultima: 60,        // última reserva, 60 min antes del cierre
  anticipacion: 30,  // mínimo para reservar hoy
  dias: 21,          // días visibles hacia adelante
  tolerancia: 15,    // a partir de aquí el panel marca retraso
};

const ZONAS = {
  interior: { nombre: 'Interior', cupo: 44, max: 12, nota: 'Mesas de 2 a 12' },
  terraza: { nombre: 'Terraza', cupo: 28, max: 8, nota: 'Hasta 8 personas' },
  barra: { nombre: 'Barra', cupo: 10, max: 4, nota: 'Hasta 4 personas' },
};

const OCASIONES = ['Ninguna en especial', 'Cumpleaños', 'Aniversario', 'Cita', 'Comida de trabajo', 'Reunión familiar'];

const ESTADOS = {
  pendiente: { nombre: 'Pendiente', icono: '○' },
  confirmada: { nombre: 'Confirmada', icono: '✓' },
  llego: { nombre: 'Llegó', icono: '●' },
  noshow: { nombre: 'No-show', icono: '✕' },
  cancelada: { nombre: 'Cancelada', icono: '–' },
};

const CATEGORIAS = { entradas: 'Entradas', pastas: 'Pastas', pizzas: 'Pizzas', principales: 'Principales', postres: 'Postres', bebidas: 'Bebidas' };

/* [categoría, nombre, descripción, precio, destacado] */
const MENU_DEMO = [
  ['entradas', 'Supplì mac & cheese', 'Tres piezas crujientes, rellenas de pasta y queso.', 215],
  ['entradas', 'Taco Tyrano', 'Dos piezas. La entrada que lleva el nombre de la casa.', 170],
  ['entradas', 'Ensalada de betabel', 'Betabel rostizado, queso de cabra, nuez y vinagreta de naranja.', 220],
  ['entradas', 'Caprese con pan tostado', 'Jitomates de temporada, mozzarella fresca y albahaca.', 265, 1],
  ['entradas', 'Carpaccio de res', 'Arúgula, alcaparras y parmesano en lascas.', 255],
  ['pastas', 'Spaghetti al pomodoro', 'Salsa de jitomate a fuego lento, albahaca y parmesano.', 235],
  ['pastas', 'Carbonara', 'Tonnarelli, guanciale, yema y pecorino romano.', 275, 1],
  ['pastas', 'Rigatoni a la vodka', 'Crema de jitomate, vodka y un toque de peperoncino.', 265],
  ['pastas', 'Tagliatelle al ragù', 'Ragù de res y cerdo cocido seis horas.', 295],
  ['pastas', 'Linguine con camarón', 'Camarón, ajo, vino blanco y limón amarillo.', 325],
  ['pizzas', 'Margherita', 'Jitomate, mozzarella fresca y albahaca.', 245, 1],
  ['pizzas', 'Pepperoni y miel picante', 'Mozzarella, pepperoni y miel con chile.', 285],
  ['pizzas', 'Prosciutto y arúgula', 'Prosciutto, arúgula y parmesano al salir del horno.', 315],
  ['pizzas', 'Funghi', 'Hongos salteados, mozzarella ahumada y tomillo.', 285],
  ['principales', 'Milanesa de ternera', 'Empanizada, con ensalada de arúgula y jitomate.', 425],
  ['principales', 'Pollo a la cacciatora', 'Jitomate, aceituna, romero y polenta cremosa.', 335],
  ['principales', 'Pescado al limón', 'Pesca del día, mantequilla, alcaparra y papa cambray.', 395],
  ['principales', 'Rib eye a la toscana', '400 g con romero, ajo y sal de mar.', 685],
  ['postres', 'Tiramisú', 'Mascarpone, espresso y cacao.', 165, 1],
  ['postres', 'Panna cotta', 'Vainilla y frutos rojos.', 145],
  ['postres', 'Cannoli de ricotta', 'Dos piezas, pistache y ralladura de naranja.', 155],
  ['bebidas', 'Negroni', 'Ginebra, Campari y vermut rosso.', 195],
  ['bebidas', 'Aperol spritz', 'Aperol, prosecco y agua mineral.', 185],
  ['bebidas', 'Vino de la casa', 'Copa de tinto o blanco.', 165],
  ['bebidas', 'Limonada de albahaca', 'Limón amarillo, albahaca y agua mineral.', 75],
  ['bebidas', 'Espresso', 'Sencillo o doble.', 55],
];

const NOMBRES = ['Mariana Orozco', 'Diego Navarro', 'Fernanda Ruvalcaba', 'Alejandro Íñiguez', 'Sofía Camarena', 'Luis Gallardo', 'Valeria Padilla', 'Rodrigo Aceves', 'Ximena Covarrubias', 'Andrés Villaseñor', 'Paola Barragán', 'Jorge Plascencia', 'Daniela Sahagún', 'Emilio Preciado', 'Regina Arreola', 'Héctor Zepeda', 'Natalia Dueñas', 'Iván Partida', 'Camila Ochoa', 'Ricardo Anguiano', 'Lucía Topete', 'Sebastián Cárdenas', 'Ana Paula Vidrio', 'Miguel Curiel', 'Renata Godínez', 'Óscar Lomelí', 'Karla Michel', 'Pablo Verduzco', 'Jimena Robles', 'Arturo Santana', 'Mónica Limón', 'Gerardo Tejeda', 'Isabel Montaño', 'Santiago Corona', 'Adriana Uribe', 'Tomás Rentería', 'Claudia Flores', 'Mauricio Hermosillo', 'Elena Vizcaíno', 'Raúl Casillas'];
const NOTAS = ['Alergia a la nuez', 'Mesa tranquila, por favor', 'Una silla para bebé', 'Llevamos pastel', 'Dos personas vegetarianas', 'Persona en silla de ruedas', 'Cerca de la ventana si se puede', 'Llegamos directo del trabajo'];

/* Fotos de Unsplash, solo de muestra: reemplazar por las del restaurante. Si una falta, se usa la ilustración o solo texto.
   La llave es el nombre del platillo. `salon` queda vacío a propósito hasta tener una foto real del lugar. */
const FOTOS = {
  hero: 'img/hero.jpg', heroAlt: 'Tagliatelle al ragù con parmesano rallado en un plato oscuro', salon: '',
  platos: { 'Caprese con pan tostado': 'img/caprese.jpg', 'Carbonara': 'img/carbonara.jpg', 'Margherita': 'img/margherita.jpg', 'Tiramisú': 'img/tiramisu.jpg' },
};
