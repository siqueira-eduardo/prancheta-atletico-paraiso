// Dados maliciosos: troca cada campo salvo por um trecho que tenta sair do texto e virar elemento da página.
// Vale para backup importado, nuvem e cópias, porque tudo entra pela mesma chave do aparelho.
const fs = require("fs"), path = require("path"), { servidor, placar, APARELHOS, CHAVE } = require("./apoio"), { chromium } = require("playwright");
const VENENO = `"'><i class="furo"></i>`;

// Espia todo HTML que o app monta, inclusive o que nunca chega a aparecer na tela
function espia() {
  window.__furos = [];
  const olha = html => { const t = new DOMParser().parseFromString(String(html), "text/html"); if (t.querySelector(".furo")) window.__furos.push(String(html).slice(Math.max(0, String(html).indexOf('<i class="furo"') - 60), String(html).indexOf('<i class="furo"') + 4)); };
  const d = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", { ...d, set(v) { olha(v); d.set.call(this, v); } });
  const ins = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (p, h) { olha(h); return ins.call(this, p, h); };
}

// Passa por todas as telas, janelas e gavetas
async function percorre() {
  const tenta = f => { try { return f(); } catch { } }, toca = s => tenta(() => document.querySelector(s).click()), espera = ms => new Promise(r => setTimeout(r, ms));
  const s = tenta(() => JSON.parse(localStorage.getItem("ap2027_prancheta_v7"))) || {};
  for (const b of ["#focusPlayersBtn", "#focusFormBtn", "#focusMenuBtn", "#focusPlacarBtn"]) { toca(b); await espera(5); toca("#focusDrawerClose"); }
  document.body.classList.remove("focus");
  for (const t of ["diajogo", "elenco", "adversarios", "taticas", "mais", "campo"]) { toca(`.tab-btn[data-tab="${t}"]`); document.querySelectorAll(`#pane-${t} .subnav [data-sub], #pane-${t} .chip`).forEach(x => tenta(() => x.click())); }
  const um = l => (l || []).slice(-1)[0]?.id;
  for (const [f, id] of [["_editP", um(s.players)], ["_sel", um(s.players)], ["_editOpp", um(s.opps)], ["_selOpp", um(s.opps)], ["_squadTourn", um(s.tournaments)], ["_editTourn", um(s.tournaments)], ["_resumoMatch", um(s.history)], ["_togPay", um(s.players)]]) tenta(() => window[f](id));
  document.querySelectorAll(".modal.open").forEach(m => m.classList.remove("open"));
  for (const b of ["#toggleOppBtn", "#trocarJogadaBtn", "#verJogadaBtn", "#openAvulsoBtn", "#addEventBtn", "#shareWaBtn"]) { toca(b); await espera(5); }
  toca(".pino:not(.opp)"); toca('[data-sb="troca"]'); toca('[data-lance="entra"]'); toca("#placaOk"); // atleta tocado e placa da troca
  tenta(() => window._score("h", 1)); toca("#focusDrawerClose");
  toca("#prelecaoBtn"); for (let i = 0; i < 9; i++) { document.querySelectorAll("button").forEach(b => /^(Próxima)$/.test(b.textContent.trim()) && tenta(() => b.click())); await espera(5); }
  return window.__furos;
}

(async () => {
  const srv = await servidor(), b = await chromium.launch(), pl = placar(), chk = pl.chk("ataque");
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  chk("nenhum comando do HTML é montado com dados", !/\son\w+="[^"]*\$\{/.test(html), (html.match(/\son\w+="[^"]*\$\{[^}]*\}/g) || []).slice(0, 4));

  const abre = async () => { const c = await b.newContext({ ...APARELHOS.celular, serviceWorkers: "block" }), p = await c.newPage(); p.on("dialog", d => d.accept()); await c.route(/gstatic|googleapis|firebase/, r => r.abort()); return { c, p }; };
  // Prancheta cheia, feita pelo próprio app, para nenhum campo ficar de fora
  const a = await abre(); await a.p.goto(srv.url); await a.p.waitForTimeout(300);
  await a.p.evaluate(() => { window._score("a", 1); document.getElementById("saveMatchBtn").click(); }); await a.p.waitForTimeout(200);
  const base = await a.p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE); await a.c.close();
  Object.assign(base, { showOpp: true, customPlays: [{ id: "cp_1", mod: "campo11", form: "4-4-2", cat: "Ataque", name: "Minha", desc: "d", custom: true, keys: [], steps: [{ ball: [50, 58], note: "a", sh: {} }, { ball: [60, 30], note: "b", sh: {} }] }] });
  base.players.push({ ...base.players[3], id: "g1", name: "Avulso", num: base.players[2].num, isGuest: true }); base.players[5].photo = base.players.at(-1).photo = "data:image/png;base64,AAAA"; // foto pela nuvem não passa pelo filtro do importador
  base.tele = ["arrow", "dash", "circle", "pen"].map(tool => ({ tool, col: "#dc2626", w: 1.1, x1: 10, y1: 10, x2: 30, y2: 30, pts: [{ x: 1, y: 1 }, { x: 5, y: 5 }] }));
  base.plan.jogadas = ["c1", "cp_1"]; base.opps[0].star = "Dez"; base.opps[0].date = "10/01"; base.history[0].minutes = { p1: 600 }; base.day.rateio.paid = { p1: true }; base.day.events = JSON.parse(JSON.stringify(base.history[0].events));

  const campos = {}; (function anda(o, c) { for (const k in o) { const v = o[k]; if (typeof v === "string" || typeof v === "number") { const n = [...c, k].map(x => /^\d+$/.test(x) ? "#" : /^(p|g)\d+$/.test(x) ? "@" : x).join("."); (campos[n] = campos[n] || []).push([...c, k]); } else if (v && typeof v === "object") anda(v, [...c, k]); } })(base, []);
  // Nomes usados como chave também entram: [nome no relatório, onde trocar]
  const chaves = { "history.#.minutes (chave)": s => s.history[0].minutes = { [VENENO]: 600 }, "day.timePlayed (chave)": s => s.day.timePlayed = { [VENENO]: 600 }, "day.rateio.paid (chave)": s => s.day.rateio.paid = { [VENENO]: true } };
  const fila = [...Object.keys(campos), ...Object.keys(chaves)], furos = {}, total = fila.length;
  await Promise.all(Array.from({ length: 8 }, async () => {
    const { c, p } = await abre(); await p.addInitScript(espia);
    await p.goto(srv.url + "manifest.webmanifest"); // mesma origem, sem o app: grava sem ninguém salvar por cima
    for (let n; (n = fila.shift());) {
      const s = JSON.parse(JSON.stringify(base)); if (chaves[n]) chaves[n](s); else campos[n].slice(n.startsWith("tele") ? 0 : -2).forEach(cam => { const alvo = cam.slice(0, -1).reduce((o, k) => o[k], s); alvo[cam.at(-1)] = VENENO; });
      await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); localStorage.setItem(k + "_antes_import", v); }, [CHAVE, JSON.stringify(s)]);
      await p.goto(srv.url); const f = await p.evaluate(percorre).catch(e => ["a página caiu: " + e.message.slice(0, 80)]); if (f.length) furos[n] = f[0];
      await p.goto(srv.url + "manifest.webmanifest");
    }
    await c.close();
  }));
  chk(`${total} campos testados, nenhum vira elemento da página`, total > 90 && !Object.keys(furos).length, Object.keys(furos)); if (process.env.TUDO) console.log(furos);
  await b.close(); srv.fecha(); pl.fim();
})();
