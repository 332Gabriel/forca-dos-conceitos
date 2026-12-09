const m = require("./motor");

console.log("=== interpretarEntrada ===");
const entradas = ["e", "  E  ", "", "   ", "2", "@", "é", "ç", "Ã", "a1", "endpoint",
  "load   balancer", "two-phase commit", "Requisição", "-AB", "ab!"];
for (const t of entradas) {
  const r = m.interpretarEntrada(t);
  console.log(JSON.stringify(t).padEnd(20), "→", r.tipo.padEnd(9), JSON.stringify(r.valor));
}

console.log("\n=== chute de palavra tolerante ===");
let e = m.criarEstado({ palavra: "LOAD BALANCER", dicas: [] });
for (const t of ["LOADBALANCER"]) {
  const depois = m.chutarPalavra(e, t);
  console.log(t.padEnd(16), "→ ganhou:", m.ganhou(depois), "| erros:", m.contarErros(depois));
}
e = m.chutarPalavra(e, "LOAD BALANCE");
e = m.chutarPalavra(e, "LOAD-BALANCE"); // mesma tentativa errada, escrita diferente
console.log("LOAD BALANCE + LOAD-BALANCE → erros:", m.contarErros(e), "(a segunda é repetição)");
