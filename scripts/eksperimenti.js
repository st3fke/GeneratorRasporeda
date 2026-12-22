import { generisi } from './generator.js';
import { napraviProblem } from './problem.js';
import { resi } from './resavac.js';

export const konfiguracije = [
  { naziv: 'osnovni', opcije: {} },
  { naziv: 'MRV', opcije: { mrv: true } },
  { naziv: 'MRV + AC-3', opcije: { mrv: true, ac3Koristi: true } },
];

export function pokreni(velicine = [6, 10, 14, 18], seed = 1) {
  const tabela = [];
  for (const n of velicine) {
    const problem = napraviProblem(generisi(n, seed));
    for (const k of konfiguracije) {
      const r = resi(problem, k.opcije);
      tabela.push({
        ispita: n, algoritam: k.naziv, cvorova: r.cvorova, ms: Math.round(r.ms),
        resen: r.resenje ? 'da' : (r.prekinuto ? 'prekinuto' : 'ne'),
      });
    }
  }
  return tabela;
}