// Sem internet, sinal fraco e aviso de versão nova (service worker de verdade; Firebase inalcançável)
const fs = require("fs"),
  path = require("path"),
  { servidor, placar, APARELHOS } = require("./apoio"),
  { chromium } = require("playwright");
(async () => {
  let versao = "",
    marca = "";
  const sinal = {},
    pl = placar(),
    chk = pl.chk("offline");
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"),
    swjs = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  chk("VERSAO do app igual ao CACHE do sw.js", swjs.includes(`"ap2027-${html.match(/const VERSAO = "([^"]+)"/)[1]}"`));
  const srv = await servidor(
    (u, d) =>
      u === "/sw.js" && versao
        ? Buffer.from(String(d).replace(/ap2027-[\d.]+/, versao))
        : (u === "/" || u === "/index.html") && marca
          ? Buffer.from(String(d).replace("<title>", "<title>" + marca))
          : null,
    sinal,
  );
  const U = srv.url;
  const b = await chromium.launch({ args: ["--host-resolver-rules=MAP *.gstatic.com 127.0.0.1:1, MAP *.googleapis.com 127.0.0.1:1"] });
  const c = await b.newContext(APARELHOS.celular);
  const p = await c.newPage();
  const er = [];
  p.on("pageerror", (e) => er.push(e.message));
  await p.goto(U);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(500);
  chk("primeira visita não mostra aviso de versão", await p.locator("#aviso").isHidden());
  const abre = async () => {
    const t = Date.now();
    await p.reload({ waitUntil: "commit" });
    await p.waitForSelector("#faseBtn", { state: "attached", timeout: 15000 });
    return Date.now() - t;
  };
  sinal.atraso = 9000;
  let t = await abre();
  chk("sinal fraco (9 s por arquivo): abre em até 5 s", t < 5000, t + " ms");
  sinal.atraso = 0;
  await p.waitForTimeout(300);
  sinal.caiu = true;
  t = await abre();
  chk("sem rede nenhuma: abre", t < 5000, t + " ms");
  chk(
    "escudo aparece sem rede",
    (await p.evaluate(async () => {
      const i = new Image();
      i.src = "escudo.png";
      await i.decode();
      return i.width;
    })) > 100,
  );
  sinal.caiu = false;
  marca = "NOVA ";
  await p.reload();
  await p.waitForTimeout(400);
  chk("com rede: abre sempre a mais nova", /^NOVA/.test(await p.title()), await p.title());
  versao = "ap2027-teste9";
  await p.evaluate(() => {
    document.body.classList.remove("focus");
    document.querySelector('.tab-btn[data-tab="mais"]').click();
    document.querySelector('#pane-mais .chip[data-sub="sync"]').click();
  });
  await p.click("#versaoBtn");
  await p.waitForTimeout(1500);
  const a = await p
    .locator("#aviso")
    .innerText()
    .catch(() => "");
  chk("versão publicada com o app aberto: mostra o aviso", /versão nova/.test(a), a);
  chk("cópia velha do cache some", (await p.evaluate(() => caches.keys())).join() === "ap2027-teste9");
  await p.click('#aviso [data-av="sim"]');
  await p.waitForTimeout(1000);
  chk("Atualizar recarrega e o aviso some", await p.locator("#aviso").isHidden());
  chk("sem erro", !er.length, er);
  await b.close();
  srv.fecha();
  pl.fim();
})();
