// Roda tudo ao mesmo tempo. Uso: node tests/todos.js (TUDO=1 mostra cada conferência)
const { spawn } = require("child_process"), path = require("path");
const TESTES = ["jogadas", "tela-jogada", "elenco", "jogo", "plano", "imagens", "nuvem", "offline", "telas", "botoes", "campo", "ataque", "seletiva"];
Promise.all(TESTES.map(t => new Promise(ok => {
  const f = spawn(process.execPath, [path.join(__dirname, t + ".js")], { env: process.env }); let s = "";
  f.stdout.on("data", d => s += d); f.stderr.on("data", d => s += d);
  f.on("close", c => { const l = s.trim().split("\n"); console.log((c ? "FALHOU " : "ok     ") + t.padEnd(12), l.at(-1)); if (c || process.env.TUDO) l.slice(0, -1).filter(x => process.env.TUDO || /FALHA|REPROVA|Error/.test(x)).slice(0, process.env.TUDO ? 999 : 8).forEach(x => console.log("    " + x)); ok(c); });
}))).then(r => process.exit(r.some(Boolean) ? 1 : 0));
