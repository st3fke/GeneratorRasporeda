import { Profesor, Sala, Ispit, Student } from './model.js';
import { napraviTermine } from './generator.js';

export const PRIMER = {
  sale: [{ naziv: 'S1', kapacitet: 2 }, { naziv: 'S2', kapacitet: 3 }],
  profesori: ['P1', 'P2', 'P3', 'P4'],
  ispiti: [
    { predmet: 'Matematika', profesor: 'P1' }, { predmet: 'Fizika', profesor: 'P2' },
    { predmet: 'Programiranje', profesor: 'P3' }, { predmet: 'Baze', profesor: 'P4' },
  ],
  studenti: [
    { ime: 'Ana', ispiti: ['Matematika', 'Fizika'] }, { ime: 'Bojan', ispiti: ['Fizika', 'Programiranje'] },
    { ime: 'Cica', ispiti: ['Programiranje', 'Baze'] }, { ime: 'Dino', ispiti: ['Matematika'] },
    { ime: 'Ema', ispiti: ['Matematika'] },
  ],
  dana: 3,
  poDanu: 2,
};

export function izgradiPodatke(stanje) {
  if (stanje.sale.length === 0) throw new Error('Dodaj bar jednu salu.');
  if (stanje.ispiti.length === 0) throw new Error('Dodaj bar jedan ispit.');
  if (!Number.isInteger(stanje.dana) || stanje.dana < 1 || !Number.isInteger(stanje.poDanu) || stanje.poDanu < 1) {
    throw new Error('Broj dana i broj termina po danu moraju biti celi brojevi, bar 1.');
  }
  const profesori = new Map(stanje.profesori.map(ime => [ime, new Profesor(ime)]));
  const ispiti = stanje.ispiti.map(i => {
    if (!profesori.has(i.profesor)) throw new Error(`Ispit ${i.predmet} nema profesora.`);
    return new Ispit(i.predmet, profesori.get(i.profesor));
  });
  const poPredmetu = new Map(ispiti.map(i => [i.predmet, i]));
  const studenti = stanje.studenti.map(s => {
    const st = new Student(s.ime);
    s.ispiti.forEach(p => st.dodajIspit(poPredmetu.get(p)));
    return st;
  });
  const sale = stanje.sale.map(s => new Sala(s.naziv, s.kapacitet));
  return { ispiti, sale, termini: napraviTermine(stanje.dana, stanje.poDanu), studenti };
}