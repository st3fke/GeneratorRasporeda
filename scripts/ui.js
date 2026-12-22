import { napraviProblem } from './problem.js';
import { resi } from './resavac.js';
import { PRIMER, izgradiPodatke } from './unos.js';

const opcije = { osnovni: {}, mrv: { mrv: true }, ac3: { mrv: true, ac3Koristi: true } };
const $ = id => document.getElementById(id);
const prazno = () => ({ sale: [], profesori: [], ispiti: [], studenti: [], dana: 3, poDanu: 2 });
let stanje = prazno();

function greska(poruka) { $('greska').textContent = poruka; }

function celija(tag, tekst, klasa) {
  const c = document.createElement(tag);
  c.textContent = tekst;
  if (klasa) c.className = klasa;
  return c;
}

function lista(id, niz, tekst, ukloni) {
  $(id).replaceChildren(...niz.map((x, i) => {
    const li = document.createElement('li');
    const dugme = celija('button', '×');
    dugme.type = 'button';
    dugme.setAttribute('aria-label', 'Ukloni ' + tekst(x));
    dugme.addEventListener('click', () => { ukloni(i); osvezi(); });
    li.append(tekst(x) + ' ', dugme);
    return li;
  }));
}

function ukloniIspit(predmet) {
  stanje.ispiti = stanje.ispiti.filter(i => i.predmet !== predmet);
  stanje.studenti.forEach(s => { s.ispiti = s.ispiti.filter(p => p !== predmet); });
}

function osvezi() {
  const oznaceni = new Set([...document.querySelectorAll('#stud-ispiti input:checked')].map(c => c.value));
  lista('l-sale', stanje.sale, s => `${s.naziv} (kapacitet ${s.kapacitet})`, i => stanje.sale.splice(i, 1));
  lista('l-prof', stanje.profesori, ime => ime, i => {
    const ime = stanje.profesori[i];
    stanje.ispiti.filter(x => x.profesor === ime).forEach(x => ukloniIspit(x.predmet));
    stanje.profesori.splice(i, 1);
  });
  lista('l-ispiti', stanje.ispiti, x => `${x.predmet} (${x.profesor})`, i => ukloniIspit(stanje.ispiti[i].predmet));
  lista('l-stud', stanje.studenti, s => `${s.ime}: ${s.ispiti.join(', ') || 'nema ispita'}`, i => stanje.studenti.splice(i, 1));
  $('ispit-prof').replaceChildren(...stanje.profesori.map(p => new Option(p, p)));
  $('stud-ispiti').replaceChildren(...stanje.ispiti.map(x => {
    const l = document.createElement('label');
    const c = document.createElement('input');
    c.type = 'checkbox'; c.value = x.predmet; c.checked = oznaceni.has(x.predmet);
    l.append(c, ' ' + x.predmet);
    return l;
  }));
  $('dana').value = stanje.dana;
  $('po-danu').value = stanje.poDanu;
}

function forma(id, obrada) {
  $(id).addEventListener('submit', e => {
    e.preventDefault();
    try { obrada(); e.target.reset(); greska(''); osvezi(); } catch (err) { greska(err.message); }
  });
}

function jedinstveno(niz, vrednost, naziv) {
  if (!vrednost) throw new Error(`Upiši ${naziv}.`);
  if (niz.includes(vrednost)) throw new Error(`"${vrednost}" već postoji.`);
}

forma('f-sala', () => {
  const naziv = $('sala-naziv').value.trim(), kapacitet = Number($('sala-kap').value);
  jedinstveno(stanje.sale.map(s => s.naziv), naziv, 'naziv sale');
  if (!Number.isInteger(kapacitet) || kapacitet < 1) throw new Error('Kapacitet mora biti ceo broj, bar 1.');
  stanje.sale.push({ naziv, kapacitet });
});
forma('f-prof', () => {
  const ime = $('prof-ime').value.trim();
  jedinstveno(stanje.profesori, ime, 'ime profesora');
  stanje.profesori.push(ime);
});
forma('f-ispit', () => {
  const predmet = $('ispit-predmet').value.trim(), profesor = $('ispit-prof').value;
  jedinstveno(stanje.ispiti.map(x => x.predmet), predmet, 'naziv predmeta');
  if (!profesor) throw new Error('Prvo dodaj profesora.');
  stanje.ispiti.push({ predmet, profesor });
});
forma('f-stud', () => {
  const ime = $('stud-ime').value.trim();
  if (!ime) throw new Error('Upiši ime studenta.');
  const ispiti = [...document.querySelectorAll('#stud-ispiti input:checked')].map(c => c.value);
  stanje.studenti.push({ ime, ispiti });
});

$('dana').addEventListener('input', () => { stanje.dana = Number($('dana').value); });
$('po-danu').addEventListener('input', () => { stanje.poDanu = Number($('po-danu').value); });
$('primer').addEventListener('click', () => { stanje = structuredClone(PRIMER); greska(''); osvezi(); });
$('obrisi').addEventListener('click', () => { stanje = prazno(); greska(''); osvezi(); });

function prikazi(resenje, problem) {
  const zauzeto = new Map();
  for (const [ispit, d] of resenje) zauzeto.set(d.kljuc(), ispit);
  const t = document.createElement('table');
  t.insertRow().append(celija('th', 'Termin'), ...problem.sale.map(s => celija('th', `${s.naziv} (${s.kapacitet})`)));
  for (const term of problem.termini) {
    const red = t.insertRow();
    red.append(celija('th', `Dan ${term.dan}, termin ${term.redniBr}`));
    for (const s of problem.sale) {
      const ispit = zauzeto.get(`${term.kljuc()}@${s.kljuc()}`);
      red.append(ispit ? celija('td', ispit) : celija('td', '—', 'prazno'));
    }
  }
  return t;
}

$('go').addEventListener('click', () => {
  $('tabela').replaceChildren();
  let problem, r;
  try {
    problem = napraviProblem(izgradiPodatke(stanje));
    r = resi(problem, opcije[$('alg').value]);
  } catch (e) {
    $('status').textContent = 'Greška: ' + e.message;
    return;
  }
  if (r.resenje) {
    $('status').textContent = `Rešenje nađeno. Čvorova: ${r.cvorova}, vreme: ${Math.round(r.ms)} ms`;
    $('tabela').replaceChildren(prikazi(r.resenje, problem));
  } else {
    $('status').textContent = `${r.prekinuto ? 'Pretraga prekinuta (previše čvorova)' : 'Rešenje ne postoji'}. Čvorova: ${r.cvorova}`;
  }
});

osvezi();