import database from './plants.json' with {type: 'json'};

export type Plant = typeof database[number];
export const plants: Plant[] = database;
export const byId = new Map(plants.map(plant => [plant.id, plant]));
export const categories: Record<string, string> = {
  all: 'Todas las plantas', interior: 'Plantas de interior', aromaticas: 'Aromáticas',
  arbustos: 'Arbustos', 'plantas-de-flor': 'Plantas de flor', suculentas: 'Cactus y suculentas',
  'arboles-y-trepadoras': 'Árboles y trepadoras',
};
export type Criterion = 'custom' | 'location' | 'light' | 'watering' | 'flowering';
export const criteria: Record<Criterion, string> = {
  custom: 'Asignación manual', location: 'Ubicación', light: 'Exposición a la luz', watering: 'Nivel de riego', flowering: 'Floración',
};
export type Answer = {id: string; title: string; description: string; plants: string[]; excluded: string[]; rule: string};
export type Question = {id: string; title: string; description: string; criterion: Criterion; multiple: boolean; weight: number; required: boolean; answers: Answer[]};
export type Theme = {primary: string; accent: string; background: string; text: string; font: 'editorial' | 'sans'; corners: 'soft' | 'round' | 'square'; cards: 'cards' | 'list' | 'photo'; format: 'steps' | 'form'};
export type Config = {
  version: 1; project: string; category: string; brand: string; logo: string;
  cover?: string; coverPosition?: number;
  title: string; description: string; startLabel: string; resultTitle: string; resultText: string; resultCount: number;
  selected: string[]; questions: Question[]; theme: Theme;
};
export function coverPhoto(config: Config): string {
  if (config.cover) return config.cover;
  const selected = config.selected.map(id => byId.get(id)).filter((plant): plant is Plant => Boolean(plant));
  const plant = selected.find(plant => plant.slug === 'monstera-deliciosa') ?? selected[0];
  return plant?.photos[2] || plant?.photos[0] || '';
}
export const palettes = [
  {name: 'Berroa', primary: '#006341', accent: '#c6d400', background: '#f4f6ee', text: '#173028'},
  {name: 'Botánico', primary: '#244638', accent: '#dce9c8', background: '#fafbf7', text: '#243b30'},
  {name: 'Atlántico', primary: '#254c5c', accent: '#d5e7ed', background: '#f6fafb', text: '#263e49'},
  {name: 'Terracota', primary: '#8b4b37', accent: '#efddce', background: '#fcf8f2', text: '#503b31'},
  {name: 'Esencial', primary: '#292d2b', accent: '#e4e7e1', background: '#ffffff', text: '#292d2b'},
];
export function id(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  const bytes = new Uint8Array(16);
  if (cryptoApi?.getRandomValues) cryptoApi.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index++) bytes[index] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
const answer = (title: string, description: string, rule: string): Answer => ({id:id(),title,description,rule,plants:[],excluded:[]});

export function matchesRule(plant: Plant, criterion: Criterion, rule: string): boolean {
  if (criterion === 'location') return rule === 'interior' ? plant.category === 'interior' : plant.category !== 'interior';
  if (criterion === 'light') return plant.light.includes(rule);
  if (criterion === 'watering') return plant.wateringLevel === rule;
  if (criterion === 'flowering') return rule === 'flowers' ? Boolean(plant.traits['Colores de flor']) : ['interior','suculentas'].includes(plant.category);
  return false;
}
export function proposedAnswers(criterion: Criterion): Answer[] {
  if (criterion === 'location') return [answer('Dentro de casa','Una habitación, el salón o mi espacio de trabajo.','interior'),answer('En el exterior','Mi terraza, balcón o jardín.','exterior')];
  if (criterion === 'light') return [
    answer('Sol directo','Recibe sol durante parte del día.','sol'),
    answer('Semisombra','Alterna ratos de sol y sombra.','semisombra'),
    answer('Luz indirecta','Un lugar luminoso, protegido del sol directo.','luz-filtrada'),
    answer('Sombra','Un rincón protegido, con menos luz.','sombra'),
  ];
  if (criterion === 'watering') return [
    answer('Poco riego','Prefiero dejar secar el sustrato entre riegos.','bajo'),
    answer('Riego moderado','Puedo comprobar la humedad y regar cuando lo necesite.','medio'),
    answer('Riego frecuente','Puedo prestar más atención a la humedad del sustrato.','alto'),
  ];
  if (criterion === 'flowering') return [answer('Flores y color','Me apetece una planta que aporte floración.','flowers'),answer('Hojas protagonistas','Prefiero formas y texturas en el follaje.','leaves')];
  return [answer('Primera respuesta','',''),answer('Segunda respuesta','','')];
}
export function newQuestion(criterion: Criterion = 'custom'): Question {
  const titles: Record<Criterion, string> = {custom:'¿Qué te gustaría preguntar?', location:'¿Dónde vivirá tu planta?',light:'¿Cómo es la luz de ese rincón?',watering:'¿Cómo prefieres cuidar el riego?',flowering:'¿Qué te gustaría ver crecer?'};
  return {id:id(),title:titles[criterion],description:'',criterion,multiple:false,weight:1,required:true,answers:proposedAnswers(criterion)};
}
export function autoAssign(question: Question, selected: string[]): Question {
  return {...question,answers:question.answers.map(answer => ({
    ...answer,plants:selected.filter(plantId=>{const plant=byId.get(plantId); return plant && matchesRule(plant,question.criterion,answer.rule);}),
    excluded:answer.excluded.filter(plantId=>selected.includes(plantId)),
  }))};
}
export function initialConfig(): Config {
  const slugs=['monstera-deliciosa','epipremnum-aureum','chlorophytum-comosum','chamaedorea-elegans','aspidistra-elatior','zamioculcas-zamiifolia','spathiphyllum-wallisii','ficus-elastica','hydrangea-macrophylla','camellia-japonica','lavandula-angustifolia','aloe-vera'];
  const selected=slugs.flatMap(slug=>{const p=plants.find(p=>p.slug===slug);return p?[p.id]:[];});
  const light=newQuestion('light');
  light.description='Piensa en el lugar concreto donde vas a colocarla.';
  const water=newQuestion('watering');
  water.description='La frecuencia se adapta al clima, la maceta y la época del año.';
  return {
    version:1,project:'Encuentra tu planta perfecta',category:'all',brand:'Berroa',logo:'',
    title:'Hay una planta para tu forma de vivir.',description:'Cuéntanos cómo es tu espacio y qué cuidados encajan contigo. Te ayudamos a encontrar tus próximas favoritas.',
    startLabel:'Encontrar mi planta',resultTitle:'Estas plantas van contigo.',resultText:'Una selección según tus respuestas. Descubre los cuidados de cada especie y elige tu favorita.',resultCount:3,
    selected,questions:[newQuestion('location'),light,water,newQuestion('flowering')].map(q=>autoAssign(q,selected)),
    theme:{...palettes[0],font:'editorial',corners:'soft',cards:'cards',format:'steps'},
  };
}
export function validate(config: Config): string[] {
  const errors: string[]=[];
  if(!config.brand.trim()) errors.push('Escribe el nombre de tu marca.');
  if(!config.title.trim() || !config.startLabel.trim()) errors.push('Completa el título y el botón de presentación.');
  if(!config.selected.length) errors.push('Selecciona al menos una planta.');
  if(!config.questions.length) errors.push('Añade al menos una pregunta.');
  config.questions.forEach((q,i)=>{
    if(!q.title.trim()) errors.push(`La pregunta ${i+1} necesita un título.`);
    if(q.answers.length<2) errors.push(`Añade dos respuestas a la pregunta ${i+1}.`);
    q.answers.forEach((a,j)=>{
      if(!a.title.trim()) errors.push(`Escribe el texto de la respuesta ${j+1} de la pregunta ${i+1}.`);
      if(!a.plants.some(pid=>config.selected.includes(pid)) && !a.excluded.some(pid=>config.selected.includes(pid))) errors.push(`Asigna plantas a «${a.title || 'Respuesta '+(j+1)}».`);
    });
  });
  return errors;
}
export type Selections = Record<string,string[]>;
export function results(config: Config, selections: Selections) {
  const answered = config.questions.filter(q=>(selections[q.id]??[]).some(id=>q.answers.some(a=>a.id===id)));
  const ranked=config.selected.flatMap(plantId=>{
    const plant=byId.get(plantId);
    if(!plant) return [];
    let score=0;
    let matches=0;
    const reasons:string[]=[];
    for(const q of answered){
      const selected=q.answers.filter(a=>(selections[q.id]??[]).includes(a.id));
      if(selected.some(a=>a.excluded.includes(plantId))) return [];
      if(selected.some(a=>a.plants.includes(plantId))){
        score+=q.weight;matches++;
        reasons.push(...selected.filter(a=>a.plants.includes(plantId)).map(a=>a.title));
      }
    }
    return score ? [{plant,score,matches,total:answered.length,reasons:[...new Set(reasons)]}] : [];
  });
  return ranked.sort((a,b)=>b.score-a.score || a.plant.name.localeCompare(b.plant.name,'es')).slice(0,config.resultCount);
}
export function parseConfig(value: unknown): Config {
  if(!value || typeof value!=='object') throw new Error('El archivo no contiene una configuración válida.');
  const c=value as Config;
  if(c.version!==1 || !Array.isArray(c.selected) || !Array.isArray(c.questions) || c.questions.length>25 || !c.theme) throw new Error('El formato de configuración no es compatible.');
  const texts=['project','category','brand','logo','title','description','startLabel','resultTitle','resultText'] as const;
  if(texts.some(key=>typeof c[key]!=='string' || c[key].length>(key==='logo'?1_200_000:5000))) throw new Error('Revisa los textos de la configuración.');
  if(!Object.hasOwn(categories,c.category)) throw new Error('La categoría no es válida.');
  if(!Number.isInteger(c.resultCount)||c.resultCount<1||c.resultCount>6) throw new Error('Revisa el número de resultados.');
  if(Object.values(c.theme).some(v=>typeof v!=='string') || ['primary','accent','background','text'].some(k=>!/^#[a-f\d]{6}$/i.test(c.theme[k as keyof Theme]))) throw new Error('Revisa los colores del diseño.');
  if(!['editorial','sans'].includes(c.theme.font)||!['soft','round','square'].includes(c.theme.corners)||!['cards','list','photo'].includes(c.theme.cards)||!['steps','form'].includes(c.theme.format)) throw new Error('El diseño no es válido.');
  if(c.logo && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(c.logo)) throw new Error('El logotipo no tiene un formato válido.');
  if (c.cover !== undefined) {
    const cataloguePhotos = new Set(plants.flatMap(plant => plant.photos));
    if (typeof c.cover !== 'string' || c.cover.length > 1_500_000 || (c.cover && !cataloguePhotos.has(c.cover) && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(c.cover))) throw new Error('La imagen de portada no tiene un formato válido.');
  }
  if (c.coverPosition !== undefined && (!Number.isFinite(c.coverPosition) || c.coverPosition < 0 || c.coverPosition > 100)) throw new Error('Revisa el encuadre de la portada.');
  const seen=new Set<string>();
  for(const q of c.questions){
    if(!q||typeof q.id!=='string'||seen.has(q.id)||typeof q.title!=='string'||q.title.length>500||typeof q.description!=='string'||q.description.length>2500||!Object.hasOwn(criteria,q.criterion)||typeof q.multiple!=='boolean'||typeof q.required!=='boolean'||![1,2,3].includes(q.weight)||!Array.isArray(q.answers)||q.answers.length>12) throw new Error('Revisa las preguntas del archivo.');
    seen.add(q.id);
    for(const a of q.answers){
      if(!a||typeof a.id!=='string'||seen.has(a.id)||typeof a.title!=='string'||a.title.length>500||typeof a.description!=='string'||a.description.length>2500||typeof a.rule!=='string'||!Array.isArray(a.plants)||!Array.isArray(a.excluded)||[...a.plants,...a.excluded].some(id=>typeof id!=='string')) throw new Error('Revisa las respuestas del archivo.');
      seen.add(a.id);
    }
  }
  return {...c,selected:[...new Set(c.selected.filter(id=>byId.has(id)))]};
}
export function buttonText(background:string) {
  const rgb=background.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const luminance=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  return luminance>.179?'#17251e':'#ffffff';
}
