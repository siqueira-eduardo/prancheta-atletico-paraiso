// Confere todas as jogadas do index.html com as regras de um campo de verdade. Uso: node tests/jogadas.js
const fs = require("fs"), path = require("path"), valida = require("./valida.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const corta = (ini, fim) => { const i = html.indexOf(ini), j = html.indexOf(fim, i); if (i < 0 || j < 0) throw new Error("não achei " + ini); return html.slice(i, j + fim.length); };
const Motor = eval(corta("const Motor = (() => {", "\n    })();") + ";Motor");
const JOGADAS = eval(corta("const BASE_PLAYS = [", "\n    ];") + ";BASE_PLAYS");
let ruins = 0; const ids = new Set();
for (const j of JOGADAS) {
  const r = valida(Motor, j); if (ids.has(j.id)) r.err.push("id repetido"); ids.add(j.id); if (r.err.length) ruins++;
  console.log(r.err.length ? "REPROVA" : "passa  ", j.id.padEnd(4), `${r.total.toFixed(1)} s`.padStart(7), `bloco ${r.lmax.toFixed(0)} m`.padStart(11), `pico ${r.vmax.toFixed(1)} m/s`, " " + j.name); r.err.forEach(e => console.log("          -", e));
}
console.log(ruins ? `${ruins} de ${JOGADAS.length} jogadas reprovadas` : `${JOGADAS.length} jogadas aprovadas`); process.exit(ruins ? 1 : 0);
