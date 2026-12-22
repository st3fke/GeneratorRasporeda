import { kopirajDomene } from './problem.js';
import { dozvoljeno } from './ogranicenja.js';
import { ac3 } from './ac3.js';

export function resi(problem, opcije = {}) {
  const { mrv = false, ac3Koristi = false, maxCvorova = 200000 } = opcije;
  const stat = { cvorova: 0, prekinuto: false };
  const domeni = kopirajDomene(problem);
  const t0 = performance.now();

  function izaberi(resenje, dom) {
    const nedodeljeni = problem.ispiti.filter(i => !resenje.has(i.kljuc()));
    if (!mrv) return nedodeljeni[0];
    let najbolji = null, najmanje = Infinity, najveciStepen = -1;
    for (const ispit of nedodeljeni) {
      const k = ispit.kljuc();
      const broj = dom.get(k).filter(d => dozvoljeno(ispit, d, resenje, problem)).length;
      if (broj === 0) return null;
      const stepen = problem.susedi.get(k).size;
      if (broj < najmanje || (broj === najmanje && stepen > najveciStepen)) {
        najbolji = ispit; najmanje = broj; najveciStepen = stepen;
      }
    }
    return najbolji;
  }

  function backtrack(resenje, dom) {
    stat.cvorova++;
    if (stat.cvorova > maxCvorova) { stat.prekinuto = true; return null; }

    if (resenje.size === problem.ispiti.length) return resenje;

    // 2) izbor sledećeg ispita
    const ispit = izaberi(resenje, dom);
    if (!ispit) return null;
    const k = ispit.kljuc();

    for (const dodela of dom.get(k)) {
      if (!dozvoljeno(ispit, dodela, resenje, problem)) continue;
      resenje.set(k, dodela);

      let sledeci = dom, ok = true;
      if (ac3Koristi) {
        sledeci = new Map(dom);
        sledeci.set(k, [dodela]);
        ok = ac3(problem, sledeci, [k]);
      }

      if (ok) {
        const r = backtrack(resenje, sledeci);
        if (r !== null) return r;
      }
      resenje.delete(k);           
      if (stat.prekinuto) return null;
    }
    return null;                 
  }

  let pocetnoOk = true;
  if (ac3Koristi) {
    for (const i of problem.ispiti) {
      const k = i.kljuc();
      domeni.set(k, domeni.get(k).filter(d => d.sala.kapacitet >= problem.prijavljeni.get(k)));
    }
    pocetnoOk = ac3(problem, domeni);
  }
  const resenje = pocetnoOk ? backtrack(new Map(), domeni) : null;
  return { resenje, cvorova: stat.cvorova, ms: performance.now() - t0, prekinuto: stat.prekinuto };
}