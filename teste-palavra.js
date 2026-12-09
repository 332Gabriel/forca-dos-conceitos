const m = require("./motor");

function mostrar(rotulo, e) {
  console.log(
    rotulo.padEnd(22),
    m.mascarar(e).padEnd(18),
    "erros:", m.contarErros(e),
    "| ganhou:", m.ganhou(e),
    "| perdeu:", m.perdeu(e)
  );
}

let e = m.criarEstado({ palavra: "ROLLBACK", dicas: [] });
mostrar("início", e);
e = m.chutar(e, "L");          mostrar("letra L", e);
e = m.chutarPalavra(e, "ROLBACK");  mostrar("palavra ROLBACK", e);
e = m.chutarPalavra(e, "ROLBACK");  mostrar("ROLBACK de novo", e);
e = m.chutar(e, "Z");          mostrar("letra Z", e);
e = m.chutarPalavra(e, "ROLLBACK"); mostrar("palavra ROLLBACK", e);
console.log("\nestado final:", e);
