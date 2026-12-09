const m = require("./motor");

function mostrar(rotulo, e) {
  console.log(
    rotulo.padEnd(12),
    m.mascarar(e).padEnd(18),
    "erros:", m.contarErros(e),
    "| ganhou:", m.ganhou(e),
    "| perdeu:", m.perdeu(e)
  );
}

console.log("=== Partida 1: ROLLBACK (vitória) ===");
let e = m.criarEstado({ palavra: "ROLLBACK", dicas: [] });
mostrar("início", e);
for (const letra of ["O", "X", "L", "R", "Z", "B", "A", "C", "K"]) {
  e = m.chutar(e, letra);
  mostrar("chutou " + letra, e);
}

console.log("\n=== Partida 2: LOAD BALANCER (derrota) ===");
let d = m.criarEstado({ palavra: "LOAD BALANCER", dicas: [] });
mostrar("início", d);
for (const letra of ["A", "Q", "W", "Y", "U", "I", "P", "L"]) {
  d = m.chutar(d, letra);
  mostrar("chutou " + letra, d);
}

console.log("\n=== A função é pura? ===");
const antes = m.criarEstado({ palavra: "ENDPOINT", dicas: [] });
const depois = m.chutar(antes, "E");
console.log("antes.letrasChutadas: ", antes.letrasChutadas);
console.log("depois.letrasChutadas:", depois.letrasChutadas);
console.log("mesmo objeto?", antes === depois);
