import {ArrowRight, Leaf, ListChecks, Palette} from 'lucide-react';
import {coverPhoto, byId, type Config} from './model';

export function ReviewSummary({config, onEdit}: {config: Config; onEdit: (step: 'test' | 'plants' | 'questions' | 'design') => void}) {
  const image = coverPhoto(config);
  return <div className="review-summary">
    <div className="review-cover" style={{background: config.theme.accent}}>
      <div><span className="section-label">LA PRESENTACIÓN</span><h2 style={{fontFamily:config.theme.font==='editorial'?'"DM Serif Display", serif':'"DM Sans", sans-serif'}}>{config.title}</h2><p>{config.description}</p><button className="text-button" type="button" onClick={() => onEdit('test')}>Editar presentación<ArrowRight size={16}/></button></div>
      {image && <img src={image} style={{objectPosition: `center ${config.coverPosition ?? 50}%`}} alt="Portada elegida para el test"/>}
    </div>
    <div className="review-summary-links">
      <button type="button" onClick={() => onEdit('plants')}><Leaf size={21}/><span><strong>{config.selected.length} plantas</strong><small>{config.selected.slice(0,3).map(id=>byId.get(id)?.name).filter(Boolean).join(', ') || 'Prepara tu selección'}</small></span><ArrowRight size={17}/></button>
      <button type="button" onClick={() => onEdit('questions')}><ListChecks size={21}/><span><strong>{config.questions.length} preguntas</strong><small>{config.questions.reduce((count,q)=>count+q.answers.length,0)} respuestas configuradas</small></span><ArrowRight size={17}/></button>
      <button type="button" onClick={() => onEdit('design')}><Palette size={21}/><span><strong>Tu identidad visual</strong><small>{config.theme.font==='editorial'?'Tipografía editorial':'Tipografía contemporánea'} · {config.theme.format==='steps'?'Paso a paso':'Todas las preguntas'}</small></span><ArrowRight size={17}/></button>
    </div>
  </div>;
}
