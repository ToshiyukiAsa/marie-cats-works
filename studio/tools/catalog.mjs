// Regenerates games/catalog.js (used by the studio launcher page)
import { writeCatalog } from './lib.mjs';
const list = writeCatalog();
console.log('catalog: ' + list.length + ' games');
