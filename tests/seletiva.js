// Seletiva 2027: sem repetido, e com as mudanças do Eduardo de 27/12/2026 (23 atletas), na conta nova e nos dados que já existiam
const { roda, CHAVE } = require("./apoio");
const ELENCO = { GOL: ["Eugênio"], ZAG: ["Bruno", "Cosmo B.", "Dioney", "Gleyck"], LD: ["Carequinha", "Negrete"], LE: ["Eduardo Siqueira"], VOL: ["Guilherme (Baia)", "Riquelme"], MEI: ["Biel", "Enrique", "Gabriel Honorato", "Henrique", "Jorge Isidio", "Kimzera", "Waldin", "Wesley"], ATA: ["Chico", "Daniel", "Jó", "Lukas Honorato", "Vitor Dantas"] };
roda(async ({ p, chk, S }) => {
  const sel = s => s.tournaments.find(x => x.id === "t_seletiva2027"), quem = (s, id) => s.players.find(x => x.id === id);
  const confere = (s, onde) => {
    const ids = sel(s).squadIds, por = {}; ids.forEach(id => { const j = quem(s, id); (por[j.pos] = por[j.pos] || []).push(j.name); }); Object.values(por).forEach(l => l.sort((a, b) => a.localeCompare(b, "pt")));
    chk(onde + ": 23 atletas, sem repetido", ids.length === 23 && new Set(ids).size === 23, ids.length);
    Object.entries(ELENCO).forEach(([pos, l]) => chk(`${onde}: ${pos} confere`, JSON.stringify(por[pos]) === JSON.stringify([...l].sort((a, b) => a.localeCompare(b, "pt"))), por[pos]));
    chk(onde + ": Henrique e Henrique Look são um só", !s.players.some(x => x.name === "Henrique Look"));
    const tit = s.modes.campo11.starterIds; chk(onde + ": 11 titulares, todos da seletiva", new Set(tit).size === 11 && tit.every(id => ids.includes(id)), tit.map(id => quem(s, id)?.name));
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
  chk("vaga do Jonatas foi para um lateral-direito", tit[1].pos === "LD", tit[1].name); chk("vaga do Daniel Negão foi para um zagueiro", tit[2].pos === "ZAG", tit[2].name);
  chk("o que foi mudado à mão continua", n.players.find(x => x.name === "Biel").num === "77");
  chk("quem saiu continua no cadastro", ["Jonatas", "Daniel Negão"].every(x => n.players.some(j => j.name === x)));
  // depois de aplicado, a escolha do Eduardo manda
  await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.players.find(x => x.name === "Waldin").pos = "ATA"; const t = s.tournaments.find(x => x.id === "t_seletiva2027"); t.squadIds = t.squadIds.slice(0, 20); localStorage.setItem(k, JSON.stringify(s)); }, CHAVE);
  await p.reload(); await p.waitForTimeout(400); const f = await S(); chk("mudança feita à mão depois não volta sozinha", f.players.find(x => x.name === "Waldin").pos === "ATA" && sel(f).squadIds.length === 20);
});
