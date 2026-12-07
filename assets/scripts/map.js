import Header from "./component/header.js";

const headerComponent = new Header();
headerComponent.render("header", "map.html");

// Para cada região: nome exibido, imagem, texto alternativo da imagem,
// descrição longa e página que abre ao clicar.
const REGIOES = {
	norte: {
		nome: "Norte",
		imagem: "../assets/data/tutorials/frog/imgs/frog.jpg",
		textoImagem: "Origami da região Norte",
		descricao: "Sapo: O sapo saltador de origami é um modelo clássico que existe desde pelo menos a década de 1960, frequentemente associado a Lillian Oppenheimer e Shari Lewis. Sua principal característica é a capacidade de saltar quando pressionamos suas costas, tornando-o um modelo divertido e interativo. Sua montagem utiliza dobras simples, mas o papel fica mais espesso nas etapas finais. Pequenas imperfeições são normais e não comprometem o resultado, desde que o sapo consiga realizar seu movimento de salto.",
		pagina: "../pages/tutorial.html?origami=frog",
	},
	nordeste: {
		nome: "Nordeste",
		imagem: "../assets/data/tutorials/camel/imgs/camel.jpg",
		textoImagem: "Origami de Camelo da região Nordeste",
		descricao: "Camelo: O camelo de origami simboliza força, liberdade, nobreza e velocidade. Na arte japonesa de dobrar papel, essa figura une o simbolismo tradicional do animal ao propósito meditativo de transformar uma folha simples na essência de um espírito livre e determinado.",
		pagina: "../pages/tutorial.html?origami=camel",
	},
	"centro-oeste": {
		nome: "Centro-Oeste",
		imagem: "../assets/data/tutorials/owl/imgs/owl.jpg",
		textoImagem: "Origami da região Centro-Oeste",
		descricao: "Coruja: O origami de coruja simboliza sabedoria, boa sorte, proteção e um caminho livre de sofrimentos. Ele une o simbolismo universal da ave à tradição japonesa de jogos de palavras e bons desejos associados à arte de dobrar papel.",
		pagina: "../pages/tutorial.html?origami=owl",
	},
	sudeste: {
		nome: "Sudeste",
		imagem: "../assets/data/tutorials/crab/imgs/crab-completed.jpg",
		textoImagem: "Origami da região Sudeste",
		descricao: "Caranguejo: O caranguejo de origami simboliza principalmente proteção, adaptação, renovação e perseverança. Na tradição japonesa e na simbologia geral das dobraduras, ele representa a capacidade de enfrentar desafios com paciência e de se proteger em ambientes em constante mudança.",
		pagina: "../pages/tutorial.html?origami=crab",
	},
	sul: {
		nome: "Sul",
		imagem: "../assets/data/tutorials/horse/imgs/horse.jpg",
		textoImagem: "Origami da região Sul",
		descricao: "Cavalo: O cavalo de origami simboliza força, liberdade, nobreza e velocidade. Na arte japonesa de dobrar papel, essa figura une o simbolismo tradicional do animal ao propósito meditativo de transformar uma folha simples na essência de um espírito livre e determinado.",
		pagina: "../pages/tutorial.html?origami=horse",
	},
};

// true = abre a página em uma nova aba | false = na mesma aba
const ABRIR_EM_NOVA_ABA = false;

// true = ao tirar o mouse do mapa, volta ao texto/imagem originais do HTML
// false = mantém a última região exibida
const RESTAURAR_AO_SAIR = true;

const mapa = document.getElementById("map-brasil");
const titulo = document.querySelector("#map-description h1");
const imagem = document.querySelector("#map-text img");
const descricao = document.querySelector("#map-text p");

// Guarda o conteúdo original do HTML para poder restaurá-lo depois
const padrao = {
	titulo: titulo.textContent,
	src: imagem.getAttribute("src"),
	alt: imagem.alt,
	descricao: descricao.textContent,
};

// Descobre a região de um estado pela classe do <path> (norte, sul, ...)
function regiaoDe(path) {
	const chave = [...path.classList].find((c) => Object.hasOwn(REGIOES, c));
	return chave ? { chave, ...REGIOES[chave] } : null;
}

function mostrar(path) {
	const regiao = regiaoDe(path);
	if (!regiao) return;
	titulo.textContent = `${regiao.nome} - ${path.getAttribute("title")} (${path.id})`;
	imagem.src = regiao.imagem;
	imagem.alt = regiao.textoImagem;
	descricao.textContent = regiao.descricao;
}

function restaurar() {
	titulo.textContent = padrao.titulo;
	imagem.src = padrao.src;
	imagem.alt = padrao.alt;
	descricao.textContent = padrao.descricao;
}

function abrirPagina(regiao) {
	if (!regiao.pagina) return;
	if (ABRIR_EM_NOVA_ABA) {
		window.open(regiao.pagina, "_blank", "noopener");
	} else {
		window.location.assign(regiao.pagina);
	}
}

// Torna cada estado acessível por teclado
mapa.querySelectorAll("path").forEach((path) => {
	const regiao = regiaoDe(path);
	if (!regiao) return;
	path.setAttribute("tabindex", "0");
	path.setAttribute("role", "link");
	path.setAttribute("aria-label", `${path.getAttribute("title")} — região ${regiao.nome}`);
});

// Mouse sobre um estado -> mostra os dados da região
mapa.addEventListener("mouseover", (e) => {
	const path = e.target.closest("path");
	if (path) mostrar(path);
});

if (RESTAURAR_AO_SAIR) {
	mapa.addEventListener("mouseleave", restaurar);
}

// Teclado: foco mostra, Enter/Espaço abre
mapa.addEventListener("focusin", (e) => {
	const path = e.target.closest("path");
	if (path) mostrar(path);
});

mapa.addEventListener("keydown", (e) => {
	if (e.key !== "Enter" && e.key !== " ") return;
	const path = e.target.closest("path");
	const regiao = path && regiaoDe(path);
	if (regiao) {
		e.preventDefault();
		abrirPagina(regiao);
	}
});

// Clique: abre a página da região.
// Em telas de toque não existe "hover": o 1º toque mostra a região
// e o 2º toque na mesma região abre a página.
let tipoPonteiro = "mouse";
let regiaoSelecionada = null;

mapa.addEventListener("pointerdown", (e) => {
	tipoPonteiro = e.pointerType;
});

mapa.addEventListener("click", (e) => {
	const path = e.target.closest("path");
	const regiao = path && regiaoDe(path);
	if (!regiao) return;

	if (tipoPonteiro === "touch" && regiaoSelecionada !== regiao.chave) {
		regiaoSelecionada = regiao.chave;
		mostrar(path);
		return;
	}
	abrirPagina(regiao);
});
