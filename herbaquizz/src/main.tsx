import {Dropdown} from './Dropdown';
import {CoverEditor} from './CoverEditor';
import {ReviewSummary} from './ReviewSummary';
import {Modal} from './Modal';
import {PlantDetails} from './PlantDetails';
import React, {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Leaf, ArrowRight, ArrowLeft, Check, Plus, X, Search, Monitor, Smartphone, Eye, Download, Upload, ChevronDown, Trash2, Copy, MoveUp, MoveDown, FileText, Palette, ListChecks, Sprout, CheckCircle2, AlertCircle, ExternalLink, Flower2, Sun, Droplets, Play, QrCode} from 'lucide-react';
import {plants,byId,categories,criteria,palettes,coverPhoto,id,initialConfig,newQuestion,autoAssign,parseConfig,validate,type Config,type Plant,type Question,type Answer,type Theme,type Criterion} from './model';
import {Quiz,type PreviewTarget} from './Quiz';
import {QrPoster} from './QrPoster';
import {Dashboard} from './Dashboard';
import {readProjects,createProject,duplicateProject,findProject,projectsKey,publishSnapshot,retractSnapshot,type Project} from './projects';
import './style.css';
import './guided.css';
import './studio-redesign.css';

const nav=[{id:'test',label:'Tu test',icon:FileText},{id:'plants',label:'Plantas',icon:Sprout},{id:'questions',label:'Preguntas',icon:ListChecks},{id:'design',label:'Diseño',icon:Palette},{id:'review',label:'Revisar',icon:CheckCircle2}] as const;
type FlowStage=typeof nav[number]['id'];
type Stage=FlowStage|'poster';
type Mode='gallery'|'dashboard'|'studio'|'player'|'play'|'shared';
const isFlowStage=(value:string):value is FlowStage=>nav.some(item=>item.id===value);
function readHash(){
  const [head='',projectId='',stageId='']=location.hash.replace(/^#/,'').split('/').filter(Boolean);
  return {head,projectId,stageId};
}
function modeFromHash(head:string):Mode{
  if(head==='admin')return 'dashboard';
  if(head==='studio')return 'studio';
  if(head==='test')return 'player';
  if(head==='play')return 'play';
  if(head==='shared')return 'shared';
  return 'gallery';
}
function revealHerbaquizz(){
  const root=document.getElementById('bg-herbaquizz');
  if(!root)return;
  const siteHeader=document.querySelector('.bg-header');
  const rootTop=root.getBoundingClientRect().top+window.scrollY;
  let top=rootTop;
  if(siteHeader instanceof HTMLElement){
    const headerTop=siteHeader.getBoundingClientRect().top+window.scrollY;
    if(rootTop-(headerTop+siteHeader.offsetHeight)<180)top=headerTop;
  }
  window.scrollTo(0,Math.max(0,top));
  const heading=root.querySelector<HTMLElement>('h1, h2');
  if(!heading)return;
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
}
function VisitorGallery({projects}:{projects:Project[]}){
  const published=projects.filter(project=>project.published&&!validate(project.published).length);
  return <div className="hbq-visitor">
    <header className="hbq-visitor-header">
      <div><h1>Tests de plantas</h1><p>Responde unas preguntas sobre la luz, el riego y el lugar. Te proponemos plantas que encajan con tu espacio.</p></div>
      <a className="hbq-quiet" href="#/admin">Vista de administración</a>
    </header>
    {published.length?<div className={'hbq-test-grid'+(published.length===1?' is-single':'')}>{published.map(project=>{
      const config=project.published!;
      const cover=coverPhoto(config);
      return <article className="hbq-test-card" key={project.id}>
        <div className="hbq-test-cover">{cover?<img src={cover} alt="" style={{objectPosition:`center ${config.coverPosition??50}%`}}/>:null}</div>
        <div className="hbq-test-body">
          <h2>{config.title||config.project}</h2>
          <p>{config.description}</p>
          <a className="hbq-button" href={'#/play/'+project.id}>Empezar test</a>
        </div>
      </article>;
    })}</div>:<div className="hbq-test-body"><h2>Todavía no hay tests publicados.</h2><p>Cuando se publique un test, aparecerá aquí.</p></div>}
  </div>;
}
function VisitorPlayer({config,detail,collect,onPlant,onClose}:{config:Config;detail:Plant|null;collect:boolean;onPlant:(plant:Plant,collect?:boolean)=>void;onClose:()=>void}){
  return <div className="hbq-visitor hbq-play">
    <div className="hbq-play-bar"><a className="hbq-quiet" href="#/">Volver al catálogo</a></div>
    <Quiz config={config} onPlant={onPlant} startInQuestions onScreen={screen=>{if(screen==='welcome'||screen==='question')requestAnimationFrame(revealHerbaquizz);}}/>
    {detail&&<PlantDetails key={detail.id+String(collect)} plant={detail} theme={config.theme} initialCollect={collect} onClose={onClose}/>}
  </div>;
}
function SharedVisit({shareId}:{shareId:string}){
  const [phase,setPhase]=useState<'loading'|'ready'|'unavailable'>('loading');
  const [config,setConfig]=useState<Config|null>(null);
  const [detail,setDetail]=useState<Plant|null>(null);
  const [collectOnOpen,setCollectOnOpen]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    let active=true;
    setDetail(null);
    setConfig(null);
    if(!shareId){setPhase('unavailable');return ()=>{active=false;controller.abort();};}
    setPhase('loading');
    fetch('/api/herbaquizz/shares/'+encodeURIComponent(shareId),{signal:controller.signal,headers:{accept:'application/json'}})
      .then(async response=>{
        if(!response.ok)throw new Error('unavailable');
        const body=await response.json() as {config?:unknown};
        const parsed=parseConfig(body?.config);
        if(validate(parsed).length)throw new Error('unavailable');
        return parsed;
      })
      .then(parsed=>{if(!active)return;setConfig(parsed);setPhase('ready');})
      .catch((error:unknown)=>{
        if(!active)return;
        if(error instanceof DOMException&&error.name==='AbortError')return;
        if(error instanceof Error&&error.name==='AbortError')return;
        setPhase('unavailable');
      });
    return ()=>{active=false;controller.abort();};
  },[shareId]);
  useLayoutEffect(()=>{if(phase!=='loading')revealHerbaquizz();},[phase,shareId]);
  if(phase==='loading')return <div className="hbq-visitor hbq-shared" aria-busy="true"><header className="hbq-visitor-header"><div><h1>Cargando el test</h1><p role="status">Estamos abriendo el test compartido.</p></div></header></div>;
  if(phase!=='ready'||!config)return <div className="hbq-visitor hbq-shared"><header className="hbq-visitor-header"><div><h1>Este test ya no está disponible</h1><p>El enlace no muestra un test publicado.</p></div><a className="hbq-button" href="#/">Volver al catálogo</a></header></div>;
  return <VisitorPlayer config={config} detail={detail} collect={collectOnOpen} onPlant={(plant,collect=false)=>{setCollectOnOpen(collect);setDetail(plant);}} onClose={()=>setDetail(null)}/>;
}
const normal=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const IconButton=({label,children,onClick,disabled=false}:{label:string;children:ReactNode;onClick:()=>void;disabled?:boolean})=><button type="button" className="icon-button" aria-label={label} title={label} onClick={onClick} disabled={disabled}>{children}</button>;
function Field({label,children,note}:{label:string;children:ReactNode;note?:string}){return <label className="field"><span>{label}</span>{children}{note&&<small>{note}</small>}</label>;}
function App(){
  const [projects,setProjects]=useState<Project[]>(()=>readProjects(localStorage));
  const firstProject=findProject(projects,readHash().projectId)??projects[0];
  const [activeProject,setActiveProject]=useState(firstProject?.id??'');
  const [config,setConfig]=useState<Config>(()=>firstProject?.config??initialConfig());
  const opening=readHash();
  const [mode,setMode]=useState<Mode>(()=>modeFromHash(opening.head));
  const [playId,setPlayId]=useState(opening.head==='play'?opening.projectId:'');
  const [shareId,setShareId]=useState(opening.head==='shared'?opening.projectId:'');
  const initialStage=location.hash.split('/')[3];
  const [flowStage,setFlowStage]=useState<FlowStage>(isFlowStage(initialStage)?initialStage:'test');
  const [stage,setStage]=useState<Stage>(isFlowStage(initialStage)||initialStage==='poster'?initialStage:'test');
  const [device,setDevice]=useState<'desktop'|'mobile'>('desktop');
  const [target,setTarget]=useState<PreviewTarget>({screen:'welcome',index:0,revision:0});
  const [activeQuestion,setActiveQuestion]=useState(config.questions[0]?.id??'');
  const [plantQuery,setPlantQuery]=useState('');
  const [plantFilter,setPlantFilter]=useState('all');
  const [selectedOnly,setSelectedOnly]=useState(false);
  const [detail,setDetail]=useState<Plant|null>(null);
  const [collectOnOpen,setCollectOnOpen]=useState(false);
  const showPlant=(plant:Plant,collect=false)=>{setCollectOnOpen(collect);setDetail(plant);};
  const [assignment,setAssignment]=useState<{question:string;answer:string}|null>(null);
  const [questionModal,setQuestionModal]=useState(false);
  const [status,setStatus]=useState('Guardado en este navegador');
  const [notice,setNotice]=useState('');
  const [designTab,setDesignTab]=useState('brand');
  const [previewOpen,setPreviewOpen]=useState(false);
  const [deleteProject,setDeleteProject]=useState<Project|null>(null);
  const [plantLimit,setPlantLimit]=useState(24);
  const [playerStart,setPlayerStart]=useState(false);
  const importRef=useRef<HTMLInputElement>(null);
  const statusTimeout=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>{
    if(!activeProject)return;
    setProjects(previous=>{
      const project=previous.find(p=>p.id===activeProject);
      if(!project||project.config===config)return previous;
      return previous.map(p=>p.id===activeProject?{...p,config,updatedAt:new Date().toISOString()}:p);
    });
  },[config,activeProject]);
  useEffect(()=>{
    try{localStorage.setItem(projectsKey,JSON.stringify(projects));setStatus('Guardado en este navegador');}
    catch{setStatus('Cambios sin guardar');setNotice('El navegador no tiene espacio para guardar. Descarga tu configuración para conservarla.');}
  },[projects]);
  useEffect(()=>{
    const change=()=>{
      const route=readHash();
      if(route.head==='play'){setPlayId(route.projectId);setMode('play');return;}
      if(route.head==='shared'){setShareId(route.projectId);setMode('shared');return;}
      if(route.head!=='studio'&&route.head!=='test'){setMode(modeFromHash(route.head));return;}
      const project=findProject(projects,route.projectId)??projects.find(p=>p.id===activeProject);
      if(!project){setMode('dashboard');if(location.hash!=='#/admin')location.hash='/admin';return;}
      setActiveProject(project.id);setConfig(project.config);
      if(isFlowStage(route.stageId)){setFlowStage(route.stageId);setStage(route.stageId);}
      else if(route.stageId==='poster')setStage('poster');
      setMode(route.head==='test'?'player':'studio');
    };
    window.addEventListener('hashchange',change);
    return()=>window.removeEventListener('hashchange',change);
  },[projects,activeProject]);
  useEffect(()=>{setPlantLimit(24);},[plantQuery,plantFilter,selectedOnly]);
  useLayoutEffect(()=>{if(mode==='gallery'||mode==='play')revealHerbaquizz();},[mode,playId]);
  useEffect(()=>()=>{if(statusTimeout.current)clearTimeout(statusTimeout.current);},[]);
  const update=(patch:Partial<Config>)=>setConfig(old=>({...old,...patch}));
  const updateTheme=(patch:Partial<Theme>)=>setConfig(old=>({...old,theme:{...old.theme,...patch}}));
  const flash=(message:string)=>{setNotice(message);if(statusTimeout.current)clearTimeout(statusTimeout.current);statusTimeout.current=setTimeout(()=>setNotice(''),5500);};
  const openProject=(project:Project)=>{
    setActiveProject(project.id);setConfig(project.config);setActiveQuestion(project.config.questions[0]?.id??'');
    setFlowStage('test');setStage('test');setPlantQuery('');setPlantFilter('all');setSelectedOnly(false);setMode('studio');
    location.hash='/studio/'+project.id+'/test';window.scrollTo({top:0});
  };
  const createTest=()=>{
    const project=createProject();
    setProjects(previous=>[project,...previous]);
    openProject(project);
  };
  const dashboard=()=>{setMode('dashboard');location.hash='/admin';window.scrollTo({top:0});};
  const catalogue=()=>{setMode('gallery');location.hash='/';window.scrollTo({top:0});};
  const publishTest=(project:Project)=>{
    const source=project.id===activeProject?config:project.config;
    const problems=validate(source);
    if(problems.length){flash(problems[0]);if(project.id===activeProject)pickStage('review');return;}
    setProjects(previous=>previous.map(item=>item.id===project.id?publishSnapshot(item,source):item));
    flash('Test publicado. El catálogo muestra esta versión, aunque sigas editando el borrador.');
  };
  const unpublishTest=(project:Project)=>{
    setProjects(previous=>previous.map(item=>item.id===project.id?retractSnapshot(item):item));
    flash('Test retirado del catálogo. El borrador sigue guardado.');
  };
  const goStudio=()=>{location.hash='/studio/'+activeProject+'/'+stage;setMode('studio');window.scrollTo({top:0});};
  const viewProject=(project:Project,play=false)=>{
    setActiveProject(project.id);setConfig(project.config);setPlayerStart(play);setMode('player');
    location.hash='/test/'+project.id;window.scrollTo({top:0});
  };
  const setPreview=(screen:PreviewTarget['screen'],index=0)=>setTarget(t=>({screen,index,revision:t.revision+1}));
  const pickStage=(next:Stage)=>{
    setStage(next);
    if(next!=='poster')setFlowStage(next);
    location.hash='/studio/'+activeProject+'/'+next;window.scrollTo({top:0});
    if(next==='test'||next==='plants')setPreview('welcome');
    if(next==='questions')setPreview('question',Math.max(0,config.questions.findIndex(q=>q.id===activeQuestion)));
  };
  const errors=validate(config);
  const active=config.questions.find(q=>q.id===activeQuestion)??config.questions[0];
  const updateQuestion=(questionId:string,patch:Partial<Question>)=>setConfig(old=>({...old,questions:old.questions.map(q=>q.id===questionId?{...q,...patch}:q)}));
  const updateAnswer=(questionId:string,answerId:string,patch:Partial<Answer>)=>setConfig(old=>({...old,questions:old.questions.map(q=>q.id===questionId?{...q,answers:q.answers.map(a=>a.id===answerId?{...a,...patch}:a)}:q)}));
  const removePlant=(pid:string)=>setConfig(old=>({...old,selected:old.selected.filter(p=>p!==pid),questions:old.questions.map(q=>({...q,answers:q.answers.map(a=>({...a,plants:a.plants.filter(p=>p!==pid),excluded:a.excluded.filter(p=>p!==pid)}))}))}));
  const togglePlant=(pid:string)=>{if(config.selected.includes(pid))removePlant(pid);else update({selected:[...config.selected,pid]});};
  const addQuestion=(criterion:Criterion)=>{
    if(config.questions.length>=25){flash('Puedes crear hasta 25 preguntas.');return;}
    const q=autoAssign(newQuestion(criterion),config.selected);
    update({questions:[...config.questions,q]});setActiveQuestion(q.id);setQuestionModal(false);setPreview('question',config.questions.length);
  };
  const moveQuestion=(qid:string,offset:number)=>{const list=[...config.questions],index=list.findIndex(q=>q.id===qid);if(index+offset<0||index+offset>=list.length)return;[list[index],list[index+offset]]=[list[index+offset],list[index]];update({questions:list});setPreview('question',index+offset);};
  const removeQuestion=(qid:string)=>{
    const next=config.questions.filter(q=>q.id!==qid);update({questions:next});
    if(activeQuestion===qid)setActiveQuestion(next[0]?.id??'');setPreview('question',0);
  };
  const duplicateQuestion=(q:Question)=>{if(config.questions.length>=25)return;const copy={...structuredClone(q),id:id(),title:q.title+' · copia',answers:q.answers.map(a=>({...a,id:id()}))};update({questions:[...config.questions,copy]});setActiveQuestion(copy.id);setPreview('question',config.questions.length);};
  const exportConfig=()=>{
    const blob=new Blob([JSON.stringify(config,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download='herbaquiz-'+config.project.normalize('NFD').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.json';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);flash('Configuración descargada.');
  };
  const importConfig=async(file?:File)=>{
    if(!file)return;
    try{if(file.size>4_000_000)throw new Error('El archivo debe ocupar menos de 4 MB.');const loaded=parseConfig(JSON.parse(await file.text()));const project=createProject(loaded);setProjects(previous=>[project,...previous]);openProject(project);setPreview('welcome');flash('Test importado.');}
    catch(error){flash(error instanceof Error?error.message:'No se ha podido importar el archivo.');}
    if(importRef.current)importRef.current.value='';
  };
  const uploadImage=async(file:File|undefined,kind:'logo'|'cover')=>{
    if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2_000_000){flash('Elige un PNG, JPG o WebP de hasta 2 MB.');return;}
    try{
      const image=await createImageBitmap(file);const canvas=document.createElement('canvas');const ratio=Math.min(1,(kind==='logo'?480:1200)/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);image.close();update({[kind]:canvas.toDataURL('image/webp',kind==='logo'?.85:.78),...(kind==='cover'?{coverPosition:50}:{})});
    }catch{flash('No se ha podido leer la imagen.');}
  };
  const startPlayer=()=>{if(errors.length){pickStage('review');flash('Revisa los campos pendientes antes de probar el test.');return;}setPlayerStart(true);location.hash='/test/'+activeProject;setMode('player');window.scrollTo({top:0});};
  const filtered=plants.filter(p=>(plantFilter==='all'||p.category===plantFilter)&&(!selectedOnly||config.selected.includes(p.id))&&normal(p.name+' '+p.scientific+' '+p.family).includes(normal(plantQuery)));
  const projectInput=<input aria-label="Nombre del proyecto" className="project-input" value={config.project} maxLength={100} onChange={e=>update({project:e.target.value})}/>;

  const stepIndex=nav.findIndex(n=>n.id===stage);
  const continueWizard=()=>{
    let message='';
    if(stage==='test'&&(!config.project.trim()||!config.title.trim()||!config.startLabel.trim()))message='Completa el nombre, el título y el botón del test.';
    if(stage==='plants'&&!config.selected.length)message='Selecciona al menos una planta para continuar.';
    if(stage==='questions'){
      const questionErrors=validate(config).filter(error=>/pregunta|respuesta|Asigna/i.test(error));
      if(questionErrors.length)message=questionErrors[0];
    }
    if(stage==='design'&&!config.brand.trim())message='Escribe el nombre de tu marca para continuar.';
    if(message){flash(message);return;}
    if(stepIndex<nav.length-1)pickStage(nav[stepIndex+1].id);
  };

  const activeRecord=projects.find(project=>project.id===activeProject);
  if(mode==='gallery')return <VisitorGallery projects={projects}/>;
  if(mode==='shared')return <SharedVisit shareId={shareId}/>;
  if(mode==='play'){
    const snapshot=findProject(projects,playId)?.published??null;
    if(!snapshot||validate(snapshot).length)return <div className="hbq-visitor"><header className="hbq-visitor-header"><div><h1>Test no disponible</h1><p>Este test no está publicado.</p></div><a className="hbq-button" href="#/">Volver al catálogo</a></header></div>;
    return <VisitorPlayer config={snapshot} detail={detail} collect={collectOnOpen} onPlant={showPlant} onClose={()=>setDetail(null)}/>;
  }
  if(mode==='player')return <div className="player-page"><div className="player-toolbar"><button className="text-button" onClick={goStudio}><ArrowLeft size={16}/>Volver al editor</button><span>{config.project}</span><button className="text-button" onClick={dashboard}>Mis tests</button></div><div className="player-container"><Quiz config={config} onPlant={showPlant} startInQuestions={playerStart}/></div>{detail&&<PlantDetails key={detail.id+String(collectOnOpen)} plant={detail} theme={config.theme} initialCollect={collectOnOpen} onClose={()=>setDetail(null)}/>}</div>;

  return <div className={'studio-app mode-'+mode}>
    <header className="app-header"><a className="app-brand" href="#/admin" aria-label="HerbaQuiz Studio, inicio"><span className="brand-mark"><Leaf size={23}/></span><span className="brand-word">HerbaQuiz<small>Studio</small></span></a>
      {mode==='studio'&&<><div className="project-heading">{projectInput}<span className="save-state"><span className={status.startsWith('Guardado')?'save-dot':'save-dot warning'}/>{status}</span></div><div className="header-actions"><button className="text-button back-to-tests" onClick={dashboard}><ArrowLeft size={15}/>Mis tests</button><button className="button" onClick={()=>{setPreview('welcome');setPreviewOpen(true);}}><Eye size={15}/>Vista previa</button></div></>}
      {mode==='dashboard'&&<div className="header-actions"><span className="dashboard-nav-active">Mis tests</span><button className="text-button" onClick={catalogue}>Ver catálogo</button><button className="text-button" onClick={()=>importRef.current?.click()}><Upload size={15}/>Importar</button></div>}
    </header>
    <input ref={importRef} type="file" accept=".json,application/json" hidden onChange={e=>importConfig(e.target.files?.[0])}/>
    {notice&&<div className="notification" role="status"><span>{notice}</span><IconButton label="Cerrar aviso" onClick={()=>setNotice('')}><X size={15}/></IconButton></div>}

    {mode==='dashboard'?<Dashboard projects={projects} onCreate={createTest} onEdit={openProject} onView={viewProject}
      onDuplicate={project=>{const duplicate=duplicateProject(project);setProjects(previous=>[duplicate,...previous]);flash('Copia creada.');}}
      onDelete={setDeleteProject} onImport={()=>importRef.current?.click()} onPublish={publishTest} onUnpublish={unpublishTest}/>:
      <main className="guided-main">
        <nav className="wizard-steps" aria-label="Pasos para crear tu test">{nav.map(({id,label},i)=><button key={id} type="button" className={stage===id?'active':i<stepIndex?'visited':''} aria-current={stage===id?'step':undefined} onClick={()=>pickStage(id)}><span>{i<stepIndex?<Check size={13}/>:i+1}</span><strong>{label}</strong></button>)}<button type="button" className={'wizard-extra'+(stage==='poster'?' active':'')} aria-current={stage==='poster'?'true':undefined} onClick={()=>pickStage('poster')}><span><QrCode size={13} aria-hidden="true"/></span><strong>Cartel QR</strong></button></nav>
        <header className="guided-heading"><span className="eyebrow">{stage==='poster'?'OPCIONAL':`PASO ${stepIndex+1} DE ${nav.length}`}</span><h1>{stage==='poster'?'Un cartel para el test publicado.':stage==='test'?'¿Qué test quieres crear?':stage==='plants'?'Elige las plantas protagonistas.':stage==='questions'?'Conviértelo en una conversación.':stage==='design'?'Que se sienta muy tuyo.':'Tu test, de principio a fin.'}</h1><p>{stage==='poster'?'Prepara el QR con la versión que ya está en el catálogo. Este paso es opcional y no cambia la publicación.':stage==='test'?'Empieza por una idea. Dale nombre y elige qué descubrirán quienes hagan el test.':stage==='plants'?'Explora el directorio y selecciona las especies que podrán aparecer en los resultados.':stage==='questions'?'Prepara las preguntas y decide qué plantas encajan con cada respuesta.':stage==='design'?'Elige la presentación, añade tu marca y afina los detalles.':'Revisa la configuración y haz una prueba como si fueras tu próximo visitante.'}</p></header>
        <section className={'guided-card step-'+stage} aria-label="Configuración del test">
      <div className={'panel-body guided-body step-body-'+stage}>

      {stage==='test'&&<div className="setup-layout">
        <div className="setup-fields">
          <section className="setup-section"><div className="setup-section-heading"><FileText size={20}/><div><h2>La idea de tu test</h2><p>Un nombre para encontrarlo y un tema para empezar.</p></div></div>
            <Field label="Nombre del proyecto"><input value={config.project} maxLength={100} onChange={e=>update({project:e.target.value})}/></Field>
            <Field label="Categoría del test"><Dropdown aria-label="Categoría del test" value={config.category} onChange={e=>update({category:e.target.value})}>{Object.entries(categories).map(([key,name])=><option key={key} value={key}>{key==='all'?'Encuentra tu planta · General':name}</option>)}</Dropdown></Field>
            {config.category!=='all'&&<button className="text-button" onClick={()=>{const group=plants.filter(p=>p.category===config.category).map(p=>p.id);update({selected:[...new Set([...config.selected,...group])]});setPlantFilter(config.category);pickStage('plants');}}>Explorar plantas de esta categoría<ArrowRight size={15}/></button>}
          </section>
          <section className="setup-section"><div className="setup-section-heading"><Leaf size={20}/><div><h2>Una bienvenida que invite</h2><p>Esto es lo que leerá quien empiece tu test.</p></div></div>
            <Field label="Título de bienvenida"><textarea value={config.title} maxLength={250} rows={2} onChange={e=>update({title:e.target.value})}/></Field>
            <Field label="Texto de introducción"><textarea value={config.description} maxLength={1000} rows={3} onChange={e=>update({description:e.target.value})}/></Field>
            <Field label="Texto del botón"><input value={config.startLabel} maxLength={60} onChange={e=>update({startLabel:e.target.value})}/></Field>
          </section>
        </div>
        <CoverEditor config={config} onChange={update} onUpload={e=>{uploadImage(e.target.files?.[0],'cover');e.target.value='';}}/>
      </div>}
      {stage==='plants'&&<>
        <div className="picker-intro"><div><p>Pulsa una tarjeta para incluir o quitar esa planta del test.</p></div><span className="picker-total"><Sprout size={19}/>{config.selected.length} seleccionadas</span></div>
        {config.selected.length>0&&<div className="selected-plants-tray" aria-label="Plantas seleccionadas">{config.selected.slice(0,8).map(pid=>{const p=byId.get(pid);return p&&<button key={pid} type="button" aria-label={'Quitar '+p.name+' de la selección'} onClick={()=>removePlant(pid)}><img src={p.photos[0]} alt=""/><span>{p.name}</span><X size={13}/></button>;})}{config.selected.length>8&&<span>+{config.selected.length-8} más</span>}</div>}
        <div className="search-field"><Search size={17}/><input aria-label="Buscar plantas" placeholder="Nombre común o científico…" value={plantQuery} onChange={e=>setPlantQuery(e.target.value)}/>{plantQuery&&<IconButton label="Limpiar búsqueda de plantas" onClick={()=>setPlantQuery('')}><X size={14}/></IconButton>}</div>
        <Dropdown aria-label="Filtrar plantas por categoría" className="plant-category-dropdown" value={plantFilter} onChange={e=>setPlantFilter(e.target.value)}>{Object.entries(categories).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Dropdown>
        <div className="plant-list-tools"><label className="check-label"><input type="checkbox" checked={selectedOnly} onChange={e=>setSelectedOnly(e.target.checked)}/>Solo seleccionadas</label><button className="text-button" disabled={!filtered.slice(0,plantLimit).some(p=>!config.selected.includes(p.id))} onClick={()=>update({selected:[...new Set([...config.selected,...filtered.slice(0,plantLimit).map(p=>p.id)])]})}>Añadir visibles</button></div>
        <div className="selection-count"><span>Mostrando {Math.min(plantLimit,filtered.length)} de {filtered.length} plantas</span></div>
        <div className="plant-picker-list">{filtered.length?filtered.slice(0,plantLimit).map(p=><div className={'plant-picker-row'+(config.selected.includes(p.id)?' selected':'')} key={p.id}><label><input type="checkbox" checked={config.selected.includes(p.id)} onChange={()=>togglePlant(p.id)}/><div className="picker-photo"><img src={p.photos[0]} alt="" loading="lazy"/><span className="picker-selected-marker">{config.selected.includes(p.id)?<Check size={17}/>:<Plus size={17}/>}</span></div><span className="picker-plant-copy"><strong>{p.name}</strong><em>{p.scientific}</em><small>{categories[p.category]}</small></span></label><button className="picker-details-button" type="button" onClick={()=>showPlant(p)}>Ver ficha<Eye size={15}/></button></div>):<div className="small-empty"><Search size={24}/><p>No hay plantas con estos filtros.</p><button className="text-button" onClick={()=>{setPlantQuery('');setPlantFilter('all');setSelectedOnly(false);}}>Limpiar filtros</button></div>}</div>
        {filtered.length>plantLimit&&<button className="button full-width" onClick={()=>setPlantLimit(limit=>limit+24)}>Ver más plantas ({filtered.length-plantLimit})<ChevronDown size={15}/></button>}
        <p className="help">Las plantas nuevas se incorporan al catálogo del test. Asigna sus respuestas en el siguiente paso.</p>
      </>}
      {stage==='questions'&&<>
        <div className="question-list">{config.questions.map((q,i)=><button key={q.id} className={'question-select'+(active?.id===q.id?' active':'')} onClick={()=>{setActiveQuestion(q.id);setPreview('question',i);}}><span className="question-number">{i+1}</span><span><strong>{q.title||'Sin título'}</strong><small>{q.answers.length} respuestas · {criteria[q.criterion]}</small></span><ArrowRight size={14}/></button>)}</div>
        <button className="button dashed full-width" onClick={()=>setQuestionModal(true)} disabled={config.questions.length>=25}><Plus size={15}/>Añadir pregunta</button>
        {active&&<div className="guided-question-editor"><div className="field-divider"/><div className="question-edit-top"><span className="section-label">EDITAR PREGUNTA {config.questions.findIndex(q=>q.id===active.id)+1}</span><div><IconButton label="Subir pregunta" disabled={config.questions[0].id===active.id} onClick={()=>moveQuestion(active.id,-1)}><MoveUp size={14}/></IconButton><IconButton label="Bajar pregunta" disabled={config.questions.at(-1)?.id===active.id} onClick={()=>moveQuestion(active.id,1)}><MoveDown size={14}/></IconButton><IconButton label="Duplicar pregunta" disabled={config.questions.length>=25} onClick={()=>duplicateQuestion(active)}><Copy size={14}/></IconButton><IconButton label="Eliminar pregunta" onClick={()=>removeQuestion(active.id)}><Trash2 size={14}/></IconButton></div></div>
          <Field label="Pregunta"><textarea value={active.title} maxLength={500} rows={2} onChange={e=>updateQuestion(active.id,{title:e.target.value})}/></Field>
          <Field label="Ayuda o explicación"><textarea value={active.description} maxLength={2500} rows={2} placeholder="Un poco de contexto para elegir mejor." onChange={e=>updateQuestion(active.id,{description:e.target.value})}/></Field>
          <div className="two-fields"><Field label="Tipo de respuesta"><Dropdown aria-label="Tipo de respuesta" value={active.multiple?'multiple':'single'} onChange={e=>updateQuestion(active.id,{multiple:e.target.value==='multiple'})}><option value="single">Una opción</option><option value="multiple">Varias opciones</option></Dropdown></Field><Field label="Peso en el resultado"><Dropdown aria-label="Peso en el resultado" value={active.weight} onChange={e=>updateQuestion(active.id,{weight:Number(e.target.value)})}><option value="1">Normal · ×1</option><option value="2">Importante · ×2</option><option value="3">Prioritario · ×3</option></Dropdown></Field></div>
          <label className="check-label"><input type="checkbox" checked={active.required} onChange={e=>updateQuestion(active.id,{required:e.target.checked})}/>Respuesta obligatoria</label>
          <div className="field-divider"/><div className="section-title-row"><span className="section-label">RESPUESTAS</span>{active.criterion!=='custom'&&<button className="text-button" onClick={()=>{updateQuestion(active.id,autoAssign(active,config.selected));flash('Asignaciones propuestas con los datos del directorio. Revisa cada respuesta.');}}><SparklesIcon/>Proponer asignaciones</button>}</div>
          <div className="guided-answers">{active.answers.map((a,i)=><AnswerEditor key={a.id} answer={a} index={i} onChange={patch=>updateAnswer(active.id,a.id,patch)} onAssign={()=>setAssignment({question:active.id,answer:a.id})} onRemove={()=>updateQuestion(active.id,{answers:active.answers.filter(x=>x.id!==a.id)})} canRemove={active.answers.length>2}/>)}</div>
          <button className="button full-width" disabled={active.answers.length>=12} onClick={()=>updateQuestion(active.id,{answers:[...active.answers,{id:id(),title:'',description:'',plants:[],excluded:[],rule:''}]})}><Plus size={15}/>Añadir respuesta</button>
        </div>}
      </>}
      {stage==='design'&&<>
        <div className="inspector-tabs" role="group" aria-label="Personalización">{[['brand','Identidad'],['components','Formato'],['texts','Resultados']].map(([key,label])=><button key={key} aria-pressed={designTab===key} className={designTab===key?'active':''} onClick={()=>{setDesignTab(key);if(key==='texts')setPreview('results');}}>{label}</button>)}</div>
        {designTab==='brand'&&<>
          <Field label="Nombre de tu marca"><input value={config.brand} maxLength={100} onChange={e=>update({brand:e.target.value})}/></Field>
          <div className="logo-upload">{config.logo?<img src={config.logo} alt="Tu logotipo"/>:<span className="logo-placeholder"><Leaf size={25}/></span>}<div><label className="button upload-button"><Upload size={14}/>{config.logo?'Cambiar logo':'Subir logotipo'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{uploadImage(e.target.files?.[0],'logo');e.target.value='';}}/></label><small>PNG, JPG o WebP · Hasta 2 MB</small>{config.logo&&<button className="text-button" onClick={()=>update({logo:''})}>Quitar logotipo</button>}</div></div>
          <div className="field-divider"/><span className="section-label">PALETAS PARA EMPEZAR</span>
          <div className="palette-grid">{palettes.map(p=><button key={p.name} className={'palette-choice'+(config.theme.primary===p.primary?' active':'')} onClick={()=>updateTheme(p)}><span className="palette-colors">{[p.primary,p.accent,p.background].map((color,i)=><i key={i} style={{background:color}}/>)}</span><span>{p.name}</span>{config.theme.primary===p.primary&&<Check size={14}/>}</button>)}</div>
          <div className="color-grid">{(['primary','accent','background','text'] as const).map((key,i)=><label key={key} className="color-control"><span>{['Principal','Acento','Fondo','Texto'][i]}</span><span><input type="color" aria-label={['Color principal','Color de acento','Color de fondo','Color del texto'][i]} value={config.theme[key]} onChange={e=>updateTheme({[key]:e.target.value})}/><code>{config.theme[key].toUpperCase()}</code></span></label>)}</div>
          <Field label="Tipografía de los títulos"><Dropdown aria-label="Tipografía de los títulos" value={config.theme.font} onChange={e=>updateTheme({font:e.target.value as Theme['font']})}><option value="editorial">Editorial · DM Serif Display</option><option value="sans">Contemporánea · DM Sans</option></Dropdown></Field>
        </>}
        {designTab==='components'&&<>
          <span className="section-label">RECORRIDO DEL TEST</span><div className="format-options">{[['steps','Paso a paso','Una pregunta cada vez.'],['form','Todo a la vista','Todas las preguntas en una página.']].map(([key,label,text])=><button key={key} className={'format-option'+(config.theme.format===key?' active':'')} onClick={()=>{updateTheme({format:key as Theme['format']});setPreview('question',0);}}><span className={'format-illustration format-'+key}><i/><i/><i/></span><strong>{label}</strong><small>{text}</small></button>)}</div>
          <div className="field-divider"/><span className="section-label">PRESENTACIÓN DE RESPUESTAS</span>
          <div className="choice-row">{[['cards','Tarjetas'],['list','Lista'],['photo','Con imagen']].map(([key,label])=><button key={key} aria-pressed={config.theme.cards===key} className={config.theme.cards===key?'active':''} onClick={()=>{updateTheme({cards:key as Theme['cards']});setPreview('question',0);}}>{label}</button>)}</div>
          <p className="help">Las imágenes se toman de las plantas asignadas a cada respuesta.</p>
          <Field label="Esquinas de tarjetas y botones"><Dropdown aria-label="Esquinas de tarjetas y botones" value={config.theme.corners} onChange={e=>updateTheme({corners:e.target.value as Theme['corners']})}><option value="soft">Suaves</option><option value="round">Redondeadas</option><option value="square">Rectas</option></Dropdown></Field>
        </>}
        {designTab==='texts'&&<>
          <Field label="Título de resultados"><textarea value={config.resultTitle} maxLength={250} rows={2} onChange={e=>update({resultTitle:e.target.value})}/></Field>
          <Field label="Introducción de resultados"><textarea value={config.resultText} maxLength={1000} rows={4} onChange={e=>update({resultText:e.target.value})}/></Field>
          <Field label="Plantas recomendadas como máximo"><Dropdown aria-label="Plantas recomendadas como máximo" value={config.resultCount} onChange={e=>update({resultCount:Number(e.target.value)})}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} {n===1?'planta':'plantas'}</option>)}</Dropdown></Field>
          <p className="help">Las recomendaciones se calculan con las respuestas y asignaciones que hayas configurado. Haz el test para ver resultados.</p><button className="button full-width" onClick={startPlayer}><Play size={15}/>Probar el recorrido</button>
        </>}
      </>}
      {stage==='review'&&<>
        <ReviewSummary config={config} onEdit={pickStage}/>
        <div className={'review-status'+(errors.length?' pending':'')}><span className="review-icon">{errors.length?<AlertCircle size={25}/>:<CheckCircle2 size={25}/>}</span><h2>{errors.length?'Un último repaso.':'Tu test ya está preparado.'}</h2><p>{errors.length?'Completa estos detalles para que el test tenga un recorrido útil.':'Recórrelo como lo verá quien busque su próxima planta.'}</p></div>
        {errors.length?<ul className="review-errors">{errors.map((error,i)=><li key={i}>{error}</li>)}</ul>:null}
        <button className="button primary full-width" onClick={startPlayer} disabled={Boolean(errors.length)}><Play size={16}/>Probar mi test<ArrowRight size={16}/></button>
        {activeRecord&&<button className="button full-width" onClick={()=>publishTest(activeRecord)} disabled={Boolean(errors.length)}>{activeRecord.published?'Actualizar publicación':'Publicar en el catálogo'}</button>}
        {activeRecord?.published&&<button className="button full-width" onClick={()=>unpublishTest(activeRecord)}>Retirar del catálogo</button>}
        {activeRecord?.published&&<p className="help">La versión publicada queda fija. Los cambios del editor no se ven en el catálogo hasta que actualices la publicación.</p>}
        <div className="field-divider"/><span className="section-label">CONSERVA TU CONFIGURACIÓN</span><p className="help">Descarga las plantas, preguntas, asignaciones y el diseño en un archivo. Podrás volver a importarlo aquí.</p>
        <button className="button full-width" onClick={exportConfig}><Download size={16}/>Descargar configuración</button><button className="button full-width" onClick={()=>importRef.current?.click()}><Upload size={16}/>Importar configuración</button>
      </>}
      {stage==='poster'&&<>
        <p className="help">El cartel usa la versión publicada. Los cambios del borrador no aparecen aquí hasta que actualices la publicación.</p>
        <QrPoster projectId={activeProject} published={activeRecord?.published??null}/>
      </>}
      </div>
        </section>
        <footer className="wizard-footer">
          <button className="text-button" onClick={()=>stage==='poster'?pickStage(flowStage):stepIndex>0?pickStage(nav[stepIndex-1].id):dashboard()}><ArrowLeft size={16}/>{stage==='poster'?'Volver al paso':stepIndex>0?'Paso anterior':'Mis tests'}</button>
          <span>{status}</span>
          {stage==='review'||stage==='poster'?<button className="button primary" onClick={dashboard}>Guardar y volver a mis tests<Check size={16}/></button>:<button className="button primary" onClick={continueWizard}>Continuar<ArrowRight size={16}/></button>}
        </footer>
      </main>}
    {previewOpen&&<Modal title="Vista previa de tu test" onClose={()=>setPreviewOpen(false)} wide><div className="guided-preview-tools"><div className="screen-tabs">{[['welcome','Presentación'],['question','Preguntas'],['results','Resultados']].map(([key,label])=><button key={key} className={target.screen===key?'active':''} onClick={()=>setPreview(key as PreviewTarget['screen'],0)}>{label}</button>)}</div><div><IconButton label="Vista de escritorio" onClick={()=>setDevice('desktop')}><Monitor size={17}/></IconButton><IconButton label="Vista móvil" onClick={()=>setDevice('mobile')}><Smartphone size={17}/></IconButton></div></div><div className={'guided-preview device-'+device}><Quiz config={config} onPlant={showPlant} target={target}/></div></Modal>}
    {deleteProject&&<Modal title="¿Eliminar este test?" onClose={()=>setDeleteProject(null)}><div className="modal-body"><p>Se eliminará «{deleteProject.config.project}» de tus tests guardados en este navegador.</p><div className="modal-actions"><button className="button" onClick={()=>setDeleteProject(null)}>Conservar test</button><button className="button primary" onClick={()=>{setProjects(previous=>previous.filter(p=>p.id!==deleteProject.id));if(activeProject===deleteProject.id)setActiveProject('');setDeleteProject(null);flash('Test eliminado.');}}>Eliminar test</button></div></div></Modal>}
    {detail&&<PlantDetails key={detail.id+String(collectOnOpen)} plant={detail} theme={config.theme} initialCollect={collectOnOpen} onClose={()=>setDetail(null)}/>}
    {assignment&&<Assignments config={config} value={assignment} onSave={(plants,excluded)=>{updateAnswer(assignment.question,assignment.answer,{plants,excluded});setAssignment(null);}} onClose={()=>setAssignment(null)} onPlant={showPlant}/>}
    {questionModal&&<Modal title="¿Qué quieres preguntar?" onClose={()=>setQuestionModal(false)}><div className="modal-body"><p className="muted">Parte de un criterio del directorio o crea tu propia pregunta.</p><div className="question-templates">{(Object.entries(criteria) as [Criterion,string][]).map(([key,label])=><button key={key} onClick={()=>addQuestion(key)}><span className="template-icon">{key==='light'?<Sun size={20}/>:key==='watering'?<Droplets size={20}/>:key==='flowering'?<Flower2 size={20}/>:key==='location'?<Sprout size={20}/>:<Plus size={20}/>}</span><span><strong>{label}</strong><small>{key==='custom'?'Escribe las respuestas y asigna las plantas.':'Con respuestas y asignaciones iniciales editables.'}</small></span><ArrowRight size={17}/></button>)}</div></div></Modal>}

  </div>;
}
function SparklesIcon(){return <span aria-hidden="true">✧</span>;}
function AnswerEditor({answer,index,onChange,onAssign,onRemove,canRemove}:{answer:Answer;index:number;onChange:(patch:Partial<Answer>)=>void;onAssign:()=>void;onRemove:()=>void;canRemove:boolean}){
  return <div className="answer-editor"><div className="answer-editor-heading"><span>Respuesta {index+1}</span><IconButton label={'Eliminar respuesta '+(index+1)} disabled={!canRemove} onClick={onRemove}><X size={14}/></IconButton></div><Field label={'Texto de la respuesta '+(index+1)}><input value={answer.title} maxLength={500} onChange={e=>onChange({title:e.target.value})} placeholder="Escribe una opción…"/></Field><textarea aria-label={'Descripción de la respuesta '+(index+1)} className="answer-description" rows={2} maxLength={2500} value={answer.description} placeholder="Una explicación breve, si hace falta." onChange={e=>onChange({description:e.target.value})}/>
    <button className="answer-assignment" onClick={onAssign}><Sprout size={15}/><span>{answer.plants.length} afines{answer.excluded.length?' · '+answer.excluded.length+' excluidas':''}</span><span>Asignar<ArrowRight size={13}/></span></button>
  </div>;
}
function Assignments({config,value,onSave,onClose,onPlant}:{config:Config;value:{question:string;answer:string};onSave:(plants:string[],excluded:string[])=>void;onClose:()=>void;onPlant:(p:Plant)=>void}){
  const answer=config.questions.find(q=>q.id===value.question)!.answers.find(a=>a.id===value.answer)!;
  const [favoured,setFavoured]=useState(answer.plants);
  const [excluded,setExcluded]=useState(answer.excluded);
  const [query,setQuery]=useState('');
  const all=config.selected.map(id=>byId.get(id)).filter((p):p is Plant=>Boolean(p));
  const filtered=all.filter(p=>normal(p.name+' '+p.scientific).includes(normal(query)));
  const assign=(pid:string,type:'yes'|'no'|'none')=>{
    setFavoured(prev=>type==='yes'?[...new Set([...prev,pid])]:prev.filter(id=>id!==pid));
    setExcluded(prev=>type==='no'?[...new Set([...prev,pid])]:prev.filter(id=>id!==pid));
  };
  return <Modal title="Plantas para esta respuesta" onClose={onClose} wide><div className="assignment-intro"><span className="eyebrow">SI RESPONDE</span><h3>«{answer.title||'Respuesta sin título'}»</h3><p>Favorece las plantas que encajan. Las excluidas no aparecerán si se elige esta respuesta.</p></div><div className="assignment-search"><div className="search-field"><Search size={16}/><input aria-label="Buscar plantas para la respuesta" placeholder="Buscar entre las participantes…" value={query} onChange={e=>setQuery(e.target.value)}/></div><span>{favoured.length} afines · {excluded.length} excluidas</span></div><div className="assignment-list">{filtered.map(p=><div className="assignment-row" key={p.id}><button className="assignment-plant" onClick={()=>onPlant(p)}><img src={p.photos[0]} alt="" loading="lazy"/><span><strong>{p.name}</strong><em>{p.scientific}</em></span></button><div className="assignment-options" role="group" aria-label={'Asignación de '+p.name}>{[['yes','Favorecer'],['none','Neutral'],['no','Excluir']].map(([key,label])=>{const current=favoured.includes(p.id)?'yes':excluded.includes(p.id)?'no':'none';return <button key={key} className={current===key?'active '+key:''} aria-pressed={current===key} onClick={()=>assign(p.id,key as 'yes'|'none'|'no')}>{label}</button>;})}</div></div>)}
    {!filtered.length&&<div className="small-empty"><Sprout size={25}/><p>{all.length?'No hay plantas con ese nombre.':'Selecciona las plantas participantes antes de asignarlas.'}</p></div>}
    </div><div className="modal-footer"><button className="text-button" onClick={()=>{setFavoured(previous=>[...new Set([...previous,...filtered.map(p=>p.id)])]);setExcluded(prev=>prev.filter(id=>!filtered.some(p=>p.id===id)));}}>Favorecer visibles</button><button className="button primary" onClick={()=>onSave(favoured,excluded)}>Guardar asignación<Check size={16}/></button></div></Modal>;
}
const hbqMount=document.getElementById('bg-herbaquizz');
if(hbqMount)createRoot(hbqMount).render(<App/>);
