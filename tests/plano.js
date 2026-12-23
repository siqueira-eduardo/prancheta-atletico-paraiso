// Plano e preleção: tudo salvo na hora, cada tela cabe sem rolar, jogada abre por cima
const { roda } = require("./apoio");
roda(async ({ p, c, n, chk, S }) => {
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    document.body.classList.remove("focus");
    document.querySelector('.tab-btn[data-tab="taticas"]').click();
  });
  await p.waitForTimeout(300);
  await p.fill("#ptCom", "Toca curto e acha o Enrique entre as linhas");
  await p.waitForTimeout(600);
  chk("ponto salvo sem botão", (await S()).plan.pontos.com.startsWith("Toca curto"));
  await p.click("#escolherJogadas");
  await p.waitForTimeout(400);
  await p.check('[data-marca="c17"]');
  await p.check('[data-marca="c7"]');
  await p.waitForTimeout(200);
  chk("jogadas marcadas", (await S()).plan.jogadas.join() === "c17,c7", (await S()).plan.jogadas);
  await p.evaluate(() => document.getElementById("focusDrawerClose")?.click());
  await p.goBack().catch(() => {});
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    document.querySelector('.tab-btn[data-tab="taticas"]').click();
  });
  await p.waitForTimeout(300);
  const tk = (await S()).modes.campo11.starterIds[2];
  await p.selectOption("#tk_penalty", tk);
  chk("cobrador salvo na hora", (await S()).plan.takers.penalty === tk);
  await p.click("#abrirPrelecao");
  await p.waitForTimeout(700);
  const total = +(await p.textContent("#prConta")).split(" de ")[1];
  chk("telas", total >= 6, await p.textContent("#prConta"));
  for (let i = 0; i < total; i++) {
    await p.waitForTimeout(i === 0 ? 200 : 900);
    const o = await p.evaluate(() => {
      const e = document.getElementById("prPalco");
      return [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth];
    });
    chk("tela " + (i + 1) + " cabe sem rolar", o[0] <= 2 && o[1] <= 2, [await p.textContent("#prConta"), o]);
    if (i < total - 1) await p.click("#prProx");
  }
  await p.click("#prAnt");
  await p.waitForTimeout(300);
  await p.click("[data-prjog]");
  await p.waitForTimeout(500);
  chk("passo a passo abre por cima", await p.isVisible("#cine"));
  await p.click("#cineFechar");
  await p.waitForTimeout(200);
  chk("fecha e continua na preleção", (await p.isVisible("#prelecao")) && !(await p.isVisible("#cine")));
  await p.click("#prProx");
  await p.waitForTimeout(200);
  await p.click("#prProx");
  await p.waitForTimeout(300);
  chk("Bora pro jogo fecha", !(await p.isVisible("#prelecao")));
  await p.reload();
  await p.waitForTimeout(500);
  chk("continua salvo", (await S()).plan.jogadas.length === 2);
});
