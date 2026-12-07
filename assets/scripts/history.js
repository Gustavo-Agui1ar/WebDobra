import Header from "./component/header.js";

new Header().render("header", "history.html");

const nav = document.querySelector(".timeline-nav");
const listaTimeline = nav?.querySelector("ol");
const links = [...document.querySelectorAll(".timeline-nav a")];
const secoes = links
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let animacaoRolagemId = null;
let atualizacaoScrollAgendada = false;

function centralizarLinkNaTimeline(link) {
  if (!listaTimeline || !link) return;
  const destino =
    link.offsetLeft - listaTimeline.clientWidth / 2 + link.offsetWidth / 2;
  listaTimeline.scrollTo({ left: destino, behavior: "smooth" });
}

function definirPeriodoAtivo(id) {
  links.forEach((link) => {
    const ativo = link.getAttribute("href") === `#${id}`;
    if (ativo) {
      if (link.getAttribute("aria-current") !== "step") {
        link.setAttribute("aria-current", "step");
        centralizarLinkNaTimeline(link);
      }
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function destacarSecao(secao) {
  if (!secao) return;
  delete secao.dataset.highlighted;
  void secao.offsetWidth;
  secao.dataset.highlighted = "true";
  secao.addEventListener(
    "animationend",
    () => delete secao.dataset.highlighted,
    { once: true }
  );
}

function rolarParaSecao(secao) {
  if (!secao) return;

  if (animacaoRolagemId) cancelAnimationFrame(animacaoRolagemId);

  const offsetNav = (nav?.offsetHeight ?? 84) + 24;
  const inicio = window.scrollY;
  const destino = Math.max(0, secao.getBoundingClientRect().top + inicio - offsetNav);
  const distancia = destino - inicio;

  if (Math.abs(distancia) < 2) {
    destacarSecao(secao);
    return;
  }

  const duracao = Math.min(900, Math.max(450, Math.abs(distancia) * 0.45));
  let tempoInicial = null;

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function passo(agora) {
    if (!tempoInicial) tempoInicial = agora;
    const progresso = Math.min((agora - tempoInicial) / duracao, 1);
    window.scrollTo({
      top: inicio + distancia * easeInOutCubic(progresso),
      behavior: "instant",
    });

    if (progresso < 1) {
      animacaoRolagemId = requestAnimationFrame(passo);
    } else {
      animacaoRolagemId = null;
      destacarSecao(secao);
    }
  }

  animacaoRolagemId = requestAnimationFrame(passo);
}

function sincronizarPeriodoComScroll() {
  atualizacaoScrollAgendada = false;
  if (animacaoRolagemId || !secoes.length) return;

  // Se chegou ao fim da página, ativa o último marco (Tipos)
  const noFimDaPagina =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
  if (noFimDaPagina) {
    definirPeriodoAtivo(secoes[secoes.length - 1].id);
    return;
  }

  // Linha de referência logo abaixo da timeline fixa
  const linhaLeitura = (nav?.getBoundingClientRect().bottom ?? 100) + 48;
  let secaoAtual = secoes[0];

  for (const secao of secoes) {
    if (secao.getBoundingClientRect().top <= linhaLeitura) {
      secaoAtual = secao;
    } else {
      break;
    }
  }

  definirPeriodoAtivo(secaoAtual.id);
}

links.forEach((link) => {
  link.addEventListener("click", (e) => {
    const hash = link.getAttribute("href");
    const secao = hash ? document.querySelector(hash) : null;
    if (!secao) return;

    e.preventDefault();
    definirPeriodoAtivo(secao.id);
    history.replaceState(null, "", hash);
    rolarParaSecao(secao);
  });
});

window.addEventListener(
  "scroll",
  () => {
    if (!atualizacaoScrollAgendada) {
      atualizacaoScrollAgendada = true;
      requestAnimationFrame(sincronizarPeriodoComScroll);
    }
  },
  { passive: true }
);

window.addEventListener("resize", sincronizarPeriodoComScroll, { passive: true });
sincronizarPeriodoComScroll();