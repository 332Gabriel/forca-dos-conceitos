# Forca dos Conceitos 🤠

Jogo da forca com tema de faroeste para aprender conceitos de tecnologia: banco de dados, redes, segurança, nuvem, programação, governança e metodologias ágeis. São 75 conceitos, cada um com 2 dicas e uma explicação no fim da partida.

Feito em JavaScript puro, sem framework e sem biblioteca, como projeto de estudo de fundamentos.

## Como jogar
- Digite uma **letra** ou chute a **palavra inteira**. Errar a palavra custa 1 membro.
- **Pedir dica:** até 2 por partida, sem custo.
- **Letra grátis:** revela uma letra, uma vez por partida.
- 6 erros e o boneco é enforcado. A plateia torce contra você.

## Estrutura
| Arquivo | Papel |
|---|---|
| `motor.js` | Regras do jogo. Funções puras, sem tela. Funciona no Node e no navegador. |
| `palavras.js` | Só dados: a lista de conceitos. |
| `index.html`, `estilo.css`, `web.js` | Interface no navegador. |
| `jogo.js`, `forca-ascii.js` | Interface no terminal. |
| `teste-*.js` | Testes do motor e validação da lista. |

## Rodar
- **Navegador:** abra `index.html`.
- **Terminal:** `node jogo.js`
- **Testes:** `node teste-motor.js`, `node teste-lista.js`
