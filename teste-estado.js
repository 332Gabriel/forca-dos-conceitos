const { criarEstado } = require("./motor");

const item = {
  palavra: "ROLLBACK",
  dicas: [
    "Termo de banco de dados.",
    "Desfaz uma transação que deu errado, voltando ao estado anterior.",
  ],
};

const estado = criarEstado(item);
console.log(estado);
