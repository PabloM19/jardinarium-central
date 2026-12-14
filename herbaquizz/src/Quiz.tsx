import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {ArrowRight, ArrowLeft, Check, RotateCcw, Leaf, Sun, Droplets, Heart, Sparkles} from 'lucide-react';
import {byId, buttonText, coverPhoto, type Config, type Plant, type Selections} from './model';
import {berroaResults, type BerroaProduct} from './berroa-results';
import {formatProductPrice, productPhoto, QuizProduct} from './QuizProduct';

export type PreviewTarget={screen:'welcome'|'question'|'results';index:number;revision:number};
type Props={config:Config; onPlant:(plant:Plant, collect?:boolean)=>void; target?:PreviewTarget; onScreen?:(screen:string)=>void;startInQuestions?:boolean};

export function quizThemeStyle(config:Config):CSSProperties{
  const theme=config.theme;
  return {
    '--q-primary':theme.primary,'--q-primary-text':buttonText(theme.primary),'--q-accent':theme.accent,'--q-bg':theme.background,'--q-text':theme.text,
    '--q-radius':theme.corners==='square'?'3px':theme.corners==='round'?'24px':'12px',
    '--q-button-radius':theme.corners==='square'?'3px':theme.corners==='round'?'999px':'9px',
    '--q-heading':theme.font==='editorial'?'"DM Serif Display", Georgia, serif':'"DM Sans", Arial, sans-serif',
  } as CSSProperties;
}

export function QuizWelcome({config,onStart,presentation=false}:{config:Config;onStart?:()=>void;presentation?:boolean}){
  const cover=coverPhoto(config);
  const title=config.title||'Encuentra tu próxima planta.';
  const label=config.startLabel||'Empezar';
  const canStart=Boolean(config.questions.length&&config.selected.length);
  return <>
    <div className="quiz-brand">
      {config.logo?<img src={config.logo} alt=""/>:<span className="quiz-brand-mark" aria-hidden="true"><Leaf size={16}/></span>}
      <span>{config.brand}</span>
    </div>
    <div className="quiz-welcome">
      <div className="quiz-welcome-copy">
        {presentation?<p className="quiz-welcome-title">{title}</p>:<h1>{title}</h1>}
        <p>{config.description}</p>
        {presentation
          ?<span className="quiz-primary">{label}<ArrowRight size={17}/></span>
          :<button type="button" className="quiz-primary" onClick={onStart} disabled={!canStart}>{label}<ArrowRight size={17}/></button>}
        <span className="quiz-duration">{config.questions.length} preguntas · A tu ritmo</span>
      </div>
      <div className="quiz-welcome-visual">{cover
        ?<img src={cover} alt="" style={{objectPosition:`center ${config.coverPosition??50}%`}}/>
        :presentation?null:<div className="quiz-no-plant"><Leaf size={56}/><span>Selecciona una foto de portada</span></div>}
      </div>
    </div>
  </>;
}

export function Quiz({config,onPlant,target,onScreen,startInQuestions=false}:Props){
  const [screen,setScreen]=useState<'welcome'|'question'|'results'>(startInQuestions?'question':'welcome');
  const [index,setIndex]=useState(0);
  const [answers,setAnswers]=useState<Selections>({});
  const [formError,setFormError]=useState('');
  const [saved,setSaved]=useState<string[]>(()=>{try{const value=JSON.parse(localStorage.getItem('herbaquiz-favourites')||'[]');return Array.isArray(value)?value.filter((id:unknown)=>typeof id==='string'):[];}catch{return [];}});
  const [quick,setQuick]=useState<BerroaProduct|null>(null);
  const cartAfterClose=useRef(false);
  useEffect(()=>{
    if(quick||!cartAfterClose.current)return;
    cartAfterClose.current=false;
    const frame=requestAnimationFrame(()=>document.dispatchEvent(new Event('berroa:cart-open')));
    return ()=>cancelAnimationFrame(frame);
  },[quick]);
  useEffect(()=>{
    if(target){setScreen(target.screen);setIndex(Math.min(target.index,Math.max(0,config.questions.length-1)));}
  },[target]);
  useEffect(()=>{setIndex(value=>Math.min(value,Math.max(0,config.questions.length-1)));},[config.questions.length]);
  const theme=config.theme;
  const style=quizThemeStyle(config);
  const go=(next:typeof screen)=>{setScreen(next);onScreen?.(next);setFormError('');};
  const choose=(questionId:string, answerId:string,multiple:boolean)=>{
    setAnswers(previous=>{
      const selected=previous[questionId]||[];
      return {...previous,[questionId]:multiple?(selected.includes(answerId)?selected.filter(id=>id!==answerId):[...selected,answerId]):[answerId]};
    });
    setFormError('');
  };
  const start=()=>{setAnswers({});setIndex(0);go('question');};
  const finish=()=>{
    const missing=config.questions.findIndex(q=>q.required&&!(answers[q.id]||[]).some(id=>q.answers.some(a=>a.id===id)));
    if(missing>=0){setFormError('Responde a las preguntas obligatorias para ver tu selección.');setIndex(missing);return;}
    go('results');
  };
  const reset=()=>{setAnswers({});setIndex(0);go('welcome');};
  const renderQuestion=(q:Config['questions'][number],qIndex:number)=>{
    const chosen=(answers[q.id]||[]).filter(id=>q.answers.some(a=>a.id===id));
    return <section className="quiz-question" key={q.id} aria-labelledby={'quiz-question-'+q.id}>
      {theme.format==='form'&&<span className="quiz-step-small">Pregunta {qIndex+1}</span>}
      <h2 id={'quiz-question-'+q.id}>{q.title||'Tu pregunta'}</h2>
      {q.description&&<p className="quiz-description">{q.description}</p>}
      <p className="quiz-choice-hint">{q.multiple?'Puedes elegir varias opciones.':'Elige la opción que más se parece a ti.'}{!q.required&&' Opcional.'}</p>
      <div className={'quiz-answers quiz-answers--'+theme.cards} role="group" aria-labelledby={'quiz-question-'+q.id}>
        {q.answers.map((a,aIndex)=>{
          const photo=a.plants.map(id=>byId.get(id)).find(p=>p&&config.selected.includes(p.id));
          const Icon=q.criterion==='light'?Sun:q.criterion==='watering'?Droplets:Leaf;
          return <button type="button" key={a.id} className={'quiz-answer'+(chosen.includes(a.id)?' is-selected':'')} aria-pressed={chosen.includes(a.id)} onClick={()=>choose(q.id,a.id,q.multiple)}>
            {theme.cards==='photo'&&photo?<img className="quiz-answer-photo" src={photo.photos[0]} alt="" loading="lazy"/>:<span className="quiz-answer-icon"><Icon size={22}/></span>}
            <span className="quiz-answer-copy"><strong>{a.title||'Respuesta '+(aIndex+1)}</strong>{a.description&&<span>{a.description}</span>}</span>
            <span className={'quiz-choice-marker'+(q.multiple?' is-multiple':'')} aria-hidden="true">{chosen.includes(a.id)&&<Check size={14}/>}</span>
          </button>;
        })}
      </div>
    </section>;
  };
  const ranked=berroaResults(config,answers);
  const bestIndex=ranked.findIndex(item=>item.match);
  const isSaved=(productId:string,plantId?:string)=>saved.includes(productId)||Boolean(plantId&&saved.includes(plantId));
  const toggleProduct=(productId:string,plantId?:string)=>{
    const on=isSaved(productId,plantId);
    const next=on?saved.filter(id=>id!==productId&&id!==plantId):[...saved.filter(id=>id!==plantId),productId];
    try{localStorage.setItem('herbaquiz-favourites',JSON.stringify(next));setSaved(next);}catch{setFormError('Este navegador no permite guardar favoritos.');}
  };
  const question=config.questions[index];
  const selectedCount=question?(answers[question.id]||[]).filter(id=>question.answers.some(a=>a.id===id)).length:0;
  return <article className={'quiz-site quiz-format-'+theme.format} style={style}>
    {screen==='welcome'&&<QuizWelcome config={config} onStart={start}/>}
    {screen==='question'&&<div className="quiz-test-body">
      {!question?<div className="quiz-empty"><Leaf/><h2>Añade tu primera pregunta.</h2></div>:<>
        <div className="quiz-progress-heading"><span>{theme.format==='steps'?'Pregunta '+(index+1)+' de '+config.questions.length:'Tu espacio, tus preferencias'}</span><button className="quiz-text-button" onClick={reset}>Volver al inicio</button></div>
        <div className="quiz-progress" role="progressbar" aria-label="Progreso del test" aria-valuenow={theme.format==='steps'?index+1:config.questions.filter(q=>(answers[q.id]||[]).length).length} aria-valuemin={0} aria-valuemax={config.questions.length}><span style={{width:(theme.format==='steps'?(index+1):config.questions.filter(q=>(answers[q.id]||[]).length).length)/config.questions.length*100+'%'}}/></div>
        {theme.format==='steps'?renderQuestion(question,index):config.questions.map(renderQuestion)}
        {formError&&<p className="quiz-error" role="alert">{formError}</p>}
        <div className="quiz-navigation"><button className="quiz-text-button" onClick={()=>{if(index>0&&theme.format==='steps')setIndex(index-1);else reset();}}><ArrowLeft size={15}/>{index>0?'Anterior':'Inicio'}</button>
          <button className="quiz-primary" disabled={theme.format==='steps'&&question.required&&!selectedCount} onClick={()=>{if(index===config.questions.length-1||theme.format==='form')finish();else setIndex(index+1);}}>{index===config.questions.length-1||theme.format==='form'?'Ver mis plantas':'Continuar'}<ArrowRight size={16}/></button>
        </div>
      </>}
    </div>}
    {screen==='results'&&<div className="quiz-results">
      <span className="quiz-kicker"><Check size={14}/> Tu selección</span><h1>{config.resultTitle||'Estas plantas van contigo.'}</h1><p className="quiz-description">{config.resultText}</p>
      {ranked.length?<div className="quiz-result-grid">{ranked.map(({product,match},i)=><article className="quiz-result-card" key={product.id+':'+i}>
        <div className="quiz-result-image"><button type="button" className="quiz-result-photo-link" onClick={()=>setQuick(product)} aria-label={"Ver resumen de "+product.name}><img src={productPhoto(product.image)} alt={product.name}/></button>{match&&i===bestIndex&&<span className="quiz-best">Mejor encaje</span>}{!match&&<span className="quiz-seasonal">Alternativa de temporada</span>}<button aria-label={(isSaved(product.id,match?.plant.id)?'Quitar de':'Añadir a')+' favoritos '+product.name} aria-pressed={isSaved(product.id,match?.plant.id)} className="quiz-favourite" onClick={()=>toggleProduct(product.id,match?.plant.id)}><Heart size={17} fill={isSaved(product.id,match?.plant.id)?'currentColor':'none'}/></button></div>
        <div className="quiz-result-copy">{match?<span className="quiz-match">Coincide en {match.matches} de {match.total} criterios</span>:<span className="quiz-seasonal-label">Alternativa de temporada</span>}<h2><button type="button" className="quiz-result-title-link" onClick={()=>setQuick(product)}>{product.name}</button></h2>{match&&<em>{match.plant.scientific}</em>}<strong className="quiz-product-card-price">{formatProductPrice(product.price)}</strong><p>{match?.reasons.slice(0,3).join(' · ')||product.description}</p><div className="quiz-result-actions"><button type="button" className="quiz-result-link" onClick={()=>setQuick(product)}>Ver resumen<ArrowRight size={16}/></button></div></div>
      </article>)}</div>:<div className="quiz-empty"><Leaf size={28}/><h2>No hay una coincidencia clara.</h2><p>{Object.keys(answers).length?'Prueba otras respuestas para descubrir más opciones.':'Responde al test para calcular las plantas que encajan contigo.'}</p><button className="quiz-primary" onClick={start}>Volver a las preguntas<ArrowRight size={16}/></button></div>}
      {formError&&<p role="alert" className="quiz-error">{formError}</p>}
      <button className="quiz-text-button quiz-restart" onClick={reset}><RotateCcw size={15}/>Volver a hacer el test</button>
    </div>}
    {quick&&<QuizProduct key={quick.id} product={quick} onClose={()=>setQuick(null)} onAdded={()=>{cartAfterClose.current=true;setQuick(null);}}/>}
  </article>;
}
