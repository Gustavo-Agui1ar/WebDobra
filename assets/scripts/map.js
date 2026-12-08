/*global window, document, fetch, console */
import CardFactory from "./component/card.js";
import Header from "./component/header.js";

const headerComponent = new Header();
headerComponent.render("header", "map.html");

const cardFactory = new CardFactory();
let itemsById = null;

const MOBILE_LAYOUT_QUERY = "(max-width: 900px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const REGIOES = Object.freeze({
    norte: {
        title: "Região Norte",
        description:
            "Berço da Floresta Amazônica e da maior biodiversidade do planeta, onde rios e florestas abrigam espécies únicas da fauna brasileira.",
        ctaPrompt: "Quer transformar mais espécies da Amazônia em arte?",
        ctaLabel: "Ver origamis da Região Norte",
        ctaUrl: "category.html?cat=norte",
        origamiId: "frog",
        fallbackItem: {
            id: "frog",
            title: "Sapo de Papel",
            description: "Um clássico origami interativo. Pressione a parte traseira para fazê-lo saltar!",
            image: "../assets/data/tutorials/frog/imgs/origami-frog.jpg",
            difficulty: "Fácil",
            time: "5-10 min",
            steps: "23 passos"
        }
    },
    nordeste: {
        title: "Região Nordeste",
        description:
            "Entre praias ensolaradas, estuários e manguezais, reúne uma rica fauna costeira presente de ponta a ponta no litoral nordestino.",
        ctaPrompt: "Quer explorar mais dobraduras do litoral nordestino?",
        ctaLabel: "Ver origamis da Região Nordeste",
        ctaUrl: "category.html?cat=nordeste",
        origamiId: "crab",
        fallbackItem: {
            id: "crab",
            title: "Caranguejo de Papel",
            description: "Um modelo interessante e desafiador. Vire o caranguejo para ver seu movimento!",
            image: "../assets/data/tutorials/crab/imgs/origami-crab.jpg",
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
        ctaLabel: "Ver origamis da Região Centro-Oeste",
        ctaUrl: "category.html?cat=centro-oeste",
        origamiId: "owl",
        fallbackItem: {
            id: "owl",
            title: "Coruja de Papel",
            description: "Um modelo discreto mas elegante. Comece a dobrar!",
            image: "../assets/data/tutorials/owl/imgs/origami-owl.jpg",
            difficulty: "Fácil",
            time: "15-20 min",
            steps: "18 passos"
        }
    },
    sudeste: {
        title: "Região Sudeste",
        description:
            "Entre a Mata Atlântica, matas nebulares e serras, abriga dezenas de espécies de aves polinizadoras e flores nativas.",
        ctaPrompt: "Quer conhecer mais modelos da Mata Atlântica?",
        ctaLabel: "Ver origamis da Região Sudeste",
        ctaUrl: "category.html?cat=sudeste",
        origamiId: "hummingbird",
        fallbackItem: {
            id: "hummingbird",
            title: "Beija-Flor de Papel",
            description: "Leveza e equilíbrio em uma dobradura inspirada nas aves da Mata Atlântica.",
            image: "../assets/data/tutorials/hummingbird/imgs/origami-hummingbird.jpg",
            difficulty: "Fácil",
            time: "10-15 min",
            steps: "26 passos"
        }
    },
    sul: {
        title: "Região Sul",
        description:
            "Dos pampas gaúchos às florestas de araucárias, inspira dobraduras ligadas à fauna campeira e às matas subtropicais.",
        ctaPrompt: "Quer descobrir mais origamis do Sul do Brasil?",
        ctaLabel: "Ver origamis da Região Sul",
        ctaUrl: "category.html?cat=sul",
        origamiId: "horse",
        fallbackItem: {
            id: "horse",
            title: "Cavalo de Papel",
            description: "Uma figura básica mas icônica. Comece a dobrar!",
            image: "../assets/data/tutorials/horse/imgs/origami-horse.jpg",
            difficulty: "Fácil",
            time: "5 min",
            steps: "20 passos"
        }
    }
});

const DOM = {
    stage: document.getElementById("map-stage"),
    badge: document.getElementById("map-region-badge"),
    canvas: document.querySelector(".map-canvas"),
    regions: document.querySelectorAll(".map-canvas .region"),
    panel: document.getElementById("region-panel"),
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

function previewRegionOnMap(regionKey) {
    const targetKey = regionKey || selectedRegionKey;

    if (DOM.stage) {
        if (targetKey) {
            DOM.stage.dataset.tint = targetKey;
        } else {
            delete DOM.stage.dataset.tint;
        }
    }

    if (DOM.badge) {
        const data = targetKey && REGIOES[targetKey];
        if (data) {
            DOM.badge.textContent = data.title;
            DOM.badge.classList.add("is-visible");
        } else {
            DOM.badge.classList.remove("is-visible");
        }
    }
}

function smoothScrollTo(targetY, duration) {
    const startY = window.scrollY;
    const distance = targetY - startY;
    let startTime = null;

    function step(currentTime) {
        if (!startTime) {
            startTime = currentTime;
        }
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        window.scrollTo(0, startY + distance * ease);

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    }

    window.requestAnimationFrame(step);
}

function scrollToPanelOnSmallScreens() {
    if (!DOM.panel || !window.matchMedia(MOBILE_LAYOUT_QUERY).matches) {
        return;
    }

    const headerEl = document.querySelector("header");
    const headerOffset = headerEl ? headerEl.offsetHeight + 16 : 24;
    const targetY = DOM.panel.getBoundingClientRect().top + window.scrollY - headerOffset;

    DOM.panel.classList.remove("is-entering");
    void DOM.panel.offsetWidth;
    DOM.panel.classList.add("is-entering");

    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
        window.scrollTo(0, targetY);
        return;
    }

    smoothScrollTo(targetY, 650);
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
    previewRegionOnMap(regionKey);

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

    scrollToPanelOnSmallScreens();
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
                previewRegionOnMap(key);
            });
            path.addEventListener("mouseleave", function () {
                previewRegionOnMap(null);
            });
            path.addEventListener("click", function () {
                selectRegion(key);
            });
        }

        svg.addEventListener("focus", function () {
            previewRegionOnMap(key);
        });
        svg.addEventListener("blur", function () {
            previewRegionOnMap(null);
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