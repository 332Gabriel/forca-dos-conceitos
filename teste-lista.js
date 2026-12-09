const m = require("./motor");
const PALAVRAS = require("./palavras");

console.log("=== Validação da lista ===");
let problemas = 0;
const vistas = new Set();
for (const it of PALAVRAS) {
  const erro = (msg) => { problemas++; console.log("  ❌", it.palavra, "→", msg); };
  if (!/^[A-Z][A-Z -]*[A-Z]$/.test(it.palavra)) erro("palavra com caractere inválido");
  if (vistas.has(it.palavra)) erro("palavra duplicada");
  vistas.add(it.palavra);
  if (it.dicas.length !== 2) erro("não tem exatamente 2 dicas");
  if (!it.categoria) erro("sem categoria");
  if (!it.explicacao) erro("sem explicação");
  // a dica não pode entregar a resposta
  const semAcento = (t) => t.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  it.dicas.forEach((d, i) => { if (semAcento(d).includes(it.palavra)) erro(`dica ${i + 1} contém a resposta`); });
}
const porCategoria = {};
PALAVRAS.forEach((it) => (porCategoria[it.categoria] = (porCategoria[it.categoria] || 0) + 1));
console.log("Total:", PALAVRAS.length, "| problemas:", problemas);
console.table(porCategoria);

console.log("=== Sorteio ===");
let usadas = [];
const sequencia = [];
for (let i = 0; i < PALAVRAS.length * 3; i++) {
  const r = m.sortear(PALAVRAS, usadas, Math.random());
  usadas = r.usadas;
  sequencia.push(r.item.palavra);
}
const rodada1 = sequencia.slice(0, PALAVRAS.length);
console.log("1ª volta: todas diferentes?", new Set(rodada1).size === PALAVRAS.length);
const seguidas = sequencia.filter((p, i) => i > 0 && p === sequencia[i - 1]).length;
console.log("Repetidas em sequência em 3 voltas:", seguidas);
console.log("Primeiras 6 sorteadas:", sequencia.slice(0, 6).join(", "));

console.log("\n=== Pureza do sorteio ===");
const a = m.sortear(PALAVRAS, [], 0.5);
const b = m.sortear(PALAVRAS, [], 0.5);
console.log("Mesmo número aleatório → mesmo item?", a.item.palavra === b.item.palavra, `(${a.item.palavra})`);
