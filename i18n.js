/* =========================
   IDIOMAS (PT / EN)
   O português fica no próprio index.html. Aqui ficam só as
   traduções para o inglês, pela chave do atributo data-i18n.

   Como marcar um texto no HTML:
   - data-i18n="chave"            troca o conteúdo (aceita <strong>, <a>...)
   - data-i18n-attr="alt:chave"   troca atributos (vários: "alt:a, title:b")
   - data-en="texto"              tradução direto no elemento (usado nos
                                  cards que o script.js monta)
   O idioma escolhido fica salvo no navegador; na primeira visita
   vale o idioma do navegador (português ou inglês).
========================= */

const I18N_EN = {

    "meta.title": "Diogo Duo | Software Developer",
    "meta.description": "Diogo Duo — Systems Analysis and Development graduate. Web and mobile projects with React, Node.js, React Native, .NET, PHP, PostgreSQL and Supabase, plus website and system prototypes for small businesses.",

    "skip": "Skip to content",
    "lang.grupo": "Language",

    // Menu
    "nav.aria": "Main navigation",
    "nav.sobre": "About",
    "nav.projetos": "Projects",
    "nav.prototipos": "Prototypes",
    "nav.habilidades": "Skills",
    "nav.experiencia": "Experience",
    "nav.certificacoes": "Certifications",
    "nav.contato": "Contact",

    // Hero
    "hero.status": "Open to opportunities",
    "hero.ola": "Hi, I'm",
    "hero.descricao": "Systems Analysis and Development graduate. I build <strong>web and mobile</strong> apps end to end, from the database to the interface. Currently working in IT Help Desk at FMUSP.",
    "hero.projetos": "See my projects",
    "hero.contato": "Get in touch",
    "hero.destaque": "Featured:",
    "hero.rolar": "Scroll to explore",

    // Sobre
    "sobre.kicker": "Get to know me",
    "sobre.titulo": "About me",
    "sobre.p1": "I live in São Paulo and started in tech back in high school, in the <strong>SENAC integrated IT technical program</strong>. Then I graduated in <strong>Systems Analysis and Development</strong> from Universidade Paulista (UNIP).",
    "sobre.p2": "Since 2025 I've worked in <strong>technical support at the University of São Paulo Medical School (FMUSP)</strong>. Day to day, I deal with users, internal systems and troubleshooting, and that's how I spotted the need for a room booking system for the school.",
    "sobre.p3": "On my own initiative, I started building it with React, TypeScript, Node.js and PostgreSQL, and today it is <strong>BookIt</strong>, which handles rooms, events and the team's routine. I also build <strong>FitVibe</strong>, a workout and diet mobile app with React Native (Expo), and maintain this portfolio.",
    "sobre.p4": "I have <strong>C1 English</strong> (EF SET) and I'm looking for my <strong>first opportunity as a junior developer</strong>.",
    "sobre.foto": "Photo of Diogo Duo smiling, wearing glasses and a black T-shirt",
    "sobre.frase": "Loyalty is a two-way street. If I’m asking for it from you, then you’re getting it from me.",
    "fato.local": "Location",
    "fato.formacao": "Education",
    "fato.formacao.valor": "Systems Analysis & Dev. · UNIP",
    "fato.idiomas": "Languages",
    "fato.idiomas.valor": "English C1 · Spanish",
    "fato.objetivo": "Goal",
    "fato.objetivo.valor": "First junior developer role",

    // Projetos
    "projetos.kicker": "What I'm building",
    "projetos.titulo": "Projects",
    "projetos.imagens": "Images",

    "bookit.kicker": "Web · Full stack with AI",
    "bookit.descricao": "Room and space booking system for schools and universities, from a class request to an event with a quote and payment. Requesters follow everything on the site, and the Space Management team picks the room, approves it and handles the daily routine, with email updates at every step.",
    "bookit.nota": "It started as the room booking system for the University of São Paulo Medical School (FMUSP), which I began on my own initiative while working at the Help Desk, and grew to cover the whole routine of the team that manages the spaces.",
    "bookit.d1": "One-time or recurring bookings, with rooms ranked by suitability and conflicts also blocked in PostgreSQL",
    "bookit.d2": "Events with automatic quotes, pre-booking, Board approval and payment with proof",
    "bookit.d3": "Team shift with keys and rooms, TV dashboards and media tickets (GLPI) linked to the booking",
    "bookit.d4": "Kit, an AI assistant that queries the system and only approves requests after the team's OK",
    "bookit.alt1": "Request review in BookIt: rooms appear from most to least suitable, with the recommended one highlighted and the approve button",
    "bookit.alt2": "My bookings on mobile, with today's keys and the next booking",

    "fitvibe.kicker": "Mobile · iOS and Android",
    "fitvibe.descricao": "Offline-first workout and diet app with sync and a social network. Everything is saved on the phone first, so it works without signal at the gym and syncs when the connection is back. The look follows Apple's design guidelines, with light and dark themes, and it runs on iPhone and Android.",
    "fitvibe.d1": "Workouts with set-by-set load progression, personal records and rest timer",
    "fitvibe.d2": "Diet with the Brazilian TACO food table, barcode scanner and a calorie goal that adapts to the energy you actually burn",
    "fitvibe.d3": "AI voice assistant: \"I had 200 g of rice for lunch\" becomes an entry to review",
    "fitvibe.d4": "Burned × eaten, progress with measurements and photos, and a social feed with privacy enforced in the database itself (RLS)",
    "fitvibe.d5": "Over 230 automated tests",
    "fitvibe.alt1": "Workout in progress: warm-up and working sets with the suggested load and RIR",
    "fitvibe.alt2": "Today screen: calorie, protein and water rings, and the day's burned × eaten",
    "fitvibe.alt3": "Diet: lunch with foods from the TACO table and the calories of each one",

    "proware.kicker": "Web · E-commerce",
    "proware.descricao": "Online computer store where customers build their PC part by part, with real-time compatibility checks, or pick a prebuilt one. It has an admin dashboard to track sales, orders and prices.",
    "proware.nota": "It started in high school as a four-page static website made by a team. Version 2.0 was rebuilt from scratch with the same languages, no frameworks.",
    "proware.d1": "Configurator that blocks incompatible parts, explains why and calculates power consumption",
    "proware.d2": "Checkout with address lookup by ZIP code, Pix, card or bank slip, and an email at each order step",
    "proware.d3": "Dashboard with revenue, sales chart, orders, customers, sent emails and price catalog",
    "proware.d4": "Prices recalculated on the server, CSRF protection, password recovery by email and 28 automated tests",
    "proware.d5": "Deployed with Docker, with tests running on every push in GitHub Actions",
    "proware.alt1": "Proware home page: “The PC of your dreams, part by part”, with the Start building and See prebuilt PCs buttons",
    "proware.alt2": "The Proware home page on mobile",

    "heaven.kicker": "Web · Full stack with AI",
    "heaven.descricao": "Fictional game store with a complete support center: IAjudinha, an AI chat (Google Gemini) that knows the catalog and opens tickets during the conversation, an area for customers to follow their tickets and a dashboard for the team to answer and resolve each case.",
    "heaven.nota": "It started as PIM IV, a project from my Systems Analysis and Development degree, and was later refactored for the portfolio: API secured with JWT, database with migrations and a full Docker environment.",
    "heaven.d1": "Chat that answers in about 1 second with the catalog's real games and prices and opens tickets mid-conversation",
    "heaven.d2": "Team dashboard with a prioritized queue, status indicators and message history for each ticket",
    "heaven.d3": "Roles in the JWT: each customer only sees their own tickets, and passwords are stored with BCrypt",
    "heaven.d4": "AI key only on the server and per-IP rate limiting on login and chat",
    "heaven.alt1": "Heaven Games home page: “Where diversity creates epic worlds”, with game covers and a preview of the conversation with IAjudinha",
    "heaven.alt2": "Conversation with IAjudinha: the customer asks which horror games the store has and which one can be played with friends",

    // Protótipos
    "proto.kicker": "For small businesses",
    "proto.titulo": "Prototypes",
    "proto.intro": "Working demos of websites and systems for small businesses: menus, catalogs, clinics and repair shops. The data is fictional, you can click on everything, and the demos are in Portuguese, made for Brazilian businesses.",
    "proto.filtros": "Filter prototypes by type",
    "proto.cta": "Own a business and want one of these?",
    "proto.whatsapp": "Message me on WhatsApp",
    "nova-aba": "(opens in a new tab)",

    // Habilidades
    "skills.kicker": "What I use",
    "skills.titulo": "Skills",
    "skills.lead": "The stack behind my projects, from the database to the screen. Hover or tap a card to see the level.",
    "skills.hard": "Hard skills",
    "skills.soft": "Soft skills",

    // Experiência
    "exp.kicker": "My journey",
    "exp.titulo": "Experience",
    "exp.data": "Mar 2025 — Present",
    "exp.empresa": "WTime Business Intelligence — Assigned to FMUSP",
    "exp.resumo": "Technical support for faculty, students and staff at the University of São Paulo Medical School, on-site and remote.",
    "exp.d1": "Diagnosing and solving hardware, software, network and email incidents, logging and following up on tickets",
    "exp.d2": "Setting up and preparing computers and peripherals for the school's departments",
    "exp.d3": "Supporting the institution's internal systems, identifying failures and routing them to the responsible teams",
    "exp.d4": "I identified the need for a room booking system at FMUSP and, on my own initiative, started building it. Today it is BookIt (<a href=\"#bookit\">see project</a>)",

    // Educação
    "edu.kicker": "Where I studied",
    "edu.titulo": "Education",
    "edu.ads": "Systems Analysis and Development",
    "edu.ads.tipo": "Technologist degree (undergraduate)",
    "edu.tecnico": "IT Technician",
    "edu.tecnico.escola": "SENAC São Paulo — Integrated with high school",

    // Certificações
    "cert.kicker": "Courses and certificates",
    "cert.titulo": "Certifications",
    "cert.efset.nivel": "C1 Advanced",
    "cert.senac.emissor": "SENAC São Paulo · technical program qualification",
    "cert.dev": "Computer Application Development Assistant",
    "cert.suporte": "Computer Support and Maintenance Assistant",
    "cert.redes": "Computer Network Operations Assistant",
    "cert.ver": "View certificate",

    // Contato
    "contato.kicker": "Shall we work together?",
    "contato.titulo": "Let's build something <span>amazing.</span>",
    "contato.texto": "I'm open to opportunities in software development and technology.",
    "contato.botao": "Get in touch",
    "contato.copiar": "Copy",

    "rodape": "Built by <strong>Diogo Duo</strong>",

    // Galeria
    "galeria.fechar": "Close gallery",
    "galeria.anterior": "Previous image",
    "galeria.proxima": "Next image",
    "galeria.miniaturas": "Thumbnails"

};


// Textos que o script.js usa (o português fica junto, como padrão)
const I18N_JS = {
    pt: {
        frases: ["Desenvolvedor de Software", "Apps web e mobile", "React · TypeScript · Node.js", "Profissional de TI"],
        abrirMenu: "Abrir menu",
        fecharMenu: "Fechar menu",
        copiado: "Copiado!",
        selecionado: "Selecionado",
        copiar: "Copiar",
        imagem: "Imagem",
        todos: "Todos",
        versoes: "Versões",
        abrirDemo: "Abrir demo",
        novaAba: "(abre em nova aba)",
        prototipo: ["protótipo", "protótipos"],
        em: "em",
        nivel: (n) => `Nível ${n} de 5`,
        virar: "virar para ver o nível",
        whatsapp: "Olá, Diogo! Vi seus protótipos no portfólio e quero saber mais."
    },
    en: {
        frases: ["Software Developer", "Web & mobile apps", "React · TypeScript · Node.js", "IT Professional"],
        abrirMenu: "Open menu",
        fecharMenu: "Close menu",
        copiado: "Copied!",
        selecionado: "Selected",
        copiar: "Copy",
        imagem: "Image",
        todos: "All",
        versoes: "Versions",
        abrirDemo: "Open demo",
        novaAba: "(opens in a new tab)",
        prototipo: ["prototype", "prototypes"],
        em: "in",
        nivel: (n) => `Level ${n} of 5`,
        virar: "flip to see the level",
        whatsapp: "Hi, Diogo! I saw your prototypes on your portfolio and I'd like to know more."
    }
};


// Legendas das galerias em inglês, pelo caminho da imagem: [título, descrição]
const I18N_GALERIA_EN = {
    "assets/projetos/bookit/analise.jpg": ["Request review", "Rooms are listed from most to least suitable, with what each one holds, whether it is free and what it lacks."],
    "assets/projetos/bookit/solicitacoes.jpg": ["Requests", "The Space Management queue, with tabs by status, filters, priority and PDF or CSV export."],
    "assets/projetos/bookit/agenda.jpg": ["Calendar", "The whole week of bookings and events, color-coded by status."],
    "assets/projetos/bookit/plantao.jpg": ["Team shift", "The day's tasks, one per row: room set up, key picked up and returned, room closed and recording."],
    "assets/projetos/bookit/glpi.jpg": ["GLPI", "Recording ticket linked to the booking, with the service details and a chat with the requester."],
    "assets/projetos/bookit/eventos.jpg": ["Events", "Events on a board, from request to closing, with the amount of each one."],
    "assets/projetos/bookit/orcamento.jpg": ["Event quote", "The quote calculated from the price table, space by space, and the Management actions."],
    "assets/projetos/bookit/mapa.jpg": ["3D map", "The floor in 3D with the chosen room, its photo, whether it is free at that time and how to get there."],
    "assets/projetos/bookit/formulario.jpg": ["Book a room", "Weekly booking with a preview of the series dates, the holiday left out and a live checklist summary."],
    "assets/projetos/bookit/minhas-reservas.jpg": ["My bookings", "Today's keys, the next booking highlighted and the status of each date in the series."],
    "assets/projetos/bookit/tema-claro.jpg": ["Light theme", "My bookings in the light theme."],
    "assets/projetos/bookit/celular.jpg": ["On mobile", "My bookings on mobile, with the navigation bar at the bottom."],
    "assets/projetos/fitvibe/hoje.jpg": ["Today", "Calorie, protein and water rings, and the day's burned × eaten."],
    "assets/projetos/fitvibe/treino.jpg": ["Workout", "The workout in progress and the weekly plan."],
    "assets/projetos/fitvibe/treino-ao-vivo.jpg": ["Live workout", "Warm-up, sets with the suggested load and RIR."],
    "assets/projetos/fitvibe/dieta.jpg": ["Diet", "A meal with foods from the TACO table and their calories."],
    "assets/projetos/fitvibe/biblioteca.jpg": ["Library", "Exercise library with photos."],
    "assets/projetos/proware/inicio.jpg": ["Home page", "Storefront with a carousel and the store's perks."],
    "assets/projetos/proware/monte-seu-pc.jpg": ["Build your PC", "The full build, estimated power draw and total; motherboards with another socket are blocked, with the reason."],
    "assets/projetos/proware/pcs-prontos.jpg": ["Prebuilt PCs", "Filter by use, sort by price and the Customize button, which opens the PC in the configurator."],
    "assets/projetos/proware/celular.jpg": ["On mobile", "The Proware home page on mobile."],
    "assets/projetos/proware/painel.jpg": ["Admin dashboard", "Revenue, sales chart for the last 14 days, pending items and best-selling products."],
    "assets/projetos/proware/painel-pedido.jpg": ["Order in the dashboard", "The order steps, the parts to pick and the next step, with the tracking code."],
    "assets/projetos/proware/painel-catalogo.jpg": ["Catalog and prices", "Price and status of each part, with the prebuilt PCs that use it; the PC price follows the sum of its parts."],
    "assets/projetos/proware/antes.jpg": ["Original version", "The static high school website that started the project."],
    "assets/projetos/heaven-games/inicio.jpg": ["Home page", "Storefront with catalog highlights and a preview of the conversation with IAjudinha."],
    "assets/projetos/heaven-games/chat.jpg": ["IAjudinha", "The chat answers with the catalog's games and prices and remembers what was said earlier in the conversation."],
    "assets/projetos/heaven-games/painel.jpg": ["Support dashboard", "Status indicators, search and the ticket queue with the person in charge of each one."]
};


const I18n = (() => {

    const originals = new Map();
    const listeners = [];

    const readSaved = () => {
        try {
            return localStorage.getItem("idioma");
        } catch {
            return null;
        }
    };

    const saved = readSaved();
    let lang = saved === "pt" || saved === "en"
        ? saved
        : (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";

    const parseAttrs = (value) => value.split(",").map((pair) => {
        const [attr, key] = pair.split(":").map((part) => part.trim());
        return { attr, key };
    });

    // Guarda o português original de cada elemento (uma vez só)
    const capture = (element) => {

        if (originals.has(element)) return;

        const entry = { html: null, attrs: {} };

        if (element.dataset.i18n) entry.html = element.innerHTML;

        if (element.dataset.i18nAttr) {
            parseAttrs(element.dataset.i18nAttr).forEach(({ attr }) => {
                entry.attrs[attr] = element.getAttribute(attr);
            });
        }

        originals.set(element, entry);

    };

    const applyTo = (element) => {

        const entry = originals.get(element);
        if (!entry) return;

        if (element.dataset.i18n) {
            const english = I18N_EN[element.dataset.i18n];
            element.innerHTML = lang === "en" && english !== undefined ? english : entry.html;
        } else if (element.dataset.en !== undefined) {
            // Texto puro: o português fica em data-pt
            element.textContent = lang === "en" ? element.dataset.en : element.dataset.pt;
        }

        if (element.dataset.i18nAttr) {
            parseAttrs(element.dataset.i18nAttr).forEach(({ attr, key }) => {
                const english = I18N_EN[key];
                element.setAttribute(attr, lang === "en" && english !== undefined ? english : entry.attrs[attr]);
            });
        }

    };

    const SELECTOR = "[data-i18n], [data-i18n-attr], [data-en]";

    const register = (root = document) => {
        const elements = [...root.querySelectorAll(SELECTOR)];
        if (root.matches?.(SELECTOR)) elements.unshift(root);
        elements.forEach((element) => {
            // data-en guarda o português em data-pt (texto puro)
            if (element.dataset.en !== undefined && element.dataset.pt === undefined) {
                element.dataset.pt = element.textContent;
            }
            capture(element);
            applyTo(element);
        });
    };

    const meta = { title: document.title, description: null };
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) meta.description = descriptionTag.content;

    const applyMeta = () => {
        document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
        document.title = lang === "en" ? I18N_EN["meta.title"] : meta.title;
        if (descriptionTag) {
            descriptionTag.content = lang === "en" ? I18N_EN["meta.description"] : meta.description;
        }
        document.querySelectorAll("[data-lang]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
        });
    };

    const set = (next) => {
        if (next === lang || (next !== "pt" && next !== "en")) return;
        lang = next;
        try {
            localStorage.setItem("idioma", lang);
        } catch {
            // Sem armazenamento (aba anônima): vale só nesta visita
        }
        originals.forEach((_, element) => applyTo(element));
        applyMeta();
        listeners.forEach((listener) => listener(lang));
    };

    register();
    applyMeta();

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-lang]");
        if (button) set(button.dataset.lang);
    });

    return {
        get lang() {
            return lang;
        },
        // Texto do script.js no idioma atual
        t: (key) => I18N_JS[lang][key] ?? I18N_JS.pt[key],
        galeria: (src) => (lang === "en" ? I18N_GALERIA_EN[src] ?? null : null),
        register,
        set,
        onChange: (listener) => listeners.push(listener)
    };

})();
