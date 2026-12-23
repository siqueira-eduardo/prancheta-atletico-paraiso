// Nuvem simulada: quem vence, o que fica guardado e quando envia. Nada chega ao Firebase de verdade
const { servidor, placar, APARELHOS, CHAVE: K } = require("./apoio"),
  { chromium } = require("playwright");
const FALSO = `(()=>{const N={get d(){return JSON.parse(localStorage.getItem('__nuvem')||'null')},set d(v){localStorage.setItem('__nuvem',JSON.stringify(v))}};const cb=[];let u=localStorage.getItem('__login')?{uid:'u1',email:'teste@x.com'}:null;
const auth=()=>({onAuthStateChanged(f){cb.push(f);setTimeout(()=>f(u),150)},signInWithPopup:async()=>{localStorage.setItem('__login','1');u={uid:'u1',email:'teste@x.com'};cb.forEach(f=>f(u))},signOut:async()=>{localStorage.removeItem('__login');u=null;cb.forEach(f=>f(u))}});auth.GoogleAuthProvider=function(){};
const doc={get:async()=>({exists:!!N.d,data:()=>N.d}),set:async v=>{if(!navigator.onLine)return new Promise(()=>{});N.d={...(N.d||{}),...v};localStorage.setItem('__envios',(+localStorage.getItem('__envios')||0)+1)}};
window.firebase={initializeApp(){},auth,firestore:()=>({enablePersistence:()=>Promise.resolve(),collection:()=>({doc:()=>doc})})};})();`;
(async () => {
  const srv = await servidor(),
    b = await chromium.launch(),
    pl = placar(),
    chk = pl.chk("nuvem"),
    T = [];
  async function caso(nome, prep, f) {
    const c = await b.newContext({ ...APARELHOS.celular, serviceWorkers: "block" });
    const p = await c.newPage();
    const er = [];
    p.on("pageerror", (e) => er.push(e.message));
    p.on("dialog", (d) => d.accept());
    await c.route(/gstatic|googleapis|firebase/, (r) => r.fulfill({ contentType: "text/javascript", body: r.request().url().includes("app-compat") ? FALSO : "" }));
    await p.goto(srv.url);
    await p.waitForTimeout(400);
    await p.evaluate(prep, K);
    await p.reload();
    await p.waitForTimeout(700);
    const ver = () =>
      p.evaluate((K) => {
        const n = (t) => {
          try {
            return JSON.parse(t).players[0].name;
          } catch {
            return null;
          }
        };
        const nv = JSON.parse(localStorage.getItem("__nuvem") || "null");
        return {
          local: n(localStorage.getItem(K)),
          gols: JSON.parse(localStorage.getItem(K)).day.scoreA,
          nuvem: nv && n(nv.estado),
          gnuvem: nv && JSON.parse(nv.estado).day.scoreA,
          envios: +localStorage.getItem("__envios") || 0,
          cs: n(localStorage.getItem(K + "_antes_sync")),
          cn: n(localStorage.getItem(K + "_antes_nuvem")),
          frase: document.getElementById("nvFrase").textContent,
          aviso: document.getElementById("aviso").hidden ? "" : document.getElementById("aviso").innerText,
        };
      }, K);
    const espera = (t) => p.waitForTimeout(t);
    try {
      await f({ p, c, ver, espera, nome });
    } catch (e) {
      chk(nome + ": chegou ao fim", false, e.message);
    }
    chk(nome + ": sem erro", !er.length, er);
    await c.close();
  }
  const nuvemCom = (nome, dt) =>
    new Function(
      "K",
      `const s=JSON.parse(localStorage.getItem(K));s.players[0].name='${nome}';localStorage.setItem('__nuvem',JSON.stringify({estado:JSON.stringify(s),ts:Date.now()+(${dt})}));localStorage.setItem('__login','1');`,
    );
  T.push(
    caso("nuvem vazia", new Function("K", "localStorage.setItem('__login','1')"), async (o) => {
      await o.espera(500);
      const v = await o.ver();
      chk("primeira vez envia uma vez só", v.nuvem === "Eugênio" && v.envios === 1 && /Tudo salvo/.test(v.frase), v);
      await o.p.reload();
      await o.espera(1500);
      const w = await o.ver();
      chk("reabrir sem mudar nada não envia de novo", w.envios === 1 && /Tudo salvo/.test(w.frase), w);
      await o.p.evaluate(() => {
        for (let i = 0; i < 5; i++) window._score("a", 1);
      });
      await o.espera(2200);
      const x = await o.ver();
      chk("5 gols seguidos viram um envio", x.gnuvem === 5 && x.envios === 2, x);
    }),
  );
  T.push(
    caso("aparelho novo", nuvemCom("Nuvem", -86400000), async (o) => {
      await o.espera(1500);
      const v = await o.ver();
      chk("primeira entrada recebe a nuvem, mesmo mais antiga", v.local === "Nuvem" && v.cs === "Eugênio" && v.envios === 0, v);
    }),
  );
  T.push(
    caso("jogo sem internet", new Function("K", "localStorage.setItem('__login','1')"), async (o) => {
      await o.espera(500);
      await o.c.setOffline(true);
      await o.espera(200);
      await o.p.evaluate(() => {
        window._score("a", 1);
        window._score("a", 1);
      });
      await o.espera(2000);
      let v = await o.ver();
      chk("sem internet fica só no aparelho", v.gols === 2 && v.gnuvem === 0 && /sem internet/.test(v.frase), v);
      // enquanto isso, outro aparelho mexeu ANTES dos gols: este vence, mas a versão do outro fica guardada
      await o.p.evaluate((K) => {
        const n = JSON.parse(localStorage.getItem("__nuvem")),
          s = JSON.parse(n.estado);
        s.players[0].name = "Tablet";
        localStorage.setItem("__nuvem", JSON.stringify({ estado: JSON.stringify(s), ts: +localStorage.getItem(K + "_ts") - 500 }));
      }, K);
      await o.c.setOffline(false);
      await o.espera(2500);
      v = await o.ver();
      chk("internet volta: envia os gols e guarda a versão do outro", v.gnuvem === 2 && v.nuvem === "Eugênio" && v.cn === "Tablet" && /Tudo salvo/.test(v.frase), v);
    }),
  );
  T.push(
    caso("outro aparelho mais novo com o app aberto", new Function("K", "localStorage.setItem('__login','1')"), async (o) => {
      await o.espera(600);
      await o.p.evaluate(() => {
        const n = JSON.parse(localStorage.getItem("__nuvem")),
          s = JSON.parse(n.estado);
        s.players[0].name = "Tablet";
        localStorage.setItem("__nuvem", JSON.stringify({ estado: JSON.stringify(s), ts: Date.now() + 500 }));
      });
      await o.p.evaluate(() => window._relogio.iniciar());
      await o.p.evaluate(() => window._sync.conferir());
      await o.espera(200);
      let v = await o.ver();
      chk("com o relógio rodando, não atrapalha", v.aviso === "" && v.local === "Eugênio", v.frase);
      await o.p.evaluate(() => window._relogio.pausar());
      await o.espera(100);
      v = await o.ver();
      chk("relógio parado mostra o aviso", /Atualizar/.test(v.aviso), v.aviso);
      {
        await o.p.click('#aviso [data-av="sim"]');
        await o.espera(1500);
        v = await o.ver();
        chk("Atualizar traz a versão do outro", v.local === "Tablet" && v.cs === "Eugênio", v);
      }
    }),
  );
  T.push(
    caso("nuvem recusa", new Function("K", "localStorage.setItem('__login','1')"), async (o) => {
      await o.espera(500);
      await o.p.evaluate(() => {
        const f = window.firebase.firestore();
        f.collection().doc().set = async () => {
          throw Object.assign(new Error("exceeds the maximum allowed size"), { code: "invalid-argument" });
        };
        window._score("a", 1);
      });
      await o.espera(2000);
      const d = await o.p.textContent("#syncCard");
      chk("explica quando passa do tamanho", /passaram do tamanho/.test(d), d.replace(/\s+/g, " "));
    }),
  );

  // relógio rodando não pode gravar o estado velho por cima do que chegou da nuvem; e a cópia é recuperável
  T.push(
    caso("relógio ligado", new Function("K", "localStorage.setItem('__login','1')"), async (o) => {
      await o.espera(500);
      await o.p.evaluate(() => window._relogio.iniciar());
      await o.espera(1300);
      await o.p.evaluate((K) => {
        const s = JSON.parse(localStorage.getItem(K));
        s.players[0].name = "Tablet";
        localStorage.setItem("__nuvem", JSON.stringify({ estado: JSON.stringify(s), ts: Date.now() + 1000 }));
      }, K);
      await o.p.reload();
      await o.espera(3000);
      let v = await o.ver();
      chk("a versão da nuvem fica, no aparelho e na nuvem", v.local === "Tablet" && v.nuvem === "Tablet" && v.cs === "Eugênio", v);
      await o.p.evaluate(() => {
        window._relogio.pausar();
        document.body.classList.remove("focus");
        document.querySelector('.tab-btn[data-tab="mais"]').click();
        document.querySelector('#pane-mais .chip[data-sub="sync"]').click();
      });
      await o.p.click('[data-volta="sync"]');
      await o.espera(2800);
      v = await o.ver();
      chk("recuperar a cópia volta tudo e atualiza a nuvem", v.local === "Eugênio" && v.nuvem === "Eugênio", v);
      await o.p.evaluate(() => {
        document.body.classList.remove("focus");
        document.querySelector('.tab-btn[data-tab="mais"]').click();
        document.querySelector('#pane-mais .chip[data-sub="sync"]').click();
      });
      await o.p.click("#syncSair");
      await o.espera(300);
      chk("sair da conta", await o.p.isVisible("#syncStatus"));
      await o.p.click("#syncStatus");
      await o.espera(700);
      chk("entrar de novo", /teste@x/.test(await o.p.textContent("#syncCard")));
    }),
  );

  await Promise.all(T);
  await b.close();
  srv.fecha();
  pl.fim();
})();
