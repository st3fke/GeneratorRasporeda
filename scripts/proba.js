import { miniPrimer } from './generator.js';
import { napraviProblem } from './problem.js';
import { resi } from './resavac.js';
import { pokreni } from './eksperimenti.js';

const problem = napraviProblem(miniPrimer());
console.log('Domen Matematike (' + problem.domeni.get('Matematika').length + '):',
  problem.domeni.get('Matematika').map(d => d.kljuc()).join(' '));
console.log('Susedi:', [...problem.susedi].map(([k, s]) => `${k}: ${[...s].join(', ')}`));
console.log('Prijavljeni:', Object.fromEntries(problem.prijavljeni));

try {
  const r = resi(problem, {});
  console.log(r.resenje ? [...r.resenje].map(([k, d]) => `${k} -> ${d.kljuc()}`) : 'nema rešenja',
    `(čvorova: ${r.cvorova})`);
} catch (e) {
  console.log('Pretraga:', e.message);
}
console.table(pokreni());