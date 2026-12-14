import { tools, plants, styles, directions, formats, fresh, pickSize, canSize, findSection, makePieces, proposals, isDigital, isQR, webURL } from './data.js';
import { navigation, home, wizard, listing, brandPage, resourcesPage, exportsPage, arrowDialog, stage, plantResults, action, esc } from './views.js';
import { renderPoster } from './poster.js';
import { exportPDF, exportPNG, exportPrintEmail, slug } from './output.js';
import { readWorkspace, writeWorkspace, prepareImage } from './storage.js';

const $=(selector,root=document)=>root.querySelector(selector);
const main=$('#content'), dialog=$('#dialog');
let ws=readWorkspace();
const pages=['create','designs','packs','brand','resources','exports','wizard'];
let page='create';
let menu=innerWidth>=950;
let d=ws.draft;
let ui={};
let toastTimer;
let working=false;
let uiRevision=0;
let revision=0;

function showToast(message) {
  $('#toast').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{$('#toast').textContent='';},4400);
}
function report(message,focus=false) {
  const node=$('#issue') || $('.form-issue',dialog);
  if (!node) return showToast(message);
  node.textContent=message;
  node.hidden=false;
  if (focus) node.focus();
}
function persist(workspace=ws) {
  try {
    writeWorkspace(workspace);
    ws=workspace;
    return true;
  } catch {
    showToast('No se pudo guardar en este navegador. Comprueba el espacio disponible.');
    return false;
  }
}
function persistDraft() {
  return persist({...ws,draft:d,drafts:[d,...ws.drafts.filter(item=>item.id!==d.id)]});
}
function brand() { return d?.brandSnapshot || ws.brand; }
function headingFocus() { $('#page-title')?.focus({preventScroll:true}); }
function go(next,focus=true) {
  if(working || !pages.includes(next)) return;
  if(page==='wizard'&&next!=='wizard'&&d?.dirty) persistDraft();
  if(innerWidth<950) menu=false;
  if(dialog.open) dialog.close();
  page=next;
  render(focus);
  if(focus) window.scrollTo(0,0);
}
function setStep(step) {
  d.step=step;
  d.dirty=true;
  persistDraft();
  render(true);
  window.scrollTo(0,0);
}
function renderNav() {
  $('#top').innerHTML=`<div class="top-start">${action(menu?'Ocultar menú':'Mostrar menú','toggle-nav','','icon-button menu-button',menu?'close':'menu')}
  <img src="assets/green-digital.png" alt="Green Digital"><span class="top-divider"></span><strong>Cartelería</strong></div>
  <div class="top-end"><span>${esc(ws.brand.name)}</span><span class="top-label">Mi Garden</span></div>`;
  const aside=$('#sidebar');
  const toggle=$('#top .menu-button');
  toggle.setAttribute('aria-controls','sidebar');
  toggle.setAttribute('aria-expanded',String(menu));
  aside.hidden=!menu;
  aside.innerHTML=navigation(page,menu,ws.brand);
  document.body.classList.toggle('nav-open',menu);
}
function render(focus=false,restore='') {
  uiRevision++;
  renderNav();
  main.innerHTML=page==='wizard'?wizard(d,brand(),ui,ws.assets):
    page==='designs'||page==='packs'?listing(page,ws.designs,ws.drafts):
    page==='brand'?brandPage(ws.brand):
    page==='resources'?resourcesPage(ws.assets):
    page==='exports'?exportsPage(ws.jobs):home(ws.designs,ws.draft);
  main.classList.toggle('wizard-page',page==='wizard');
  if (page==='wizard') void paintMain();
  if(focus) headingFocus();
  if(restore) {
    const current=Array.from(main.querySelectorAll('button,input,select,summary')).find(el=>
      (el.dataset.action&&el.dataset.action+':'+el.dataset.value===restore) ||
      (el.name&&el.name+':'+el.value===restore) ||
      (el.tagName==='SUMMARY'&&'summary:'+el.parentElement.dataset.details===restore));
    current?.focus({preventScroll:true});
  }
}
async function paintMain() {
  const token=++revision;
  const show=el=>el.isConnected&&token===revision;
  const design={...d};
  const preset=brand();
  const items=makePieces(d);
  const recent=items[d.focusPiece] || items[0];
  const packChoices=proposals(d);
  const containers=main.querySelectorAll('[data-poster]');
  const responses=await Promise.allSettled(Array.from(containers,async el=>{
    const id=el.dataset.poster;
    let piece=recent, model={...design};
    if(Object.hasOwn(styles,id)) {
      piece=items[0];
      model.style=id;
      model.variantLayout=0;
    } else if(id.startsWith('pack-')) {
      const [,pack,index]=id.split('-');
      const p=packChoices[pack];
      piece=items[Number(index)];
      model={...model,style:p.style,variantLayout:p.variant};
    } else if (id==='live') {
      piece={...recent,name:d.name.trim()||({promo:'Tu título aquí',plant:'Nombre de la planta',workshop:'Nombre del taller'}[d.type] || 'Tu cartel')};
      const meta=$('#live-summary');
      if(meta)meta.textContent=preset.name+' · '+d.size;
    }
    try {
      const canvas=await renderPoster(model,piece,preset);
      if(show(el)) {
        el.classList.remove('render-error');
        if(id==='live')el.setAttribute('aria-label',piece.name);
        el.replaceChildren(canvas);
      }
    } catch (error) {
      if(show(el)) {
        el.textContent=error.message;
        el.classList.add('render-error');
      }
    }
  }));
  if(responses.some(r=>r.status==='rejected')) console.error('Error de previsualización');
}
function updated() {
  d.dirty=true;
  persistDraft();
  const issue=$('#issue');
  if(issue) issue.hidden=true;
}
function start(type) {
  if(!Object.hasOwn(tools,type)) return;
  if(ws.draft) {
    dialog.setAttribute('aria-labelledby','draft-dialog-title');
    dialog.innerHTML=`<div class="dialog-top"><h2 id="draft-dialog-title">Tienes un cartel a medias</h2>${action('Cerrar','dialog-close','','icon-button','close')}</div>
    <p class="draft-dialog-note"><strong>${esc(ws.draft.name||tools[ws.draft.type][0])}</strong> está en borradores. Puedes retomarlo o empezar otro y volver más tarde.</p>
    <div class="draft-dialog-actions">${action('Retomar borrador','resume',ws.draft.id,'primary','edit')}${action('Empezar otro cartel','new-anyway',type,'outline','plus')}</div>`;
    return dialog.showModal();
  }
  startFresh(type);
}
function startFresh(type) {
  if(dialog.open)dialog.close();
  d=fresh(type,ws.style);
  d.dirty=true;
  ui={};
  if(persistDraft()) go('wizard');
}
function open(id,duplicate=false) {
  const item=ws.designs.find(item=>item.id===id);
  if(!item) return;
  const draft=ws.drafts.find(value=>value.id===id);
  d=structuredClone(!duplicate&&draft?draft:item);
  if(duplicate) {
    d.id=crypto.randomUUID();
    d.version=0;
    d.copyName=true;
    d.confirmed=false;
    d.dirty=true;
    d.step=0;
    persistDraft();
  }
  ui={};
  go('wizard');
}
function resume(id) {
  const draft=id?ws.drafts.find(item=>item.id===id):ws.draft;
  if(!draft)return;
  d=structuredClone(draft);
  ui={};
  persistDraft();
  go('wizard');
}
function validate() {
  if(d.type==='sign') {
    if(d.step===1&&!canSize(d)) return 'Indica un ancho y un alto entre 10 y 300 cm. Un lado puede ser hasta seis veces más largo que el otro.';
    if(d.step===2&&!d.selected.length) return 'Elige al menos una sección para continuar.';
  } else {
    if(!d.name.trim()) return 'Escribe el nombre o título del cartel.';
    if(d.price.trim()&&(!Number.isFinite(Number(d.price))||Number(d.price)<0)) return 'Introduce un precio válido o deja ese campo vacío.';
    if(d.type==='promo'&&d.variant==='notice'&&!d.message.trim()) return 'Añade la información que quieres comunicar en el aviso.';
    if(d.type==='promo'&&d.start&&d.end&&d.end<d.start) return 'La fecha de fin tiene que ser igual o posterior al inicio.';
    if(d.type==='workshop'&&!(d.date&&d.time&&d.venue.trim())) return 'Indica fecha, hora y lugar del taller.';
    if(isQR(d)&&!webURL(d.url)) return 'Pega un enlace web válido para el QR.';
  }
  return '';
}
function next() {
  const error=validate();
  if(error) {report(error,true);return;}
  setStep(d.step+1);
}
function choosePreset(size) {
  const [width,height]=formats[size];
  const factor=d.unit==='m'?1000:10;
  Object.assign(d,{size,width:width/factor,height:height/factor,manual:false});
}
function snapshot(silent=false) {
  const p=makePieces(d);
  if(!p.length) return false;
  const prior=ws.designs.find(x=>x.id===d.id);
  if(!d.dirty&&prior) return true;
  const title=d.type==='sign'?`Señalética · ${p[0].name}${p.length>1?` y ${p.length-1} más`:''}`:d.name.trim();
  const row=structuredClone({...d,title:title+(d.copyName?' · copia':''),brandSnapshot:brand(),version:(prior?.version || 0)+1,updated:new Date().toISOString(),dirty:false});
  const drafts=ws.drafts.filter(item=>item.id!==row.id);
  if(!persist({...ws,style:d.style,draft:drafts[0]||null,drafts,designs:[row,...ws.designs.filter(x=>x.id!==row.id)]})) return false;
  d=structuredClone(row);
  if(!silent) showToast('Guardado en Mis diseños.');
  return true;
}
async function output(kind) {
  if(working) return;
  if(isDigital(d)&&kind!=='png')return report('Para un formato digital, descarga el PNG. Si lo vas a imprimir, elige un formato de papel.',true);
  const pieces=makePieces(d);
  const current=pieces[d.focusPiece] || pieces[0];
  const selected=kind==='png'?[current]:pieces.filter(p=>!d.excluded.includes(p.id));
  if(!selected.length) return report('Marca al menos un cartel para descargar.',true);
  if(kind==='eml'&&d.printCopies!==undefined&&(!Number.isInteger(Number(d.printCopies))||Number(d.printCopies)<1)) return report('Indica cuántas copias necesitas de cada cartel.',true);
  if(isQR(d)&&(!d.confirmed||!webURL(d.url))) return report('Comprueba el destino del QR y marca la confirmación.',true);
  if(d.type==='promo'&&d.end&&d.end<new Date().toLocaleDateString('sv-SE')) return report('Esta promoción ha vencido. Revisa sus fechas antes de descargar.',true);
  if(!snapshot(true)) return;
  const file=slug(kind==='png'?current.name:d.title)+'.'+kind;
  const controls=[...main.querySelectorAll('button,input,select'),...$('#sidebar').querySelectorAll('button'),...$('#top').querySelectorAll('button')];
  working=true;
  const disabled=controls.map(el=>el.disabled);
  controls.forEach(el=>{el.disabled=true;});
  main.setAttribute('aria-busy','true');
  try {
    showToast('Preparando la descarga…');
    const progress=(i,n)=>showToast(`Preparando cartel ${i} de ${n}…`);
    if(kind==='pdf') await exportPDF(d,selected,brand(),file,progress);
    else if(kind==='eml') await exportPrintEmail(d,selected,brand(),file,progress);
    else await exportPNG(d,current,brand(),file);
    if(persist({...ws,jobs:[{file,count:selected.length,design:d.id,version:d.version,date:new Date().toISOString()},...ws.jobs].slice(0,80)})) showToast('Archivo descargado y diseño guardado.');
  } catch(error) {
    report(error.message,true);
  } finally {
    working=false;
    main.removeAttribute('aria-busy');
    controls.forEach((el,i)=>{el.disabled=disabled[i];});
  }
}
async function paintArrow() {
  const el=$('#arrow-preview'), form=$('#arrow-form');
  const current=++uiRevision;
  if(!form || !ui.arrowDirection) return;
  const [,name,symbol]=findSection(d,form.elements.section.value);
  const piece={id:'preview',name,symbol,dir:ui.arrowDirection,image:''};
  const aria=name+' · '+directions[piece.dir];
  el.innerHTML=stage(d,piece,'arrow-poster',aria);
  el.classList.remove('arrow-placeholder');
  $('#arrow-submit').disabled=false;
  dialog.querySelectorAll('[data-action="arrow-dir"]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.value===piece.dir)));
  try {
    const canvas=await renderPoster({...d,style:'light'},piece,brand());
    if(current===uiRevision&&el.isConnected) $('[data-poster]',el)?.replaceChildren(canvas);
  } catch(error) {if(el.isConnected&&current===uiRevision) el.textContent=error.message;}
}
function toggleNav() {
  menu=!menu;
  renderNav();
  $('[data-action="toggle-nav"]',menu?$('#sidebar'):$('#top'))?.focus({preventScroll:true});
}

document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-action]');
  if(!button || working) return;
  const {action:key,value}=button.dataset;
  if(key==='toggle-nav') return toggleNav();
  if(key==='go') return go(value);
  if(key==='new') return start(value);
  if(key==='new-anyway') return startFresh(value);
  if(key==='resume') return resume(value);
  if(key==='dialog-close') return dialog.close();
  if(key==='open'||key==='duplicate') return open(value,key==='duplicate');
  if(key==='remove-logo') {
    if(persist({...ws,brand:{...ws.brand,logo:''}})) {render(true);showToast('Logo retirado.');}
    return;
  }
  if(page!=='wizard') return;
  const restore=key+':'+value;
  switch(key) {
    case 'next': return next();
    case 'back': return setStep(d.step-1);
    case 'jump': return setStep(Number(value));
    case 'more': ui.more=!ui.more; return render(false,restore);
    case 'custom': ui.custom=!ui.custom; render(false,restore); return ui.custom&&$('[name="customName"]')?.focus();
    case 'arrow-open':
      ui.arrowDirection='';
      dialog.setAttribute('aria-labelledby','arrow-title');
      dialog.innerHTML=arrowDialog(d);
      return dialog.showModal();
    case 'arrow-dir': ui.arrowDirection=value; return void paintArrow();
    case 'arrow-remove': d.arrows=d.arrows.filter(a=>a.id!==value); updated(); return render(false,'summary:advanced');
    case 'favorite':
      d.favorite=value;
      d.round=0;
      break;
    case 'regenerate': d.round++; updated(); return render(true);
    case 'format-group': ui.formatGroup=value; return render(false,restore);
    case 'format-more': ui.formatMore=!ui.formatMore; return render(false,restore);
    case 'example':
      Object.assign(d,{name:'Lavanda para tu terraza',price:'7.50',message:'Maceta de 14 cm · precio por unidad',image:'assets/campaign-lavender.svg'});
      break;
    case 'pick': {
      const option=proposals(d)[Number(value)];
      d.style=option.style;
      d.variantLayout=option.variant;
      d.focusPiece=0;
      return setStep(6);
    }
    case 'plant': {
      const plant=plants.find(item=>item.id===value);
      if(d.plantId&&d.plantId!==value) Object.assign(d,{price:'',presentation:'',url:'',confirmed:false});
      Object.assign(d,{plantId:value,name:plant.name,scientific:plant.scientific,light:plant.light,water:plant.water,image:'assets/'+plant.photo});
      break;
    }
    case 'piece': {
      const total=makePieces(d).length;
      d.focusPiece=(d.focusPiece+Number(value)+total)%total;
      return render(false,restore);
    }
    case 'save': return void snapshot();
    case 'export': return void output(value);
    default: return;
  }
  updated();
  render(false,restore);
});
document.addEventListener('toggle',e=>{
  const key=e.target.dataset?.details;
  if(key&&e.target.isConnected) ui[key]=e.target.open;
},true);
document.addEventListener('input',e=>{
  const input=e.target;
  const name=input.name;
  if(!name||page!=='wizard'||!(input instanceof HTMLInputElement||input instanceof HTMLTextAreaElement)||input.closest('dialog')) return;
  if(name==='plantSearch') {
    ui.query=input.value;
    $('#plant-results').innerHTML=plantResults(ui.query,d.plantId);
    return;
  }
  if(name==='printCopies') {
    d.printCopies=input.value;
    updated();
    return;
  }
  if(['text','textarea','url','date','time','number','search'].includes(input.type) && Object.hasOwn(d,name)) {
    d[name]=input.value;
    if(name==='url') d.confirmed=false;
    if(name==='width'||name==='height') {
      d.manual=true;
      main.querySelectorAll('[name="sizePreset"]').forEach(radio=>{radio.checked=false;});
      const [w,h]=name==='width'?[input.value,d.height]:[d.width,input.value];
      const factor=d.unit==='m'?100:1;
      $('.size-note').textContent=w&&h?`${+(Number(w)*factor).toFixed(2)} × ${+(Number(h)*factor).toFixed(2)} cm`:'Indica el ancho y el alto';
    }
    updated();
    if(d.type!=='sign'&&d.step===0)void paintMain();
  }
});
document.addEventListener('change',e=>{
  const input=e.target;
  const {name,value,checked}=input;
  if(dialog.contains(input)) {if(name==='section') void paintArrow();return;}
  if(page!=='wizard'||!name) return;
  switch(name) {
    case 'place': d.place=value; break;
    case 'distance':
      d.distance=value;
      if(!d.manual&&!d.fixedSize) choosePreset(pickSize(value));
      break;
    case 'sizePreset':
      choosePreset(value);
      d.fixedSize=true;
      break;
    case 'unit':
      if(d.unit!==value) {
        const rate=value==='m'?.01:100;
        if(d.width!=='')d.width=+(d.width*rate).toFixed(3);
        if(d.height!=='')d.height=+(d.height*rate).toFixed(3);
      }
      d.manual=true;
      d.unit=value;
      break;
    case 'section':
      if(checked) d.selected.push(value);
      else {
        d.selected=d.selected.filter(id=>id!==value);
        d.arrows=d.arrows.filter(a=>a.section!==value);
      }
      break;
    case 'includePiece':
      d.excluded=checked?d.excluded.filter(id=>id!==value):[...d.excluded,value];
      break;
    case 'confirmed':
      d.confirmed=checked;
      updated();
      return;
    case 'focusPiece':
      d.focusPiece=Number(value);
      return render(false,name+':'+value);
    case 'singleStyle': d.style=value; break;
    case 'variant':
      d.variant=value;
      d.confirmed=false;
      if(value==='notice') d.price='';
      break;
    case 'visual': case 'iconStyle': case 'size': case 'image': d[name]=value; break;
    default:
      if(name.startsWith('sectionImage:')) d.sectionImages[name.split(':')[1]]=value;
      else return;
  }
  updated();
  render(false,name+':'+value);
});
document.addEventListener('submit',async e=>{
  const form=e.target;
  e.preventDefault();
  const values=new FormData(form);
  if(form.id==='material-form') return next();
  if(form.id==='custom-form') {
    const value=String(values.get('customName')).trim();
    if(!value) return report('Escribe un nombre para la sección.',true);
    if([...d.selected,...d.custom.map(s=>s[0])].some(id=>findSection(d,id)[1].toLowerCase()===value.toLowerCase())) return report('Ya tienes una sección con ese nombre.',true);
    const id=crypto.randomUUID();
    d.custom.push([id,value,'sign']);
    d.selected.push(id);
    ui.custom=false;
    updated();
    return render(false,'custom:');
  }
  if(form.id==='arrow-form') {
    const section=String(values.get('section'));
    if(!ui.arrowDirection||!d.selected.includes(section)) return;
    const where=String(values.get('where')).trim();
    if(d.arrows.some(a=>a.section===section&&a.dir===ui.arrowDirection&&a.where===where)) return showToast('Esa señal de dirección ya está añadida.');
    d.arrows.push({id:crypto.randomUUID(),section,dir:ui.arrowDirection,where});
    dialog.close();
    updated();
    return render(false,'summary:advanced');
  }
  const button=form.querySelector('button:not([type="button"])');
  if(working || button?.disabled) return;
  if(button)button.disabled=true;
  try {
    if(form.id==='brand-form') {
      const name=String(values.get('name')).trim(), center=String(values.get('center')).trim();
      if(!name||!center) throw Error('Introduce un nombre y un centro.');
      const file=values.get('logo');
      const logo=file.size?await prepareImage(file,340):ws.brand.logo;
      if(persist({...ws,brand:{name,center,color:String(values.get('color')),logo}})) {render(true);showToast('Marca guardada.');}
    }
    if(form.id==='asset-form') {
      const name=String(values.get('name')).trim(),source=String(values.get('source')).trim();
      if(!name||!source||!values.get('permission')) throw Error('Indica el nombre, la procedencia y el permiso.');
      const src=await prepareImage(values.get('file'),1050);
      if(persist({...ws,assets:[...ws.assets,{name,src,source}]})) {render(true);showToast('Imagen disponible en Recursos.');}
    }
  } catch(error) {showToast(error.message);}
  finally {if(button)button.disabled=false;}
});
render();
