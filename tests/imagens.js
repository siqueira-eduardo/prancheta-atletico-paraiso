// Imagens para o grupo: escalação e resultado nos três formatos
const fs = require("fs");
const { roda } = require("./apoio");
roda(async ({ p, c, n, chk, S }) => {
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const k = "ap2027_prancheta_v7",
      s = JSON.parse(localStorage.getItem(k));
    const ev = (m, j, t = "Gol") => ({ id: "x" + m, min: m + ":00", mj: String(m), per: "1ºT", type: t, player: j, text: t + ": " + j });
    s.history = [
      {
        id: "m1",
        date: "10/01/2027",
        opp: "Batalhão",
        oppId: s.opps[0].id,
        modeLabel: "Campo 11",
        tournament: "Seletiva 2027",
        scoreH: 4,
        scoreA: 1,
        foulsH: 0,
        foulsA: 0,
        events: [ev(80, "Daniel Negão"), ev(61, "Jó"), ev(40, "Enrique"), { ...ev(30, "", "GolAdv") }, ev(12, "Jó")],
        starters: [],
        minutes: {},
      },
      {
        id: "m2",
        date: "03/01/2027",
        opp: "Borussia Futsal",
        oppId: "zz",
        modeLabel: "Futsal 5",
        tournament: "",
        scoreH: 0,
        scoreA: 0,
        events: [],
        starters: [],
        minutes: {},
      },
    ];
    localStorage.setItem(k, JSON.stringify(s));
    localStorage.setItem(k + "_aba", "campo");
  });
  await p.reload();
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    document.body.classList.remove("focus");
    document.querySelector('.tab-btn[data-tab="mais"]').click();
    document.querySelector('#pane-mais [data-sub="exportar"]').click();
  });
  await p.waitForTimeout(700);
  const salva = async (nome) => {
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#genPngBtn")]);
    return Math.round(fs.statSync(await dl.path()).size / 1024);
  };
  for (const f of ["feed", "story", "land"]) {
    await p.click(`#czFmt [data-v="${f}"]`);
    await p.waitForTimeout(250);
    const kb = await salva(`i_${n}_esc_${f}.jpg`);
    chk("escalação " + f, kb > 80, kb + " KB");
  }
  await p.click('#czTipo [data-v="placar"]');
  for (const f of ["feed", "story", "land"]) {
    await p.click(`#czFmt [data-v="${f}"]`);
    await p.waitForTimeout(250);
    const kb = await salva(`i_${n}_res_${f}.jpg`);
    chk("resultado " + f, kb > 40, kb + " KB");
  }
  await p.selectOption("#czJogo", "m2");
  await p.click('#czFmt [data-v="feed"]');
  await p.waitForTimeout(250);
  await salva(`i_${n}_zero.jpg`);
  const br = await p.evaluate(() => {
    const c = document.getElementById("pngPreview"),
      x = c.getContext("2d");
    const conta = (a, b) => {
      const d = x.getImageData(a, c.height * 0.45, b - a, c.height * 0.35).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) n++;
      return n;
    };
    return [conta(100, 480), conta(600, 980)];
  });
  chk("0 × 0 aparece no placar", br[0] > 5000 && br[1] > 5000, br);
  await p.evaluate(() => window._resumoMatch("m1"));
  await p.waitForTimeout(200);
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-res="img"]')]);
  chk("imagem direto do resumo", /resultado/.test(dl.suggestedFilename()), dl.suggestedFilename());
});
