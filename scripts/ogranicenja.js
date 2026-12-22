export function dozvoljeno(ispit, dodela, resenje, problem) {
  
  if (dodela.sala.kapacitet < problem.prijavljeni.get(ispit.kljuc())) return false;

  for (const druga of resenje.values()) {
    if (druga.kljuc() === dodela.kljuc()) return false;
  }


  for (const kljucSuseda of problem.susedi.get(ispit.kljuc())) {
    const dodelaSuseda = resenje.get(kljucSuseda);
    if (dodelaSuseda && dodelaSuseda.termin.kljuc() === dodela.termin.kljuc()) return false;
  }

  return true;
}