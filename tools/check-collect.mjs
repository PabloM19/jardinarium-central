import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {products,accessories,categories} from '../js/collect-data.js';
import context from '../js/collect-context.js';
const root=new URL('../',import.meta.url);
assert.equal(products.length,9);assert.equal(categories.length,8);
assert.equal(new Set([...products,...accessories].map(p=>p.id)).size,17);
for(const p of [...products,...accessories]){
 assert(p.price>0&&Number.isFinite(p.price));
 for(const file of [p.image,...(p.gallery||[]),...(p.colorImages||[])])await access(new URL('assets/collect/'+file,root));
}
assert.equal(products.find(p=>p.id==='begonia').stock,false);
assert.equal(products.find(p=>p.id==='geranio').price,6.67);
assert.equal(products.find(p=>p.id==='gitanilla').price,4.99);
assert.deepEqual(products.find(p=>p.id==='nandina').sizes,['3L','5L','10L']);
assert.equal(context.alegria.pickupDays,1);assert(context['azalea-indica'].pickupDays>=1);
const home = await readFile(new URL('index.html',root),'utf8');
const previous = await readFile(new URL('web-actual.html',root),'utf8');
assert(home.includes('src="js/collect.js"') && home.includes('href="/" aria-current="page"'));
assert(previous.includes('src="js/collect-actual.js"') && previous.includes('href="css/collect-actual.css"'));
assert(previous.includes('href="cornella/?vista=original&amp;pagina=inicio">Ver web con parches</a>'));
assert(!previous.includes('src="js/collect.js"') && !home.includes('collect-actual'));
console.log('Click & Collect: 9 plantas, 8 complementos, variantes, agotados, rebaja y recursos verificados.');
