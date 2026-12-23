// Base dos testes: servidor próprio, celular e tablet Android, Firebase sempre bloqueado ou simulado.
// Nada aqui chega ao Firebase de verdade.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium, devices } = require("playwright");
const RAIZ = path.join(__dirname, ".."), CHAVE = "ap2027_prancheta_v7";
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const APARELHOS = { celular: devices["Pixel 7"], tablet: devices["Galaxy Tab S4 landscape"] };

// ajuste(caminho, conteúdo) deixa o teste mudar o que o servidor entrega; sinal controla atraso e queda
function servidor(ajuste, sinal = {}) {
  const s = http.createServer((q, r) => {
    const u = q.url.split("?")[0], f = path.join(RAIZ, u === "/" ? "index.html" : path.normalize(u));
    if (sinal.caiu) return q.socket.destroy();
    if (!f.startsWith(RAIZ) || !fs.existsSync(f)) return r.writeHead(404).end();
    let d = fs.readFileSync(f); if (ajuste) d = ajuste(u, d) || d;
    setTimeout(() => r.writeHead(200, { "content-type": TIPO[path.extname(f)] || "application/octet-stream", "cache-control": "no-cache" }).end(d), u === "/sw.js" ? 0 : sinal.atraso || 0);
  });
  return new Promise(ok => s.listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}/`, fecha: () => s.close() })));
}

function placar() {
  let falhas = 0, total = 0;
  return {
    chk: onde => (texto, vale, extra) => { total++; if (!vale) falhas++; if (!vale || process.env.TUDO) console.log(vale ? "  ok  " : "FALHA ", onde, texto, extra === undefined ? "" : JSON.stringify(extra).slice(0, 300)); },
    fim: () => { console.log(falhas ? `FALHOU: ${falhas} de ${total}` : `PASSOU: ${total} conferências`); process.exit(falhas ? 1 : 0); }
  };
}

// Roda o mesmo teste no celular e no tablet, ao mesmo tempo
async function roda(teste, op = {}) {
  const srv = await servidor(), b = await chromium.launch(), pl = placar(); process.env.APP_URL = srv.url;
  await Promise.all(Object.entries(APARELHOS).map(async ([n, d]) => {
    const c = await b.newContext({ ...d, permissions: op.permissoes, serviceWorkers: "block", acceptDownloads: true }), p = await c.newPage(), erros = [], chk = pl.chk(n);
    p.on("pageerror", e => erros.push(e.message)); p.on("dialog", x => x.accept());
    if (op.relogio) await p.clock.install({ time: new Date(op.relogio) });
    await c.route(/gstatic|googleapis|firebase/, r => r.abort());
    try { await p.goto(srv.url); await teste({ p, c, n, chk, S: () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE) }); } catch (e) { chk("o teste chegou ao fim", false, e.message); }
    chk("sem erro no app", !erros.length, erros); await c.close();
  }));
  await b.close(); srv.fecha(); pl.fim();
}
module.exports = { roda, servidor, placar, APARELHOS, CHAVE };
