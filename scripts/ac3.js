export function ac3(problem, domeni, promenjeni = null) {
  for (const d of domeni.values()) if (d.length === 0) return false;

  const red = [];
  const izvori = promenjeni ?? problem.ispiti.map(i => i.kljuc());
  for (const x of izvori) for (const y of problem.susedi.get(x)) red.push([y, x]);

  while (red.length > 0) {
    const [xi, xj] = red.shift();
    if (revise(domeni, xi, xj)) {
      if (domeni.get(xi).length === 0) return false;
      
      for (const xk of problem.susedi.get(xi)) if (xk !== xj) red.push([xk, xi]);
    }
  }
  return true;
}

function revise(domeni, xi, xj) {
  const dj = domeni.get(xj);
  const stari = domeni.get(xi);
  const novi = stari.filter(v => dj.some(w => w.termin.kljuc() !== v.termin.kljuc()));
  if (novi.length === stari.length) return false;
  domeni.set(xi, novi);
  return true;
}
