import {Dropdown} from './Dropdown';
import {useState} from 'react';
import {Plus, Search, ArrowRight, Play, Eye, Copy, Trash2, Upload, Sprout, ListChecks, Leaf} from 'lucide-react';
import {validate, categories} from './model';
import type {Project} from './projects';
import {QuizWelcome, quizThemeStyle} from './Quiz';

type Props = {
  projects:Project[];
  onCreate:()=>void;
  onEdit:(project:Project)=>void;
  onView:(project:Project,play?:boolean)=>void;
  onDuplicate:(project:Project)=>void;
  onDelete:(project:Project)=>void;
  onImport:()=>void;
  onPublish:(project:Project)=>void;
  onUnpublish:(project:Project)=>void;
};
const normalized=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function Dashboard({projects,onCreate,onEdit,onView,onDuplicate,onDelete,onImport,onPublish,onUnpublish}:Props){
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('all');
  const [sort,setSort]=useState('recent');
  const prepared=projects.filter(p=>!validate(p.config).length).length;
  const filtered=projects.filter(p=>normalized(p.config.project+' '+p.config.brand).includes(normalized(query))&&(filter==='all'||(filter==='ready'?!validate(p.config).length:Boolean(validate(p.config).length))))
    .sort((a,b)=>sort==='name'?a.config.project.localeCompare(b.config.project,'es'):Date.parse(b.updatedAt)-Date.parse(a.updatedAt));
  return <main className="dashboard">
    <section className="dashboard-heading"><div><span className="eyebrow">HERBAQUIZ STUDIO</span><h1>Tus tests. <em>Tu forma de conectar.</em></h1><p>Crea una experiencia para cada idea. Vuelve cuando quieras a editarla o a probarla.</p></div><button className="button primary large" onClick={onCreate}><Plus size={18}/>Crear un test</button></section>
    <section className="dashboard-welcome"><span className="dashboard-welcome-icon"><Leaf size={25}/></span><div><h2>De tu catálogo a su próxima planta.</h2><p>Un recorrido guiado para elegir plantas, preparar preguntas y darle el estilo de tu marca.</p></div><span className="dashboard-totals">{projects.length} {projects.length===1?'test':'tests'}<i/>{prepared} {prepared===1?'listo':'listos'} para probar</span></section>
    <section className="dashboard-collection" aria-labelledby="my-tests-title">
      <div className="dashboard-tools"><h2 id="my-tests-title">Mis tests <span>{projects.length}</span></h2><div className="dashboard-filters"><div className="search-field"><Search size={16}/><input aria-label="Buscar mis tests" placeholder="Buscar un test…" value={query} onChange={e=>setQuery(e.target.value)}/></div><Dropdown aria-label="Estado del test" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos los estados</option><option value="ready">Listos para probar</option><option value="draft">En preparación</option></Dropdown><Dropdown aria-label="Ordenar tests" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Más recientes</option><option value="name">Nombre A–Z</option></Dropdown></div></div>
      <div className="project-grid">{filtered.map(project=>{
        const config=project.config;
        const ready=!validate(config).length;
        const published=Boolean(project.published);
        const stale=published&&JSON.stringify(project.published)!==JSON.stringify(config);
        return <article className="project-card" key={project.id}>
          <button type="button" className="project-cover" style={quizThemeStyle(config)} aria-label={'Ver '+config.project} onClick={()=>onView(project)}>
            <span className="project-welcome" aria-hidden="true"><QuizWelcome config={config} presentation/></span>
          </button>
          <div className="project-card-body"><div className="project-card-status"><span className={'project-status'+(ready?' ready':'')}>{ready?'Listo para probar':'En preparación'}</span><span className={'project-status'+(published?' ready':'')}>{published?stale?'Publicado con cambios':'Publicado':'Borrador'}</span><span>{new Date(project.updatedAt).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span></div><h3>{config.project||'Test sin nombre'}</h3><p>{config.category==='all'?'Test general de plantas':categories[config.category]}</p><div className="project-counts"><span><Sprout size={14}/>{config.selected.length} plantas</span><span><ListChecks size={14}/>{config.questions.length} preguntas</span></div><div className="project-actions"><button className="button" onClick={()=>onEdit(project)}>Editar test<ArrowRight size={14}/></button>{!published&&<button className="button" disabled={!ready} title={ready?'Publicar la versión actual en el catálogo':'Completa la configuración para publicar'} onClick={()=>onPublish(project)}>Publicar</button>}{published&&stale&&<button className="button" disabled={!ready} title={ready?'Sustituir la versión publicada por este borrador':'Completa la configuración para actualizar la publicación'} onClick={()=>onPublish(project)}>Actualizar publicación</button>}{published&&<button className="button" onClick={()=>onUnpublish(project)}>Retirar</button>}<div><button className="project-action" onClick={()=>onView(project)} title="Ver presentación" aria-label={'Ver presentación de '+config.project}><Eye size={16}/></button><button className="project-action" onClick={()=>onView(project,true)} disabled={!ready} title={ready?'Probar el test':'Completa la configuración para probar'} aria-label={'Probar '+config.project}><Play size={16}/></button><button className="project-action" onClick={()=>onDuplicate(project)} title="Duplicar test" aria-label={'Duplicar '+config.project}><Copy size={15}/></button><button className="project-action" onClick={()=>onDelete(project)} title="Eliminar test" aria-label={'Eliminar '+config.project}><Trash2 size={15}/></button></div></div></div>
        </article>;
      })}
      <button className="project-new" onClick={onCreate}><span><Plus size={25}/></span><strong>Una idea nueva empieza aquí.</strong><small>Crea otro test, paso a paso.</small><span className="text-button">Crear un test<ArrowRight size={14}/></span></button>
      </div>
      {!filtered.length&&projects.length>0&&<div className="dashboard-no-results"><Search size={23}/><p>No hay tests con esos filtros.</p><button className="text-button" onClick={()=>{setQuery('');setFilter('all');}}>Mostrar todos</button></div>}
    </section>
    <footer className="dashboard-footer"><span>Tus tests se conservan en este navegador.</span><button className="text-button" onClick={onImport}><Upload size={14}/>Importar una configuración</button></footer>
  </main>;
}
