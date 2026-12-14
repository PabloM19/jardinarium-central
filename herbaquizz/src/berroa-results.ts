import {products} from '../../js/collect-data.js';
import {matchesRule, plants, results, type Config, type Selections} from './model.ts';

export type BerroaProduct = {
  id: string;
  name: string;
  image: string;
  price: number;
  description: string;
  sizes?: (number | string)[];
  colors?: string[];
  colorImages?: string[];
  stock?: boolean;
  reviews?: number;
  gallery?: string[];
  oldPrice?: number;
  category?: string;
  tag?: string;
};

/**
 * Slug botánico estable → id del catálogo de temporada.
 * Solo especies que el nombre del artículo o la ficha identifican de verdad:
 * Impatiens walleriana, Nandina domestica, Tagetes erecta (el slug tagetes-patula es legado;
 * el campo scientific dice Tagetes erecta), Pelargonium peltatum y Pelargonium zonale.
 * Begonia semperflorens no se equipara a Begonia cucullata.
 */
const catalogProductBySlug: Record<string, string> = {
  'impatiens-walleriana': 'alegria',
  'nandina-domestica': 'nandina',
  'tagetes-patula': 'tagete',
  'pelargonium-peltatum': 'gitanilla',
  'pelargonium-zonale': 'geranio',
};

const productIdByPlantId = new Map<string, string>();
const plantByProductId = new Map<string, (typeof plants)[number]>();
for (const plant of plants) {
  const productId = catalogProductBySlug[plant.slug];
  if (!productId) continue;
  productIdByPlantId.set(plant.id, productId);
  plantByProductId.set(productId, plant);
}

const seasonal: BerroaProduct[] = products.filter(product => product.stock !== false);
const seasonalById = new Map(seasonal.map(product => [product.id, product]));

function excludedPlantIds(config: Config, selections: Selections): Set<string> {
  const excluded = new Set<string>();
  for (const question of config.questions) {
    const chosen = question.answers.filter(answer => (selections[question.id] ?? []).includes(answer.id));
    for (const answer of chosen) {
      for (const plantId of answer.excluded) excluded.add(plantId);
    }
  }
  return excluded;
}

function profileScore(config: Config, selections: Selections, productId: string): number {
  const plant = plantByProductId.get(productId);
  if (!plant) return 0;
  let score = 0;
  for (const question of config.questions) {
    if (question.criterion === 'custom') continue;
    const chosen = question.answers.filter(answer => (selections[question.id] ?? []).includes(answer.id) && answer.rule !== '');
    if (chosen.some(answer => matchesRule(plant, question.criterion, answer.rule))) score += question.weight;
  }
  return score;
}

export function berroaResults(config: Config, selections: Selections): Array<{product: BerroaProduct; match?: ReturnType<typeof results>[number]}> {
  const blockedProducts = new Set<string>();
  for (const plantId of excludedPlantIds(config, selections)) {
    const productId = productIdByPlantId.get(plantId);
    if (productId) blockedProducts.add(productId);
  }

  const chosen: Array<{product: BerroaProduct; match?: ReturnType<typeof results>[number]}> = [];
  const used = new Set<string>();
  const count = config.resultCount;

  for (const match of results({...config, resultCount: config.selected.length}, selections)) {
    if (chosen.length >= count) break;
    const productId = productIdByPlantId.get(match.plant.id);
    if (!productId || used.has(productId) || blockedProducts.has(productId)) continue;
    const product = seasonalById.get(productId);
    if (!product) continue;
    used.add(productId);
    chosen.push({product, match});
  }

  const alternatives = seasonal
    .map((product, index) => ({product, index, score: profileScore(config, selections, product.id)}))
    .filter(item => !used.has(item.product.id) && !blockedProducts.has(item.product.id))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  for (const item of alternatives) {
    if (chosen.length >= count) break;
    used.add(item.product.id);
    chosen.push({product: item.product});
  }

  return chosen;
}
