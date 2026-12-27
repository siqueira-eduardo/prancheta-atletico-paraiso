// Tela da jogada: gravadas antigas intactas, GIF, voltar do aparelho, outra formação, função de cada um
const fs = require("fs");
const { roda } = require("./apoio");
roda(async ({ p, c, n, chk, S }) => {
  await p.waitForTimeout(700);
  const antes = await p.evaluate(() => {
    const k = "ap2027_prancheta_v7",
      s = JSON.parse(localStorage.getItem(k));
    const f = [
      [50, 90],
      [84, 70],
      [35, 75],
      [65, 75],
      [50, 58],
      [16, 70],
      [28, 45],
      [72, 45],
      [50, 32],
      [36, 16],
      [64, 16],
    ];
    const sh = (o) => Object.fromEntries(f.map((v, i) => [i, o[i] || v]));
    s.customPlays = [
      {
        id: "cp_1",
        mod: "campo11",
        cat: "Ataque Organizado",
        name: "Minha jogada <b>x</b>",
        desc: "Teste",
        custom: true,
        keys: [],
        steps: [
          { ball: [50, 58], high: false, note: "Começa no volante", sh: sh({}) },
          { ball: [72, 45], high: false, note: "", sh: sh({}) },
          { ball: [64, 16], high: true, note: "Lança", sh: sh({ 10: [64, 14] }) },
          { ball: [50, 3], high: false, note: "", sh: sh({ 10: [60, 12] }) },
        ],
      },
    ];
    localStorage.setItem(k, JSON.stringify(s));
    return JSON.stringify(s.customPlays);
  });
  await p.reload();
  await p.waitForTimeout(700);
  await p.click("#trocarJogadaBtn");
  chk("lista mostra a gravada, com nome escapado", (await p.textContent("#focusDrawerBody")).includes("Minha jogada <b>x</b>"));
  await p.click('[data-jog="cp_1"]');
  await p.waitForTimeout(300);
  await p.click('#cineRitmo [data-r="real"]');
  await p.waitForFunction(() => document.getElementById("cineTocar").textContent.trim() === "Ver de novo", null, { timeout: 20000 });
  const r = await p.evaluate(() => {
    const { estado: e } = window._jog;
    return {
      dur: e.M.total,
      rivais: document.getElementById("cineRivais").hidden,
      fala: document.getElementById("cineFala").textContent,
      gol: e.M.j.gol,
      b: e.M.K.at(-1).b,
      salvo: JSON.stringify(JSON.parse(localStorage.getItem("ap2027_prancheta_v7")).customPlays),
    };
  });
  chk("gravada toca até o fim, sem rivais, gol reconhecido", r.dur > 3 && r.rivais && r.gol && r.b[1] < 0, { dur: r.dur, fala: r.fala, b: r.b });
  chk("dados da gravada intactos", r.salvo === antes);
  // GIF
  await p.click("#cineLista");
  await p.click('[data-jog="f1"], [data-jog="c7"]');
  await p.waitForTimeout(200);
  const t0 = Date.now();
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), p.click("#cineGif")]);
  const kb = Math.round(fs.statSync(await dl.path()).size / 1024);
  chk("GIF gerado", kb > 50, { kb, s: (Date.now() - t0) / 1000 });
  // voltar do aparelho
  await p.goBack();
  await p.waitForTimeout(200);
  chk("voltar fecha a jogada, app segue aberto", await p.evaluate(() => document.getElementById("cine").hidden && !!document.getElementById("pitchWrap")));
  // abre em outra formação
  await p.evaluate(() => {
    const s = document.getElementById("formSelect");
    s.value = "4-3-3";
    s.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await p.waitForTimeout(300);
  await p.click("#verJogadaBtn");
  await p.waitForTimeout(400);
  const g = await p.evaluate(() => window._jog.estado.gente.map((x) => x && x.name));
  chk("no 4-3-3 a jogada escala os 11 sem repetir", g.every(Boolean) && new Set(g).size === 11, g);
  await p.click("#cineCampo", { position: { x: 5, y: 5 } });
  await p.evaluate(() => {
    window._jog.vai(0);
  });
  await p.waitForTimeout(400);
  const xy = await p.evaluate(() => {
    const e = window._jog.estado,
      q = e.lente.P(e.lente.s.n[4]),
      r = document.getElementById("cineCampo").getBoundingClientRect();
    return [r.left + q[0], r.top + q[1]];
  });
  await p.mouse.click(...xy);
  await p.waitForTimeout(300);
  chk("tocar no jogador mostra a função dele", /\(VOL\)/.test(await p.textContent("#cineFala h3")), await p.textContent("#cineFala h3"));
  // setores e ficha
  await p.click("#cineLista");
  const st = await p.evaluate(() => ({ chips: [...document.querySelectorAll("#focusDrawerBody [data-jcat]")].map((x) => x.dataset.jcat), titulos: [...document.querySelectorAll("#focusDrawerBody .jg-setor h3")].map((x) => x.textContent) }));
  chk("oito setores, nesta ordem", st.titulos.join() === "Simples,Saída de jogo,Triangulações,Ataque,Contra-ataque,Pressão,Defesa,Bola parada" && st.chips.join() === "Todas," + st.titulos.join(), st);
  await p.click('#focusDrawerBody [data-jcat="Pressão"]');
  const pr = await p.evaluate(() => [...document.querySelectorAll("#focusDrawerBody [data-jog]")].map((x) => x.dataset.jog));
  chk("o filtro mostra só o setor", pr.length === 5 && pr.includes("p1") && !pr.includes("c7"), pr);
  await p.click('#focusDrawerBody [data-jog="p1"]');
  const aoLado = await p.evaluate(() => getComputedStyle(document.getElementById("cineFixa")).display !== "none"); // no tablet deitado a ficha fica ao lado do campo
  if (!aoLado) await p.click("#cineFicha");
  await p.waitForTimeout(200);
  const fi = await p.evaluate((lado) => { const d = document.getElementById(lado ? "cineFixa" : "focusDrawer"); return { t: d.textContent, larga: d.scrollWidth > d.clientWidth + 1 }; }, aoLado);
  chk("ficha completa e sem rolar de lado", ["Agora!", "Quando usar", "Erro comum", "Como treinar", "Klopp"].every((x) => fi.t.includes(x)) && !fi.larga, fi);
  if (!aoLado) {
    await p.goBack();
    await p.waitForTimeout(200);
    chk("voltar fecha só a ficha", await p.evaluate(() => document.getElementById("focusDrawer").style.display === "none" && !document.getElementById("cine").hidden));
  } else chk("ficha ao lado não cobre o campo", await p.evaluate(() => document.getElementById("cineFixa").getBoundingClientRect().left >= document.getElementById("cineCampo").getBoundingClientRect().right - 1));
  await p.evaluate(() => window._jog.abre("cp_1"));
  chk("jogada gravada não mostra ficha", await p.evaluate(() => document.getElementById("cineFicha").hidden));
  await p.evaluate(() => window._jog.abre("c11"));
  await p.waitForTimeout(200);
  await p.evaluate(() => window._jog.vai(1));
  await p.waitForTimeout(1600);
  // enquadramento: em toda etapa de toda jogada, quem age e a bola aparecem na tela, e nenhum rival some embaixo de um pino nosso
  const enq = await p.evaluate(() => {
    const J = window._jog, cv = document.getElementById("cineCampo").getBoundingClientRect(), W = cv.width, H = cv.height, fora = [], cobertos = []; let rivais = 0;
    J.todas().filter((x) => !x.custom).forEach((pl) => {
      const M = J.monta(pl);
      M.K.forEach((K, q) => {
        const v = { W, H, C: M.C, mod: M.j.mod, deitado: W > H * 1.35, cam: 0 }, al = J.Cena.enquadra(v, M, q); v.cen = al.cen; v.z = al.z;
        const L = J.Cena.lente(v), r = J.Cena.raio(L.e), dentro = (m, f) => m[0] > -f && m[0] < W + f && m[1] > -f && m[1] < H + f, quem = typeof K.e.quem === "number" ? K.n[K.e.quem] : null;
        if (!dentro(L.P(K.b), 1)) fora.push(pl.id + ":" + q + " bola"); if (quem && !dentro(L.P(quem), 1)) fora.push(pl.id + ":" + q + " dono");
        if (M.j.semRivais) return;
        const prot = J.Cena.protagonistas(M, q), nos = K.n.map((p, i) => [L.P(p), r * (prot.has(i) ? 1.3 : 1)]);
        K.r.forEach((p) => { rivais++; const m = J.Cena.afasta(L.P(p), nos, r); if (nos.some(([a, t]) => Math.hypot(a[0] - m[0], a[1] - m[1]) < t)) cobertos.push(pl.id + ":" + q); });
      });
    });
    return { rivais, fora, cobertos };
  });
  chk("a ação está sempre na tela", enq.fora.length === 0, enq.fora.slice(0, 12));
  chk("nenhum rival escondido", enq.cobertos.length === 0, { de: enq.rivais, n: enq.cobertos.length, onde: enq.cobertos.slice(0, 12) });
});
