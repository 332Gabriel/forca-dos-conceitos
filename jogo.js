// jogo.js — a INTERFACE no terminal. Lê o teclado e imprime.
// Toda regra fica no motor; aqui só se traduz entre o jogador e o motor.

const readline = require("node:readline");
const m = require("./motor");
const { desenharForca } = require("./forca-ascii");

const PALAVRAS = require("./palavras");
const { item: ITEM } = m.sortear(PALAVRAS, [], Math.random()); // o acaso nasce na interface

function mostrar(estado) {
  console.log(desenharForca(m.contarErros(estado)));
  console.log("\n  " + m.mascarar(estado));
  console.log(`  Erros: ${m.contarErros(estado)}/${m.MAX_ERROS}`);
  const erradas = m.letrasErradas(estado);
  if (erradas.length) console.log("  Letras erradas: " + erradas.join(" "));
  if (estado.palavrasChutadas.length) console.log("  Palavras tentadas: " + estado.palavrasChutadas.join(", "));
  m.dicasVisiveis(estado).forEach((d, i) => console.log(`  Dica ${i + 1}: ${d}`));
}

// Decide o que o jogador quis fazer e chama a função certa do motor.
function processar(estado, entrada) {
  if (entrada === "/DICA") return m.usarDica(estado);
  if (entrada === "/GRATIS") return m.usarLetraGratis(estado);
  if (entrada.length === 1) return m.chutar(estado, entrada); // já veio limpa do interpretarEntrada
  return m.chutarPalavra(estado, entrada);
}

// Compara o estado antes e depois para dar o recado ao jogador.
function recado(antes, depois, entrada) {
  if (antes === depois) return "Nada mudou (repetido, esgotado ou comando inválido).";
  if (entrada === "/DICA") return "Dica liberada.";
  if (entrada === "/GRATIS") return "Letra grátis revelada!";
  if (m.contarErros(depois) > m.contarErros(antes)) return "Errou! Perdeu um membro.";
  return "Acertou!";
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.setPrompt("\nSeu chute (letra, palavra, /dica ou /gratis): ");

  let estado = m.criarEstado(ITEM);
  console.log("=== FORCA DOS CONCEITOS ===");
  console.log("Categoria: " + ITEM.categoria);
  mostrar(estado);
  rl.prompt();

  for await (const linha of rl) {
    if (!process.stdin.isTTY) console.log(linha); // ecoa quando a entrada vem de arquivo
    const comando = linha.trim().toUpperCase();
    const { tipo, valor } = m.interpretarEntrada(linha);
    const ehComando = comando === "/DICA" || comando === "/GRATIS";
    if (!ehComando && (tipo === "vazia" || tipo === "invalida")) {
      console.log(tipo === "vazia" ? "  → Digite alguma coisa." : `  → "${valor}" não vale. Só letras de A a Z.`);
      rl.prompt();
      continue;
    }
    const entrada = ehComando ? comando : valor;
    const novo = processar(estado, entrada);
    console.log("  → " + recado(estado, novo, entrada));
    estado = novo;
    mostrar(estado);

    if (m.ganhou(estado)) { console.log("\n🎉 Você ganhou! A palavra era " + estado.palavra + "\n" + ITEM.explicacao); break; }
    if (m.perdeu(estado)) { console.log("\n💀 Você perdeu. A palavra era " + estado.palavra + "\n" + ITEM.explicacao); break; }
    rl.prompt();
  }
  rl.close();
}

main();
