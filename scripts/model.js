export class Profesor {
  constructor(ime) { this.ime = ime; }
  kljuc() { return this.ime; }
}

export class Sala {
  constructor(naziv, kapacitet) { this.naziv = naziv; this.kapacitet = kapacitet; }
  kljuc() { return this.naziv; }
}

export class Termin {
  constructor(dan, redniBr) { this.dan = dan; this.redniBr = redniBr; }
  kljuc() { return `${this.dan}-${this.redniBr}`; }
}

export class Ispit {
  constructor(predmet, profesor) { this.predmet = predmet; this.profesor = profesor; }
  kljuc() { return this.predmet; }
}


export class Dodela {
  constructor(termin, sala) { this.termin = termin; this.sala = sala; }
  kljuc() { return `${this.termin.kljuc()}@${this.sala.kljuc()}`; }
}

export class Student {
  constructor(ime) { this.ime = ime; this.ispiti = new Set(); }
  dodajIspit(ispit) { this.ispiti.add(ispit.kljuc()); }
  polaze(ispit) { return this.ispiti.has(ispit.kljuc()); }
}

export function brojPrijavljenih(ispit, studenti) {
  return studenti.filter(s => s.polaze(ispit)).length;
}