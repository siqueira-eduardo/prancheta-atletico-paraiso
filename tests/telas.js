// Todas as abas, nos dois temas: nada passa da largura, contraste, tamanhos de letra e altura dos botões
const { servidor, placar, APARELHOS } = require("./apoio"),
  { chromium, devices } = require("playwright");
(async () => {
  const srv = await servidor(),
    b = await chromium.launch(),
    pl = placar();
  const P = { ...APARELHOS, "celular pequeno": { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } }, "tablet em pé": devices["Galaxy Tab S4"] };
  await Promise.all(
    Object.entries(P).map(async ([n, d]) => {
      const chk = pl.chk(n),
        c = await b.newContext({ ...d, serviceWorkers: "block" });
      const p = await c.newPage(),
        er = [];
      p.on("pageerror", (e) => er.push(e.message));
      await c.route(/gstatic|googleapis|firebase/, (r) => r.abort());
      await p.goto(srv.url);
      await p.waitForTimeout(300);
      await p.evaluate(() => document.body.classList.remove("focus"));
      await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      for (const sol of [0, 1]) {
        await p.evaluate((s) => document.body.classList.toggle("sun", !!s), sol);
        for (const t of ["campo", "diajogo", "elenco", "adversarios", "taticas", "mais"]) {
          await p.evaluate((t) => document.querySelector(`.tab-btn[data-tab="${t}"]`).click(), t);
          const subs = await p.evaluate((t) => [...document.querySelectorAll(`#pane-${t} .subnav button`)].map((x) => x.dataset.sub), t);
          for (const s of subs.length ? subs : [null]) {
            if (s) await p.click(`#pane-${t} .subnav [data-sub="${s}"]`);
            await p.waitForTimeout(80);
            const r = await p.evaluate((t) => {
              const W = document.documentElement.clientWidth,
                o = [];
              const rola = (e) => {
                for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) {
                  const s = getComputedStyle(x);
                  if (/auto|scroll|hidden/.test(s.overflowX)) return true;
                }
                return false;
              };
              document.querySelectorAll(`#pane-${t} *, .topbar *, .tabs *`).forEach((e) => {
                const r = e.getBoundingClientRect();
                if (!r.width || !r.height) return;
                if (r.right > W + 1 && !rola(e)) o.push(`${e.tagName}#${e.id}.${String(e.className.baseVal ?? e.className).slice(0, 30)} ${Math.round(r.right - W)}px`);
              });
              // contraste do texto dos botões
              const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number),
                L = (c) => {
                  const f = (v) => {
                    v /= 255;
                    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
                  };
                  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
                };
              document
                .querySelectorAll(`#pane-${t} button, #pane-${t} .chip, #pane-${t} p, #pane-${t} small, #pane-${t} h2, #pane-${t} label, .topbar button, .tabs button`)
                .forEach((e) => {
                  const r = e.getBoundingClientRect();
                  if (!r.width || !e.textContent.trim() || e.disabled || getComputedStyle(e).opacity < 1) return;
                  let x = e,
                    bg = null;
                  while (x) {
                    const s = getComputedStyle(x);
                    if (s.backgroundImage !== "none") return;
                    const q = rgb(s.backgroundColor);
                    if (q.length < 4 || q[3] === 1) {
                      bg = q;
                      break;
                    }
                    if (q[3] > 0) return;
                    x = x.parentElement;
                  }
                  if (!bg) return;
                  const a = L(rgb(getComputedStyle(e).color)),
                    b2 = L(bg),
                    k = (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05);
                  if (k < 4.3) o.push(`contraste ${k.toFixed(1)} "${e.textContent.trim().slice(0, 24)}" ${e.id || e.className}`);
                });
              const vale = (k) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k)),
                escala = ["xs", "sm", "md", "lg", "xl", "2xl"].map((k) => vale("--fs-" + k)),
                placar = [1, 2, 3, 4].map((k) => vale("--pl-" + k)); // placar, relógio e camisa têm escala própria
              document.querySelectorAll(`#pane-${t} *`).forEach((e) => {
                if (e.childElementCount || !e.textContent.trim() || !e.getClientRects().length || e.closest("svg,.pitch-wrap")) return;
                const f = parseFloat(getComputedStyle(e).fontSize);
                if (!(/Placar AP/.test(getComputedStyle(e).fontFamily) ? placar : escala).includes(f)) o.push(`letra ${f}px "${e.textContent.trim().slice(0, 20)}"`);
              });
              document.querySelectorAll(`#pane-${t} button, .tabs button`).forEach((e) => {
                const r = e.getBoundingClientRect();
                if (r.height && r.height < 40) o.push(`botão baixo ${Math.round(r.height)}px "${e.textContent.trim().slice(0, 20)}"`);
              });
              return [...new Set(o)].slice(0, 6);
            }, t);
            chk(`${sol ? "sol" : "noite"}, ${t} ${s || ""}: cabe na largura, legível e fácil de tocar`, !r.length, r);
          }
        }
      }
      chk("sem erro no app", !er.length, er);
      await c.close();
    }),
  );
  await b.close();
  srv.fecha();
  pl.fim();
})();
