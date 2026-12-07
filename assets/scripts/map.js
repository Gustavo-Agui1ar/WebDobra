/*global document, fetch, console */
import CardFactory from "./component/card.js";
import Header from "./component/header.js";

const headerComponent = new Header();
headerComponent.render("header", "map.html");

const cardFactory = new CardFactory();
let itemsById = null;

const REGIOES = Object.freeze({
    norte: {
        title: "Região Norte",
        description:
            "Berço da Floresta Amazônica e da maior biodiversidade do planeta, onde rios e florestas abrigam espécies únicas da fauna brasileira.",
        ctaPrompt: "Quer transformar mais espécies da Amazônia em arte?",
        ctaLabel: "Ver todos os origamis de animais",
        ctaUrl: "category.html?cat=animais",
        origamiId: "frog",
        fallbackItem: {
            id: "frog",
            title: "Sapo de Papel",
            description: "Um clássico origami interativo. Pressione a parte traseira para fazê-lo saltar!",
            image: "../assets/data/tutorials/frog/imgs/frog.jpg",
            difficulty: "Fácil",
            time: "5-10 min",
            steps: "23 passos"
        }
    },
    nordeste: {
        title: "Região Nordeste",
        description:
            "Entre praias ensolaradas, estuários e manguezais, reúne uma rica fauna costeira presente de ponta a ponta no litoral nordestino.",
        ctaPrompt: "Quer explorar mais dobraduras de animais?",
        ctaLabel: "Ver todos os origamis de animais",
        ctaUrl: "category.html?cat=animais",
        origamiId: "crab",
        fallbackItem: {
            id: "crab",
            title: "Caranguejo de Papel",
            description: "Um modelo interessante e desafiador. Vire o caranguejo para ver seu movimento!",
            image: "../assets/data/tutorials/crab/imgs/crab-completed.jpg",
            difficulty: "Fácil",
            time: "15-20 min",
            steps: "32 passos"
        }
    },
    "centro-oeste": {
        title: "Região Centro-Oeste",
        description:
            "Coração do Cerrado e do Pantanal brasileiro, santuário de aves majestosas e da rica vida silvestre do interior do país.",
        ctaPrompt: "Quer dobrar mais animais do Cerrado e do Pantanal?",
        ctaLabel: "Ver todos os origamis de animais",
        ctaUrl: "category.html?cat=animais",
        origamiId: "owl",
        fallbackItem: {
            id: "owl",
            title: "Coruja de Papel",
            description: "Símbolo de sabedoria e proteção com detalhes expressivos nas asas e no olhar.",
            image: "../assets/data/tutorials/owl/imgs/owl.jpg",
            difficulty: "Fácil",
            time: "10-15 min",
            steps: "22 passos"
        }
    },
    sudeste: {
        title: "Região Sudeste",
        description:
            "Entre a Mata Atlântica, matas nebulares e serras, abriga dezenas de espécies de aves polinizadoras e flores nativas.",
        ctaPrompt: "Quer conhecer mais modelos da fauna brasileira?",
        ctaLabel: "Ver todos os origamis de animais",
        ctaUrl: "category.html?cat=animais",
        origamiId: "hummingbird",
        fallbackItem: {
            id: "hummingbird",
            title: "Beija-Flor de Papel",
            description: "Leveza e equilíbrio em uma dobradura inspirada nas aves da Mata Atlântica.",
            image: "../assets/data/tutorials/hummingbird/imgs/hummingbird.jpg",
            difficulty: "Médio",
            time: "10-15 min",
            steps: "24 passos"
        }
    },
    sul: {
        title: "Região Sul",
        description:
            "Dos pampas gaúchos às florestas de araucárias, inspira dobraduras ligadas à fauna campeira e às matas subtropicais.",
        ctaPrompt: "Quer descobrir mais origamis de animais?",
        ctaLabel: "Ver todos os origamis de animais",
        ctaUrl: "category.html?cat=animais",
        origamiId: "horse",
        fallbackItem: {
            id: "horse",
            title: "Cavalo de Papel",
            description: "Uma figura básica mas icônica. Comece a dobrar!",
            image: "../assets/data/tutorials/horse/imgs/horse.jpg",
            difficulty: "Fácil",
            time: "5 min",
            steps: "20 passos"
        }
    }
});

const DOM = {
    stage: document.getElementById("map-stage"),
    canvas: document.querySelector(".map-canvas"),
    regions: document.querySelectorAll(".map-canvas .region"),
    title: document.getElementById("region-title"),
    description: document.getElementById("region-description"),
    cardSlot: document.getElementById("featured-card-slot"),
    ctaPrompt: document.getElementById("region-cta-prompt"),
    ctaLink: document.getElementById("region-cta-link")
};

let selectedRegionKey = null;

function wrapInListItem(element) {
    const li = document.createElement("li");
    li.appendChild(element);
    return li;
}

function updateStageTint(regionKey) {
    if (!DOM.stage) {
        return;
    }

    if (regionKey) {
        DOM.stage.dataset.tint = regionKey;
    } else {
        delete DOM.stage.dataset.tint;
    }
}

async function getItemsMap() {
    if (itemsById) {
        return itemsById;
    }

    itemsById = new Map();

    try {
        const response = await fetch("../assets/data/categories.json");
        if (!response.ok) {
            console.error(`HTTP error! status: ${response.status}`);
            return itemsById;
        }

        const categories = await response.json();
        categories.forEach(function (category) {
            if (!Array.isArray(category.items)) {
                return;
            }
            category.items.forEach(function (item) {
                if (item && item.id) {
                    itemsById.set(item.id.toLowerCase(), item);
                }
            });
        });
    } catch (error) {
        console.error("Erro ao carregar dados:", error);
    }

    return itemsById;
}

function selectRegion(regionKey) {
    const data = REGIOES[regionKey];
    if (!data) {
        return;
    }

    selectedRegionKey = regionKey;
    updateStageTint(regionKey);

    DOM.regions.forEach(function (svg) {
        const isCurrent = svg.dataset.region === regionKey;
        svg.classList.toggle("is-active", isCurrent);
        svg.setAttribute("aria-pressed", String(isCurrent));
    });

    if (DOM.title) {
        DOM.title.textContent = data.title;
    }
    if (DOM.description) {
        DOM.description.textContent = data.description;
    }

    if (DOM.cardSlot) {
        const itemFromJson = itemsById && itemsById.get(data.origamiId.toLowerCase());
        const itemData = itemFromJson || data.fallbackItem;

        const card = cardFactory.create({
            ...itemData,
            url: itemData.url || `tutorial.html?origami=${itemData.id}`
        });

        DOM.cardSlot.replaceChildren(wrapInListItem(card));
    }

    if (DOM.ctaPrompt) {
        DOM.ctaPrompt.textContent = data.ctaPrompt;
    }
    if (DOM.ctaLink) {
        DOM.ctaLink.textContent = data.ctaLabel;
        DOM.ctaLink.href = data.ctaUrl;
    }
}

async function initMap() {
    if (!DOM.canvas) {
        return;
    }

    await getItemsMap();

    DOM.regions.forEach(function (svg) {
        const key = svg.dataset.region;
        const data = REGIOES[key];
        if (!data) {
            return;
        }

        svg.setAttribute("tabindex", "0");
        svg.setAttribute("role", "button");
        svg.setAttribute("aria-pressed", "false");
        svg.setAttribute("aria-label", `Selecionar ${data.title}`);

        const path = svg.querySelector("path");
        if (path) {
            path.addEventListener("mouseenter", function () {
                updateStageTint(key);
            });
            path.addEventListener("mouseleave", function () {
                updateStageTint(selectedRegionKey);
            });
            path.addEventListener("click", function () {
                selectRegion(key);
            });
        }

        svg.addEventListener("focus", function () {
            updateStageTint(key);
        });
        svg.addEventListener("blur", function () {
            updateStageTint(selectedRegionKey);
        });
        svg.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectRegion(key);
            }
        });
    });
}

initMap();