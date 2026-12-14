export const tools = {
  sign: ['Señalética', 'Identifica secciones y orienta las visitas.', 'sign'],
  plant: ['Cartel de planta', 'Muestra cuidados, presentación y precio.', 'plant'],
  promo: ['Promoción o aviso', 'Prepara una oferta, una novedad o un horario.', 'tag'],
  workshop: ['Taller', 'Anuncia una actividad o añade su inscripción.', 'calendar'],
  reviews: ['Reseñas de Google', 'Invita a opinar con el QR de tu centro.', 'chat'],
  quiz: ['HerbaQuiz', 'Lleva a tus clientes al quiz de plantas.', 'qr']
};
export const sections = [
  ['interior', 'Plantas de interior', 'houseplant', 'section-interior.jpg'],
  ['exterior', 'Plantas de exterior', 'sun', 'section-outdoor.jpg'],
  ['macetas', 'Macetas y jardineras', 'pot', 'section-pots.jpg'],
  ['huerto', 'Huerto', 'carrot', 'section-outdoor.jpg'],
  ['aromaticas', 'Aromáticas', 'sprig', 'section-outdoor.jpg'],
  ['sustratos', 'Sustratos y abonos', 'soil'],
  ['herramientas', 'Herramientas', 'tool'],
  ['riego', 'Riego', 'drop'],
  ['caja', 'Caja', 'register'],
  ['mascotas', 'Mascotas', 'paw'],
  ['entrada', 'Entrada', 'door'],
  ['recogida', 'Recogida de pedidos', 'box'],
  ['arboles', 'Árboles y arbustos', 'tree'],
  ['temporada', 'Plantas de temporada', 'sun'],
  ['cafe', 'Cafetería', 'coffee'],
  ['informacion', 'Información', 'info'],
  ['aseos', 'Aseos', 'person']
];
export const sectionById = Object.fromEntries(sections.map(item => [item[0],item]));
export const plants = [
  { id:'monstera', name:'Monstera', scientific:'Monstera deliciosa', light:'Luz indirecta abundante', water:'Riega cuando se seque la capa superior', photo:'plant-monstera.svg' },
  { id:'lavanda', name:'Lavanda', scientific:'Lavandula angustifolia', light:'Pleno sol', water:'Riego moderado y buen drenaje', photo:'plant-lavender.svg' },
  { id:'olivo', name:'Olivo', scientific:'Olea europaea', light:'Pleno sol', water:'Deja secar el sustrato entre riegos', photo:'plant-olive.svg' },
  { id:'helecho', name:'Helecho de Boston', scientific:'Nephrolepis exaltata', light:'Luz indirecta', water:'Mantén una humedad moderada', photo:'plant-fern.svg' }
];
export const formats = {
  '30 × 20 cm':[300,200], '60 × 30 cm':[600,300], '90 × 30 cm':[900,300], '1,2 × 0,4 m':[1200,400], '40 × 60 cm':[400,600],
  'A3 · vertical':[297,420], 'A3 · horizontal':[420,297],
  'A4 · vertical':[210,297], 'A4 · horizontal':[297,210],
  'A5 · vertical':[148,210], 'A5 · horizontal':[210,148],
  'A6 · vertical':[105,148], 'A6 · horizontal':[148,105], '90 × 60 mm':[90,60]
};
export const paperFormats = ['A4 · vertical','A4 · horizontal','A5 · vertical','A3 · vertical','A3 · horizontal','A5 · horizontal','A6 · vertical','A6 · horizontal','90 × 60 mm'];
export const digitalFormats = {
  'Publicación cuadrada':[1080,1080],
  'Publicación vertical':[1080,1350],
  'Historia':[1080,1920],
  'Pantalla horizontal':[1920,1080]
};
export const isDigital = d => Object.hasOwn(digitalFormats,d.size);
export const styles = {
  light:['Editorial','Marfil, título con serif y un detalle de marca.'],
  dark:['Alto contraste','Fondo de marca y letras de lectura rápida.'],
  stripe:['Banda de color','Un bloque de color identifica la familia de carteles.'],
  frame:['Marco','Filete fino y composición centrada.'],
  badge:['Sello','Pictograma dentro de una placa con el color del garden.']
};
export const coreStyles = ['light','dark','stripe'];
export const visualModes = {
  icons:['Iconos','Un símbolo de la sección en cada señal.'],
  mixed:['Foto e icono','Fotos de sección donde haya una disponible.'],
  type:['Solo texto','El nombre y las flechas llevan el peso.']
};
export const directions = {left:'Izquierda',right:'Derecha',up:'Recto',down:'Abajo'};
export const signSteps = ['Lugar','Tamaño','Secciones','Recursos','Estilo','Propuestas','Revisión'];
export const defaultBrand = {name:'Garden Ejemplo', center:'Centro principal', color:'#243924', logo:''};

export function fresh(type, style = 'light') {
  return {
    id:crypto.randomUUID(), type, step:0, style, favorite:'', disfavored:[], selected:[], custom:[], arrows:[], place:'Interior', distance:'Cerca', visual:'icons', iconStyle:'regular', round:0,
    size:type==='sign'?'30 × 20 cm':type==='plant'?'A5 · vertical':'A4 · vertical',
    width:30,height:20, unit:'cm', manual:false, variant:type==='workshop'?'announce':type==='promo'?'offer':'',
    name:type==='reviews'?'¿Cómo ha sido tu visita?':type==='quiz'?'Encuentra tu próxima planta':'',
    scientific:'', light:'', water:'', price:'', presentation:'', plantId:'', image:'', sectionImages:{},
    message:type==='reviews'?'Comparte tu experiencia con nosotros.':'', start:'', end:'', date:'', time:'', venue:'', url:'', confirmed:false, focusPiece:0, excluded:[]
  };
}
export function dimensions(d) {
  if (d.type==='sign' && d.manual) {
    const factor=d.unit==='m'?1000:10;
    return [Number(d.width)*factor,Number(d.height)*factor];
  }
  return formats[d.size] || digitalFormats[d.size];
}
export function canSize(d) {
  const size=dimensions(d);
  return size?.every(n=>Number.isFinite(n)&&n>=100&&n<=3000) && Math.max(...size)/Math.min(...size)<=6;
}
export function pickSize(distance) {
  return distance==='Lejos'?'90 × 30 cm':distance==='Intermedia'?'60 × 30 cm':'30 × 20 cm';
}
export const isQR = d => ['reviews','quiz'].includes(d.type) || (d.type==='workshop' && d.variant==='register') || (d.type==='plant' && Boolean(d.url.trim()));
export function webURL(raw) {
  try {
    const url=new URL(raw.trim());
    return ['https:','http:'].includes(url.protocol)&&url.hostname.includes('.')&&!url.username&&!url.password?url.href:'';
  } catch { return ''; }
}
export function findSection(d,id) {
  return sectionById[id] || d.custom.find(s=>s[0]===id);
}
export function makePieces(d) {
  if (d.type!=='sign') return [{id:'material', name:d.name, image:d.image, symbol:tools[d.type][2]}];
  const base=d.selected.map(id=>{
    const [,name,symbol,photo]=findSection(d,id);
    return {id,name,symbol,image:d.visual==='mixed'?(d.sectionImages[id] || (photo?'assets/'+photo:'')):''};
  });
  return [...base, ...d.arrows.map(a=>{
    const section=base.find(p=>p.id===a.section);
    return section && {...section,id:a.id,dir:a.dir,where:a.where,image:''};
  }).filter(Boolean)];
}
export function proposals(d) {
  const stylesInOrder=Object.keys(styles);
  const favorite=stylesInOrder.includes(d.favorite)?d.favorite:'';
  const families=favorite?[favorite,...stylesInOrder.filter(key=>key!==favorite)]:stylesInOrder;
  const round=d.round%3;
  return [...families.map(style=>({style,variant:round})),{style:families[(round+1)%families.length],variant:(round+1)%3}];
}
export const paths = {
  sign:'M11 22V2 M3 5h15l3 3-3 3H3z M21 14H6l-3 3 3 3h15z',
  plant:'M11 21c2-5 3-11 0-17 M13 16c-6 0-9-3-10-7 5-1 9 2 10 7 M13 13c0-4 3-7 8-7-1 5-4 7-8 7',
  houseplant:'M3 20V9l9-7 9 7v11 M8 21h8l1-5H7z M12 16v-5m0 3c-3 0-4-1-4-3 3 0 4 1 4 3m0-1c0-2 2-3 4-3 0 2-1 3-4 3',
  leaf:'M3 20c4-5 8-9 14-13 M6 16C2 4 13 2 21 3c-1 12-6 17-13 14 M11 12l-1-4',
  sprig:'M4 21C9 17 13 11 19 3 M8 17C3 17 2 13 4 11c3 0 5 3 4 6 M11 14c3 1 6 0 7-3-3-1-5 0-7 3 M14 10c-4-1-5-4-4-6 3 1 5 3 4 6 M17 6c4 0 5-2 5-4-2 0-4 1-5 4',
  carrot:'M13 8c5 2 4 5 2 7L4 21l4-11c1-3 3-4 5-2 M14 8l3-6m0 7 5-3 M9 12l2 2',
  sun:'M4 18h16 M7 16a5 5 0 0 1 10 0 M12 3v3 M4 8l2 2m12 0 2-2 M3 21h18',
  pot:'M4 9h16v3H4z M6 12l2 8h8l2-8 M12 9V3 M12 6C9 6 7 4 7 3 M12 7c3 0 4-2 5-4',
  soil:'M7 3h10v3l3 4v11H4V10l3-4z M7 6h10m-9 9c2-3 6-3 8 0-2 3-6 3-8 0',
  register:'M4 14h16l2 7H2z M7 14V8h10v6 M9 11h6 M10 17h4 M9 4h7',
  tag:'M3 10l8-7h9v9l-8 9z M16 7h.05 M9 15l4-4',tool:'M11 3h3v7h-3z M9 10h7v3c0 4-1 7-4 8-3-1-4-4-4-8z',drop:'M12 3c2 4 6 7 6 12a6 6 0 0 1-12 0c0-5 4-8 6-12 M9 16c0 1 1 2 2 2',
  paw:'M7 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M21 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M6 18c0-2 4-5 6-5s6 3 6 5-2 3-6 2c-4 1-6 0-6-2z',
  door:'M5 21V4h14v17 M2 21h20 M14 13h.01',box:'M3 7l9-4 9 4v11l-9 4-9-4z M3 7l9 4 9-4 M12 11v11',
  tree:'m12 2-7 9h4l-5 7h16l-5-7h4z M12 18v4',coffee:'M4 7h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 8h3v2a4 4 0 0 1-3 4 M3 21h17',
  person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21a8 7 0 0 1 16 0',info:'M12 12v5 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  calendar:'M4 6h16v15H4z M8 3v5 M16 3v5 M4 10h16 M12 18v-5m0 3c-2 0-3-1-3-2m3 1c2 0 3-1 3-2',
  chat:'M5 4h14l2 3v9h-8l-5 4v-4H3V7z M8 10h.1 M12 10h.1 M16 10h.1',qr:'M3 4V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5 M7 7h3v3H7z M14 7h3v3h-3z M7 14h3v3H7z M14 14h3v3h-3z',
  plus:'M12 5v14 M5 12h14',right:'M4 12h16 M13 5l7 7-7 7',left:'M20 12H4 M11 5l-7 7 7 7',up:'M12 20V4 M5 11l7-7 7 7',down:'M12 4v16 M5 13l7 7 7-7',
  check:'m5 12 4 4L19 6', close:'m6 6 12 12 M18 6 6 18',menu:'M4 6h16 M4 12h16 M4 18h16', file:'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h8',
  folder:'M3 6h7l3 3h8v11H3z', image:'M3 4h18v16H3z M4 16l5-5 4 4 3-3 5 5 M15 8h.01',
  download:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5', search:'M15 15l5 5 M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  edit:'m3 17 13-13 4 4L7 21H3z M13 7l4 4', copy:'M8 8h12v13H8z M16 5V3H4v13h1'
};
