// Elenco: chamada com um toque, quem entra, texto do grupo, foto enquadrada, backup
const { roda } = require("./apoio");
roda(
  async ({ p, c, n, chk, S }) => {
    await p.waitForTimeout(600);
    const aba = async (t) => {
      await p.evaluate((t) => {
        const x = [...document.querySelectorAll("[data-tab],[data-aba],[data-t]")].find((e) => (e.dataset.tab || e.dataset.aba || e.dataset.t) === t);
        if (document.body.classList.contains("focus")) document.body.classList.remove("focus");
        x && x.click();
      }, t);
      await p.waitForTimeout(300);
    };
    await p.evaluate(() => window._abrir && window._abrir("elenco"));
    await aba("elenco");
    const s0 = await S();
    const tit = s0.modes.campo11.starterIds[5];
    chk(
      "contas batem",
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem("ap2027_prancheta_v7"));
        const q = [...document.querySelectorAll("#elencoContas b")].map((e) => +e.textContent);
        const t = s.tournaments.find((x) => x.id === s.activeTournamentId);
        return q.reduce((a, b) => a + b, 0) === t.squadIds.length;
      }),
    );
    const inscritos = s0.tournaments.find((x) => x.id === s0.activeTournamentId).squadIds;
    const nomes = await p.locator(".el-linha strong").allTextContents();
    chk("lista só quem está no campeonato", nomes.length === inscritos.length && !nomes.some((x) => ["Daniel Negão", "Ialisson", "Ronielson", "Jonatas"].includes(x)), nomes);
    await p.click('[data-ef="Cadastro"]');
    chk("o cadastro completo está a um toque", (await p.locator(".el-linha").count()) === s0.players.length);
    await p.click('[data-ef="Todos"]');
    chk("sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const alvo = await p.evaluate(() => {
      let m = 99;
      document.querySelectorAll(".el-pres button").forEach((b) => {
        const r = b.getBoundingClientRect();
        m = Math.min(m, r.width, r.height);
      });
      return m;
    });
    chk("alvo de toque >= 44", alvo >= 43.5, alvo);
    // 1 toque: titular fora => pergunta quem entra
    await p.click(`.el-linha[data-id="${tit}"] [data-pres="Ausente"]`);
    await p.waitForTimeout(400);
    const s1 = await S();
    chk("um toque marca ausente", s1.players.find((x) => x.id === tit).pres === "Ausente");
    chk("pergunta quem entra", /Quem entra/.test(await p.textContent("#focusDrawer")));
    await p.locator("#focusDrawerBody [data-lance]").first().click();
    await p.waitForTimeout(300);
    const s2 = await S();
    chk("trocou sem virar lance na súmula", !s2.modes.campo11.starterIds.includes(tit) && s2.day.events.length === s0.day.events.length, s2.day.events.slice(0, 1));
    await p.click('#elencoContas [data-ef="Ausente"]');
    await p.waitForTimeout(200);
    chk("filtro por presença", (await p.locator(".el-linha").count()) === s2.players.filter((x) => x.pres === "Ausente").length);
    await p.click('#elencoContas [data-ef="Ausente"]');
    // texto da chamada
    await p.evaluate(() => {
      navigator.share = undefined;
    });
    await p.click("#enviarChamadaBtn");
    await p.waitForTimeout(300);
    const t = await p.evaluate(() => navigator.clipboard.readText().catch(() => ""));
    chk("chamada para o grupo", t.startsWith("*CHAMADA") && /✅ \*Vão \(\d+\)\*/.test(t), t.slice(0, 150));
    await p.click("#novaChamadaBtn");
    await p.waitForTimeout(300);
    chk(
      "nova chamada zera",
      (await S()).players.filter((x) => inscritos.includes(x.id)).every((x) => x.pres === "Dúvida"),
    );
    // foto com enquadramento, inclusive de quem tem foto do grupo
    await p.locator(".el-linha", { hasText: "Enrique" }).first().locator(".el-abre").click();
    await p.waitForTimeout(300);
    const buf = await p.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 900;
      c.height = 1200;
      const x = c.getContext("2d");
      x.fillStyle = "#4a7";
      x.fillRect(0, 0, 900, 1200);
      x.fillStyle = "#e8b";
      x.beginPath();
      x.arc(450, 420, 180, 0, 7);
      x.fill();
      return c.toDataURL("image/jpeg").split(",")[1];
    });
    await p.setInputFiles("#pmPhoto", { name: "f.jpg", mimeType: "image/jpeg", buffer: Buffer.from(buf, "base64") });
    await p.waitForTimeout(400);
    await p.evaluate(() => {
      const z = document.getElementById("pmZoom");
      z.value = 1.6;
      z.dispatchEvent(new Event("input"));
    });
    const r = await p.locator("#pmCorte").boundingBox();
    await p.mouse.move(r.x + 75, r.y + 75);
    await p.mouse.down();
    await p.mouse.move(r.x + 75, r.y + 100, { steps: 4 });
    await p.mouse.up();
    await p.click("#playerForm button[type=submit]");
    await p.waitForTimeout(300);
    await p.reload();
    await p.waitForTimeout(600);
    const s3 = await S(),
      en = s3.players.find((x) => x.name === "Enrique");
    chk("foto enviada vale sobre a do grupo e fica", en.fotoMinha && en.photo.length > 3000, en.photo.length);
    await p.evaluate(() => document.body.classList.remove("focus"));
    await aba("elenco");
    await p.locator(".el-linha", { hasText: "Enrique" }).first().locator(".el-abre").click();
    await p.click("#pmTiraFoto");
    await p.click("#playerForm button[type=submit]");
    await p.waitForTimeout(300);
    chk("tirar foto volta para a do grupo", !(await S()).players.find((x) => x.name === "Enrique").photo);
    // remover titular não desloca os outros
    const s4 = await S(),
      ids = s4.modes.campo11.starterIds,
      rem = ids[3];
    await p.evaluate((id) => window._editP(id), rem);
    await p.click("#pmDel");
    await p.waitForTimeout(300);
    const n4 = (await S()).modes.campo11.starterIds;
    chk("remover não desloca os demais", n4.length === 11 && n4.every((x, i) => (i === 3 ? x !== rem : x === ids[i])) && new Set(n4).size === 11);

    // backup adulterado: a foto que não é imagem é descartada e nada executa; backup bom entra e guarda a versão anterior
    const bk = await S();
    bk.players[0].name = '<img src=x onerror="window.__XSS=1">';
    bk.players[1].photo = '" onerror="window.__XSS=1" x="';
    bk.players[2].photo = 'data:image/png;base64,AAAA" onerror="window.__XSS=1" x="';
    await p.setInputFiles("#impJsonInput", { name: "b.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bk)) });
    await p.waitForTimeout(1200);
    await p.evaluate(() => {
      document.body.classList.remove("focus");
      document.querySelector('.tab-btn[data-tab="elenco"]').click();
    });
    await p.waitForTimeout(300);
    chk("backup adulterado não executa nada", !(await p.evaluate(() => window.__XSS)) && (await S()).players[1].photo === "");
    chk("importar guarda a versão anterior", await p.evaluate(() => !!localStorage.getItem("ap2027_prancheta_v7_antes_import")));
    await p.setInputFiles("#impJsonInput", { name: "b.json", mimeType: "application/json", buffer: Buffer.from('{"oi":1}') });
    await p.waitForTimeout(300);
    chk("arquivo que não é backup é recusado", (await S()).players.length === bk.players.length);
    // posição editada à mão não volta sozinha ao reabrir
    await p.evaluate(() => {
      const k = "ap2027_prancheta_v7",
        s = JSON.parse(localStorage.getItem(k));
      s.players.find((x) => x.name === "Jonatas").pos = "ATA";
      localStorage.setItem(k, JSON.stringify(s));
    });
    await p.reload();
    await p.waitForTimeout(400);
    chk("posição editada continua ao reabrir", (await S()).players.find((x) => x.name === "Jonatas").pos === "ATA");
  },
  { permissoes: ["clipboard-read", "clipboard-write"] },
);
