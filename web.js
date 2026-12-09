// web.js — a INTERFACE no navegador. Mesmo papel do jogo.js do terminal:
// nenhuma regra aqui; só traduz cliques/teclas para o motor e desenha o resultado.
// As funções do motor (criarEstado, chutar...) vêm do motor.js, carregado antes.

// PALAVRAS vem do palavras.js. "usadas" vive só na memória: F5 zera, como você pediu.
let usadas = [];
let itemAtual;

function novaPartida() {
  const resultado = sortear(PALAVRAS, usadas, Math.random()); // o acaso nasce aqui, na interface
  itemAtual = resultado.item;
  usadas = resultado.usadas;
  estado = criarEstado(itemAtual);
  el("categoria").textContent = "Categoria: " + itemAtual.categoria;
}

// ---------- pegando os elementos da página ----------
const el = (id) => document.getElementById(id);
const cena = el("cena");
const fala = el("fala");
const padre = el("padre");
const partes = document.querySelectorAll("#boneco .parte");
const multidoes = [el("multidaoFrente"), el("multidaoFundo")];

let estado;

// ---------- montando a plateia (uma vez só) ----------
const PELES = ["#f1c9a5", "#d9a67a", "#a86b45", "#7a4a2b", "#e8b98f"];
const ROUPAS = ["#8c2f2f", "#2f4f6b", "#4f6b2f", "#6b4f2f", "#5b3b6b", "#b07a2c", "#3b3b3b"];
const CHAPEUS = ["#2b1a0e", "#6b4a2b", "#111", "#8a6a45"];
const sorteia = (lista) => lista[Math.floor(Math.random() * lista.length)];

multidoes.forEach((multidao, fileira) => {
  const quantas = fileira === 0 ? 14 : 13;
  for (let i = 0; i < quantas; i++) {
    const p = document.createElement("div");
    p.className = "pessoa";
    p.style.left = (i / quantas) * 100 + (fileira ? 3 : 0) + "%";
    p.style.setProperty("--pele", sorteia(PELES));
    p.style.setProperty("--cor", sorteia(ROUPAS));
    p.style.setProperty("--chapeu", Math.random() < 0.6 ? sorteia(CHAPEUS) : "transparent");
    p.style.setProperty("--atraso", (Math.random() * -3).toFixed(2) + "s");
    p.style.setProperty("--atraso2", (Math.random() * 0.2).toFixed(2) + "s");
    p.innerHTML = '<div class="corpo"></div><div class="braco e"></div><div class="braco d"></div><div class="cabeca"></div><div class="chapeu"></div>';
    multidao.appendChild(p);
  }
});

// ---------- reações ----------
function padreFala(texto) {
  fala.textContent = texto;
  reiniciarAnimacao(padre, "falando");
}

// Para repetir uma animação CSS é preciso tirar a classe, forçar o
// navegador a "perceber" e colocar de novo.
function reiniciarAnimacao(elemento, classe) {
  elemento.classList.remove(classe);
  void elemento.getBoundingClientRect(); // força o navegador a recalcular
  elemento.classList.add(classe);
}

function plateia(tipo) {
  // tipo: "aplaude" (jogador errou) ou "vaia" (jogador acertou)
  multidoes.forEach((m) => {
    m.classList.remove("aplaude", "vaia");
    reiniciarAnimacao(m, tipo);
  });
  const frases = tipo === "aplaude"
    ? ["👏👏", "Enforca!", "Bravo!", "👏", "Isso aí!", "Hahaha!"]
    : ["UUUUU", "Buuuu!", "UUUU!", "Ahhh...", "Bu!"];
  for (let i = 0; i < 4; i++) {
    const g = document.createElement("div");
    g.className = "grito" + (tipo === "vaia" ? " vaia" : "");
    g.textContent = sorteia(frases);
    g.style.left = 4 + i * 22 + Math.random() * 10 + "%"; // espalhados, sem empilhar
    g.style.animationDelay = i * 0.15 + "s";
    cena.appendChild(g);
    setTimeout(() => g.remove(), 2200);
  }
}

// ---------- desenhar o estado na tela ----------
function desenhar(anterior) {
  // palavra em "azulejos"; vira quando a letra acabou de ser revelada
  const mascaraAntes = anterior ? mascarar(anterior).split(" ") : [];
  el("palavra").innerHTML = "";
  estado.palavra.split("").forEach((c, i) => {
    const mostrado = mascarar(estado).split(" ")[i];
    const caixa = document.createElement("div");
    caixa.className = "letra";
    if (c === " ") caixa.classList.add("espaco");
    if (mostrado !== "_") caixa.textContent = mostrado;
    if (anterior && mascaraAntes[i] === "_" && mostrado !== "_") caixa.classList.add("revelada");
    el("palavra").appendChild(caixa);
  });

  const erros = contarErros(estado);
  partes.forEach((parte, i) => parte.classList.toggle("visivel", i < erros));
  el("erros").textContent = `Erros: ${erros}/${MAX_ERROS}`;
  const erradas = [...letrasErradas(estado), ...estado.palavrasChutadas];
  el("erradas").textContent = erradas.length ? "Já errou: " + erradas.join(" ") : "";

  // dicas já liberadas ficam visíveis no painel (o balão do padre muda a cada jogada)
  el("dicas").innerHTML = "";
  dicasVisiveis(estado).forEach((d) => {
    const li = document.createElement("li");
    li.textContent = d;
    el("dicas").appendChild(li);
  });

  const restantes = MAX_DICAS - estado.dicasUsadas;
  el("btnDica").textContent = `📜 Pedir dica (${restantes})`;
  el("btnDica").disabled = restantes === 0;
  el("btnGratis").disabled = estado.letraGratisUsada;
}

// ---------- o coração: recebe uma jogada, consulta o motor, reage ----------
function jogar(acao) {
  const antes = estado;
  estado = acao(estado);

  if (antes === estado) {
    padreFala("Você já tentou isso, filho. Tente outra coisa.");
  } else if (contarErros(estado) > contarErros(antes)) {
    padreFala(sorteia(["Errado... que Deus tenha piedade.", "A corda aperta, forasteiro.", "Hmm. Não é isso."]));
    plateia("aplaude");
  } else if (estado.dicasUsadas > antes.dicasUsadas) {
    padreFala(`Dica ${estado.dicasUsadas}: ${estado.dicas[estado.dicasUsadas - 1]}`);
  } else {
    padreFala(sorteia(["Correto... por enquanto.", "Hmpf. Acertou.", "O Senhor iluminou você."]));
    plateia("vaia");
  }

  desenhar(antes);
  if (ganhou(estado) || perdeu(estado)) terminar();
}

function terminar() {
  const venceu = ganhou(estado);
  cena.classList.toggle("perdeu", !venceu);
  padreFala(venceu ? "Está livre, forasteiro. Por hoje." : "Que descanse em paz.");
  el("fimTitulo").textContent = venceu ? "Você está livre!" : "Enforcado!";
  el("fimTexto").textContent = `A palavra era ${estado.palavra}. ${itemAtual.explicacao}`;
  setTimeout(() => el("fim").classList.remove("escondido"), venceu ? 1200 : 2200);
}

// ---------- eventos ----------
el("formulario").addEventListener("submit", (evento) => {
  evento.preventDefault(); // sem isso o formulário recarrega a página
  const { tipo, valor } = interpretarEntrada(el("entrada").value);
  el("entrada").value = "";
  el("entrada").focus();
  if (tipo === "vazia") return padreFala("Diga alguma coisa, filho.");
  if (tipo === "invalida") return padreFala(`"${valor}"? Isso não é letra, filho. Só de A a Z.`);
  if (tipo === "letra") jogar((e) => chutar(e, valor));
  else jogar((e) => chutarPalavra(e, valor));
});

el("btnDica").addEventListener("click", () => jogar(usarDica));
el("btnGratis").addEventListener("click", () => jogar(usarLetraGratis));

el("btnDeNovo").addEventListener("click", () => {
  novaPartida();
  cena.classList.remove("perdeu");
  el("fim").classList.add("escondido");
  padreFala("De novo? Que seja. Adivinhe o conceito.");
  desenhar();
  el("entrada").focus();
});

novaPartida();
desenhar();
