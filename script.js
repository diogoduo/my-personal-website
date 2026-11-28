/* =========================
   CONFIGURAÇÃO DOS PROTÓTIPOS
   Endereço das demos e o WhatsApp da faixa de contato.
   As demos ficam neste mesmo site, na pasta demos/
   (diogoduo.github.io/my-personal-website/demos/).
   As rotas usam HashRouter, por isso o "#" no fim.
========================= */

const DEMOS_BASE = "demos/#";

// Só números: país + DDD + número. Valor de exemplo, troque pelo seu.
const WHATSAPP_NUMERO = "5511948020905";


/* =========================
   PREFERÊNCIA DE MOVIMENTO
   Se a pessoa pediu menos animação no sistema,
   nada de partículas, digitação ou tilt 3D.
========================= */

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const isTouch = window.matchMedia("(hover: none)").matches;


/* =========================
   GSAP
   Usado quando o CDN carregou e a pessoa não pediu menos
   movimento. Se não carregar, ficam as animações em CSS de
   antes (o site funciona igual, só com efeitos mais simples).
========================= */

const useGsap =
    !reduceMotion &&
    typeof gsap !== "undefined" &&
    typeof ScrollTrigger !== "undefined";

const hasFlip = useGsap && typeof Flip !== "undefined";
const hasSplitText = useGsap && typeof SplitText !== "undefined";

if (useGsap) {
    gsap.registerPlugin(
        ScrollTrigger,
        ...(hasFlip ? [Flip] : []),
        ...(hasSplitText ? [SplitText] : [])
    );
    document.documentElement.classList.add("has-gsap");

    // Fontes e imagens mudam a altura das seções: recalcula os gatilhos
    window.addEventListener("load", () => ScrollTrigger.refresh());
}


/* =========================
   TÍTULO DO HERO
   Com GSAP, "Diogo Duo" entra palavra por palavra. O CSS
   deixa o título escondido até aqui (e o mostra sozinho depois
   de 3 s se algo der errado), para não piscar na tela.
========================= */

const heroTitle = document.querySelector(".hero h1");

if (heroTitle) {

    if (hasSplitText) {

        // Divide depois que a fonte Inter carregou, senão as medidas mudam
        document.fonts.ready.then(() => {

            // aria "auto": o leitor de tela continua lendo "Diogo Duo" inteiro
            const split = SplitText.create(heroTitle, { type: "words" });

            gsap.set(heroTitle, { opacity: 1 });

            gsap.from(split.words, {
                y: 60,
                rotationX: -50,
                autoAlpha: 0,
                transformOrigin: "50% 100%",
                duration: 1,
                ease: "power4.out",
                stagger: 0.16,
                delay: 0.1
            });

        });

    } else {

        heroTitle.style.opacity = "1";

    }

}


/* =========================
   EFEITO DE DIGITAÇÃO
========================= */

const typingElement = document.getElementById("typing");

const phrases = [
    "Desenvolvedor de Software",
    "Apps web e mobile",
    "React · TypeScript · Node.js",
    "Profissional de TI"
];

if (typingElement) {

    if (reduceMotion) {

        // Mostra a primeira frase inteira, sem animar
        typingElement.textContent = phrases[0];

    } else {

        // Cópias invisíveis de cada frase atrás do texto: reservam
        // a altura da maior (ver .hero h2 no CSS), senão a página
        // pulava no celular quando a frase quebrava de linha
        typingElement.closest("h2").append(...phrases.map((phrase) => {
            const ghost = document.createElement("span");
            ghost.className = "typing-ghost";
            ghost.setAttribute("aria-hidden", "true");
            ghost.textContent = `${phrase} |`;
            return ghost;
        }));

        let phraseIndex = 0;
        let characterIndex = 0;
        let deleting = false;

        const typeEffect = () => {

            // Aba em segundo plano: espera, não gasta CPU à toa
            if (document.hidden) {
                setTimeout(typeEffect, 500);
                return;
            }

            const currentPhrase = phrases[phraseIndex];

            if (!deleting) {

                typingElement.textContent =
                    currentPhrase.substring(0, characterIndex + 1);

                characterIndex++;

                if (characterIndex === currentPhrase.length) {
                    deleting = true;
                    setTimeout(typeEffect, 1800);
                    return;
                }

            } else {

                typingElement.textContent =
                    currentPhrase.substring(0, characterIndex - 1);

                characterIndex--;

                if (characterIndex === 0) {
                    deleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                }

            }

            setTimeout(typeEffect, deleting ? 45 : 80);

        };

        typeEffect();

    }

}


/* =========================
   PARTÍCULAS
========================= */

const particleContainer = document.getElementById("particles");

if (particleContainer && !reduceMotion) {

    // Menos partículas em telas pequenas (economia de bateria)
    const total = window.innerWidth < 800 ? 18 : 45;

    // Um fragmento só = um reflow, em vez de 45
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < total; i++) {

        const particle = document.createElement("div");

        particle.className = "particle";
        particle.style.left = Math.random() * 100 + "%";
        particle.style.top = Math.random() * 100 + "%";
        particle.style.animationDelay = Math.random() * 8 + "s";
        particle.style.animationDuration = 5 + Math.random() * 8 + "s";

        fragment.appendChild(particle);

    }

    particleContainer.appendChild(fragment);

}


/* =========================
   SCROLL REVEAL
   Com GSAP: ScrollTrigger.batch junta os elementos que entram
   na tela juntos e faz eles aparecerem um depois do outro.
   Sem GSAP: IntersectionObserver e a transição do CSS.
========================= */

let revealOnScroll;

if (useGsap) {

    revealOnScroll = (elements) => ScrollTrigger.batch(elements, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.12,
            overwrite: true,
            // No fim a classe .active assume (mesmo estado, sem estilo inline)
            onComplete: () => batch.forEach((element) => {
                element.classList.add("active");
                gsap.set(element, { clearProps: "opacity,transform" });
            })
        })
    });

} else {

    const revealObserver = new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    // Já apareceu: para de observar
                    revealObserver.unobserve(entry.target);
                }

            });

        },
        { threshold: 0.15 }

    );

    revealOnScroll = (elements) =>
        elements.forEach((element) => revealObserver.observe(element));

}

revealOnScroll([...document.querySelectorAll(".reveal")]);


/* =========================
   MENU MOBILE
========================= */

const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {

    const setMenu = (open) => {
        navLinks.classList.toggle("open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute(
            "aria-label",
            open ? "Fechar menu" : "Abrir menu"
        );
    };

    navToggle.addEventListener("click", () => {
        setMenu(!navLinks.classList.contains("open"));
    });

    // Fecha ao escolher uma seção ou ao apertar Esc
    navLinks.addEventListener("click", (event) => {
        if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenu(false);
    });

}


/* =========================
   SEÇÃO ATIVA NO MENU
========================= */

const sections = document.querySelectorAll("main section[id]");

const menuLinks = new Map(
    [...document.querySelectorAll('.nav-links a[href^="#"]')].map(
        (link) => [link.getAttribute("href").slice(1), link]
    )
);

if (sections.length && menuLinks.size) {

    const spy = new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                const link = menuLinks.get(entry.target.id);
                if (!link || !entry.isIntersecting) return;

                menuLinks.forEach((other) =>
                    other.classList.remove("current")
                );

                link.classList.add("current");

            });

        },
        { rootMargin: "-40% 0px -55% 0px" }

    );

    sections.forEach((section) => spy.observe(section));

}


/* =========================
   EFEITO 3D NOS CARDS DE HABILIDADES
   Só em telas com mouse — no toque o transform
   inline travava o estado de hover.
========================= */

function applyTilt(element, intensity, lift) {

    let frame = null;

    element.addEventListener("mousemove", (event) => {

        if (frame) return;

        frame = requestAnimationFrame(() => {

            frame = null;

            const rect = element.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            element.style.transform =
                `translateY(${lift}px) ` +
                `rotateX(${-y * intensity}deg) ` +
                `rotateY(${x * intensity}deg)`;

        });

    });

    element.addEventListener("mouseleave", () => {
        element.style.transform = "";
    });

}

// Com GSAP: quickTo reaproveita um tween por propriedade, o card
// segue o mouse com suavidade e volta com easing quando ele sai
function applyTiltGsap(element, intensity, lift) {

    const options = { duration: 0.5, ease: "power3.out" };
    const rotateX = gsap.quickTo(element, "rotationX", options);
    const rotateY = gsap.quickTo(element, "rotationY", options);
    const moveY = gsap.quickTo(element, "y", options);

    element.addEventListener("mouseenter", () => moveY(lift));

    element.addEventListener("mousemove", (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        rotateX(-y * intensity);
        rotateY(x * intensity);
    });

    element.addEventListener("mouseleave", () => {
        rotateX(0);
        rotateY(0);
        moveY(0);
    });

}

if (!isTouch && !reduceMotion) {

    document
        .querySelectorAll(".skill-card")
        .forEach((card) => (useGsap ? applyTiltGsap : applyTilt)(card, 5, -8));

}


/* =========================
   ANO DO RODAPÉ
========================= */

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* =========================
   GALERIA DE IMAGENS DOS PROJETOS
   As imagens de cada projeto ficam num <template>
   no index.html (id="galeria-...").
========================= */

const gallery = document.getElementById("gallery");

if (gallery && typeof gallery.showModal === "function") {

    const titleElement = gallery.querySelector(".gallery-title");
    const counterElement = gallery.querySelector(".gallery-counter");
    const imageElement = gallery.querySelector(".gallery-image");
    const captionTitle = gallery.querySelector(".gallery-caption strong");
    const captionText = gallery.querySelector(".gallery-caption span");
    const thumbsElement = gallery.querySelector(".gallery-thumbs");

    let items = [];
    let current = 0;

    const show = (index) => {

        current = (index + items.length) % items.length;

        const item = items[current];

        imageElement.width = item.width;
        imageElement.height = item.height;
        imageElement.src = item.src;
        imageElement.alt = item.alt;

        captionTitle.textContent = item.title;
        captionText.textContent = item.alt;
        counterElement.textContent = `${current + 1} / ${items.length}`;

        thumbsElement.querySelectorAll("button").forEach((thumb, i) => {
            thumb.setAttribute("aria-current", String(i === current));
        });

        thumbsElement.children[current]?.scrollIntoView({
            block: "nearest",
            inline: "center"
        });

        // Já baixa a próxima, para a troca ser instantânea
        new Image().src = items[(current + 1) % items.length].src;

    };

    const open = (templateId, start) => {

        const template = document.getElementById(templateId);

        if (!template) return;

        items = [...template.content.querySelectorAll("img")].map((img) => ({
            src: img.getAttribute("src"),
            thumb: img.dataset.thumb,
            width: img.getAttribute("width"),
            height: img.getAttribute("height"),
            title: img.dataset.title,
            alt: img.alt
        }));

        titleElement.textContent = template.dataset.title;

        thumbsElement.replaceChildren(...items.map((item, i) => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "gallery-thumb";
            button.setAttribute("aria-label", `Imagem ${i + 1}: ${item.title}`);
            button.addEventListener("click", () => show(i));

            const thumb = document.createElement("img");
            thumb.src = item.thumb;
            thumb.alt = "";

            button.append(thumb);

            return button;

        }));

        document.documentElement.classList.add("gallery-open");
        gallery.showModal();
        show(start);

    };

    document.querySelectorAll("[data-gallery]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
            open(trigger.dataset.gallery, Number(trigger.dataset.galleryStart) || 0);
        });
    });

    gallery.querySelector("[data-gallery-prev]")
        .addEventListener("click", () => show(current - 1));

    gallery.querySelector("[data-gallery-next]")
        .addEventListener("click", () => show(current + 1));

    gallery.querySelector("[data-gallery-close]")
        .addEventListener("click", () => gallery.close());

    // Clique fora do conteúdo (no fundo escuro) fecha
    gallery.addEventListener("click", (event) => {
        if (event.target === gallery) gallery.close();
    });

    gallery.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") show(current - 1);
        if (event.key === "ArrowRight") show(current + 1);
    });

    gallery.addEventListener("close", () => {
        document.documentElement.classList.remove("gallery-open");
        imageElement.removeAttribute("src");
    });

    // Deslizar o dedo para os lados troca de imagem
    let touchStartX = null;

    imageElement.addEventListener("touchstart", (event) => {
        touchStartX = event.touches[0].clientX;
    }, { passive: true });

    imageElement.addEventListener("touchend", (event) => {

        if (touchStartX === null) return;

        const distance = event.changedTouches[0].clientX - touchStartX;

        if (Math.abs(distance) > 40) show(current + (distance < 0 ? 1 : -1));

        touchStartX = null;

    });

}


/* =========================
   CONTATO
   O mailto só funciona se a pessoa tiver um app de
   e-mail configurado; no Chrome do Windows sem ele,
   o clique não faz nada. No computador, o botão abre
   a tela de escrever do Gmail; no celular, o mailto
   abre o app de e-mail normalmente.
========================= */

const contactButton = document.getElementById("contact-button");

if (contactButton && !isTouch) {
    contactButton.href = contactButton.dataset.gmail;
    contactButton.target = "_blank";
    contactButton.rel = "noopener";
}


document.querySelectorAll("[data-copy]").forEach((button) => {

    const label = button.querySelector("span");
    let timer = null;

    button.addEventListener("click", async () => {

        try {

            await navigator.clipboard.writeText(button.dataset.copy);
            label.textContent = "Copiado!";

        } catch {

            // Sem acesso à área de transferência: deixa o texto
            // selecionado para a pessoa copiar com Ctrl+C
            const range = document.createRange();
            range.selectNodeContents(button.previousElementSibling);
            getSelection().removeAllRanges();
            getSelection().addRange(range);
            label.textContent = "Selecionado";

        }

        clearTimeout(timer);
        timer = setTimeout(() => (label.textContent = "Copiar"), 2000);

    });

});


/* =========================
   PROTÓTIPOS
   Cada objeto da lista vira um card na seção Protótipos.
   Para adicionar uma demo, copie um objeto e ajuste:
   - id: nome do print, em assets/prototipos/<id>.webp
   - categoria: uma das chaves de CATEGORIAS_PROTOTIPOS
   - icone: uma das chaves de ICONES_PROTOTIPOS (aparece
     no placeholder enquanto o print não existe)
   - rota: caminho da demo, que vai depois do DEMOS_BASE
   - variantes (opcional): uma versão por ramo; nesse caso
     não precisa de rota, e o "Abrir demo" abre a primeira
========================= */

// A ordem aqui é a ordem dos chips (o "Todos" vem antes)
const CATEGORIAS_PROTOTIPOS = {
    cardapios: "Cardápios",
    catalogo: "Sites com catálogo",
    institucional: "Sites institucionais",
    sistemas: "Sistemas"
};

const PROTOTIPOS = [
    {
        id: "cardapio",
        nome: "Cardápio digital com pedido pelo WhatsApp",
        categoria: "cardapios",
        icone: "prato",
        paraQuem: "Para restaurantes, pizzarias e lanchonetes",
        destaques: [
            "Pratos com foto, tamanhos e adicionais",
            "Entrega ou retirada, com forma de pagamento",
            "O pedido chega pronto no WhatsApp da loja"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        rota: "/cardapio",
        alt: "Cardápio da Cantina Dona Ida: pratos por categoria com foto e, ao lado, o pedido com subtotal e entrega"
    },
    {
        id: "cardapio-ar",
        nome: "Cardápio com realidade aumentada",
        categoria: "cardapios",
        icone: "cubo",
        paraQuem: "Para restaurantes que querem mostrar o prato antes do pedido",
        destaques: [
            "Pratos em 3D e na sua mesa pelo celular",
            "Gira com o dedo e mostra o tamanho real",
            "Pedido da mesa enviado pelo WhatsApp"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "model-viewer", "Three.js"],
        rota: "/cardapio-ar",
        alt: "Cardápio da Brasa Lab com um hambúrguer em 3D na capa e os lanches logo abaixo"
    },
    {
        id: "imoveis",
        nome: "Site de imobiliária e corretor",
        categoria: "catalogo",
        icone: "casa",
        paraQuem: "Para imobiliárias e corretores autônomos",
        destaques: [
            "Busca por tipo, bairro, quartos e vagas",
            "Fotos, mapa e simulador de financiamento",
            "Favoritos e visita agendada pelo WhatsApp"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        rota: "/imoveis",
        alt: "Página inicial da Alameda Imóveis com a busca por tipo de imóvel e bairro"
    },
    {
        id: "catalogo",
        nome: "Catálogo com orçamento pelo WhatsApp",
        categoria: "catalogo",
        icone: "etiqueta",
        paraQuem: "Para lojas que vendem sob orçamento",
        destaques: [
            "Produtos por categoria, com variações",
            "Calcula m², caixas de piso e metros de parede",
            "A lista do orçamento vai direto para o WhatsApp"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        variantes: [
            { nome: "Material de construção", rota: "/catalogo/material-de-construcao" },
            { nome: "Móveis planejados", rota: "/catalogo/moveis-planejados" },
            { nome: "Marmoraria", rota: "/catalogo/marmoraria" }
        ],
        alt: "Catálogo da Granitto Marmoraria: a chamada com uma cozinha de granito e as pedras por categoria"
    },
    {
        id: "institucional",
        nome: "Site institucional",
        categoria: "institucional",
        icone: "predio",
        paraQuem: "Para escritórios e profissionais liberais",
        destaques: [
            "Serviços, equipe, depoimentos e perguntas frequentes",
            "Contato com formulário e WhatsApp",
            "Planos na contabilidade e portfólio na arquitetura"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        variantes: [
            { nome: "Advocacia", rota: "/institucional/advocacia" },
            { nome: "Contabilidade", rota: "/institucional/contabilidade" },
            { nome: "Arquitetura", rota: "/institucional/arquitetura" }
        ],
        alt: "Site da Moura Bastos Advogados com a chamada para agendar uma consulta"
    },
    {
        id: "odonto",
        nome: "Sistema de clínica odontológica",
        categoria: "sistemas",
        icone: "dente",
        paraQuem: "Para dentistas e clínicas odontológicas",
        destaques: [
            "Agenda por dentista, com aviso de horário ocupado",
            "Odontograma que vira orçamento com um toque",
            "Orçamentos com desconto, parcelas e envio ao paciente"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        rota: "/odonto",
        alt: "Ficha de um paciente com o odontograma e o dente 26 marcado com cárie a tratar"
    },
    {
        id: "vet",
        nome: "Sistema de clínica veterinária",
        categoria: "sistemas",
        icone: "pata",
        paraQuem: "Para clínicas veterinárias",
        destaques: [
            "Agenda e ficha de cada pet com o tutor",
            "Carteira de vacinas com lembrete pelo WhatsApp",
            "Prontuário com receita e curva de peso"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        rota: "/vet",
        alt: "Painel da Patas & Pelos com a agenda do dia e as vacinas para avisar os tutores"
    },
    {
        id: "oficina",
        nome: "Sistema de ordem de serviço",
        categoria: "sistemas",
        icone: "chave",
        paraQuem: "Para oficinas mecânicas e assistências técnicas",
        destaques: [
            "Ordens de serviço em colunas, do orçamento à entrega",
            "Serviços e peças da tabela, com baixa no estoque",
            "Aviso ao cliente pelo WhatsApp e OS para imprimir"
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        variantes: [
            { nome: "Oficina mecânica", rota: "/oficina/mecanica" },
            { nome: "Assistência técnica", rota: "/oficina/assistencia" }
        ],
        alt: "Painel da Torque Auto Center com as ordens de serviço separadas por situação"
    }
];

// Ícones do placeholder (traço, 24 × 24), um por nicho
const ICONES_PROTOTIPOS = {
    prato: '<path d="M3 18h18"/><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 9V7"/><path d="M10.5 7h3"/>',
    cubo: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9"/>',
    casa: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    etiqueta: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    predio: '<path d="M12 3l9 5H3z"/><path d="M5 8v10M9.7 8v10M14.3 8v10M19 8v10"/><path d="M3 21h18M4 18h16"/>',
    dente: '<path d="M7 3C4.8 3 3 4.8 3 7.5c0 2 .7 3.4 1.4 4.8.6 1.3.9 2.8 1.1 4.3L6 20c.2 1.2 1.9 1.3 2.2.1L9.5 15c.3-1 1-1.5 2.5-1.5s2.2.5 2.5 1.5l1.3 5.1c.3 1.2 2 1.1 2.2-.1l.5-3.4c.2-1.5.5-3 1.1-4.3.7-1.4 1.4-2.8 1.4-4.8C21 4.8 19.2 3 17 3c-1.8 0-3 1-5 1S8.8 3 7 3z"/>',
    pata: '<circle cx="5.5" cy="10" r="1.8"/><circle cx="9.5" cy="5.5" r="1.8"/><circle cx="14.5" cy="5.5" r="1.8"/><circle cx="18.5" cy="10" r="1.8"/><path d="M12 11c-2.5 0-6 3.5-6 6.5 0 1.7 1.3 2.5 2.8 2.5 1.2 0 2-.6 3.2-.6s2 .6 3.2.6c1.5 0 2.8-.8 2.8-2.5 0-3-3.5-6.5-6-6.5z"/>',
    chave: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>'
};

const prototypeGrid = document.getElementById("prototipos-grid");
const prototypeFilters = document.getElementById("prototipos-filtros");

if (prototypeGrid && prototypeFilters) {

    // Escapa o texto da lista antes de ir para o HTML
    const escapeHTML = (text) => String(text).replace(
        /[&<>"']/g,
        (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
    );

    const demoLink = (rota) => escapeHTML(DEMOS_BASE + rota);

    const renderVariants = (demo) => {

        if (!demo.variantes?.length) return "";

        return `
            <div class="prototype-variants">
                <p class="prototype-variants-label" aria-hidden="true">Versões</p>
                <ul aria-label="Versões: ${escapeHTML(demo.nome)}">
                    ${demo.variantes.map((variante) => `
                        <li>
                            <a class="chip chip-small"
                               href="${demoLink(variante.rota)}"
                               target="_blank" rel="noopener">
                                ${escapeHTML(variante.nome)}<span class="sr-only"> (abre em nova aba)</span>
                            </a>
                        </li>
                    `).join("")}
                </ul>
            </div>
        `;

    };

    const renderCard = (demo) => {

        const nome = escapeHTML(demo.nome);
        const rotaPrincipal = demo.rota ?? demo.variantes?.[0]?.rota ?? "/";

        return `
            <article class="prototype-card reveal" data-categoria="${escapeHTML(demo.categoria)}">

                <div class="browser prototype-browser">

                    <div class="window-bar" aria-hidden="true">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>

                    <div class="prototype-media">

                        <div class="prototype-placeholder" aria-hidden="true">
                            <svg class="prototype-placeholder-icon" viewBox="0 0 24 24">${ICONES_PROTOTIPOS[demo.icone] ?? ""}</svg>
                            <span>${nome}</span>
                        </div>

                        <img src="assets/prototipos/${escapeHTML(demo.id)}.webp"
                             width="1200" height="750"
                             loading="lazy" decoding="async"
                             alt="${escapeHTML(demo.alt)}">

                    </div>

                </div>

                <div class="prototype-body">

                    <h3>${nome}</h3>

                    <p class="prototype-audience">${escapeHTML(demo.paraQuem)}</p>

                    <ul class="featured-highlights">
                        ${demo.destaques.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}
                    </ul>

                    <div class="tags">
                        ${demo.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}
                    </div>

                    <div class="prototype-footer">

                        ${renderVariants(demo)}

                        <a class="button primary button-compact"
                           href="${demoLink(rotaPrincipal)}"
                           target="_blank" rel="noopener">
                            Abrir demo
                            <span aria-hidden="true">↗</span>
                            <span class="sr-only">: ${nome} (abre em nova aba)</span>
                        </a>

                    </div>

                </div>

            </article>
        `;

    };

    // Monta tudo num <template>: lá dentro as imagens ainda não
    // baixam, então o onerror fica ligado antes do primeiro pedido
    const cardsTemplate = document.createElement("template");
    cardsTemplate.innerHTML = PROTOTIPOS.map(renderCard).join("");

    // Sem o print (ainda), a imagem sai e fica o placeholder
    cardsTemplate.content.querySelectorAll(".prototype-media img").forEach((image) => {
        image.onerror = () => image.remove();
    });

    prototypeGrid.append(cardsTemplate.content);

    const prototypeCards = [...prototypeGrid.querySelectorAll(".prototype-card")];

    // Cada card aparece sozinho ao rolar: no celular a grade inteira
    // é alta demais para esperar ela toda entrar na tela
    revealOnScroll(prototypeCards);


    // Chips de filtro
    const filters = [["todos", "Todos"], ...Object.entries(CATEGORIAS_PROTOTIPOS)];

    prototypeFilters.replaceChildren(...filters.map(([value, label]) => {

        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.dataset.filtro = value;
        chip.textContent = label;
        chip.setAttribute("aria-pressed", String(value === "todos"));

        return chip;

    }));

    const filterChips = [...prototypeFilters.querySelectorAll(".chip")];
    const filterStatus = document.getElementById("prototipos-status");
    let filterTimer = null;

    // cssEntrance: animação de entrada em CSS (quando não há GSAP)
    const showCategory = (category, cssEntrance = !reduceMotion) => {

        let visible = 0;

        prototypeCards.forEach((card) => {

            const show = category === "todos" || card.dataset.categoria === category;

            card.hidden = !show;
            card.classList.remove("is-entering");

            if (show) card.style.setProperty("--ordem", visible++);

        });

        if (cssEntrance) {

            // Lê o layout para o navegador reiniciar a animação
            void prototypeGrid.offsetWidth;

            prototypeCards.forEach((card) => {
                if (!card.hidden) card.classList.add("is-entering");
            });

        }

        if (filterStatus) {
            const where = category === "todos" ? "" : ` em ${CATEGORIAS_PROTOTIPOS[category]}`;
            filterStatus.textContent =
                `${visible} ${visible === 1 ? "protótipo" : "protótipos"}${where}`;
        }

    };

    // Com GSAP Flip: guarda onde cada card estava, troca o filtro e
    // anima cada um da posição antiga até a nova
    let flipTween = null;

    const flipToCategory = (category) => {

        // Clique rápido no meio da animação: termina a anterior antes
        flipTween?.progress(1);

        // Os cards que ainda não tinham aparecido com a rolagem aparecem já
        prototypeCards.forEach((card) => card.classList.add("active"));
        gsap.set(prototypeCards, { clearProps: "opacity,transform" });

        const state = Flip.getState(prototypeCards);
        const heightBefore = prototypeGrid.offsetHeight;

        showCategory(category, false);

        const heightAfter = prototypeGrid.offsetHeight;

        flipTween = Flip.from(state, {
            duration: 0.6,
            ease: "power2.inOut",
            // Durante a troca os cards ficam soltos (position absolute)...
            absolute: true,
            onEnter: (elements) => gsap.fromTo(
                elements,
                { opacity: 0, scale: 0.9 },
                { opacity: 1, scale: 1, duration: 0.45, delay: 0.15, ease: "power2.out" }
            ),
            onLeave: (elements) => gsap.to(
                elements,
                { opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in" }
            ),
            onComplete: () => ScrollTrigger.refresh()
        });

        // ...então a grade anima a própria altura, sem a página pular
        gsap.fromTo(
            prototypeGrid,
            { height: heightBefore },
            { height: heightAfter, duration: 0.6, ease: "power2.inOut", clearProps: "height" }
        );

    };

    prototypeFilters.addEventListener("click", (event) => {

        const chip = event.target.closest(".chip");

        if (!chip || chip.getAttribute("aria-pressed") === "true") return;

        filterChips.forEach((other) => {
            other.setAttribute("aria-pressed", String(other === chip));
        });

        clearTimeout(filterTimer);

        if (reduceMotion) {
            showCategory(chip.dataset.filtro);
            return;
        }

        if (hasFlip) {
            flipToCategory(chip.dataset.filtro);
            return;
        }

        // Some, troca os cards e volta
        prototypeGrid.classList.add("is-filtering");

        filterTimer = setTimeout(() => {
            showCategory(chip.dataset.filtro);
            prototypeGrid.classList.remove("is-filtering");
        }, 180);

    });

}


// Faixa "Tem um negócio e quer um desses?"
const prototypeWhatsapp = document.getElementById("prototipos-whatsapp");

if (prototypeWhatsapp) {

    const message = "Olá, Diogo! Vi seus protótipos no portfólio e quero saber mais.";

    prototypeWhatsapp.href =
        `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(message)}`;

}
