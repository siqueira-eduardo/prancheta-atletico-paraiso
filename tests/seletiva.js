// Seletiva 2027: sem repetido, e com as mudanças do Eduardo de 27/12/2026 (23 atletas), na conta nova e nos dados que já existiam
const { roda, CHAVE } = require("./apoio");
const ELENCO = { GOL: ["Eugênio"], ZAG: ["Bruno", "Cosmo B.", "Dioney", "Gleyck"], LD: ["Carequinha", "Negrete"], LE: ["Eduardo Siqueira"], VOL: ["Guilherme (Baia)", "Riquelme"], MEI: ["Biel", "Enrique", "Gabriel Honorato", "Henrique", "Jorge Isidio", "Kimzera", "Waldin", "Wesley"], ATA: ["Chico", "Daniel", "Jó", "Lukas Honorato", "Vitor Dantas"] };
// ordem das vagas no 4-4-2 losango: GOL, LD, ZAG, ZAG, VOL, LE, meia esquerda, meia direita, ponta do losango, ATA, ATA
const ONZE = ["Eugênio", "Carequinha", "Bruno", "Dioney", "Riquelme", "Eduardo Siqueira", "Biel", "Guilherme (Baia)", "Enrique", "Jó", "Daniel"];
roda(async ({ p, chk, S }) => {
  const sel = s => s.tournaments.find(x => x.id === "t_seletiva2027"), quem = (s, id) => s.players.find(x => x.id === id);
  const confere = (s, onde) => {
    const ids = sel(s).squadIds, por = {}; ids.forEach(id => { const j = quem(s, id); (por[j.pos] = por[j.pos] || []).push(j.name); }); Object.values(por).forEach(l => l.sort((a, b) => a.localeCompare(b, "pt")));
    chk(onde + ": 23 atletas, sem repetido", ids.length === 23 && new Set(ids).size === 23, ids.length);
    Object.entries(ELENCO).forEach(([pos, l]) => chk(`${onde}: ${pos} confere`, JSON.stringify(por[pos]) === JSON.stringify([...l].sort((a, b) => a.localeCompare(b, "pt"))), por[pos]));
    chk(onde + ": Henrique e Henrique Look são um só", !s.players.some(x => x.name === "Henrique Look"));
    const tit = s.modes.campo11.starterIds; chk(onde + ": os 11 titulares do Eduardo, cada um na sua vaga", tit.map(id => quem(s, id)?.name).join() === ONZE.join() && tit.every(id => ids.includes(id)), tit.map(id => quem(s, id)?.name));
  };
  const novo = await S(); confere(novo, "conta nova");
  const vaga = i => quem(novo, novo.modes.campo11.starterIds[i]).pos; chk("conta nova: laterais e volante nas vagas certas", vaga(1) === "LD" && vaga(4) === "VOL" && vaga(5) === "LE", [vaga(1), vaga(4), vaga(5)]);
  const siglas = await p.evaluate(() => [...document.body.querySelectorAll("*")].filter(e => !e.children.length && e.tagName !== "SCRIPT").map(e => e.textContent.trim())); chk("sigla de quem não tem foto usa só letras", siglas.includes("GB") && !siglas.includes("G("));
  // como estava no aparelho antes: Jonatas e Daniel Negão titulares, alguém repetido, e quem já tinha mudado algo à mão
  await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)), t = s.tournaments.find(x => x.id === "t_seletiva2027"), id = n => s.players.find(x => x.name === n).id, m = s.modes.campo11;
    const novos = ["Guilherme (Baia)", "Negrete", "Waldin", "Cosmo B."].map(id), fora = [...novos, id("Vitor Dantas"), id("Henrique"), id("Daniel")]; t.squadIds = [...t.squadIds.filter(x => !fora.includes(x)), id("Jonatas"), id("Daniel Negão")]; t.squadIds.push(t.squadIds[0]);
    s.players = s.players.filter(x => !novos.includes(x.id)); s.players.find(x => x.name === "Lukas Honorato").pos = "MEI"; s.players.find(x => x.name === "Biel").num = "77";
    m.starterIds = ["Eugênio", "Jonatas", "Daniel Negão", "Dioney", "Riquelme", "Eduardo Siqueira", "Kimzera", "Biel", "Enrique", "Jó", "Chico"].map(id); delete s.seletivaVer;
    localStorage.setItem(k, JSON.stringify(s)); localStorage.removeItem(k + "_mig_seletiva_sem_repetido"); }, CHAVE);
  await p.reload(); await p.waitForTimeout(400); const n = await S(); confere(n, "dados antigos");
  const tit = n.modes.campo11.starterIds.map(id => quem(n, id));
  chk("quem saiu não ficou em campo", !tit.some(x => ["Jonatas", "Daniel Negão"].includes(x.name)));
  chk("o que foi mudado à mão continua", n.players.find(x => x.name === "Biel").num === "77");
  chk("quem saiu continua no cadastro", ["Jonatas", "Daniel Negão"].every(x => n.players.some(j => j.name === x)));
  // depois de aplicado, a escolha do Eduardo manda
  await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.players.find(x => x.name === "Waldin").pos = "ATA"; const t = s.tournaments.find(x => x.id === "t_seletiva2027"); t.squadIds = t.squadIds.slice(0, 20); const m = s.modes.campo11; m.starterIds[9] = s.players.find(x => x.name === "Chico").id; localStorage.setItem(k, JSON.stringify(s)); }, CHAVE);
  await p.reload(); await p.waitForTimeout(400); const f = await S(); chk("mudança feita à mão depois não volta sozinha", f.players.find(x => x.name === "Waldin").pos === "ATA" && sel(f).squadIds.length === 20 && quem(f, f.modes.campo11.starterIds[9]).name === "Chico");
  // com o jogo rolando nada muda; e em qualquer formação cabem os mesmos 11
  const formas = await p.evaluate(() => [...document.querySelectorAll("#formSelect option")].map(o => o.value));
  await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); delete s.seletivaVer; localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem(k + "_relogio", JSON.stringify({ rodando: true, inicio: Date.now() - 60000, base: 600 })); }, CHAVE);
  await p.reload(); await p.waitForTimeout(400); const g = await S(); chk("com o jogo rolando a escalação não troca", !g.seletivaVer && quem(g, g.modes.campo11.starterIds[9]).name === "Chico", g.seletivaVer);
  await p.evaluate(() => window._relogio.pausar()); await p.waitForTimeout(150);
  for (const forma of formas) { await p.evaluate(([k, forma]) => { const s = JSON.parse(localStorage.getItem(k)); delete s.seletivaVer; s.modes.campo11.form = forma; localStorage.setItem(k, JSON.stringify(s)); }, [CHAVE, forma]); await p.reload(); await p.waitForTimeout(250); const h = await S(), ids = h.modes.campo11.starterIds.map(id => quem(h, id));
    const vagas = await p.evaluate(() => [...document.querySelectorAll(".players-layer .pino")].map(x => (x.textContent.match(/GOL|ZAG|LD|LE|VOL|MEI|ATA/) || [""])[0]));
    chk(`${forma}: os mesmos 11, goleiro no gol`, ids.map(x => x.name).sort().join() === [...ONZE].sort().join() && ids[0].name === "Eugênio" && !["Biel", "Enrique", "Jó", "Daniel"].some(n => ["ZAG", "LD", "LE"].includes((vagas[ids.findIndex(x => x.name === n)] || ""))), ids.map(x => x.name)); if (process.env.TUDO) console.log(forma, await p.evaluate(() => [...document.querySelectorAll(".players-layer .pino")].map(x => x.textContent.replace(/\s+/g, " ").trim()).join(" | "))); }
});
