// Jogo: um botão conduz a partida, minutos com acréscimo, rodízio, resumo e relógio à prova de falhas
const { roda } = require("./apoio");
roda(
  async ({ p, c, n, chk, S }) => {
    await p.clock.runFor(600);
    const D = async () => (await S()).day;
    const T = (s) => p.textContent(s);
    const anda = async (m) => {
      await p.clock.fastForward(m * 60000);
      await p.clock.runFor(1100);
    };
    await p.click("#focusPlacarBtn");
    chk("painel: um botão só para começar", (await T("#pjFase")).includes("Começar o jogo"));
    await p.click("#pjFase");
    await p.clock.runFor(1200);
    chk("começou", (await T("#fpPer")) === "1ºT" && (await p.locator("#focusPlacarBtn .rodando").count()) === 1);
    await anda(20);
    await p.click('[data-pj="gh+"]');
    await p.locator('[data-lance="autor"]').nth(9).click();
    await p.clock.runFor(300);
    const g = (await D()).events[0];
    chk("gol no minuto certo", g.type === "Gol" && g.mj === "21", g);
    await p.evaluate(() => document.querySelector('[data-lance="fechar"],[data-lance="semassist"]')?.click());
    await p.evaluate(() => {
      document.body.classList.remove("focus");
      document.querySelector('[data-t="diajogo"],[data-tab="diajogo"],[data-aba="diajogo"]')?.click();
    });
    await p.clock.runFor(400);
    chk("aviso de rodízio aparece", await p.isVisible("#sugAviso"), await T("#sugAviso"));
    await p.click("#sugAviso");
    await p.clock.runFor(300);
    const par = (await p.locator("[data-sug]").first().getAttribute("data-sug")).split("|");
    await p.locator("[data-sug]").first().click();
    await p.clock.runFor(300);
    chk("a troca abre a placa para o árbitro", (await p.isVisible("#placa")) && /\S/.test(await T("#plSai")) && /\S/.test(await T("#plEntra")), [await T("#plSai"), await T("#plEntra")]);
    await p.click("#placaOk");
    await p.clock.runFor(100);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem("ap2027_prancheta_v7")));
    chk(
      "troca sugerida aplicada e na súmula",
      st.modes.campo11.starterIds.includes(par[1]) && !st.modes.campo11.starterIds.includes(par[0]) && st.day.events[0].type === "Sub",
      st.day.events[0].text,
    );
    await anda(26.5);
    chk("acréscimo no texto", /acréscimo de/.test(await T("#clockTarget")), await T("#clockTarget"));
    await p.evaluate(() => window._score("a", 1));
    await p.clock.runFor(200);
    chk("gol nos acréscimos vira 45+2", (await D()).events[0].mj === "45+2", (await D()).events[0].mj);
    await p.click("#faseBtn");
    await p.clock.runFor(300);
    chk("intervalo", (await D()).period === "Intervalo" && !(await p.evaluate(() => window._relogio.rodando())));
    await p.clock.runFor(20000);
    await p.click("#faseDesfaz");
    await p.clock.runFor(1000);
    const v = await D();
    chk("voltar recupera os segundos", v.period === "1ºT" && (await p.evaluate(() => window._relogio.rodando())));
    const sec = await p.evaluate(() => document.getElementById("clockDisplay").textContent);
    chk("relógio não perdeu tempo", /^46:5|^47:/.test(sec), sec);
    await p.click("#faseBtn");
    await anda(15);
    chk("depois de 90 s não dá mais para voltar", !(await p.isVisible("#faseDesfaz")));
    await p.click("#faseBtn");
    await p.clock.runFor(1100);
    chk("2º tempo começa em 45:00", /^45:0/.test(await T("#clockDisplay")), await T("#clockDisplay"));
    await anda(10);
    await p.evaluate(() => window._score("a", 1));
    await p.clock.runFor(200);
    chk("gol do 2º tempo", (await D()).events[0].mj === "56", (await D()).events[0].mj);
    const jt = await D();
    const soma = Object.values(jt.timePlayed).reduce((a, x) => a + x, 0);
    chk("intervalo não conta minuto jogado", Math.abs(soma / 11 - (46 + 20 / 60 + 10 + 1) * 60) < 100, soma / 11 / 60);
    await p.locator("#eventsLog [data-evdel]").first().click();
    await p.clock.runFor(200);
    chk("apagar lance também desce o placar", (await D()).scoreA === 1);
    await p.evaluate(() => document.querySelector('[data-sub="rodizio"]').click());
    await p.clock.runFor(300);
    await p.evaluate(() => document.querySelector('[data-sub="placar"]').click());
    await anda(36);
    await p.click("#faseBtn");
    await p.clock.runFor(300);
    chk("fim", (await T("#faseBtn")).includes("Salvar partida"));
    await p.click("#faseBtn");
    await p.clock.runFor(500);
    const f = await p.evaluate(() => ({ t: document.getElementById("resumoTxt")?.value, d: JSON.parse(localStorage.getItem("ap2027_prancheta_v7")).day }));
    chk("resumo com 45+2", /45\+2'/.test(f.t) && f.d.sec === 0 && f.d.period === "1ºT", f.t);
    // futsal: faltas zeram no intervalo e somam no fim
    await p.evaluate(() => {
      document.getElementById("focusDrawerClose")?.click();
      closeModal && 0;
      [...document.querySelectorAll('.mod-btn[data-mod="futsal"]')][0]?.click();
    });
    await p.clock.runFor(300);
    await p.evaluate(() => {
      document.getElementById("faseBtn").click();
      for (let i = 0; i < 6; i++) window._foul("h", 1);
    });
    await p.clock.runFor(1500);
    const mod = await p.evaluate(() => JSON.parse(localStorage.getItem("ap2027_prancheta_v7")).mode);
    await p.evaluate(() => {
      document.getElementById("faseBtn").click();
      document.getElementById("faseBtn").click();
    });
    await p.clock.runFor(300);
    const fs = await D();
    chk("futsal: faltas zeram no 2º tempo", mod === "futsal" && fs.foulsH === 0 && fs.faltas1.h === 6, [mod, fs.foulsH, fs.faltas1]);

    // fechar e reabrir com o jogo rolando; e o relógio esquecido ligado
    await p.evaluate(() => window._relogio.zerar());
    await p.evaluate(() => document.getElementById("faseBtn").click());
    await anda(5);
    await p.reload();
    await p.clock.runFor(1200);
    chk(
      "reabrir com o jogo rolando: relógio segue certo",
      /^05:0/.test(await T("#clockDisplay")) && (await p.evaluate(() => window._relogio.rodando())),
      await T("#clockDisplay"),
    );
    const env = await p.evaluate(() => {
      window.__n = 0;
      const f = window._sync.push;
      window._sync.push = () => {
        window.__n++;
        f();
      };
      return 0;
    });
    await p.clock.runFor(30000);
    chk("relógio rodando não fica mandando para a nuvem", (await p.evaluate(() => window.__n)) === 0);
    await p.goto("about:blank");
    await p.clock.fastForward(5 * 3600000);
    await p.goto(process.env.APP_URL);
    await p.clock.runFor(1500);
    chk(
      "relógio esquecido ligado para no último tempo salvo",
      !(await p.evaluate(() => window._relogio.rodando())) && /^05:3/.test(await T("#clockDisplay")),
      await T("#clockDisplay"),
    );
  },
  { relogio: "2027-01-10T16:00:00" },
);
