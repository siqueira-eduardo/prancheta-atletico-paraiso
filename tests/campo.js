// Tela do campo: uma barra por vez, atleta tocado, desenho, formações, menu e placa da troca, com o dedo de verdade
const { roda } = require("./apoio");
roda(async ({ p, n, chk, S }) => {
  await p.waitForTimeout(300); await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  const pino = i => p.locator(".pino:not(.opp)").nth(i), vis = s => p.isVisible(s), fecha = () => p.click("#focusDrawerClose"), conta = s => p.locator(s).count();
  const caixa = s => p.locator(s).boundingBox(), toque = async (sel, a, b) => { const q = await caixa(sel); await p.mouse.move(q.x + q.width * a[0], q.y + q.height * a[1]); await p.mouse.down(); await p.mouse.move(q.x + q.width * b[0], q.y + q.height * b[1], { steps: 5 }); await p.mouse.up(); };

  // Nada por cima do gramado e todos os onze inteiros à vista
  const geo = await p.evaluate(() => { const g = document.getElementById("pitchWrap").getBoundingClientRect(), cobre = ["focusBar", "barra"].map(i => document.getElementById(i).getBoundingClientRect()).filter(b => b.left < g.right - 1 && b.right > g.left + 1 && b.top < g.bottom - 1 && b.bottom > g.top + 1).length, fora = [...document.querySelectorAll(".pino:not(.opp)")].filter(e => { const r = e.getBoundingClientRect(); return r.left < g.left - 1 || r.right > g.right + 1 || r.top < g.top - 1 || r.bottom > g.bottom + 1; }).length; return { cobre, fora, area: Math.round(g.width * g.height / innerWidth / innerHeight * 100) }; });
  chk("nada cobre o gramado, os onze inteiros", geo.cobre === 0 && geo.fora === 0, geo);
  const botoes = await p.evaluate(() => [...document.querySelectorAll("#comando button, #comando select")].filter(b => b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(); return [b.id || b.textContent.trim(), Math.round(r.width), Math.round(r.height), !(b.textContent.trim() || b.getAttribute("aria-label"))]; }).filter(x => x[1] < 44 || x[2] < 44 || x[3]));
  chk("todo botão tem 44 px e nome", !botoes.length, botoes);

  // Desenhar: o traço sai mesmo por cima dos atletas, desfaz e limpa
  await p.click("#focusDesenhaBtn"); chk("a barra vira a de desenho", (await vis("#desBar")) && !(await vis("#jogadaBar")));
  const antes = (await S()).modes.campo11.coords; await p.click('[data-tool="arrow"]'); const alvo = await pino(9).boundingBox(), t = await caixa("#teleSvg"), px = [(alvo.x + alvo.width / 2 - t.x) / t.width, (alvo.y + 20 - t.y) / t.height];
  await toque("#teleSvg", px, [.5, .5]); await p.click('[data-tool="circle"]'); await toque("#teleSvg", [.7, .5], [.8, .5]);
  const el = await p.evaluate(() => { const r = document.querySelector("#teleLayer ellipse").getBoundingClientRect(); return [r.width, r.height]; });
  chk("desenha por cima do atleta sem mover ninguém", (await S()).tele.length === 2 && JSON.stringify(antes) === JSON.stringify((await S()).modes.campo11.coords)); chk("a zona sai redonda", Math.abs(el[0] - el[1]) < 3, el);
  await p.click("#desVolta"); chk("voltar tira só o último traço", (await S()).tele.length === 1); await p.click("#clearTeleBtn"); chk("limpar tira tudo", (await S()).tele.length === 0);
  await p.click('#desBar .btn-green'); chk("Pronto devolve os comandos", await vis("#jogadaBar"));

  // Formações desenhadas
  await p.click("#focusFormBtn"); chk("todas as formações com desenho", (await conta("[data-form] svg")) === await p.evaluate(() => document.getElementById("formSelect").options.length)); await p.click('[data-form="4-3-3"]'); chk("troca a formação", (await S()).modes.campo11.form === "4-3-3" && !(await vis("#focusDrawer")));

  // Menu: um toque para cada tela; o Campo volta cheio
  await p.click("#focusMenuBtn"); await p.click('[data-mn="aba:elenco"]'); chk("menu leva ao Elenco", (await vis("#pane-elenco")) && !(await vis("#focusBar"))); await p.click('.tab-btn[data-tab="campo"]'); chk("Campo volta ao gramado inteiro", (await vis("#focusBar")) && !(await vis(".topbar")));
  await p.click("#focusMenuBtn"); await p.click('[data-mn="zonas"]'); chk("zonas ligam pelo menu", (await S()).showZones === true); await p.click("#focusMenuBtn"); chk("o menu mostra o que está ligado", (await p.getAttribute('[data-mn="zonas"]', "aria-pressed")) === "true"); await p.click('[data-mn="zonas"]');
  await p.click("#focusMenuBtn"); await p.keyboard.press("Escape"); chk("Esc fecha a folha e devolve o foco", !(await vis("#focusDrawer")) && await p.evaluate(() => document.activeElement.id === "focusMenuBtn"));

  // Antes do jogo: trocar é montar o time, sem placa nem súmula
  await pino(8).click(); chk("tocar no atleta mostra o que dá para fazer com ele", (await vis("#selBar")) && !(await conta('[data-sb="gol"]'))); await p.click('[data-sb="cap"]'); chk("vira capitão", (await S()).plan.takers.captain === (await S()).modes.campo11.starterIds[8]);
  await pino(8).click(); await p.click('[data-sb="troca"]'); await p.locator('[data-lance="entra"]').first().click(); chk("antes do jogo não abre placa", !(await vis("#placa")) && !(await S()).day.events.length);
  if (n === "celular") { await p.click("#focusPlayersBtn"); const quem = await p.locator('[data-lance="doBanco"]').first().getAttribute("data-id"); await p.locator('[data-lance="doBanco"]').first().click(); await pino(5).click(); chk("banco: escolhe quem entra e toca em quem sai", (await S()).modes.campo11.starterIds[5] === quem); }
  else { const quem = await p.locator("#benchList [data-faz]").first().getAttribute("data-com"); await p.locator("#benchList [data-faz]").first().click(); await pino(5).click(); chk("banco na mesa: dois toques e troca", (await S()).modes.campo11.starterIds[5] === quem); }

  // Durante o jogo: gol em dois toques, troca com placa, e engano se desfaz inteiro
  await p.evaluate(() => { window._relogio.iniciar(); document.getElementById("clkPlusBtn").click(); }); const quem = (await S()).modes.campo11.starterIds[9];
  await pino(9).click(); await p.click('[data-sb="gol"]'); let d = (await S()).day; chk("gol em dois toques, com autor", d.scoreH === 1 && d.events[0].player === (await S()).players.find(x => x.id === quem).name); await p.click('[data-lance="fechar"]');
  await pino(10).click(); await p.click('[data-sb="amarelo"]'); chk("cartão em dois toques", (await S()).day.events[0].type === "Amarelo");
  const tit = JSON.stringify((await S()).modes.campo11.starterIds), ne = (await S()).day.events.length; await pino(7).click(); await p.click('[data-sb="troca"]'); await p.locator('[data-lance="entra"]').nth(1).click();
  chk("a troca abre a placa e entra na súmula", (await vis("#placa")) && (await S()).day.events.length === ne + 1 && (await S()).day.events[0].type === "Sub");
  const pl = await p.evaluate(() => ["plSai", "plEntra"].map(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(), m = e.parentElement.getBoundingClientRect(); return { alto: r.height, cabe: r.width <= m.width + 1 && r.height <= m.height + 1 }; })); chk("número enorme e inteiro na placa", pl.every(x => x.cabe && x.alto > 90), pl);
  await p.click("#placaDesfaz"); chk("foi engano desfaz a troca e a súmula", JSON.stringify((await S()).modes.campo11.starterIds) === tit && (await S()).day.events.length === ne && !(await vis("#placa")));

  // Gravar jogada em tela cheia
  await p.click("#focusMenuBtn"); await p.click('[data-mn="grava"]'); chk("a barra vira a de gravação", await vis("#recBar")); await p.fill("#recStepNote", "abre na ponta"); await p.click("#recAddStepBtn"); const q = await pino(9).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + 20); await p.mouse.down(); await p.mouse.move(q.x + q.width / 2 + 40, q.y + 20, { steps: 5 }); await p.mouse.up(); await p.click("#recAddStepBtn"); await p.click("#recSaveBtn"); await p.fill("#spName", "Teste da barra"); await p.click('#savePlayForm button[type="submit"]');
  const cp = (await S()).customPlays[0]; chk("jogada gravada com legenda e movimento", cp && cp.steps.length === 2 && cp.steps[0].note === "abre na ponta" && cp.steps[0].sh[9][0] !== cp.steps[1].sh[9][0] && await vis("#jogadaBar"), cp && [cp.steps.length, cp.steps.map(e => [e.note, e.sh[9]]), await vis("#jogadaBar")]);

  // Contraste dos comandos nos dois temas
  for (const sol of [0, 1]) { if (sol) await p.click("#focusSolBtn"); const ruim = await p.evaluate(() => { const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }; return [...document.querySelectorAll("#comando button, #comando small, #comando strong, #comando h2, #comando span")].filter(e => e.getClientRects().length && e.textContent.trim() && !e.closest(".avatar")).map(e => { let x = e, bg; while (x && !bg) { const q = rgb(getComputedStyle(x).backgroundColor); if (q.length < 4 || q[3] === 1) bg = q; x = x.parentElement; } const a = L(rgb(getComputedStyle(e).color)), b = L(bg); return [e.textContent.trim().slice(0, 20), +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1)]; }).filter(x => x[1] < 4.5); }); chk(`contraste dos comandos, ${sol ? "sol" : "noite"}`, !ruim.length, ruim); }
});
