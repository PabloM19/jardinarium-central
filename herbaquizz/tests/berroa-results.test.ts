import assert from 'node:assert/strict';
import {test} from 'node:test';
import {products} from '../../js/collect-data.js';
import {berroaResults} from '../src/berroa-results.ts';
import {initialConfig, plants, results, type Config, type Criterion, type Question, type Selections} from '../src/model.ts';

const idBySlug = new Map(plants.map(plant => [plant.slug, plant.id]));

function plantId(slug: string): string {
  const id = idBySlug.get(slug);
  if (!id) throw new Error(slug);
  return id;
}

function question(id: string, weight: number, answers: Question['answers'], criterion: Question['criterion'] = 'custom'): Question {
  return {id, title: id, description: '', criterion, multiple: true, weight, required: true, answers};
}

function answer(id: string, plants: string[], excluded: string[] = [], rule = ''): Question['answers'][number] {
  return {id, title: id, description: '', rule, plants, excluded};
}

function selectRules(config: Config, rules: Partial<Record<Criterion, string>>): Selections {
  const selections: Selections = {};
  for (const question of config.questions) {
    const rule = rules[question.criterion];
    if (!rule) continue;
    const chosen = question.answers.find(item => item.rule === rule);
    if (chosen) selections[question.id] = [chosen.id];
  }
  return selections;
}

test('recomienda equivalentes documentados y completa con el catálogo real', () => {
  const impatiens = plantId('impatiens-walleriana');
  const nandina = plantId('nandina-domestica');
  const tagete = plantId('tagetes-patula');
  const gitanilla = plantId('pelargonium-peltatum');
  const zonal = plantId('pelargonium-zonale');
  const hortensia = plantId('hydrangea-macrophylla');
  const config: Config = {
    ...initialConfig(),
    resultCount: 6,
    selected: [impatiens, nandina, tagete, gitanilla, zonal, hortensia],
    questions: [
      question('luz', 2, [
        answer('sol', [nandina, tagete, gitanilla], [impatiens, zonal]),
      ]),
      question('flor', 1, [
        answer('flores', [nandina, tagete, gitanilla, hortensia]),
      ]),
    ],
  };
  const selections = {luz: ['sol'], flor: ['flores']};
  const recommended = berroaResults(config, selections);
  const quiz = results(config, selections).map(match => match.plant.slug);

  assert.deepEqual(quiz.slice(0, 3), ['pelargonium-peltatum', 'nandina-domestica', 'tagetes-patula']);
  assert.equal(quiz.includes('hydrangea-macrophylla'), true);
  assert.deepEqual(recommended.map(item => item.product.id), [
    'gitanilla', 'nandina', 'tagete', 'azalea-japonica', 'verbena', 'azalea-indica',
  ]);
  assert.deepEqual(recommended.slice(0, 3).map(item => item.match?.plant.slug), [
    'pelargonium-peltatum', 'nandina-domestica', 'tagetes-patula',
  ]);
  assert.equal(recommended.slice(3).every(item => !Object.hasOwn(item, 'match')), true);
  assert.equal(recommended.some(item => item.product.id === 'geranio' || item.product.id === 'alegria' || item.product.id === 'begonia'), false);
  assert.equal(recommended[0].match?.score, 3);
});

test('sin aciertos conserva el orden del catálogo y omite stock false', () => {
  const config = {...initialConfig(), resultCount: 4, questions: []};
  const recommended = berroaResults(config, {});
  const onSale = products.filter(product => product.stock !== false);

  assert.deepEqual(products.filter(product => product.stock === false).map(product => product.id), ['begonia']);
  assert.deepEqual(recommended.map(item => item.product.id), onSale.slice(0, 4).map(product => product.id));
  assert.equal(recommended.every(item => !Object.hasOwn(item, 'match')), true);
  assert.equal(recommended.some(item => item.product.id === 'begonia'), false);
});

test('un acierto comprable por debajo del límite sigue siendo un acierto de geranio', () => {
  const hortensia = plantId('hydrangea-macrophylla');
  const zonal = plantId('pelargonium-zonale');
  const config: Config = {
    ...initialConfig(),
    resultCount: 1,
    selected: [hortensia, zonal],
    questions: [
      question('prioridad', 3, [answer('hoja', [hortensia])]),
      question('flor', 1, [answer('flores', [zonal])]),
    ],
  };
  const selections = {prioridad: ['hoja'], flor: ['flores']};
  const visible = results(config, selections);

  assert.deepEqual(visible.map(match => match.plant.slug), ['hydrangea-macrophylla']);
  assert.equal(results({...config, resultCount: config.selected.length}, selections).some(match => match.plant.slug === 'pelargonium-zonale'), true);

  const recommended = berroaResults(config, selections);
  assert.deepEqual(recommended.map(item => item.product.id), ['geranio']);
  assert.equal(recommended[0].match?.plant.slug, 'pelargonium-zonale');
});

test('sin ids de tienda en la selección, las respuestas estándar cambian el relleno', () => {
  const config = initialConfig();
  const mapped = new Set(['impatiens-walleriana', 'nandina-domestica', 'tagetes-patula', 'pelargonium-peltatum', 'pelargonium-zonale']);
  assert.equal(config.selected.every(id => !mapped.has(plants.find(plant => plant.id === id)?.slug ?? '')), true);

  const sun = berroaResults(config, selectRules(config, {location: 'exterior', light: 'sol', flowering: 'flowers'}));
  const shade = berroaResults(config, selectRules(config, {location: 'exterior', light: 'sombra', flowering: 'flowers'}));
  assert.deepEqual(sun.map(item => item.product.id), ['nandina', 'tagete', 'geranio']);
  assert.deepEqual(shade.map(item => item.product.id), ['alegria', 'nandina', 'tagete']);
  assert.equal([...sun, ...shade].every(item => !Object.hasOwn(item, 'match')), true);

  const unknown = berroaResults(
    {...config, resultCount: 6},
    selectRules(config, {location: 'interior', watering: 'bajo', flowering: 'leaves'}),
  );
  assert.deepEqual(unknown.map(item => item.product.id), [
    'alegria', 'nandina', 'tagete', 'geranio', 'gitanilla', 'azalea-japonica',
  ]);
  assert.equal(unknown.every(item => !Object.hasOwn(item, 'match')), true);

  const bothLights: Config = {
    ...initialConfig(),
    resultCount: 1,
    questions: [
      question('luz', 3, [
        answer('sol', [], [], 'sol'),
        answer('semisombra', [], [], 'semisombra'),
      ], 'light'),
    ],
  };
  const tied = berroaResults(bothLights, {luz: ['sol', 'semisombra']});
  assert.deepEqual(tied.map(item => item.product.id), ['alegria']);
  assert.equal(Object.hasOwn(tied[0], 'match'), false);
});
