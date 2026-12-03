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

// As frases vêm do i18n.js, no idioma escolhido
let phrases = I18n.t("frases");

if (typingElement) {

    if (reduceMotion) {

        // Mostra a primeira frase inteira, sem animar
        typingElement.textContent = phrases[0];

        I18n.onChange(() => {
            phrases = I18n.t("frases");
            typingElement.textContent = phrases[0];
        });

    } else {

        // Cópias invisíveis de cada frase atrás do texto: reservam
        // a altura da maior (ver .hero h2 no CSS), senão a página
        // pulava no celular quando a frase quebrava de linha
        const typingTitle = typingElement.closest("h2");

        const renderGhosts = () => {
            typingTitle.querySelectorAll(".typing-ghost").forEach((ghost) => ghost.remove());
            typingTitle.append(...phrases.map((phrase) => {
                const ghost = document.createElement("span");
                ghost.className = "typing-ghost";
                ghost.setAttribute("aria-hidden", "true");
                ghost.textContent = `${phrase} |`;
                return ghost;
            }));
        };

        renderGhosts();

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

        // Troca de idioma: recomeça a digitação com as frases novas
        I18n.onChange(() => {
            phrases = I18n.t("frases");
            renderGhosts();
            phraseIndex = 0;
            characterIndex = 0;
            deleting = false;
        });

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
            I18n.t(open ? "fecharMenu" : "abrirMenu")
        );
    };

    setMenu(false);
    I18n.onChange(() => setMenu(navLinks.classList.contains("open")));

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
   EFEITO 3D NOS CARDS DE CERTIFICAÇÕES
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
        .querySelectorAll(".cert-card")
        .forEach((card) => (useGsap ? applyTiltGsap : applyTilt)(card, 5, -6));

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

        items = [...template.content.querySelectorAll("img")].map((img) => {

            // Legenda em inglês, se for o idioma escolhido (ver i18n.js)
            const english = I18n.galeria(img.getAttribute("src"));

            return {
                src: img.getAttribute("src"),
                thumb: img.dataset.thumb,
                width: img.getAttribute("width"),
                height: img.getAttribute("height"),
                title: english?.[0] ?? img.dataset.title,
                alt: english?.[1] ?? img.alt
            };

        });

        titleElement.textContent = template.dataset.title;

        thumbsElement.replaceChildren(...items.map((item, i) => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "gallery-thumb";
            button.setAttribute("aria-label", `${I18n.t("imagem")} ${i + 1}: ${item.title}`);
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

    label.textContent = I18n.t("copiar");
    I18n.onChange(() => (label.textContent = I18n.t("copiar")));

    button.addEventListener("click", async () => {

        try {

            await navigator.clipboard.writeText(button.dataset.copy);
            label.textContent = I18n.t("copiado");

        } catch {

            // Sem acesso à área de transferência: deixa o texto
            // selecionado para a pessoa copiar com Ctrl+C
            const range = document.createRange();
            range.selectNodeContents(button.previousElementSibling);
            getSelection().removeAllRanges();
            getSelection().addRange(range);
            label.textContent = I18n.t("selecionado");

        }

        clearTimeout(timer);
        timer = setTimeout(() => (label.textContent = I18n.t("copiar")), 2000);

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
    cardapios: ["Cardápios", "Menus"],
    catalogo: ["Sites com catálogo", "Catalog sites"],
    institucional: ["Sites institucionais", "Business sites"],
    sistemas: ["Sistemas", "Systems"]
};

// Cada texto vem em par: [português, inglês]
const PROTOTIPOS = [
    {
        id: "cardapio",
        nome: ["Cardápio digital com pedido pelo WhatsApp", "Digital menu with WhatsApp ordering"],
        categoria: "cardapios",
        icone: "prato",
        paraQuem: ["Para restaurantes, pizzarias e lanchonetes", "For restaurants, pizzerias and snack bars"],
        destaques: [
            ["Pratos com foto, tamanhos e adicionais", "Dishes with photos, sizes and add-ons"],
            ["Entrega ou retirada, com forma de pagamento", "Delivery or pickup, with payment method"],
            ["O pedido chega pronto no WhatsApp da loja", "The order arrives ready on the restaurant's WhatsApp"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        rota: "/cardapio",
        alt: [
            "Cardápio da Cantina Dona Ida: a capa com a mesa posta e os pratos em destaque",
            "Cantina Dona Ida menu: the cover with a set table and the featured dishes"
        ]
    },
    {
        id: "cardapio-ar",
        nome: ["Cardápio com realidade aumentada", "Augmented reality menu"],
        categoria: "cardapios",
        icone: "cubo",
        paraQuem: ["Para restaurantes que querem mostrar o prato antes do pedido", "For restaurants that want to show the dish before the order"],
        destaques: [
            ["Pratos em 3D e na sua mesa pelo celular", "3D dishes, right on your table through the phone"],
            ["Gira com o dedo e mostra o tamanho real", "Spin it with your finger and see the real size"],
            ["Pedido da mesa enviado pelo WhatsApp", "Table order sent via WhatsApp"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "model-viewer", "Three.js"],
        rota: "/cardapio-ar",
        alt: [
            "Cardápio da Brasa Lab com um hambúrguer em 3D na capa e os lanches logo abaixo",
            "Brasa Lab menu with a 3D burger on the cover and the dishes right below"
        ]
    },
    {
        id: "imoveis",
        nome: ["Site de imobiliária e corretor", "Real estate agency website"],
        categoria: "catalogo",
        icone: "casa",
        paraQuem: ["Para imobiliárias e corretores autônomos", "For real estate agencies and independent brokers"],
        destaques: [
            ["Busca por tipo, bairro, quartos e vagas", "Search by type, neighborhood, bedrooms and parking"],
            ["Fotos, mapa e simulador de financiamento", "Photos, map and mortgage simulator"],
            ["Favoritos e visita agendada pelo WhatsApp", "Favorites and visits scheduled via WhatsApp"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        rota: "/imoveis",
        alt: [
            "Página inicial da Alameda Imóveis com a busca por tipo de imóvel e bairro",
            "Alameda Imóveis home page with the search by property type and neighborhood"
        ]
    },
    {
        id: "catalogo",
        nome: ["Catálogo com orçamento pelo WhatsApp", "Catalog with quotes via WhatsApp"],
        categoria: "catalogo",
        icone: "etiqueta",
        paraQuem: ["Para lojas que vendem sob orçamento", "For stores that sell by quote"],
        destaques: [
            ["Produtos por categoria, com variações", "Products by category, with variants"],
            ["Calcula m², caixas de piso e metros de parede", "Calculates m², tile boxes and wall meters"],
            ["A lista do orçamento vai direto para o WhatsApp", "The quote list goes straight to WhatsApp"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS", "WhatsApp"],
        variantes: [
            { nome: ["Material de construção", "Building materials"], rota: "/catalogo/material-de-construcao" },
            { nome: ["Móveis planejados", "Custom furniture"], rota: "/catalogo/moveis-planejados" },
            { nome: ["Marmoraria", "Marble & granite"], rota: "/catalogo/marmoraria" }
        ],
        alt: [
            "Catálogo da Casa Forte Material de Construção: a chamada sobre a foto de uma obra e o menu de categorias",
            "Casa Forte building materials catalog: the header over a construction site photo and the category menu"
        ]
    },
    {
        id: "institucional",
        nome: ["Site institucional", "Business website"],
        categoria: "institucional",
        icone: "predio",
        paraQuem: ["Para escritórios e profissionais liberais", "For firms and independent professionals"],
        destaques: [
            ["Serviços, equipe, depoimentos e perguntas frequentes", "Services, team, testimonials and FAQ"],
            ["Contato com formulário e WhatsApp", "Contact form and WhatsApp"],
            ["Planos na contabilidade e portfólio na arquitetura", "Plans for accounting and a portfolio for architecture"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        variantes: [
            { nome: ["Advocacia", "Law firm"], rota: "/institucional/advocacia" },
            { nome: ["Contabilidade", "Accounting"], rota: "/institucional/contabilidade" },
            { nome: ["Arquitetura", "Architecture"], rota: "/institucional/arquitetura" }
        ],
        alt: [
            "Site da Moura Bastos Advogados com a chamada para agendar uma consulta",
            "Moura Bastos Advogados website with the call to book a consultation"
        ]
    },
    {
        id: "odonto",
        nome: ["Sistema de clínica odontológica", "Dental clinic system"],
        categoria: "sistemas",
        icone: "dente",
        paraQuem: ["Para dentistas e clínicas odontológicas", "For dentists and dental clinics"],
        destaques: [
            ["Agenda por dentista, com aviso de horário ocupado", "Schedule per dentist, with busy-slot warnings"],
            ["Odontograma que vira orçamento com um toque", "Dental chart that becomes a quote in one tap"],
            ["Orçamentos com desconto, parcelas e envio ao paciente", "Quotes with discounts, installments and sending to the patient"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        rota: "/odonto",
        alt: [
            "Ficha de um paciente com o odontograma e o dente 26 marcado com cárie a tratar",
            "Patient record with the dental chart and tooth 26 marked with a cavity to treat"
        ]
    },
    {
        id: "vet",
        nome: ["Sistema de clínica veterinária", "Veterinary clinic system"],
        categoria: "sistemas",
        icone: "pata",
        paraQuem: ["Para clínicas veterinárias", "For veterinary clinics"],
        destaques: [
            ["Agenda e ficha de cada pet com o tutor", "Schedule and a record for each pet with its owner"],
            ["Carteira de vacinas com lembrete pelo WhatsApp", "Vaccine card with WhatsApp reminders"],
            ["Prontuário com receita e curva de peso", "Medical records with prescriptions and weight curve"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        rota: "/vet",
        alt: [
            "Painel da Patas & Pelos com a agenda do dia e as vacinas para avisar os tutores",
            "Patas & Pelos dashboard with today's schedule and the vaccines to remind owners about"
        ]
    },
    {
        id: "oficina",
        nome: ["Sistema de ordem de serviço", "Service order system"],
        categoria: "sistemas",
        icone: "chave",
        paraQuem: ["Para oficinas mecânicas e assistências técnicas", "For auto repair shops and electronics repair services"],
        destaques: [
            ["Ordens de serviço em colunas, do orçamento à entrega", "Service orders in columns, from quote to delivery"],
            ["Serviços e peças da tabela, com baixa no estoque", "Services and parts from the price list, with stock deduction"],
            ["Aviso ao cliente pelo WhatsApp e OS para imprimir", "Customer notice via WhatsApp and printable service order"]
        ],
        tags: ["React", "TypeScript", "Tailwind CSS"],
        variantes: [
            { nome: ["Oficina mecânica", "Auto repair shop"], rota: "/oficina/mecanica" },
            { nome: ["Assistência técnica", "Electronics repair"], rota: "/oficina/assistencia" }
        ],
        alt: [
            "Painel da Torque Auto Center em clima de corrida: os carros no box, o medidor de ocupação e as ordens de serviço por situação",
            "Torque Auto Center dashboard with a racing look: the cars in the shop, the occupancy gauge and the service orders by status"
        ]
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

    // Texto que troca com o idioma: português no conteúdo, inglês no data-en
    // (o i18n.js faz a troca); par = [português, inglês]
    const bilingual = ([pt, en]) =>
        `<span data-en="${escapeHTML(en)}">${escapeHTML(pt)}</span>`;

    const renderVariants = (demo) => {

        if (!demo.variantes?.length) return "";

        return `
            <div class="prototype-variants">
                <p class="prototype-variants-label" aria-hidden="true" data-en="${escapeHTML(I18N_JS.en.versoes)}">${escapeHTML(I18N_JS.pt.versoes)}</p>
                <ul>
                    ${demo.variantes.map((variante) => `
                        <li>
                            <a class="chip chip-small"
                               href="${demoLink(variante.rota)}"
                               target="_blank" rel="noopener">
                                ${bilingual(variante.nome)}<span class="sr-only"> <span data-en="${escapeHTML(I18N_JS.en.novaAba)}">${escapeHTML(I18N_JS.pt.novaAba)}</span></span>
                            </a>
                        </li>
                    `).join("")}
                </ul>
            </div>
        `;

    };

    const renderCard = (demo) => {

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
                            ${bilingual(demo.nome)}
                        </div>

                        <img src="assets/prototipos/${escapeHTML(demo.id)}.webp"
                             width="1200" height="750"
                             loading="lazy" decoding="async"
                             alt="${escapeHTML(demo.alt[0])}"
                             data-alt-en="${escapeHTML(demo.alt[1])}">

                    </div>

                </div>

                <div class="prototype-body">

                    <h3>${bilingual(demo.nome)}</h3>

                    <p class="prototype-audience">${bilingual(demo.paraQuem)}</p>

                    <ul class="featured-highlights">
                        ${demo.destaques.map((item) => `<li>${bilingual(item)}</li>`).join("")}
                    </ul>

                    <div class="tags">
                        ${demo.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}
                    </div>

                    <div class="prototype-footer">

                        ${renderVariants(demo)}

                        <a class="button primary button-compact"
                           href="${demoLink(rotaPrincipal)}"
                           target="_blank" rel="noopener">
                            <span data-en="${escapeHTML(I18N_JS.en.abrirDemo)}">${escapeHTML(I18N_JS.pt.abrirDemo)}</span>
                            <span aria-hidden="true">↗</span>
                            <span class="sr-only">: ${bilingual(demo.nome)} ${bilingual([I18N_JS.pt.novaAba, I18N_JS.en.novaAba])}</span>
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
        image.dataset.altPt = image.alt;
    });

    // Textos no idioma atual antes de entrar na página
    I18n.register(cardsTemplate.content);

    const translateAlts = () => {
        prototypeGrid.querySelectorAll("img[data-alt-en]").forEach((image) => {
            image.alt = I18n.lang === "en" ? image.dataset.altEn : image.dataset.altPt;
        });
    };

    prototypeGrid.append(cardsTemplate.content);
    translateAlts();
    I18n.onChange(translateAlts);

    const prototypeCards = [...prototypeGrid.querySelectorAll(".prototype-card")];

    // Cada card aparece sozinho ao rolar: no celular a grade inteira
    // é alta demais para esperar ela toda entrar na tela
    revealOnScroll(prototypeCards);


    // Chips de filtro
    const filters = [
        ["todos", [I18N_JS.pt.todos, I18N_JS.en.todos]],
        ...Object.entries(CATEGORIAS_PROTOTIPOS)
    ];

    prototypeFilters.replaceChildren(...filters.map(([value, [labelPt, labelEn]]) => {

        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.dataset.filtro = value;
        chip.dataset.en = labelEn;
        chip.textContent = labelPt;
        chip.setAttribute("aria-pressed", String(value === "todos"));

        return chip;

    }));

    I18n.register(prototypeFilters);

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
            const english = I18n.lang === "en";
            const where = category === "todos"
                ? ""
                : ` ${I18n.t("em")} ${CATEGORIAS_PROTOTIPOS[category][english ? 1 : 0]}`;
            const [one, many] = I18n.t("prototipo");
            filterStatus.textContent =
                `${visible} ${visible === 1 ? one : many}${where}`;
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

    // A mensagem já vem no idioma de quem está vendo
    const updateWhatsapp = () => {
        prototypeWhatsapp.href =
            `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(I18n.t("whatsapp"))}`;
    };

    updateWhatsapp();
    I18n.onChange(updateWhatsapp);

}


/* =========================
   HABILIDADES
   Cada grupo vira um bloco de cards que viram: na frente o
   ícone e o nome, no verso o nível (1 a 5) e o que eu faço
   com a tecnologia. Para mudar um nível, edite só o número.
   - icone: id do símbolo em assets/skills.svg, ou uma das
     chaves de ICONES_HABILIDADES (desenhados aqui)
   - cor: cor da marca, usada no ícone
   - destaque: true para a stack principal (card azul)
   Textos em par: [português, inglês]
========================= */

const HABILIDADES = [
    {
        grupo: ["Front-end", "Front-end"],
        itens: [
            { nome: "React", icone: "react", cor: "#61dafb", nivel: 4, destaque: true, desc: ["Interfaces com hooks, rotas e estado", "UIs with hooks, routing and state"] },
            { nome: "TypeScript", icone: "typescript", cor: "#4b8fdc", nivel: 4, destaque: true, desc: ["Front-end e back-end tipados", "Typed front end and back end"] },
            { nome: "JavaScript", icone: "javascript", cor: "#f7df1e", nivel: 4, desc: ["DOM, async e módulos", "DOM, async and modules"] },
            { nome: "HTML & CSS", icone: "html5", cor: "#f06a3b", nivel: 5, desc: ["Semântico, acessível e responsivo", "Semantic, accessible and responsive"] },
            { nome: "Tailwind CSS", icone: "tailwindcss", cor: "#38bdf8", nivel: 4, desc: ["Telas rápidas e consistentes", "Fast, consistent interfaces"] },
            { nome: "Three.js", icone: "threedotjs", cor: "#e8eef7", nivel: 3, desc: ["Mapas e modelos 3D na web", "3D maps and models on the web"] }
        ]
    },
    {
        grupo: ["Back-end", "Back-end"],
        itens: [
            { nome: "Node.js", icone: "nodedotjs", cor: "#6cc24a", nivel: 4, destaque: true, desc: ["APIs REST com Express", "REST APIs with Express"] },
            { nome: "Prisma", icone: "prisma", cor: "#e8eef7", nivel: 4, desc: ["Modelagem e migrations", "Data modeling and migrations"] },
            { nome: "C# / .NET", icone: "dotnet", cor: "#a179dc", nivel: 3, desc: ["ASP.NET Core e Entity Framework", "ASP.NET Core and Entity Framework"] },
            { nome: "PHP", icone: "php", cor: "#8f9ad6", nivel: 3, desc: ["Lojas e sites com PDO", "Stores and websites with PDO"] }
        ]
    },
    {
        grupo: ["Mobile", "Mobile"],
        itens: [
            { nome: "React Native", icone: "react", cor: "#61dafb", nivel: 4, destaque: true, desc: ["Apps para iOS e Android", "iOS and Android apps"] },
            { nome: "Expo", icone: "expo", cor: "#e8eef7", nivel: 4, desc: ["Câmera, voz e modo offline", "Camera, voice and offline mode"] }
        ]
    },
    {
        grupo: ["Banco de dados", "Databases"],
        itens: [
            { nome: "PostgreSQL", icone: "postgresql", cor: "#7a9ef0", nivel: 4, destaque: true, desc: ["Modelagem, índices e constraints", "Modeling, indexes and constraints"] },
            { nome: "Supabase", icone: "supabase", cor: "#3ecf8e", nivel: 4, desc: ["Auth, RLS e sincronização", "Auth, RLS and sync"] },
            { nome: "SQLite", icone: "sqlite", cor: "#5aa9e6", nivel: 4, desc: ["Banco local offline-first", "Offline-first local database"] },
            { nome: "SQL Server", icone: "sqlserver", cor: "#ef6b60", nivel: 3, desc: ["Com Entity Framework no .NET", "With Entity Framework on .NET"] }
        ]
    },
    {
        grupo: ["Ferramentas e IA", "Tools & AI"],
        itens: [
            { nome: "Git & GitHub", icone: "github", cor: "#e8eef7", nivel: 4, desc: ["Versionamento e pull requests", "Version control and pull requests"] },
            { nome: "Docker", icone: "docker", cor: "#2496ed", nivel: 3, desc: ["Ambientes e deploy em contêiner", "Containerized environments and deploys"] },
            { nome: "GitHub Actions", icone: "githubactions", cor: "#4a9dff", nivel: 3, desc: ["Testes a cada envio", "Tests on every push"] },
            { nome: "Jest & Vitest", icone: "vitest", cor: "#8fc23a", nivel: 3, desc: ["Testes automatizados", "Automated testing"] },
            { nome: "Vite", icone: "vite", cor: "#8b91ff", nivel: 4, desc: ["Build rápido no front-end", "Fast front-end builds"] },
            { nome: "Gemini API", icone: "googlegemini", cor: "#a99be6", nivel: 3, desc: ["Chats e assistentes com IA", "AI chats and assistants"] }
        ]
    },
    {
        grupo: ["Além do código", "Beyond code"],
        itens: [
            { nome: ["Suporte técnico", "Tech support"], icone: "suporte", cor: "#38a7ff", nivel: 5, desc: ["Hardware, redes e Help Desk", "Hardware, networking and Help Desk"] },
            { nome: ["Inglês", "English"], icone: "idioma", cor: "#38a7ff", nivel: 4, desc: ["C1 no EF SET, leitura técnica e conversa", "C1 on EF SET, technical reading and conversation"] }
        ]
    }
];

const SOFT_SKILLS = [
    { icone: "conversa", texto: ["Comunicação com usuários", "Communicating with users"] },
    { icone: "quebra-cabeca", texto: ["Resolução de problemas", "Problem solving"] },
    { icone: "bandeira", texto: ["Iniciativa e autonomia", "Initiative and ownership"] },
    { icone: "livro", texto: ["Aprendizado rápido", "Fast learner"] },
    { icone: "equipe", texto: ["Trabalho em equipe", "Teamwork"] },
    { icone: "lista", texto: ["Organização e prioridades", "Organization and priorities"] }
];

// Ícones de traço (24 × 24) para o que não é marca
const ICONES_HABILIDADES = {
    suporte: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
    idioma: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    conversa: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    "quebra-cabeca": '<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4H4a2 2 0 1 1 0-4h2V6h4z"/>',
    bandeira: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    livro: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 1h13"/><path d="M9 7h6"/>',
    equipe: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'
};

const skillGroups = document.getElementById("skills-groups");
const softSkillsList = document.getElementById("soft-skills");

if (skillGroups && softSkillsList) {

    const escapeText = (text) => String(text).replace(
        /[&<>"']/g,
        (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
    );

    // Nome fixo ("React") ou em par (["Inglês", "English"])
    const pair = (value) => (Array.isArray(value) ? value : [value, value]);

    const bilingual = (value, className = "") => {
        const [pt, en] = pair(value);
        const classes = className ? ` class="${className}"` : "";
        return pt === en
            ? `<span${classes}>${escapeText(pt)}</span>`
            : `<span${classes} data-en="${escapeText(en)}">${escapeText(pt)}</span>`;
    };

    const icon = (name, className) => ICONES_HABILIDADES[name]
        ? `<svg class="${className} is-line" viewBox="0 0 24 24" aria-hidden="true">${ICONES_HABILIDADES[name]}</svg>`
        : `<svg class="${className}" aria-hidden="true"><use href="assets/skills.svg#${escapeText(name)}"></use></svg>`;

    const dots = (level) => Array.from(
        { length: 5 },
        (_, i) => `<i${i < level ? ' class="on"' : ""}></i>`
    ).join("");

    const renderSkill = (skill) => `
        <li>
            <button type="button"
                    class="skill-flip${skill.destaque ? " is-featured" : ""}"
                    style="--brand: ${escapeText(skill.cor)}"
                    aria-pressed="false">
                <span class="skill-face skill-front">
                    ${icon(skill.icone, "skill-logo")}
                    ${bilingual(skill.nome, "skill-name")}
                </span>
                <span class="skill-face skill-back">
                    <span class="skill-dots" role="img" data-level="${skill.nivel}">${dots(skill.nivel)}</span>
                    ${bilingual(skill.desc, "skill-desc")}
                </span>
            </button>
        </li>
    `;

    const template = document.createElement("template");

    template.innerHTML = HABILIDADES.map((group, index) => `
        <div class="skill-group reveal">
            <div class="skill-group-header">
                <span class="skill-group-number">${String(index + 1).padStart(2, "0")}</span>
                <h4>${bilingual(group.grupo)}</h4>
                <span class="skill-group-count">${group.itens.length}</span>
            </div>
            <ul class="skill-grid">
                ${group.itens.map(renderSkill).join("")}
            </ul>
        </div>
    `).join("");

    I18n.register(template.content);
    skillGroups.append(template.content);

    softSkillsList.innerHTML = SOFT_SKILLS.map((skill) => `
        <li class="soft-skill">
            ${icon(skill.icone, "soft-skill-icon")}
            ${bilingual(skill.texto)}
        </li>
    `).join("");

    I18n.register(softSkillsList);

    // "Nível 4 de 5" para leitor de tela, no idioma atual
    const labelLevels = () => {
        skillGroups.querySelectorAll(".skill-dots").forEach((element) => {
            element.setAttribute("aria-label", I18n.t("nivel")(Number(element.dataset.level)));
        });
    };

    labelLevels();
    I18n.onChange(labelLevels);

    revealOnScroll([...skillGroups.querySelectorAll(".skill-group")]);

    // Com mouse, o card vira ao passar por cima (CSS). No toque,
    // vira e desvira a cada toque.
    const canHover = window.matchMedia("(hover: hover)").matches;

    skillGroups.addEventListener("click", (event) => {

        const card = event.target.closest(".skill-flip");

        if (!card || (canHover && event.detail > 0)) return;

        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));

    });

}
