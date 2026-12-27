// Rede primeiro, com limite de tempo: no campo, com sinal fraco, o app abre da cópia guardada em vez de ficar esperando.
// A cada publicação, mude o CACHE junto com VERSAO no index.html: é isso que mostra o aviso de versão nova.
const CACHE = "ap2027-10.0", LIMITE = 3000;
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./escudo.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const guardada = req => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }));
async function redePrimeiro(e) {
  // só conta como resposta depois de baixar inteira; se passar do limite, abre a guardada e termina de baixar por trás
  const rede = fetch(e.request).then(async r => { if (r.status === 200) try { await (await caches.open(CACHE)).put(e.request, r.clone()); } catch {} return r; });
  e.waitUntil(rede.catch(() => {}));
  const tenho = await guardada(e.request);
  if (!tenho) return rede;
  return Promise.race([rede, new Promise(ok => setTimeout(ok, LIMITE, tenho))]).catch(() => tenho);
}
async function guardadaPrimeiro(req) { // bibliotecas com versão no endereço: nunca mudam
  const tenho = await guardada(req); if (tenho) return tenho;
  const r = await fetch(req.url, { mode: "cors", credentials: "omit" }); if (r.ok) (await caches.open(CACHE)).put(req.url, r.clone()); return r;
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) e.respondWith(redePrimeiro(e));
  else if (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) e.respondWith(guardadaPrimeiro(e.request));
  // login e banco do Firebase passam direto, sem cache
});
