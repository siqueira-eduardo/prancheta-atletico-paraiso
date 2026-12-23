// Reprova jogada que não existiria num campo de verdade
module.exports = function valida(Motor, j) {
  const { dist } = Motor, m = Motor.monta(j), C = m.C, err = []; let vmax = 0, qv = "", lmax = 0, lmin = 1e9, ant = null; const dt = .05, livre = j.parada;
  for (let t = 0; t <= m.total + 1e-6; t += dt) { const s = m.em(t), L = Motor.bloco(s.n); lmax = Math.max(lmax, L); lmin = Math.min(lmin, L);
    if (ant) s.n.forEach((p, i) => { const v = dist(p, ant.n[i]) / dt; if (v > vmax) { vmax = v; qv = `função ${i} em ${t.toFixed(1)}s`; } });
    s.n.concat(s.r).forEach((p, i) => { if (p[0] < -.5 || p[0] > C.W + .5 || p[1] < -.5 || p[1] > C.H + .5) err.push(`${i < C.n ? "função " + i : "rival " + (i - C.n)} fora do campo`); });
    if (!livre) for (let a = 1; a < C.n; a++) for (let b = a + 1; b < C.n; b++) if (dist(s.n[a], s.n[b]) < C.perto) err.push(`funções ${a} e ${b} se atropelam na etapa ${s.k + 2}`);
    ant = s; }
  if (vmax > C.pico) err.push(`corrida de ${vmax.toFixed(1)} m/s (${qv})`);
  if (!livre && lmax > C.bloco + .05) err.push(`bloco abre até ${lmax.toFixed(1)} m (máximo ${C.bloco})`);
  m.K.forEach((K, k) => { const e = K.e;
    if (!e.t || !e.n) err.push(`etapa ${k + 1} sem legenda`); if (e.n && e.n.length > 135) err.push(`etapa ${k + 1}: legenda longa (${e.n.length})`);
    (e.n.match(/\{(\d+)\}/g) || []).forEach(x => { if (+x.slice(1, -1) >= C.n) err.push(`etapa ${k + 1}: função ${x} não existe`); });
    if (livre) for (let a = 1; a < C.n; a++) for (let b = a + 1; b < C.n; b++) if (dist(K.n[a], K.n[b]) < 1.2) err.push(`etapa ${k + 1}: funções ${a} e ${b} no mesmo lugar`);
    if (!k) return; const A = m.K[k - 1], t0 = m.soltura(k); if (t0 == null) return; const s0 = m.em(t0), passe = ["passe", "alto", "cruza", "cabeca"].includes(K.tipo) && typeof e.quem === "number" && !e.bola;
    const reposicao = k === 1 && j.parada && (Math.abs(A.b[1]) < 2 || A.b[0] > C.W - .6 || A.b[0] < .6);
    if (C.impedimento && passe && typeof A.e.quem === "number" && !reposicao) { const yR = s0.r.map(p => p[1]).sort((a, b) => a - b)[1], y = s0.n[e.quem][1]; if (y < C.H / 2 && y < yR - .3 && y < s0.b[1] - .1) err.push(`etapa ${k + 1}: ${e.quem} impedido por ${(yR - y).toFixed(1)} m`); }
    if (typeof A.e.quem === "number" && (K.tipo === "passe" && typeof e.quem === "number" || K.tipo === "chute")) { const lx = K.tipo === "chute" ? C.corte * .55 : C.corte;
      for (let t = t0 + .06; t < K.t - .08; t += .03) { const s = m.em(t); const i = s.r.findIndex((p, q) => q && dist(p, s.b) < lx); if (i > 0) { err.push(`etapa ${k + 1}: rival ${i} corta ${K.tipo === "chute" ? "o chute" : "o passe"} em ${t.toFixed(1)}s`); break; } } } });
  if (j.gol) { const f = m.K[m.K.length - 1].b; if (!(f[1] < 0 && Math.abs(f[0] - C.W / 2) < C.gol / 2 - .05)) err.push("diz gol e a bola não entra"); }
  if (j.meta && m.total > j.meta) err.push(`leva ${m.total.toFixed(1)} s (meta ${j.meta} s)`);
  if (j.recupera && m.T[j.recupera.etapa] > j.recupera.s) err.push(`recupera em ${m.T[j.recupera.etapa].toFixed(1)} s (meta ${j.recupera.s} s)`);
  return { ok: !err.length, err: [...new Set(err)], total: m.total, vmax, lmax, lmin };
};
