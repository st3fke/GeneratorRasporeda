import { Dodela, brojPrijavljenih } from './model.js';

export function napraviDomen(sale, termini) {
  const d = [];
  for (const t of termini) for (const s of sale) d.push(new Dodela(t, s));
  return d;
}

export function napraviProblem({ ispiti, sale, termini, studenti }) {
  const domeni = new Map(), susedi = new Map(), prijavljeni = new Map();
  for (const i of ispiti) {
    domeni.set(i.kljuc(), napraviDomen(sale, termini));
    susedi.set(i.kljuc(), new Set());
    prijavljeni.set(i.kljuc(), brojPrijavljenih(i, studenti));
  }
  for (const a of ispiti) {
    for (const b of ispiti) {
      if (a.kljuc() === b.kljuc()) continue;
      const delePrf = a.profesor.kljuc() === b.profesor.kljuc();
      const deleStud = studenti.some(s => s.polaze(a) && s.polaze(b));
      if (delePrf || deleStud) susedi.get(a.kljuc()).add(b.kljuc());
    }
  }
  return { ispiti, sale, termini, domeni, susedi, prijavljeni };
}

export function kopirajDomene(problem) {
  return new Map([...problem.domeni].map(([k, v]) => [k, [...v]]));
}