import { Profesor, Sala, Termin, Ispit, Student } from './model.js';

export function napraviTermine(dana, poDanu) {
  const t = [];
  for (let d = 1; d <= dana; d++) for (let r = 1; r <= poDanu; r++) t.push(new Termin(d, r));
  return t;
}

export function miniPrimer() {
  const p = ['P1', 'P2', 'P3', 'P4'].map(ime => new Profesor(ime));
  const [m, f, pr, b] = ['Matematika', 'Fizika', 'Programiranje', 'Baze']
    .map((predmet, i) => new Ispit(predmet, p[i]));
  const spisak = { Ana: [m, f], Bojan: [f, pr], Cica: [pr, b], Dino: [m], Ema: [m] };
  const studenti = Object.entries(spisak).map(([ime, lista]) => {
    const s = new Student(ime);
    lista.forEach(i => s.dodajIspit(i));
    return s;
  });
  return {
    ispiti: [m, f, pr, b],
    sale: [new Sala('S1', 2), new Sala('S2', 3)],
    termini: napraviTermine(3, 2),
    studenti,
  };
}

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generisi(n, seed = 1) {
  const rnd = mulberry32(seed);
  const brStud = 2 * n;
  const profesori = Array.from({ length: Math.ceil(n / 2) }, (_, i) => new Profesor('Prof' + (i + 1)));
  const ispiti = Array.from({ length: n }, (_, i) =>
    new Ispit('Ispit' + (i + 1), profesori[Math.floor(rnd() * profesori.length)]));
  const sale = [
    new Sala('S1', Math.ceil(brStud / 8)),
    new Sala('S2', Math.ceil(brStud / 4)),
    new Sala('S3', brStud),
  ];
  const studenti = Array.from({ length: brStud }, (_, i) => {
    const s = new Student('Student' + (i + 1));
    while (s.ispiti.size < Math.min(2, n)) s.dodajIspit(ispiti[Math.floor(rnd() * n)]);
    return s;
  });
  return { ispiti, sale, termini: napraviTermine(Math.ceil(n / 6) + 1, 2), studenti };
}