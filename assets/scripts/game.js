import Header from "./component/header.js";

new Header().render("header", "game.html");

const $ = (id) => document.getElementById(id);

const DOM = {
  hero: $("hero-section"),
  game: $("game-section"),
  titulo: $("titulo-tabuleiro"),
  descricao: $("origami-descricao"),
  linkTutorial: $("link-tutorial"),
  board: $("game-board"),
  tentativas: $("tentativas-count"),
  etapaAtual: $("etapa-atual"),
  etapaTotal: $("etapa-total"),
  etapasRestantes: $("etapas-restantes"),
  btnTentar: $("btn-tentar"),
  btnReiniciar: $("btn-reiniciar"),
  btnVoltar: $("btn-voltar"),
  btnRegras: $("btn-regras"),
  dialog: $("game-dialog"),
  dialogIcone: $("dialog-icone"),
  dialogTitulo: $("dialog-titulo"),
  dialogMensagem: $("dialog-mensagem"),
  dialogAcoes: $("dialog-acoes"),
};

const DATA_PATH = "../assets/data";

const CONFIG_MODOS = {
  facil: { label: "Fácil", tamanho: 2 },
  medio: { label: "Médio", tamanho: 4 },
  dificil: { label: "Difícil", tamanho: 6 },
  loop: { label: "Loop", tamanho: 2, progressivo: true },
};

const estado = {
  linhas: [],
  linhaAtual: 0,
  concluidas: 0,
  hintsRestantes: 0,
  cardArrastado: null,
  origami: null,
  slug: "",
  tentativas: 3,
  bloqueado: false,
  modo: "facil",
  controller: null,
};

const obterPassos = (origami) => origami?.passos ?? origami?.steps ?? origami?.etapas ?? [];

const extrairListaOrigamis = (indice) => {
  if (Array.isArray(indice)) return indice;
  return Object.values(indice ?? {}).find(Array.isArray) ?? [];
};

const embaralhar = (arr) => {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

const dividirEmLinhas = (passos, modo) => {
  const config = CONFIG_MODOS[modo] ?? CONFIG_MODOS.facil;
  const linhas = [];
  let i = 0;

  while (i < passos.length) {
    const tamanho = config.progressivo
      ? Math.min(config.tamanho + linhas.length, 6)
      : config.tamanho;
    linhas.push(passos.slice(i, i + tamanho));
    i += tamanho;
  }

  return linhas;
};

const resolverImg = (slug, img) => {
  if (!img) return "";
  if (/^(https?:|\.\.|\/)/.test(img)) return img;
  const limpo = img.replace(/^\.\//, "");
  if (limpo.startsWith("tutorials/")) return `${DATA_PATH}/${limpo}`;
  const base = `${DATA_PATH}/tutorials/${slug}`;
  return limpo.startsWith("imgs/") ? `${base}/${limpo}` : `${base}/imgs/${limpo}`;
};

const fetchJSON = async (url, signal) => {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Falha ao carregar: ${url}`);
  return res.json();
};

function abrirDialog({ tipo = "info", icone = "fa-solid fa-paper-plane", titulo, mensagem, itens = [], acoes = [] }) {
  const dialog = DOM.dialog;
  if (!dialog) return;

  dialog.dataset.type = tipo;

  if (DOM.dialogIcone) {
    const i = Object.assign(document.createElement("i"), { className: icone });
    i.setAttribute("aria-hidden", "true");
    DOM.dialogIcone.replaceChildren(i);
  }
  if (DOM.dialogTitulo) DOM.dialogTitulo.textContent = titulo;
  if (DOM.dialogMensagem) DOM.dialogMensagem.textContent = mensagem;

  const article = dialog.querySelector("article");
  article?.querySelector("ul")?.remove();

  if (itens.length && article && DOM.dialogAcoes) {
    const ul = document.createElement("ul");
    itens.forEach(({ destaque, texto }) => {
      const li = document.createElement("li");
      if (destaque) {
        const strong = document.createElement("strong");
        strong.textContent = `${destaque} `;
        li.append(strong);
      }
      li.append(document.createTextNode(texto));
      ul.append(li);
    });
    article.insertBefore(ul, DOM.dialogAcoes);
  }

  if (DOM.dialogAcoes) {
    const botoes = acoes.map(({ texto, icone: btnIcone, variante = "", aoClicar }) => {
      const btn = Object.assign(document.createElement("button"), {
        type: "button",
        className: variante,
      });

      if (btnIcone) {
        const icon = Object.assign(document.createElement("i"), { className: btnIcone });
        icon.setAttribute("aria-hidden", "true");
        btn.append(icon);
      }

      btn.append(document.createTextNode(texto));
      btn.addEventListener("click", () => {
        dialog.close();
        aoClicar?.();
      });

      return btn;
    });

    DOM.dialogAcoes.replaceChildren(...botoes);
  }

  if (!dialog.open) dialog.showModal();
  DOM.dialogAcoes?.querySelector("button")?.focus();
}

DOM.dialog?.addEventListener("click", (e) => {
  if (e.target === DOM.dialog) DOM.dialog.close();
});

function alternarTelas(exibirJogo) {
  DOM.hero?.classList.toggle("hidden", exibirJogo);
  DOM.game?.classList.toggle("hidden", !exibirJogo);
}

function exibirMensagem(texto, tipo = "empty-state") {
  const p = Object.assign(document.createElement("p"), {
    className: tipo,
    textContent: texto,
  });
  DOM.board?.replaceChildren(p);
}

function obterLinhaAtiva() {
  return DOM.board?.querySelector("ol > li:last-child") ?? null;
}

function atualizarProgresso() {
  const total = estado.linhas.length || 1;
  const atual = Math.min(estado.linhaAtual + 1, total);
  const faltam = Math.max(total - estado.concluidas - 1, 0);

  if (DOM.etapaAtual) DOM.etapaAtual.textContent = atual;
  if (DOM.etapaTotal) DOM.etapaTotal.textContent = total;
  if (DOM.etapasRestantes) {
    if (estado.concluidas >= total && estado.linhas.length > 0) {
      DOM.etapasRestantes.textContent = "Origami concluído!";
    } else if (faltam === 0) {
      DOM.etapasRestantes.textContent = "Última etapa";
    } else {
      DOM.etapasRestantes.textContent =
        faltam === 1 ? "Falta 1 etapa" : `Faltam ${faltam} etapas`;
    }
  }
}

function atualizarUI() {
  const etapasLinha = estado.linhas[estado.linhaAtual] ?? [];
  const linhaAtiva = obterLinhaAtiva();
  const cards = [...(linhaAtiva?.querySelectorAll(".game-card") ?? [])];

  cards.forEach((card, i) => {
    const badge = card.querySelector("span");
    if (badge) badge.textContent = i + 1;
  });

  const btnHint = linhaAtiva?.querySelector("footer button");
  if (btnHint) {
    const foraDoLugar = cards.filter((c, i) => Number(c.dataset.stepId) !== etapasLinha[i]?.id).length;
    btnHint.disabled = estado.bloqueado || estado.hintsRestantes <= 0 || foraDoLugar <= 1;
    btnHint.querySelector("span").textContent = `Dica (${estado.hintsRestantes})`;
  }

  if (DOM.tentativas) DOM.tentativas.textContent = estado.tentativas;
  if (DOM.btnTentar) {
    DOM.btnTentar.disabled = estado.bloqueado || !etapasLinha.length;
  }

  atualizarProgresso();
}

function configurarReiniciar(visivel, texto = "", icone = "", acao = null) {
  const btn = DOM.btnReiniciar;
  if (!btn) return;

  btn.classList.toggle("hidden", !visivel);
  btn.onclick = visivel ? acao : null;
  if (visivel) {
    const iconEl = btn.querySelector("i");
    const spanEl = btn.querySelector("span");
    if (iconEl) iconEl.className = icone;
    if (spanEl) spanEl.textContent = texto;
  }
}

function trocarPosicaoCards(cardOrigem, cardDestino) {
  const grid = cardOrigem?.parentElement;
  if (
    !grid ||
    cardOrigem === cardDestino ||
    cardOrigem.disabled ||
    cardDestino?.disabled ||
    grid !== cardDestino?.parentElement
  ) {
    return;
  }

  const cards = [...grid.children];
  const idxOrigem = cards.indexOf(cardOrigem);
  const idxDestino = cards.indexOf(cardDestino);

  if (idxOrigem < idxDestino) {
    cardDestino.after(cardOrigem);
  } else {
    cardDestino.before(cardOrigem);
  }

  atualizarUI();
}

function animarMovimentoCard(grid, acaoDOM, cardDestaque) {
  const cards = [...grid.children];
  const antes = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));

  acaoDOM();

  cards.forEach((c) => {
    const inicio = antes.get(c);
    const fim = c.getBoundingClientRect();
    const dx = inicio.left - fim.left;
    const dy = inicio.top - fim.top;
    if (dx || dy) {
      c.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
        { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    }
  });

  cardDestaque.classList.add("hint-move");
  setTimeout(() => cardDestaque.classList.remove("hint-move"), 600);
}

function usarHint() {
  const etapasLinha = estado.linhas[estado.linhaAtual] ?? [];
  const linhaAtiva = obterLinhaAtiva();
  const grid = linhaAtiva?.querySelector("div");
  if (!grid || estado.bloqueado || estado.hintsRestantes <= 0) return;

  const cards = [...grid.children];
  const idxAlvo = cards.findIndex((card, i) => Number(card.dataset.stepId) !== etapasLinha[i].id);
  if (idxAlvo === -1) return;

  const idCorreto = etapasLinha[idxAlvo].id;
  const cardCorreto = cards.find((c) => Number(c.dataset.stepId) === idCorreto);
  if (!cardCorreto) return;

  estado.hintsRestantes--;

  animarMovimentoCard(
    grid,
    () => {
      const referencia = grid.children[idxAlvo];
      if (referencia && referencia !== cardCorreto) {
        grid.insertBefore(cardCorreto, referencia);
      }
      cardCorreto.disabled = true;
      cardCorreto.draggable = false;
      cardCorreto.classList.add("correct");
    },
    cardCorreto
  );

  atualizarUI();
}

function vincularArrasto(card) {
  card.draggable = true;
  card.setAttribute("aria-grabbed", "false");

  card.addEventListener("dragstart", (e) => {
    if (estado.bloqueado || card.disabled) {
      e.preventDefault();
      return;
    }
    estado.cardArrastado = card;
    card.classList.add("dragging");
    card.setAttribute("aria-grabbed", "true");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", card.dataset.stepId);
  });

  card.addEventListener("dragover", (e) => {
    if (estado.bloqueado || card.disabled || !estado.cardArrastado || estado.cardArrastado === card) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    card.classList.add("drag-over");
  });

  card.addEventListener("dragleave", () => card.classList.remove("drag-over"));

  card.addEventListener("drop", (e) => {
    e.preventDefault();
    card.classList.remove("drag-over");
    if (!estado.bloqueado && !card.disabled && estado.cardArrastado) {
      trocarPosicaoCards(estado.cardArrastado, card);
    }
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    card.setAttribute("aria-grabbed", "false");
    estado.cardArrastado = null;
    card.parentElement
      ?.querySelectorAll(".drag-over")
      .forEach((el) => el.classList.remove("drag-over"));
  });

  card.addEventListener("keydown", (e) => {
    if (estado.bloqueado || card.disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      const ativo = card.getAttribute("aria-grabbed") === "true";
      card.parentElement?.querySelectorAll(".game-card").forEach((c) => {
        c.classList.remove("dragging");
        c.setAttribute("aria-grabbed", "false");
      });
      if (!ativo) {
        card.classList.add("dragging");
        card.setAttribute("aria-grabbed", "true");
      }
    } else if (
      card.getAttribute("aria-grabbed") === "true" &&
      (e.key === "ArrowLeft" || e.key === "ArrowRight")
    ) {
      e.preventDefault();
      let alvo = e.key === "ArrowLeft" ? card.previousElementSibling : card.nextElementSibling;
      while (alvo?.disabled) {
        alvo = e.key === "ArrowLeft" ? alvo.previousElementSibling : alvo.nextElementSibling;
      }
      if (alvo) {
        trocarPosicaoCards(card, alvo);
        card.focus();
      }
    }
  });
}

function criarCard(passo, indicePosicao, concluido = false) {
  const texto = passo.texto ?? passo.text ?? passo.descricao ?? "";
  const caminhoImg = passo.img ?? passo.image ?? passo.imagem ?? passo.src;

  const card = Object.assign(document.createElement("button"), {
    type: "button",
    className: concluido ? "game-card correct" : "game-card",
    disabled: concluido,
  });

  card.dataset.stepId = passo.id;

  const img = Object.assign(document.createElement("img"), {
    src: resolverImg(estado.slug, caminhoImg),
    alt: `Passo ${passo.id}: ${texto}`,
  });

  const badge = Object.assign(document.createElement("span"), {
    textContent: indicePosicao + 1,
  });
  badge.setAttribute("aria-hidden", "true");

  card.append(img, badge);

  if (!concluido) vincularArrasto(card);

  return card;
}

function adicionarLinha(indice) {
  const lista = DOM.board?.querySelector("ol");
  const etapas = estado.linhas[indice];
  if (!lista || !etapas) return;

  estado.linhaAtual = indice;
  estado.hintsRestantes = Math.max(1, Math.floor(etapas.length / 2));

  const total = estado.linhas.length;
  const faltam = total - indice - 1;

  const li = document.createElement("li");
  li.dataset.status = "active";
  li.setAttribute("aria-label", `Etapa ${indice + 1} de ${total}`);

  const header = document.createElement("header");
  const tituloEtapa = document.createElement("span");
  tituloEtapa.textContent = `Etapa ${indice + 1} de ${total} — Arraste para ordenar (${etapas.length} passos)`;

  const statusEtapa = document.createElement("span");
  statusEtapa.textContent =
    faltam === 0 ? "Etapa final" : `Em andamento • Faltam ${faltam}`;

  header.append(tituloEtapa, statusEtapa);

  const grid = document.createElement("div");
  grid.style.setProperty("--cols", etapas.length);
  grid.append(...embaralhar(etapas).map((passo, i) => criarCard(passo, i, false)));

  const footer = document.createElement("footer");
  const btnHint = Object.assign(document.createElement("button"), {
    type: "button",
    className: "btn outline",
  });
  btnHint.setAttribute("aria-label", "Usar dica para posicionar um passo corretamente");

  const hintIcon = Object.assign(document.createElement("i"), {
    className: "fa-solid fa-lightbulb",
  });
  hintIcon.setAttribute("aria-hidden", "true");

  const hintLabel = Object.assign(document.createElement("span"), {
    textContent: `Dica (${estado.hintsRestantes})`,
  });

  btnHint.append(hintIcon, hintLabel);
  btnHint.addEventListener("click", usarHint);
  footer.append(btnHint);

  li.append(header, grid, footer);
  lista.append(li);
  li.scrollIntoView({ behavior: "smooth", block: "nearest" });
  atualizarUI();
}

function concluirLinhaVisual(linhaEl, etapasLinha) {
  if (!linhaEl) return;

  linhaEl.dataset.status = "completed";
  linhaEl.querySelector("footer")?.remove();

  const tituloEl = linhaEl.querySelector("header span:first-child");
  if (tituloEl) {
    tituloEl.textContent = `Etapa ${estado.linhaAtual + 1} de ${estado.linhas.length}`;
  }

  const statusEl = linhaEl.querySelector("header span:last-child");
  if (statusEl) {
    const checkIcon = Object.assign(document.createElement("i"), {
      className: "fa-solid fa-check",
    });
    checkIcon.setAttribute("aria-hidden", "true");
    statusEl.replaceChildren(checkIcon, document.createTextNode(" Concluída"));
  }

  const grid = linhaEl.querySelector("div");
  grid?.replaceChildren(...etapasLinha.map((passo, i) => criarCard(passo, i, true)));
}

function renderizarDescricao(htmlStr) {
  if (!DOM.descricao) return;
  DOM.descricao.replaceChildren();

  if (!htmlStr) {
    DOM.descricao.style.display = "none";
    return;
  }

  const doc = new DOMParser().parseFromString(htmlStr, "text/html");
  const paragraphs = doc.querySelectorAll("p");

  if (paragraphs.length > 0) {
    paragraphs.forEach((p) => {
      const pEl = document.createElement("p");
      pEl.textContent = p.textContent;
      DOM.descricao.append(pEl);
    });
  } else {
    const pEl = document.createElement("p");
    pEl.textContent = doc.body.textContent;
    DOM.descricao.append(pEl);
  }

  DOM.descricao.style.display = "block";
}

function voltarAoMenu() {
  estado.controller?.abort();
  DOM.dialog?.close();
  alternarTelas(false);
  exibirMensagem("Os cards do jogo aparecerão aqui...");
  if (DOM.titulo) DOM.titulo.textContent = "";
  if (DOM.descricao) {
    DOM.descricao.replaceChildren();
    DOM.descricao.style.display = "none";
  }
  if (DOM.linkTutorial) {
    DOM.linkTutorial.href = "#";
    DOM.linkTutorial.style.display = "none";
  }
  Object.assign(estado, {
    linhas: [],
    linhaAtual: 0,
    concluidas: 0,
    hintsRestantes: 0,
    cardArrastado: null,
    origami: null,
  });
  configurarReiniciar(false);
  atualizarUI();
}

async function iniciarRodada(modo, sortearNovo = true) {
  exibirMensagem("Carregando dobraduras...");
  Object.assign(estado, {
    linhas: [],
    linhaAtual: 0,
    concluidas: 0,
    hintsRestantes: 0,
    cardArrastado: null,
    tentativas: 3,
    bloqueado: true,
    modo,
  });
  configurarReiniciar(false);
  atualizarUI();

  if (sortearNovo || !estado.origami) {
    estado.controller?.abort();
    estado.controller = new AbortController();
    const { signal } = estado.controller;

    try {
      const indice = await fetchJSON(`${DATA_PATH}/index.json`, signal);
      const lista = extrairListaOrigamis(indice);
      const candidatas = lista.length > 1 ? lista.filter((s) => s !== estado.slug) : lista;
      estado.slug = candidatas[Math.floor(Math.random() * candidatas.length)];
      estado.origami = await fetchJSON(`${DATA_PATH}/tutorials/${estado.slug}/${estado.slug}.json`, signal);
    } catch (erro) {
      if (erro.name !== "AbortError") {
        console.error(erro);
        exibirMensagem("Erro ao carregar os cards. Tente novamente mais tarde.", "error-message");
      }
      return;
    }
  }

  if (!DOM.board) return;
  const passos = obterPassos(estado.origami);

  if (!passos.length) {
    console.error("Estrutura do JSON inesperada:", estado.origami);
    exibirMensagem("Nenhuma etapa encontrada para este origami.", "error-message");
    return;
  }

  estado.bloqueado = false;

  if (DOM.titulo) {
    const label = CONFIG_MODOS[modo]?.label ?? modo;
    const nome = estado.origami.nome ?? estado.origami.title ?? estado.slug;
    DOM.titulo.textContent = `${nome} (${label})`;
  }

  const descText = estado.origami.descricao ?? estado.origami.description ?? estado.origami.resumo ?? "";
  renderizarDescricao(descText);

  if (DOM.linkTutorial) {
    DOM.linkTutorial.href = `tutorial.html?origami=${estado.slug}`;
    DOM.linkTutorial.style.display = "inline-flex";
  }

  const passosNumerados = passos.map((p, i) => ({
    ...p,
    id: Number(p.id ?? p.step ?? i + 1),
  }));

  estado.linhas = dividirEmLinhas(passosNumerados, modo);

  const ol = document.createElement("ol");
  DOM.board.replaceChildren(ol);
  adicionarLinha(0);
}

DOM.btnTentar?.addEventListener("click", () => {
  const etapasLinha = estado.linhas[estado.linhaAtual] ?? [];
  const linhaAtiva = obterLinhaAtiva();
  const cards = [...(linhaAtiva?.querySelectorAll(".game-card") ?? [])];

  if (estado.bloqueado || !cards.length) return;

  let acertos = 0;
  cards.forEach((card, i) => {
    const correto = Number(card.dataset.stepId) === etapasLinha[i].id;
    if (correto) acertos++;
    card.classList.add(correto ? "correct" : "error");
  });

  const nome = estado.origami.nome ?? estado.origami.title ?? "origami";
  estado.bloqueado = true;
  atualizarUI();

  if (acertos === etapasLinha.length) {
    setTimeout(() => {
      estado.concluidas++;
      concluirLinhaVisual(linhaAtiva, etapasLinha);

      const proximaLinha = estado.linhaAtual + 1;
      if (proximaLinha < estado.linhas.length) {
        setTimeout(() => {
          estado.bloqueado = false;
          adicionarLinha(proximaLinha);
        }, 250);
      } else if (estado.modo === "loop") {
        setTimeout(() => iniciarRodada("loop", true), 600);
      } else {
        atualizarUI();
        configurarReiniciar(true, "Próximo Origami", "fa-solid fa-arrow-right", () =>
          iniciarRodada(estado.modo, true)
        );
        abrirDialog({
          tipo: "victory",
          icone: "fa-solid fa-trophy",
          titulo: "Origami Concluído!",
          mensagem: `Parabéns! Você montou todas as dobraduras do "${nome}" na ordem certa.`,
          acoes: [
            {
              texto: "Próximo Origami",
              icone: "fa-solid fa-arrow-right",
              aoClicar: () => iniciarRodada(estado.modo, true),
            },
            {
              texto: "Menu",
              variante: "btn outline",
              aoClicar: voltarAoMenu,
            },
          ],
        });
      }
    }, 350);
    return;
  }

  estado.tentativas--;
  atualizarUI();

  setTimeout(() => {
    cards.forEach((card) => {
      if (!card.disabled) card.classList.remove("correct");
      card.classList.remove("error");
    });

    if (estado.tentativas <= 0) {
      configurarReiniciar(true, "Tentar Novamente", "fa-solid fa-rotate-right", () =>
        iniciarRodada(estado.modo, false)
      );
      abrirDialog({
        tipo: "defeat",
        icone: "fa-solid fa-rotate-right",
        titulo: "Fim de Jogo",
        mensagem: `Suas tentativas acabaram no modelo "${nome}". Que tal dobrar novamente?`,
        acoes: [
          {
            texto: "Tentar Novamente",
            icone: "fa-solid fa-rotate-right",
            aoClicar: () => iniciarRodada(estado.modo, false),
          },
          {
            texto: "Menu",
            variante: "btn outline",
            aoClicar: voltarAoMenu,
          },
        ],
      });
    } else {
      estado.bloqueado = false;
      atualizarUI();
    }
  }, 1500);
});

DOM.btnRegras?.addEventListener("click", () => {
  abrirDialog({
    tipo: "info",
    icone: "fa-solid fa-book-open",
    titulo: "Como Jogar o Memorigami",
    mensagem: "Monte o passo a passo completo da dobradura avançando uma etapa por vez:",
    itens: [
      { destaque: "Ordene os passos:", texto: "Arraste os cards (ou use Enter e as setas do teclado) até deixá-los na sequência correta." },
      { destaque: "Valide a etapa:", texto: "Clique em Tentar. Ao acertar, a etapa é unida e a próxima é liberada logo abaixo." },
      { destaque: "Use dicas:", texto: "Preso em alguma dobra? Clique em Dica para fixar um dos passos no lugar certo." },
      { destaque: "Modos de jogo:", texto: "Fácil (2 passos), Médio (4), Difícil (6) e Loop (progressivo e infinito)." },
    ],
    acoes: [{ texto: "Entendi", icone: "fa-solid fa-check" }],
  });
});

document.querySelectorAll(".mode-card").forEach((botao) => {
  botao.addEventListener("click", () => {
    const modo = botao.dataset.mode || "facil";
    iniciarRodada(modo, true);
    alternarTelas(true);
  });
});

DOM.btnVoltar?.addEventListener("click", voltarAoMenu);