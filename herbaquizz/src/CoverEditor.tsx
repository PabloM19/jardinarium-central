import {useState, type ChangeEvent} from 'react';
import {ArrowRight, Check, ImagePlus, Search, Upload} from 'lucide-react';
import {buttonText, coverPhoto, plants, type Config} from './model';
import {Modal} from './Modal';

export function CoverEditor({config, onChange, onUpload}: {
  config: Config;
  onChange: (patch: Partial<Config>) => void;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const [library, setLibrary] = useState(false);
  const [query, setQuery] = useState('');
  const cover = coverPhoto(config);
  const normalized = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const matches = plants.filter(plant => normalized(plant.name + ' ' + plant.scientific).includes(normalized(query)));

  return <aside className="cover-editor" aria-label="Portada del test">
    <div className="setup-panel-title"><span>Así empieza tu test</span><small>Vista de la presentación</small></div>
    <div className="cover-composition" style={{background: config.theme.accent, color: config.theme.text}}>
      <div className="cover-photo">{cover ? <img src={cover} alt="Portada de tu test" style={{objectPosition: `center ${config.coverPosition ?? 50}%`}}/> : <span><ImagePlus size={34}/>Elige una foto para tu portada</span>}</div>
      <div className="cover-composition-copy"><h2 style={{fontFamily:config.theme.font==='editorial'?'"DM Serif Display", serif':'"DM Sans", sans-serif'}}>{config.title || 'Tu próxima idea empieza aquí.'}</h2><p>{config.description}</p><span style={{background: config.theme.primary, color: buttonText(config.theme.primary)}}>{config.startLabel || 'Empezar'}<ArrowRight size={15}/></span></div>
    </div>
    <div className="cover-editor-tools"><button className="button" type="button" onClick={() => setLibrary(true)}><ImagePlus size={17}/>Elegir del catálogo</button><label className="button"><Upload size={17}/>Subir foto<input aria-label="Subir foto de portada" type="file" accept="image/png,image/jpeg,image/webp" onChange={onUpload}/></label></div>
    <label className="cover-position">Encuadre de la imagen<input aria-label="Encuadre de la imagen" type="range" min="0" max="100" value={config.coverPosition ?? 50} onChange={event => onChange({coverPosition: Number(event.target.value)})}/></label>
    <div className="cover-editor-bottom"><small>PNG, JPG o WebP · Hasta 2 MB</small>{config.cover && <button className="text-button" type="button" onClick={() => onChange({cover: '', coverPosition: 50})}>Usar foto automática</button>}</div>
    {library && <Modal title="Elige la foto de portada" onClose={() => setLibrary(false)} wide>
      <div className="cover-library"><div className="search-field"><Search size={18}/><input autoFocus aria-label="Buscar foto de portada" placeholder="Busca una planta…" value={query} onChange={event => setQuery(event.target.value)}/></div>
        <div className="cover-library-grid">{matches.slice(0, 24).flatMap(plant => plant.photos.map((photo, index) => <button type="button" key={photo} aria-label={`Usar foto ${index + 1} de ${plant.name}`} aria-pressed={config.cover === photo} onClick={() => {onChange({cover: photo, coverPosition: 50}); setLibrary(false);}}><img src={photo} alt="" loading="lazy"/><span>{plant.name}{config.cover === photo && <Check size={15}/>}</span></button>))}</div>
        {!matches.length && <p className="help">No hay fotos con esa búsqueda. Prueba otro nombre.</p>}
      </div>
    </Modal>}
  </aside>;
}
