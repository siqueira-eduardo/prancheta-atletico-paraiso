// Botões das listas: cada um faz a sua ação, no item certo, inclusive com apóstrofo e sinais no nome
const { roda, CHAVE } = require("./apoio");
roda(async ({ p, chk, S }) => {
  await p.evaluate(k => { // tudo o que o usuário digita pode ter aspas, & e <
    const s = JSON.parse(localStorage.getItem(k)); s.players[8].name = "D'Ávila & <Zé>"; s.players[12].num = s.players[11].num = "77"; s.players[8].num = "9"; s.players.forEach((x, i) => { if (i !== 8 && x.num === "9") x.num = "91"; });
    s.tele = [{ tool: "arrow", col: "#dc2626", w: 1.1, x1: 10, y1: 10, x2: 30.5, y2: 30, pts: [] }, { tool: "pen", col: "#22d3ee", w: 1.6, x1: 1, y1: 1, x2: 5, y2: 5, pts: [{ x: 1, y: 1 }, { x: 5, y: 5 }] }];
    localStorage.setItem(k, JSON.stringify(s));
  }, CHAVE);
  await p.reload(); await p.waitForTimeout(400);
  const aba = (t, sub) => p.evaluate(([t, sub]) => { document.body.classList.remove("focus"); document.querySelector(`.tab-btn[data-tab="${t}"]`).click(); if (sub) document.querySelector(`#pane-${t} .subnav [data-sub="${sub}"]`).click(); }, [t, sub]);
  const toca = (faz, com) => p.evaluate(([f, c]) => { const l = [...document.querySelectorAll(`[data-faz="${f}"]`)], b = c ? l.find(x => x.dataset.com === c) : l[0]; b.click(); return b.dataset.com; }, [faz, com]);
  const aberto = id => p.evaluate(i => document.getElementById(i).classList.contains("open"), id), fecha = id => p.evaluate(i => closeModal(i), id);

  await aba("campo");
  const seta = await p.evaluate(() => { const l = document.querySelector("#teleLayer line"), c = document.querySelector("#teleLayer polyline"); return [l.getAttribute("stroke"), l.getAttribute("x2"), l.getAttribute("marker-end"), c.getAttribute("points"), c.getAttribute("stroke")].join("|"); });
  chk("desenhos do campo iguais", seta === "#dc2626|30.5|url(#mk-dc2626)|1,1 5,5|#22d3ee", seta);
  const linha = await toca("_sel"); chk("tocar na linha seleciona o atleta", await p.evaluate(id => document.querySelector(`.row.sel[data-com="${id}"]`) !== null, linha), linha); await toca("_sel", linha);
  const antes = await p.evaluate(() => document.querySelectorAll(".row.sel").length), ed = await toca("_editP");
  chk("o lápis abre o atleta certo e não seleciona a linha", await aberto("playerModal") && await p.inputValue("#pmId") === ed && await p.evaluate(() => document.querySelectorAll(".row.sel").length) === antes); await fecha("playerModal");
  await toca("_fixDup"); chk("corrige camisa repetida", (await S()).players.filter(x => x.num === "77").length === 1);

  await aba("adversarios"); const ops = (await S()).opps;
  await toca("_selOpp", ops[1].id); chk("seleciona o rival", (await S()).activeOppId === ops[1].id); await toca("_selOpp", ops[0].id);
  await toca("_editOpp", ops[1].id); chk("edita o rival certo", await aberto("oppModal") && await p.evaluate(n => [...document.querySelectorAll("#oppModal input")].some(i => i.value === n), ops[1].name)); await fecha("oppModal");
  const tor = (await S()).tournaments; await toca("_squadTourn", tor[1].id); chk("abre o elenco do campeonato", await aberto("squadModal") && await p.evaluate(() => document.querySelectorAll("#squadList [data-squad]:checked").length) === new Set(tor[1].squadIds).size); await fecha("squadModal");

  await aba("diajogo", "rateio"); const pg = await toca("_togPay"); chk("marca quem pagou", (await S()).day.rateio.paid[pg] === true);
  await p.evaluate(() => window._score("h", 1)); await p.evaluate(() => [...document.querySelectorAll("#focusDrawer [data-lance]")].find(b => /Ávila/.test(b.textContent)).click()); await p.waitForTimeout(100); await p.evaluate(() => document.querySelector("#focusDrawerClose").click());
  chk("súmula mostra o nome como foi escrito", /D'Ávila & <Zé>/.test(await p.textContent("#eventsLog")), await p.textContent("#eventsLog"));
  await p.evaluate(() => document.getElementById("saveMatchBtn").click()); await p.waitForTimeout(150); await aba("diajogo", "historico");
  chk("histórico mostra o nome como foi escrito", /D'Ávila & <Zé>/.test(await p.textContent("#historyList")), await p.textContent("#historyList"));
  await toca("_delMatch"); chk("apaga a partida", (await S()).history.length === 0);
  await aba("adversarios"); await toca("_delTourn", tor[0].id); chk("apaga o campeonato certo", (await S()).tournaments.map(t => t.id).join() === tor[1].id);
  chk("ação fora da lista é ignorada", await p.evaluate(() => { const b = document.createElement("button"); b.dataset.faz = "close"; b.dataset.com = "x"; let n = 0; const c = window.close; window.close = () => n++; document.body.append(b); b.click(); b.remove(); window.close = c; return n === 0; }));
});
