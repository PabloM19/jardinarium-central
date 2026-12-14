import { tools, paths, sections, plants, formats, paperFormats, digitalFormats, directions, signSteps, styles, coreStyles, visualModes, dimensions, findSection, makePieces, proposals, isDigital, isQR, webURL } from './data.js';
import { formatDate } from './poster.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key] || paths.file}"/></svg>`;
export const action = (label,key,value='',cls='',glyph='') => `<button type="button" class="${cls}" data-action="${key}" data-value="${esc(value)}">${glyph?icon(glyph):''}${esc(label)}</button>`;
const checked = value => value?' checked':'';
export const input = (label,key,value,type='text',extra='') => `<label class="field">${esc(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const select = (label,key,value,options) => `<label class="field">${esc(label)}<select name="${key}">${Object.entries(options).map(([v,n])=>`<option value="${esc(v)}"${v===value?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const textarea = (label,value,placeholder='') => `<label class="field">${label}<textarea name="message" rows="2" maxlength="160" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
const choices = (group,entries,value) => `<div class="choices" role="group" aria-label="${esc(group)}">${entries.map(([key,label,caption='',glyph=''])=>`<label class="choice"><input type="radio" name="${group}" value="${esc(key)}"${checked(key===value)}><span class="choice-visual">${glyph?icon(glyph):''}<b>${esc(label)}</b>${caption?`<small>${esc(caption)}</small>`:''}</span></label>`).join('')}</div>`;
const title = (heading,description='') => `<div class="page-title"><h1 id="page-title" tabindex="-1">${heading}</h1>${description?`<p>${description}</p>`:''}</div>`;
export const stage = (d,p,variant='',label=p.name) => `<div class="poster-stage ${variant}" data-poster="${esc(p.id)}" role="img" aria-label="${esc(label)}">${esc(p.name)}</div>`;
const menus = [
  ['create','Crear material','plus'], ['designs','Mis diseños','file'], ['packs','Packs y campañas','folder'],
  ['brand','Marca','leaf'], ['resources','Recursos','image'], ['exports','Exportaciones','download']
];
export function navigation(page,opened,brand) {
  return `<div class="sidebar-head"><span>Cartelería</span>${action('Cerrar menú','toggle-nav','','icon-button','close')}</div>
  <div class="garden"><span class="nav-glyph">${icon('plant')}</span><div><b>${esc(brand.name)}</b><small>${esc(brand.center)}</small></div></div>
  <nav>${menus.map(([id,label,glyph])=>`<button data-action="go" data-value="${id}"${page===id?' aria-current="page"':''}>${icon(glyph)}${label}</button>`).join('')}</nav>
  <div class="sidebar-end"><a href="flujo.html" target="_blank" rel="noopener">Mapa para desarrollo ↗</a><small>Prototipo local</small></div>`;
}
export function home(designs,draft) {
  const last=designs[0];
  const order=['plant','promo','sign','workshop','reviews','quiz'];
  const tokens={plant:'card-plants',promo:'card-promo',sign:'card-sign'};
  return `<div class="home">${title('¿Qué quieres preparar?', 'Crea carteles con la marca de tu garden. Puedes volver a ellos cuando lo necesites.')}
  ${draft?`<div class="resume"><span class="nav-glyph">${icon('edit')}</span><div><strong>Tienes un borrador</strong><small>${esc(tools[draft.type][0])}</small></div>${action('Continuar borrador','resume','','outline','right')}</div>`:''}
  <section class="task-grid" aria-label="Tipos de material">${order.map(key=>{
    const [label,caption,glyph]=tools[key];
    return `<button class="task-card ${tokens[key] || 'task-small'}" data-action="new" data-value="${key}">
      ${key==='sign'?'<div class="task-photo"></div>':''}
      ${key==='plant'?'<div class="task-design plant-design"><img src="assets/plant-monstera.svg" alt=""><b>Monstera</b><small>12,95 €</small></div>':''}
      ${key==='promo'?'<div class="task-design sale-design"><small>TEMPORADA</small><b>Especial<br>primavera</b></div>':''}
      <div class="task-caption"><span class="nav-glyph">${icon(glyph)}</span><div><h2>${label}</h2><p>${caption}</p></div><span class="task-arrow">${icon('right')}</span></div>
    </button>`;
  }).join('')}</section>
  ${last?`<section class="recent"><h2>Último diseño</h2><div class="list-row"><div><b>${esc(last.title)}</b><small>${esc(tools[last.type][0])} · ${new Date(last.updated).toLocaleDateString('es-ES')}</small></div>${action('Abrir diseño','open',last.id,'outline','right')}</div></section>`:''}</div>`;
}
function place(d) {
  return title('¿Dónde se verá la señalética?', 'Piensa en el lugar y en cómo se acercará la gente.') +
    '<h2 class="question">Ubicación</h2>'+choices('place',[['Interior','Dentro','Pasillos, caja o invernadero.','door'],['Exterior','Fuera','Patio, entrada o aparcamiento.','sun'],['Mixto','Dentro y fuera','Señales en ambos espacios.','sign']],d.place)+
    '<h2 class="question">¿Desde dónde se leerá?</h2>'+choices('distance',[['Cerca','De cerca','A menos de 2 m.'],['Intermedia','Desde el pasillo','Entre 2 y 5 m.'],['Lejos','Desde lejos','A más de 5 m.']],d.distance);
}
function size(d) {
  const opts=Object.entries(formats).slice(0,5);
  const [w,h]=dimensions(d);
  return title('¿Qué tamaño necesitas?', 'Compara las proporciones. Puedes ajustar las medidas si ya conoces el soporte.') +
  `<div class="size-grid">${opts.map(([key,[a,b]])=>`<label class="choice size-choice"><input type="radio" name="sizePreset" value="${key}"${checked(!d.manual&&key===d.size)}><span class="choice-visual"><span class="size-shape" style="--w:${Math.round(a/Math.max(a,b)*94)}%;--h:${Math.round(b/Math.max(a,b)*74)}px"></span><b>${key}</b></span></label>`).join('')}</div>
  <p class="size-note">${icon('sign')} ${Number.isFinite(w)&&Number.isFinite(h)&&w&&h?`${+(w/10).toFixed(2)} × ${+(h/10).toFixed(2)} cm`:'Indica el ancho y el alto'}</p>
  <details data-details="customSize"${d.manual?' open':''}><summary>Medidas personalizadas</summary><div class="field-grid measures">
  ${input('Ancho','width',d.width,'number','min="0" step="any"')}${input('Alto','height',d.height,'number','min="0" step="any"')}${select('Unidad','unit',d.unit,{cm:'Centímetros',m:'Metros'})}
  </div></details>`;
}
function sectionControls(d,ui) {
  const entries=[...sections.slice(0,ui.more?sections.length:9),...d.custom];
  return title('¿Qué secciones quieres señalizar?', 'Marca las que necesites. Prepararemos un cartel para identificar cada sección.') +
    `<div class="section-grid">${entries.map(([id,label,glyph])=>`<label class="section-tile"><input type="checkbox" name="section" value="${esc(id)}"${checked(d.selected.includes(id))}><span>${icon(glyph)}<b>${esc(label)}</b>${icon('check')}</span></label>`).join('')}</div>
    <div class="inline-actions">${action(ui.more?'Ver menos secciones':'Ver más secciones','more','','quiet')}${action('Añadir otra sección','custom','','quiet','plus')}${d.selected.length?`<span aria-live="polite">${d.selected.length} ${d.selected.length===1?'seleccionada':'seleccionadas'}</span>`:''}</div>
    ${ui.custom?`<form id="custom-form" class="inline-form">${input('Nombre de la nueva sección','customName','','text','maxlength="48" required')}<button class="outline">Añadir</button></form>`:''}
    <details data-details="advanced"${ui.advanced?' open':''}><summary>Avanzado · añadir flechas${d.arrows.length?` (${d.arrows.length})`:''}</summary>
    <p>Identificar una sección no necesita flecha. Añade solo las señales de dirección que vayas a colocar.</p>
    ${d.arrows.length?`<ul class="arrows-list">${d.arrows.map(a=>`<li>${icon(a.dir)} <span>${esc(findSection(d,a.section)[1])} · ${directions[a.dir]}${a.where?' · '+esc(a.where):''}</span> ${action('Quitar','arrow-remove',a.id,'quiet')}</li>`).join('')}</ul>`:''}
    ${d.selected.length?action('Añadir una flecha','arrow-open','','outline','plus'):'<p>Selecciona al menos una sección para añadirle una flecha.</p>'}
    </details>`;
}
function visual(d,assets) {
  const samples=[['section-interior.jpg','Plantas de interior'],['section-pots.jpg','Macetas y jardineras'],['section-outdoor.jpg','Exterior y huerto']];
  return title('¿Qué quieres ver en tus carteles?', 'Puedes usar iconos, fotos de secciones o solo texto.') +
  choices('visual',Object.entries(visualModes).map(([key,[label,desc]])=>[key,label,desc,{icons:'sign',mixed:'image',type:'file'}[key]]),d.visual) +
  `${d.visual!=='type'?'<h2 class="question">Estilo de todos los iconos</h2>'+choices('iconStyle',[['regular','Fino','','leaf'],['strong','Grueso','','leaf'],['medal','Con círculo','','leaf']],d.iconStyle):''}
  ${d.visual==='mixed'?`<h2 class="question">Fotos de secciones</h2><div class="sample-images">${samples.map(([src,label])=>`<figure><img src="assets/${src}" alt=""><figcaption>${label}</figcaption></figure>`).join('')}</div>
    <p class="subtle">Fotos de ejemplo. Las secciones sin foto usan su icono.</p>
    ${assets.length?`<details><summary>Usar una foto propia por sección</summary><div class="field-grid">${d.selected.map(id=>select(findSection(d,id)[1],`sectionImage:${id}`,d.sectionImages[id] || '',{'':'Usar ejemplo si está disponible',...Object.fromEntries(assets.map(a=>[a.src,a.name]))})).join('')}</div></details>`:''}`:''}
  <div class="data-source">${icon('plant')}<div><b>Base de plantas</b><small>Sus fichas e imágenes se usan al crear un cartel de planta. En este prototipo hay un catálogo de ejemplo.</small></div>${action('Ver recursos','go','resources','quiet','right')}</div>`;
}
function preference(d) {
  const piece=makePieces(d)[0];
  return title('¿Qué estilo te gusta más?', 'Si eliges uno, lo verás primero en las propuestas.')+
   `<div class="proposal-grid style-grid">${coreStyles.map(key=>{
      const [label,desc]=styles[key];
      return `<button class="proposal style-card" data-action="favorite" data-value="${key}" aria-label="${label}" aria-pressed="${d.favorite===key}">
      ${stage(d,{...piece,id:key},'compare')}
      <span class="proposal-info"><strong>${label}</strong><small>${desc}</small><span class="style-choose"><span class="radio-mark"></span>${d.favorite===key?'Preferido':'Elegir estilo'}</span></span></button>`;
    }).join('')}</div><div class="inline-actions"><button class="quiet" data-action="favorite" data-value="" aria-pressed="${!d.favorite}">${icon('check')} Sin preferencia</button></div>`;
}
function proposalPage(d) {
  const pieces=makePieces(d).slice(0,2);
  const round=d.round%3;
  return title('Elige un pack', 'Cada pack contiene todas tus secciones y las flechas que añadiste.')+
    `<div class="pack-toolbar"><span>6 propuestas · selección ${round+1} de 3</span>${action('Ver otras propuestas','regenerate','','outline','right')}</div>`+
    `<div class="proposal-grid">${proposals(d).map(({style,variant},i)=>`<article class="proposal">
      <div class="proposal-preview">${pieces.map((p,n)=>stage(d,{...p,id:`pack-${i}-${n}`},n===0?'pack-main':'pack-secondary')).join('')}</div>
      <div class="proposal-info">${i===0&&d.favorite?`<span class="pack-pick">Tu estilo preferido</span>`:''}<h2>${styles[style][0]}${variant===1?' · Alternativo':variant===2?' · Suave':''}</h2><p>${makePieces(d).length} ${makePieces(d).length===1?'cartel':'carteles'} · ${esc(d.size)}</p>
      ${action('Elegir este pack','pick',i,'outline','right')}</div></article>`).join('')}</div>
      `;
}
function materialFormats(d,ui) {
  const group=ui.formatGroup || (isDigital(d)?'digital':'paper');
  const available=group==='digital'?Object.keys(digitalFormats):paperFormats.filter(key=>key!=='90 × 60 mm'||d.type==='plant');
  const picks=ui.formatMore||group==='digital'?available:available.filter((key,i)=>i<3||key===d.size);
  return `<section class="format-section" aria-label="Formato">
    <div class="format-head"><h2>¿Dónde lo vas a usar?</h2>
    <div class="segmented" role="group" aria-label="Tipo de formato">
      <button type="button" aria-pressed="${group==='paper'}" data-action="format-group" data-value="paper">Papel</button>
      <button type="button" aria-pressed="${group==='digital'}" data-action="format-group" data-value="digital">Digital</button>
    </div></div>
    <div class="format-grid" role="group" aria-label="Tamaño">
      ${picks.map(key=>{
        const [w,h]=formats[key] || digitalFormats[key];
        const digital=group==='digital';
        const ww=Math.round(41*w/Math.max(w,h)),hh=Math.round(41*h/Math.max(w,h));
        return `<label class="choice format-choice"><input type="radio" name="size" value="${key}"${checked(key===d.size)}>
        <span class="choice-visual">
          <span class="format-art${digital?' phone':''}" style="--w:${ww}px;--h:${hh}px" aria-hidden="true"><i></i><i></i><i></i></span>
          <b>${key}</b><small>${digital?`${w} × ${h} px`:`${(w/10).toLocaleString('es-ES')} × ${(h/10).toLocaleString('es-ES')} cm`}</small>
        </span></label>`;
      }).join('')}
    </div>
    ${group==='paper'?action(ui.formatMore?'Ver menos tamaños':'Ver más tamaños','format-more','','quiet','plus'):'<p class="subtle">Tamaño exacto para descargar como PNG.</p>'}
  </section>`;
}
function campaignFields(d,ui) {
  const notice=d.variant==='notice';
  return `<div class="edit-group">
  ${choices('variant',[['offer','Promoción','','tag'],['notice','Horario o aviso','','calendar']],d.variant)}
  <div class="campaign-headline">${input('Título del cartel','name',d.name,'text','maxlength="65" required placeholder="Lavanda para tu terraza"')}</div>
  ${textarea(notice?'¿Qué quieres comunicar?':'Texto del cartel · opcional',d.message,notice?'El viernes cerramos a las 18 h.':'Ej. Maceta de 14 cm · precio por unidad')}
  ${notice?'':`<label class="field campaign-price">Precio · opcional 
    <span class="price-input"><input name="price" value="${esc(d.price)}" aria-label="Precio en euros" type="number" min="0" step="0.01" placeholder="0,00"><span aria-hidden="true">€</span></span></label>`}
  <details data-details="dates"${ui.dates||d.start||d.end?' open':''}><summary>Fechas · opcional</summary>
    <div class="field-grid">${input('Empieza el','start',d.start,'date')}${input('Termina el','end',d.end,'date')}</div>
    <p>Si dejas «Termina el» vacío, el cartel no muestra una fecha de fin.</p>
  </details>
  </div>`;
}
function material(d,ui,assets,brand) {
  let form='';
  if (d.type==='plant') {
    form=`<div class="source-panel"><div class="source-head">${icon('plant')}<div><b>Base de plantas</b><small>Catálogo de demostración. Cada ficha incluye nombre, imagen y cuidados de ejemplo.</small></div></div>
      ${input('Buscar por nombre común o científico','plantSearch',ui.query,'search','placeholder="Por ejemplo, Monstera"')}
      <div id="plant-results">${plantResults(ui.query,d.plantId)}</div></div>
      <div class="field-grid">${input('Nombre del cartel','name',d.name,'text','maxlength="65" required')}${input('Precio (€) · opcional','price',d.price,'number','min="0" step="0.01" placeholder="12,95"')}</div>
      <details data-details="plantExtra"${ui.plantExtra?' open':''}><summary>Cuidados y datos de venta</summary><div class="field-grid">
      ${input('Nombre científico','scientific',d.scientific,'text','maxlength="65"')}${input('Presentación o SKU','presentation',d.presentation,'text','maxlength="55"')}
      ${input('Luz','light',d.light,'text','maxlength="65"')}${input('Riego','water',d.water,'text','maxlength="95"')}</div>
      ${input('Enlace de la ficha · QR opcional','url',d.url,'url','maxlength="500"')}</details>`;
  } else if(d.type==='promo') {
    form=campaignFields(d,ui);
  } else {
    if(d.type==='workshop')form+=choices('variant',[['announce','Solo anunciar'],['register','Añadir inscripción con QR']],d.variant);
    form+=input('Título del cartel','name',d.name,'text','maxlength="65" required');
    if(d.type==='workshop') form+=`<div class="field-grid three">${input('Fecha','date',d.date,'date', 'required')}${input('Hora','time',d.time,'time','required')}${input('Lugar','venue',d.venue,'text','maxlength="65" required')}</div>`+textarea('Descripción · opcional',d.message);
    if(['reviews','quiz'].includes(d.type)) form+=textarea('Texto de invitación',d.message);
    if(isQR(d)) form+=input(d.type==='reviews'?'Enlace de reseñas del centro':d.type==='quiz'?'Enlace público del quiz':'Enlace público de inscripción','url',d.url,'url','required maxlength="500"');
  }
  const assetList={'':d.type==='promo'?'Ilustración botánica del diseño':'Sin imagen',...Object.fromEntries(assets.map(a=>[a.src,a.name]))};
  const sourcePlant=plants.find(p=>p.id===d.plantId);
  if (sourcePlant) assetList['assets/'+sourcePlant.photo]='Ilustración de la ficha de ejemplo';
  if(d.type==='promo') {
    Object.assign(assetList,{'assets/campaign-lavender.svg':'Ilustración de lavanda','assets/plant-olive.svg':'Ilustración de olivo','assets/section-outdoor.jpg':'Foto de exterior · ejemplo'});
    if(d.image==='assets/plant-lavender.svg')assetList[d.image]='Ilustración de lavanda anterior';
  }
  const compact=d.size==='90 × 60 mm';
  return title({plant:'¿Qué planta quieres mostrar?',promo:'¿Qué quieres anunciar?',workshop:'¿Qué taller vas a anunciar?',reviews:'Prepara un cartel para pedir reseñas',quiz:'Prepara el QR de HerbaQuiz'}[d.type])+
    `<div class="material-workspace">
    <form id="material-form">${form}
    ${materialFormats(d,ui)}
    ${compact?'<p class="subtle">El formato compacto prioriza nombre, presentación y precio.</p>':Object.keys(assetList).length>1?select('Imagen del cartel','image',d.image,assetList):''}
    </form>
    <aside class="live-panel" aria-label="Vista en directo">
      <header><h2>Así se verá</h2><span id="live-summary">${esc(brand.name)} · ${esc(d.size)}</span></header>
      ${stage(d,{id:'live',name:d.name||'Tu cartel'},'live-poster')}
      ${choices('singleStyle',coreStyles.map(key=>[key,styles[key][0]]),d.style)}
      ${d.type==='promo'&&d.variant==='offer'&&!d.name&&!d.message&&!d.price?action('Rellenar con un ejemplo','example','','quiet','file'):''}
    </aside>
    </div>`;
}
export function plantResults(query='',selected) {
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const results=plants.filter(p=>norm(p.name+' '+p.scientific).includes(norm(query.trim())));
  return results.length?`<div class="plant-results">${results.map(p=>`<button type="button" class="plant-card" data-action="plant" data-value="${p.id}" aria-pressed="${p.id===selected}"><img src="assets/${p.photo}" alt=""><span><b>${p.name}</b><small>${p.scientific}</small></span></button>`).join('')}</div>`:'<p>No hay resultados. Puedes escribir el nombre manualmente.</p>';
}
function review(d,brand,ui) {
  const pieces=makePieces(d);
  const p=pieces[d.focusPiece] || pieces[0];
  const target=isQR(d)?webURL(d.url):'';
  const digital=isDigital(d);
  const count=pieces.filter(p=>!d.excluded.includes(p.id)).length;
  return title(d.type==='sign'?'Revisa tus carteles':'Revisa tu cartel')+
  `<div class="review">
  <div class="review-visual">${stage(d,p,'review-poster',p.name+(p.dir?' · '+directions[p.dir]:''))}
  ${d.type==='sign'?`<div class="carousel">${action('Anterior','piece',-1,'quiet','left')} <span>${pieces.indexOf(p)+1} / ${pieces.length}</span> ${action('Siguiente','piece',1,'quiet','right')}</div>`:
    choices('singleStyle',coreStyles.map(key=>[key,styles[key][0]]),d.style)}</div>
  <div class="review-meta"><span class="kicker">${esc(brand.name)}</span><h2>${esc(p.name)}</h2>
  <p>${d.type==='sign'?dimensions(d).map(n=>+(n/10).toFixed(2)).join(' × ')+' cm':esc(d.size)}${p.dir?' · '+directions[p.dir]:''}${p.where?' · '+esc(p.where):''}</p>
  ${d.type==='promo'&&d.end?'<p>Vigencia hasta '+formatDate(d.end)+'</p>':''}
  ${d.type==='sign'?'<label class="field">Ir a un cartel<select name="focusPiece">'+pieces.map((item,i)=>`<option value="${i}"${item.id===p.id?' selected':''}>${esc(item.name)}${item.dir?' · '+directions[item.dir]:''}</option>`).join('')+'</select></label>':''}
  ${target?`<div class="qr-check"><a href="${esc(target)}" target="_blank" rel="noopener">Abrir enlace del QR ↗</a><small>${esc(new URL(target).hostname)}</small><label class="check-line"><input type="checkbox" name="confirmed"${checked(d.confirmed)}> He comprobado que es el enlace correcto.</label></div>`:''}
  ${d.type==='sign'&&pieces.length>1?`<details data-details="selection"${ui.selection?' open':''}><summary>Elegir qué descargar (${count} de ${pieces.length})</summary>${pieces.map(item=>`<label class="check-line"><input type="checkbox" name="includePiece" value="${esc(item.id)}"${checked(!d.excluded.includes(item.id))}> ${esc(item.name)}${item.dir?' · '+directions[item.dir]:''}</label>`).join('')}</details>`:''}
  ${d.type==='sign'?action('Cambiar secciones y flechas','jump',2,'quiet','edit'):action('Editar contenido','back','','quiet','edit')}
  <div class="output-actions">${digital?'':action(d.type==='sign'?'Descargar pack PDF':'Descargar PDF','export','pdf','primary','download')}
  ${action(d.type==='sign'?'PNG del cartel visible':'Descargar PNG','export','png',digital?'primary':'outline','image')}${action('Guardar en Mis diseños','save','','quiet','file')}</div>
  ${digital?'':`<details data-details="printing"${ui.printing?' open':''}><summary>Solicitar presupuesto de impresión</summary>
    ${input('Copias por cartel','printCopies',d.printCopies || 1,'number','min="1" step="1"')}
    <p>Descarga un borrador de correo para Pablo con el PDF adjunto.</p>
    ${action('Preparar correo','export','eml','outline','file')}
  </details>`}
  </div></div>`;
}
export function wizard(d,brand,ui,assets) {
  const labels=d.type==='sign'?signSteps:['Contenido','Revisión'];
  const last=d.step===labels.length-1;
  const screens=[()=>place(d),()=>size(d),()=>sectionControls(d,ui),()=>visual(d,assets),()=>preference(d),()=>proposalPage(d),()=>review(d,brand,ui)];
  const html=d.type==='sign'?screens[d.step]():last?review(d,brand,ui):material(d,ui,assets,brand);
  const nextLabel=d.type==='sign'?d.step===4?'Ver propuestas':'Continuar':'Ver mi cartel';
  return `<div class="wizard">
  <div class="journey-top"><div><span>${esc(tools[d.type][0])}</span><b>Paso ${d.step+1} de ${labels.length}</b></div>
  <ol aria-label="Pasos">${labels.map((label,i)=>`<li class="${i<=d.step?'reached':''}"${i===d.step?' aria-current="step"':''}>${i<d.step?action(label,'jump',i,'step-link'):`<span>${label}</span>`}</li>`).join('')}</ol></div>
  <div class="screen" data-step="${d.step}">${html}</div>
  <p id="issue" class="issue" role="alert" hidden tabindex="-1"></p>
  <div class="wizard-footer${!last?' wizard-footer-sticky':''}">${d.step?action('Atrás','back','','quiet','left'):action('Salir','go','create','quiet','left')}
  <span>El borrador se guarda en este navegador</span>
  ${last||d.type==='sign'&&d.step===5?'':action(nextLabel,'next','','primary','right')}</div></div>`;
}
export function listing(page,designs,drafts=[]) {
  const filtered=page==='packs'?designs.filter(d=>['sign','promo'].includes(d.type)):designs;
  const pending=page==='packs'?drafts.filter(d=>['sign','promo'].includes(d.type)):drafts;
  return title(page==='packs'?'Packs y campañas':'Mis diseños',page==='packs'?'Recupera tu señalética y reutiliza promociones sin volver a empezar.':'Abre un diseño guardado o duplica uno para hacer una variante.')+
    (pending.length?`<h2 class="question">Borradores</h2><div class="collection drafts">${pending.map(d=>`<div class="list-row"><span class="nav-glyph">${icon('edit')}</span><div><b>${esc(d.name || tools[d.type][0])}</b><small>${esc(tools[d.type][0])}</small></div>${action('Retomar','resume',d.id,'outline','right')}</div>`).join('')}</div>`:'')+
    (filtered.length?`<div class="collection">${filtered.map(d=>`<div class="list-row"><span class="nav-glyph">${icon(tools[d.type][2])}</span><div><b>${esc(d.title)}</b><small>${esc(tools[d.type][0])} · v${d.version} · ${new Date(d.updated).toLocaleDateString('es-ES')}${d.type==='promo'&&d.end&&d.end<new Date().toLocaleDateString('sv-SE')?' · Vigencia vencida':''}</small></div><div class="row-actions">${action('Abrir','open',d.id,'outline','right')}${action('Duplicar','duplicate',d.id,'quiet','copy')}</div></div>`).join('')}</div>`:
    `<div class="empty"><span class="nav-glyph">${icon('folder')}</span><h2>Aún no hay diseños aquí</h2><p>Los materiales guardados aparecerán en esta lista.</p>${action('Crear material','go','create','primary','plus')}</div>`);
}
export function brandPage(b) {
  return title('Marca', 'Se aplica a los materiales nuevos de este garden.')+
    `<form id="brand-form" class="plain-panel"><div class="field-grid">${input('Nombre del garden','name',b.name,'text','required maxlength="48"')}${input('Centro','center',b.center,'text','required maxlength="48"')}${input('Color de marca','color',b.color,'color')}</div>
    <label class="field">Logo propio · opcional<input name="logo" type="file" accept="image/png,image/jpeg,image/webp"></label>
    ${b.logo?`<img class="logo-preview" src="${esc(b.logo)}" alt="Logo actual">`:''}<div class="inline-actions"><button class="primary">Guardar marca</button>${b.logo?action('Quitar logo','remove-logo','','quiet'):''}</div></form>`;
}
export function resourcesPage(assets) {
  const samples=[['section-interior.jpg','Plantas de interior'],['section-pots.jpg','Macetas y jardineras'],['section-outdoor.jpg','Exterior y huerto']];
  return title('Recursos', 'Las imágenes propias se pueden elegir al preparar un cartel.')+
    `<div class="plain-panel"><div class="source-head">${icon('plant')}<div><h2>Base de plantas</h2><p>Catálogo de demostración · ${plants.length} fichas para probar el recorrido.</p></div>${action('Crear cartel de planta','new','plant','outline','right')}</div></div>
    <h2 class="question">Fotos de sección de ejemplo</h2><div class="sample-images">${samples.map(([src,label])=>`<figure><img src="assets/${src}" alt=""><figcaption>${label}</figcaption></figure>`).join('')}</div>
    <h2 class="question">Fotos propias</h2><form id="asset-form" class="plain-panel"><div class="field-grid">${input('Nombre','name','','text','maxlength="50" required')}${input('Procedencia','source','','text','maxlength="100" required')}<label class="field">Imagen<input name="file" type="file" accept="image/png,image/jpeg,image/webp" required></label></div><label class="check-line"><input type="checkbox" name="permission" required> Tengo permiso para usar esta imagen en carteles.</label><button class="primary">Guardar recurso</button></form>
    ${assets.length?`<div class="sample-images resources-own">${assets.map(a=>`<figure><img src="${esc(a.src)}" alt=""><figcaption>${esc(a.name)}<small>${esc(a.source)}</small></figcaption></figure>`).join('')}</div>`:''}`;
}
export function exportsPage(jobs) {
  return title('Exportaciones','Historial de los archivos descargados en este navegador.')+
    (jobs.length?`<div class="collection">${jobs.map(j=>`<div class="list-row"><span class="nav-glyph">${icon('download')}</span><div><b>${esc(j.file)}</b><small>${j.count} ${j.count===1?'cartel':'carteles'} · ${new Date(j.date).toLocaleString('es-ES')} · v${j.version}</small></div>${action('Abrir diseño','open',j.design,'outline','right')}</div>`).join('')}</div>`:'<div class="empty"><h2>Aún no has exportado carteles</h2><p>Las descargas PDF y PNG aparecerán aquí.</p></div>');
}
export function arrowDialog(d) {
  const options=Object.fromEntries(d.selected.map(id=>[id,findSection(d,id)[1]]));
  return `<div class="dialog-top"><h2 id="arrow-title">Añadir señal de dirección</h2>${action('Cerrar','dialog-close','','icon-button','close')}</div>
  <form id="arrow-form">
  ${select('¿Hacia qué sección?', 'section', d.selected[0], options)}
  <div class="arrow-options">${Object.entries(directions).map(([key,label])=>`<button class="outline" type="button" data-action="arrow-dir" data-value="${key}" aria-pressed="false">${icon(key)}${label}</button>`).join('')}</div>
  <div id="arrow-preview" class="arrow-placeholder">Elige una flecha para verla aquí.</div>
  ${input('¿Dónde irá? · opcional','where','','text','maxlength="55" placeholder="Por ejemplo, junto a la entrada"')}
  <div class="inline-actions">${action('Cancelar','dialog-close','','quiet')}<button id="arrow-submit" class="primary" disabled>Añadir señal</button></div>
  </form>`;
}
