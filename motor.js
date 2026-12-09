// motor.js — a LÓGICA do jogo. Não lê teclado, não imprime nada.
// Assim dá para trocar o terminal por um navegador sem mexer aqui.

const MAX_ERROS = 6;   // cabeça, tronco, 2 braços, 2 pernas
const MAX_DICAS = 2;

// Cria o estado de uma partida nova a partir de um item da lista de palavras.
function criarEstado(item) {
  return {
    palavra: item.palavra,       // ex.: "ROLLBACK"
    dicas: item.dicas,           // ex.: ["Banco de dados", "Desfaz..."]
    letrasChutadas: [],          // TODAS as letras já tentadas, certas e erradas
    palavrasChutadas: [],        // chutes da palavra inteira que erraram
    dicasUsadas: 0,              // 0, 1 ou 2
    letraGratisUsada: false,     // a letra revelada sem custo
  };
}

// Só A–Z conta como letra a adivinhar. Espaço e hífen já nascem revelados.
function ehLetra(c) {
  return c >= "A" && c <= "Z";
}

// Erros = letras chutadas que NÃO estão na palavra + palavras inteiras erradas.
function contarErros(estado) {
  const letrasErradas = estado.letrasChutadas.filter((l) => !estado.palavra.includes(l)).length;
  return letrasErradas + estado.palavrasChutadas.length;
}

// "ROLLBACK" com [R, O, L] chutadas → "R O L L _ _ _ _"
function mascarar(estado) {
  return estado.palavra
    .split("")
    .map((c) => (!ehLetra(c) || estado.letrasChutadas.includes(c) ? c : "_"))
    .join(" ");
}

// Ganhou quando toda letra da palavra já foi chutada.
function ganhou(estado) {
  return estado.palavra
    .split("")
    .every((c) => !ehLetra(c) || estado.letrasChutadas.includes(c));
}

function perdeu(estado) {
  return contarErros(estado) >= MAX_ERROS;
}

// Devolve um estado NOVO. Nunca altera o que recebeu.
function chutar(estado, letra) {
  if (ganhou(estado) || perdeu(estado)) return estado;      // jogo acabou
  if (estado.letrasChutadas.includes(letra)) return estado; // repetida
  return {
    ...estado,
    letrasChutadas: [...estado.letrasChutadas, letra],
  };
}

// Traduz o que o jogador digitou em algo que o motor entende.
// Pura: recebe texto, devolve { tipo, valor }. Não imprime nada.
//   tipo: "vazia" | "letra" | "palavra" | "invalida"
function interpretarEntrada(texto) {
  const limpo = texto
    .trim()                                   // "  e  " → "e"
    .toUpperCase()                            // "e" → "E"
    .normalize("NFD")                         // "É" → "E" + acento separado
    .replace(/[̀-ͯ]/g, "")          // joga fora o acento separado
    .replace(/\s+/g, " ");                    // "LOAD    BALANCER" → "LOAD BALANCER"

  if (limpo === "") return { tipo: "vazia", valor: "" };
  if (/^[A-Z]$/.test(limpo)) return { tipo: "letra", valor: limpo };
  if (/^[A-Z][A-Z -]*[A-Z]$/.test(limpo)) return { tipo: "palavra", valor: limpo };
  return { tipo: "invalida", valor: limpo };  // tem número ou símbolo
}

// "LOAD BALANCER", "load-balancer" e "LOADBALANCER" contam igual.
function compactar(texto) {
  return texto.replace(/[ -]/g, "");
}

// Chute da palavra inteira. Acertou: revela tudo. Errou: perde 1 membro.
function chutarPalavra(estado, tentativa) {
  if (ganhou(estado) || perdeu(estado)) return estado;      // jogo acabou

  if (compactar(tentativa) === compactar(estado.palavra)) {
    const letrasDaPalavra = estado.palavra.split("").filter(ehLetra);
    return {
      ...estado,
      // Set remove repetidas: junta as já chutadas com as da palavra
      letrasChutadas: [...new Set([...estado.letrasChutadas, ...letrasDaPalavra])],
    };
  }

  const jaTentou = estado.palavrasChutadas.some((p) => compactar(p) === compactar(tentativa));
  if (jaTentou) return estado; // repetiu o erro
  return {
    ...estado,
    palavrasChutadas: [...estado.palavrasChutadas, tentativa],
  };
}

// Libera a próxima dica (no máximo MAX_DICAS). Não custa membro.
function usarDica(estado) {
  if (ganhou(estado) || perdeu(estado)) return estado;
  if (estado.dicasUsadas >= MAX_DICAS || estado.dicasUsadas >= estado.dicas.length) return estado;
  return { ...estado, dicasUsadas: estado.dicasUsadas + 1 };
}

// Dicas que o jogador já pode ver.
function dicasVisiveis(estado) {
  return estado.dicas.slice(0, estado.dicasUsadas);
}

// Revela a primeira letra ainda escondida. Uma vez por partida, sem custo.
function usarLetraGratis(estado) {
  if (ganhou(estado) || perdeu(estado) || estado.letraGratisUsada) return estado;
  const escondida = estado.palavra
    .split("")
    .find((c) => ehLetra(c) && !estado.letrasChutadas.includes(c));
  return {
    ...estado,
    letrasChutadas: [...estado.letrasChutadas, escondida],
    letraGratisUsada: true,
  };
}

// Letras chutadas que não estão na palavra (para mostrar ao jogador).
function letrasErradas(estado) {
  return estado.letrasChutadas.filter((l) => !estado.palavra.includes(l));
}

// Escolhe o próximo item sem repetir até a lista acabar.
// É PURA porque o acaso vem de fora: "aleatorio" é um número entre 0 e 1
// que a interface gera com Math.random(). Devolve o item e a nova lista de usadas.
function sortear(lista, usadas, aleatorio) {
  let disponiveis = lista.filter((item) => !usadas.includes(item.palavra));
  let base = usadas;

  if (disponiveis.length === 0) {
    // "Embaralha de novo", mas sem repetir a última que acabou de sair
    const ultima = usadas[usadas.length - 1];
    disponiveis = lista.filter((item) => item.palavra !== ultima);
    base = [];
  }

  const item = disponiveis[Math.floor(aleatorio * disponiveis.length)];
  return { item, usadas: [...base, item.palavra] };
}

// No Node existe "module"; no navegador não. Lá, as funções acima
// já ficam disponíveis para os outros <script> da página.
if (typeof module !== "undefined") {
  module.exports = {
    criarEstado, chutar, chutarPalavra, contarErros, mascarar, ganhou, perdeu,
    usarDica, dicasVisiveis, usarLetraGratis, letrasErradas, interpretarEntrada, sortear,
    MAX_ERROS, MAX_DICAS,
  };
}
