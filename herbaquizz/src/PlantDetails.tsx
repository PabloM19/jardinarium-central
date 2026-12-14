import {useState, type CSSProperties} from 'react';
import {ArrowRight, ChevronDown, Droplets, ExternalLink, Leaf, ShieldAlert, Sun} from 'lucide-react';
import {buttonText, categories, type Plant, type Theme} from './model';
import {Modal} from './Modal';
import './plant-details.css';

const careLabels: Record<string, string> = {
  light: 'Luz y exposición', watering: 'Riego', substrate: 'Suelo y sustrato',
  environment: 'Temperatura y ubicación', humedad: 'Humedad', maintenance: 'Mantenimiento',
  fertilizing: 'Abonado', pruning: 'Poda', propagation: 'Multiplicación', trasplante: 'Trasplante',
};
const exposureLabels: Record<string, string> = {
  sol: 'Sol directo', semisombra: 'Semisombra', sombra: 'Sombra', 'luz-filtrada': 'Luz indirecta',
};
const waterLabels: Record<string, string> = {bajo: 'Riego bajo', medio: 'Riego moderado', alto: 'Riego frecuente'};

/** Nombres de js/collect-data.js. Solo cuenta el nombre del artículo, no la descripción. */
const berroaItems: {id: string; name: string}[] = [
  {id: 'alegria', name: 'Alegría (Impatiens walleriana)'},
  {id: 'nandina', name: 'Nandina domestica ‘Obsessed Seika’'},
  {id: 'tagete', name: 'Tagete erecta (clavelón de la india)'},
  {id: 'geranio', name: 'Geranio Zonal'},
  {id: 'begonia', name: 'Begonia semperflorens'},
  {id: 'gitanilla', name: 'Gitanilla pelargonium peltatum'},
  {id: 'azalea-japonica', name: 'Azalea japonica'},
  {id: 'verbena', name: 'Verbena colgante'},
  {id: 'azalea-indica', name: 'Azalea indica'},
];

function exactBerroaProduct(scientific: string) {
  const species = scientific.trim();
  if (!/^[A-Z][A-Za-z-]+ [a-z][a-z-]+$/.test(species)) return null;
  const matches = berroaItems.filter(item => item.name === species || item.name.endsWith(`(${species})`));
  return matches.length === 1 ? matches[0].id : null;
}

function catalogueLink(plant: Plant) {
  const product = exactBerroaProduct(plant.scientific);
  if (product) return {href: `/?cc=producto&producto=${product}`, label: 'Ver en el catálogo de Berroa', note: 'La especie coincide con una ficha del catálogo. Aquí no se confirma si hay ejemplares.'};
  const seasonal = plant.category === 'plantas-de-flor';
  return {
    href: seasonal ? '/?cc=temporada' : '/?cc=exterior',
    label: 'Explorar el catálogo de Berroa',
    note: seasonal ? 'Puedes explorar las plantas de temporada. Esta ficha no indica si la especie está a la venta.' : 'Puedes explorar las plantas de exterior. Esta ficha no indica si la especie está a la venta.',
  };
}

function fullPhoto(photo: string) {
  return photo.replace('/plants/', '/plants/details/').replace('-thumb.webp', '.webp');
}

export function PlantDetails({plant, theme, onClose, initialCollect: _initialCollect = false}: {
  plant: Plant;
  theme: Theme;
  initialCollect?: boolean;
  onClose: () => void;
}) {
  const [photo, setPhoto] = useState(0);
  const catalogue = catalogueLink(plant);
  const style = {
    '--detail-primary': theme.primary,
    '--detail-button-text': buttonText(theme.primary),
    '--detail-accent': theme.accent,
    '--detail-heading': theme.font === 'editorial' ? '"DM Serif Display", Georgia, serif' : '"DM Sans", Arial, sans-serif',
  } as CSSProperties;
  const traits = Object.entries(plant.traits).filter(([, value]) => Boolean(value));
  const care = Object.entries(plant.care).filter(([, value]) => Boolean(value));

  return <Modal title="Conoce tu próxima planta" onClose={onClose} className="botanical-details" style={style}>
    <div className="botanical-overview">
      <div className="botanical-gallery">
        <div className="botanical-main-photo"><img src={fullPhoto(plant.photos[photo])} alt={`${plant.name}, fotografía ${photo + 1}`} onError={event => {if (!event.currentTarget.src.endsWith(plant.photos[photo])) event.currentTarget.src = plant.photos[photo];}}/></div>
        <div className="botanical-thumbnails" role="group" aria-label={`Fotografías de ${plant.name}`}>
          {plant.photos.map((src, index) => <button type="button" key={src} aria-label={`Ver fotografía ${index + 1}`} aria-pressed={photo === index} onClick={() => setPhoto(index)}><img src={src} alt=""/></button>)}
        </div>
      </div>
      <div className="botanical-intro">
        <p className="botanical-category">{categories[plant.category]} <span>· {plant.family}</span></p>
        <h3>{plant.name}</h3><p className="botanical-scientific">{plant.scientific}</p>
        <p className="botanical-description">{plant.introduction}</p>
        <div className="botanical-quick-care">
          {!!plant.light.length && <span><Sun size={18}/>{plant.light.map(value => exposureLabels[value] || value).join(' / ')}</span>}
          {waterLabels[plant.wateringLevel] && <span><Droplets size={18}/>{waterLabels[plant.wateringLevel]}</span>}
          {plant.traits.Follaje && <span><Leaf size={18}/>{plant.traits.Follaje}</span>}
        </div>
        <div className="botanical-collect">
          <a className="collect-button" href={catalogue.href}>{catalogue.label}<ArrowRight size={18}/></a>
          <p>{catalogue.note}</p>
        </div>
      </div>
    </div>
    {plant.safety && <aside className="botanical-safety"><ShieldAlert size={21}/><div><h4>Antes de llevarla a casa</h4><p>{plant.safety}</p></div></aside>}
    <div className="botanical-content">
      <section aria-labelledby="plant-care-heading"><p className="botanical-eyebrow">PARA QUE CREZCA CONTIGO</p><h3 id="plant-care-heading">Sus cuidados, a mano.</h3>
        <div className="botanical-care-grid">{care.map(([key, value]) => <details key={key} open={key === 'light' || key === 'watering'}><summary>{careLabels[key] || key}<ChevronDown size={17}/></summary><p>{value}</p></details>)}</div>
      </section>
      <section className="botanical-traits" aria-labelledby="plant-traits-heading"><p className="botanical-eyebrow">UN POCO MÁS SOBRE ELLA</p><h3 id="plant-traits-heading">Lo que la hace especial.</h3>
        <dl>{traits.slice(0, 6).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        {traits.length > 6 && <details><summary>Todas sus características<ChevronDown size={17}/></summary><dl>{traits.slice(6).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></details>}
      </section>
      <a className="botanical-source" href={plant.url} target="_blank" rel="noreferrer">Consultar la ficha en Green Digital<ExternalLink size={14}/></a>
    </div>
  </Modal>;
}
