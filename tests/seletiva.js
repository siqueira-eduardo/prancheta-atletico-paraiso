// Seletiva 2027: o Jorge aparece uma vez só, na conta nova e nos dados que já existiam com a repetição
const { roda, CHAVE } = require("./apoio");
roda(async ({ p, chk, S }) => {
  const repetido = s => { const t = s.tournaments.find(x => x.id === "t_seletiva2027"); return t.squadIds.length - new Set(t.squadIds).size; };
  chk("conta nova: sem repetido", repetido(await S()) === 0);
  await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); const t = s.tournaments.find(x => x.id === "t_seletiva2027"); t.squadIds.push(t.squadIds[0]); delete localStorage[k + "_mig_seletiva_sem_repetido"]; localStorage.setItem(k, JSON.stringify(s)); }, CHAVE);
  await p.reload(); await p.waitForTimeout(400);
  chk("dados antigos com repetido ficam sem repetido", repetido(await S()) === 0);
  const n = await S(); chk("Jorge continua no elenco", n.tournaments.find(x => x.id === "t_seletiva2027").squadIds.some(id => n.players.find(x => x.id === id)?.name === "Jorge Isidio"));
});
