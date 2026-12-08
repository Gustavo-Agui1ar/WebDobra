/*global document */
import CardFactory from "./component/card.js";
import Carousel from "./component/carrosel.js";
import Header from "./component/header.js";

const headerComponent = new Header();
headerComponent.render("header", "index.html");

const cardFactory = new CardFactory();

const cardsData = [
    {
        description: "Um clássico interativo. Pressione a parte traseira " +
        "para fazê-lo saltar!",
        difficulty: "facil",
        difficultyLabel: "Fácil",
        id: "frog",
        image: "assets/data/tutorials/frog/imgs/origami-frog.jpg",
        steps: 23,
        time: "5 min",
        title: "Sapo de Papel",
        url: "pages/tutorial.html?origami=frog"
    },
    {
        description: "Uma bela flor de papel ideal para decoração. Ótimo " +
        "ponto de partida.",
        difficulty: "medio",
        difficultyLabel: "Médio",
        id: "flower",
        image: "assets/data/tutorials/rose/imgs/origami-rose.jpg",
        steps: 30,
        time: "10 min",
        title: "Roza",
        url: "pages/tutorial.html?origami=rose"
    },
    {
        description: "Desdobre o fundo do mar aprendendo a fazer um caraquejo!",
        difficulty: "facil",
        difficultyLabel: "Fácil",
        id: "boat",
        image: "assets/data/tutorials/crab/imgs/origami-crab.jpg",
        steps: 15,
        time: "3 min",
        title: "Caranguejo",
        url: "pages/tutorial.html?origami=crab"
    }
];

const bannerItems = [
    {
        description: "Pulando direto para o tutorial do sapo, você " +
        "aprenderá os fundamentos do origami de forma divertida e prática!",
        image: "assets/imgs/frog-initial.jpg",
        title: "Novo na arte do Origami? Comece com o Tutorial do Sapo!",
        type: "image",
        url: "pages/tutorial.html?origami=frog"
    },
    {
        description: "Clique aqui para explorar todas as nossas " +
        "categorias e tutoriais passo a passo!",
        image: "assets/imgs/origami-world.jpg",
        title: "Descubra o Mundo dos Origamis",
        type: "image",
        url: "pages/category.html"
    },
    {
        description: "Descubra a rica história do origami e como essa " +
        "arte antiga se desenvolveu ao longo do tempo!",
        image: "assets/imgs/history.jpg",
        title: "Aprenda a História do Origami",
        type: "image",
        url: "pages/history.html"
    },
    {
        description: "Coloque seus conhecimentos à prova e domine a " +
        "arte do origami com o jogo Memorigami!",
        image: "assets/imgs/origami-game.webp",
        title: "Teste seus Conhecimentos sobre Origami e Dobre com Maestria",
        type: "image",
        url: "pages/game.html"
    }
];

function wrapInListItem(element) {
    const li = document.createElement("li");
    li.appendChild(element);
    return li;
}

function renderHomeTutorials() {
    const gridTutorials = document.querySelector("#grid-tutorials");
    if (!gridTutorials) {
        return;
    }

    gridTutorials.replaceChildren();
    const fragment = document.createDocumentFragment();

    cardsData.forEach(function (item) {
        const cardElement = cardFactory.create(item);
        fragment.appendChild(wrapInListItem(cardElement));
    });

    gridTutorials.appendChild(fragment);
}

function initCarousel() {
    const bannerElement = document.getElementById("banner-principal");
    if (bannerElement) {
        new Carousel(bannerElement, bannerItems);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    renderHomeTutorials();
    initCarousel();
});