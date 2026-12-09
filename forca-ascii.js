// forca-ascii.js — desenho da forca para o TERMINAL.
// Não é regra do jogo, é aparência; por isso não fica no motor.
// O navegador não usa este arquivo (lá o boneco é SVG).

// Um desenho por quantidade de erros: DESENHOS[0] = nenhum erro ... DESENHOS[6] = completo.
// String.raw faz a barra invertida "\" valer como ela mesma (ver explicação).
const DESENHOS = [
String.raw`
  +---+
  |   |
      |
      |
      |
=======`,
String.raw`
  +---+
  |   |
  O   |
      |
      |
=======`,
String.raw`
  +---+
  |   |
  O   |
  |   |
      |
=======`,
String.raw`
  +---+
  |   |
  O   |
 /|   |
      |
=======`,
String.raw`
  +---+
  |   |
  O   |
 /|\  |
      |
=======`,
String.raw`
  +---+
  |   |
  O   |
 /|\  |
 /    |
=======`,
String.raw`
  +---+
  |   |
  O   |
 /|\  |
 / \  |
=======`,
];

function desenharForca(erros) {
  // Garante um índice válido mesmo se vier algo fora de 0..6
  const i = Math.max(0, Math.min(erros, DESENHOS.length - 1));
  return DESENHOS[i];
}

module.exports = { desenharForca };
