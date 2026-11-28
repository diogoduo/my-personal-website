// Três lojas fictícias que usam o mesmo catálogo com orçamento.

/** Como o cliente informa a quantidade */
export type Measure =
  | { kind: "units"; unit: string; plural: string; step?: number }
  /** área em m², calculada por comprimento × largura (pedra) */
  | { kind: "area" }
  /** metros lineares de parede (móvel planejado) */
  | { kind: "linear" };

export interface Variant {
  id: string;
  label: string;
  options: { label: string; extra?: number }[];
}

export interface Product {
  id: string;
  category: string;
  name: string;
  description: string;
  photo: string;
  /** preço por unidade, m² ou metro linear; 0 = só sob consulta */
  price: number;
  measure: Measure;
  variants?: Variant[];
  specs: [string, string][];
  badge?: string;
}

export interface Store {
  slug: string;
  name: string;
  short: string;
  kind: string;
  headline: string;
  intro: string;
  hero: string;
  promises: { title: string; text: string }[];
  categories: string[];
  products: Product[];
  quoteLabel: string;
  /** "Adicionar à lista", "ao projeto"... (a preposição muda) */
  addTo: string;
  /** campo extra do pedido de orçamento */
  extraField: { label: string; placeholder: string };
  address: string;
  hours: string;
  theme: Record<string, string>;
  fonts: { display: string; body: string };
}

export const stores: Record<string, Store> = {
  "material-de-construcao": {
    slug: "material-de-construcao",
    name: "Casa Forte Materiais de Construção",
    short: "Casa Forte",
    kind: "Material de construção",
    headline: "Do alicerce ao acabamento, com entrega na obra.",
    intro: "Monte a lista da sua obra aqui e receba o orçamento pelo WhatsApp em até 1 hora, com o frete já calculado.",
    hero: "obra/capa.webp",
    promises: [
      { title: "Entrega em 24 h", text: "Caminhão próprio na zona leste e no ABC." },
      { title: "Preço de atacado", text: "A partir de 10 sacos ou 1 milheiro." },
      { title: "Corte de barras", text: "Vergalhão cortado e dobrado sob medida." },
    ],
    categories: ["Básicos", "Acabamento", "Hidráulica", "Ferramentas"],
    quoteLabel: "Lista da obra",
    addTo: "à lista",
    extraField: { label: "Endereço da obra (bairro ou CEP)", placeholder: "Ex.: Vila Prudente" },
    address: "Av. Sapopemba, 4200, Vila Prudente, São Paulo",
    hours: "Seg a sex, 7h às 18h. Sáb, 7h às 13h",
    theme: {
      "--accent": "#e8590c",
      "--accent-ink": "#ffffff",
      "--ink": "#1f2326",
      "--soft": "#f2f2ef",
      "--line": "#dededa",
      "--deep": "#1d3f5e",
      "--focus": "#e8590c",
    },
    fonts: { display: "'Barlow Condensed', 'Arial Narrow', sans-serif", body: "Barlow, system-ui, sans-serif" },
    products: [
      {
        id: "cimento",
        category: "Básicos",
        name: "Cimento CP II-E 32, 50 kg",
        description: "Cimento para uso geral: concreto, reboco, contrapiso e assentamento.",
        photo: "obra/cimento.webp",
        price: 38.9,
        measure: { kind: "units", unit: "saco", plural: "sacos" },
        specs: [["Peso", "50 kg"], ["Tipo", "CP II-E 32"], ["Validade", "90 dias"]],
        badge: "Mais vendido",
      },
      {
        id: "tijolo",
        category: "Básicos",
        name: "Bloco cerâmico 9 furos",
        description: "Bloco de vedação 9×19×19 cm. Vendido por milheiro, entrega paletizada.",
        photo: "obra/tijolo.webp",
        price: 890,
        measure: { kind: "units", unit: "milheiro", plural: "milheiros" },
        specs: [["Medida", "9 × 19 × 19 cm"], ["Uso", "Vedação"], ["Rende", "cerca de 25 por m²"]],
      },
      {
        id: "areia",
        category: "Básicos",
        name: "Areia média lavada",
        description: "Para concreto e reboco. Entregue a granel, medida em metro cúbico.",
        photo: "obra/areia.webp",
        price: 165,
        measure: { kind: "units", unit: "m³", plural: "m³" },
        specs: [["Granulometria", "Média"], ["Entrega", "A granel, mínimo 1 m³"]],
      },
      {
        id: "vergalhao",
        category: "Básicos",
        name: "Vergalhão CA-50 10 mm, barra de 12 m",
        description: "Aço para estruturas de concreto armado. Cortamos e dobramos conforme o projeto.",
        photo: "obra/vergalhao.webp",
        price: 54.9,
        measure: { kind: "units", unit: "barra", plural: "barras" },
        variants: [{ id: "bitola", label: "Bitola", options: [{ label: "8 mm", extra: -18 }, { label: "10 mm" }, { label: "12,5 mm", extra: 31 }] }],
        specs: [["Comprimento", "12 m"], ["Norma", "NBR 7480"]],
      },
      {
        id: "porcelanato",
        category: "Acabamento",
        name: "Porcelanato 60 × 60 cm",
        description: "Retificado, para piso e parede de áreas internas. Caixa com 1,44 m².",
        photo: "obra/piso.webp",
        price: 69.9,
        measure: { kind: "units", unit: "m²", plural: "m²", step: 1.44 },
        variants: [
          { id: "acabamento", label: "Acabamento", options: [{ label: "Acetinado" }, { label: "Polido", extra: 12 }] },
          { id: "cor", label: "Cor", options: [{ label: "Cinza claro" }, { label: "Bege areia" }, { label: "Branco gelo" }] },
        ],
        specs: [["Medida", "60 × 60 cm"], ["Caixa", "1,44 m² (4 peças)"], ["Classe", "A"]],
      },
      {
        id: "tinta",
        category: "Acabamento",
        name: "Tinta acrílica fosca, lata de 18 L",
        description: "Para paredes internas e externas. Rende até 380 m² por demão.",
        photo: "obra/tinta.webp",
        price: 389,
        measure: { kind: "units", unit: "lata", plural: "latas" },
        variants: [{ id: "cor", label: "Cor", options: [{ label: "Branco neve" }, { label: "Palha" }, { label: "Cinza urbano" }, { label: "Verde oliva" }] }],
        specs: [["Volume", "18 L"], ["Acabamento", "Fosco"], ["Rendimento", "Até 380 m² por demão"]],
      },
      {
        id: "tubo",
        category: "Hidráulica",
        name: "Tubo PVC esgoto 100 mm, barra de 6 m",
        description: "Para esgoto e águas pluviais. Ponta e bolsa com anel.",
        photo: "obra/tubos.webp",
        price: 72.9,
        measure: { kind: "units", unit: "barra", plural: "barras" },
        variants: [{ id: "diametro", label: "Diâmetro", options: [{ label: "40 mm", extra: -48 }, { label: "50 mm", extra: -41 }, { label: "100 mm" }] }],
        specs: [["Comprimento", "6 m"], ["Norma", "NBR 5688"]],
      },
      {
        id: "furadeira",
        category: "Ferramentas",
        name: "Furadeira de impacto 650 W",
        description: "Com mandril de 13 mm e maleta. Garantia de 1 ano.",
        photo: "obra/ferramenta.webp",
        price: 289,
        measure: { kind: "units", unit: "unidade", plural: "unidades" },
        variants: [{ id: "voltagem", label: "Voltagem", options: [{ label: "127 V" }, { label: "220 V" }] }],
        specs: [["Potência", "650 W"], ["Mandril", "13 mm"], ["Garantia", "1 ano"]],
      },
    ],
  },

  "moveis-planejados": {
    slug: "moveis-planejados",
    name: "Veio Marcenaria",
    short: "Veio",
    kind: "Móveis planejados",
    headline: "Móveis feitos para a sua parede, não para a vitrine.",
    intro: "Escolha o ambiente, diga a largura da parede e o acabamento. A gente manda uma estimativa e marca a visita técnica para medir.",
    hero: "moveis/capa.webp",
    promises: [
      { title: "Projeto 3D sem custo", text: "Você vê o móvel antes de aprovar." },
      { title: "Fábrica própria", text: "Sem intermediário, do corte à montagem." },
      { title: "5 anos de garantia", text: "Em ferragens e estrutura." },
    ],
    categories: ["Cozinha", "Dormitório", "Sala", "Banheiro", "Escritório"],
    quoteLabel: "Seu projeto",
    addTo: "ao projeto",
    extraField: { label: "Bairro e tipo de imóvel", placeholder: "Ex.: Tatuapé, apartamento" },
    address: "Rua da Marcenaria, 88, Tatuapé, São Paulo",
    hours: "Showroom de seg a sáb, das 9h às 18h",
    theme: {
      "--accent": "#4a2f22",
      "--accent-ink": "#ffffff",
      "--ink": "#2b211b",
      "--soft": "#f4efe8",
      "--line": "#e4dacd",
      "--deep": "#7d8c6f",
      "--focus": "#7a4b30",
    },
    fonts: { display: "'DM Serif Display', Georgia, serif", body: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    products: [
      {
        id: "cozinha",
        category: "Cozinha",
        name: "Cozinha planejada",
        description: "Armários aéreos e inferiores com corrediças de fechamento suave e espaço para eletros embutidos.",
        photo: "moveis/cozinha.webp",
        price: 1890,
        measure: { kind: "linear" },
        variants: [
          { id: "acabamento", label: "Acabamento", options: [{ label: "MDF branco" }, { label: "Freijó", extra: 290 }, { label: "Grafite fosco", extra: 180 }, { label: "Verde sálvia", extra: 220 }] },
          { id: "puxador", label: "Puxador", options: [{ label: "Cava" }, { label: "Perfil preto", extra: 90 }] },
        ],
        specs: [["Material", "MDF 18 mm"], ["Ferragens", "Fechamento suave"], ["Prazo", "35 dias úteis"]],
        badge: "Mais pedido",
      },
      {
        id: "dormitorio",
        category: "Dormitório",
        name: "Guarda-roupa ou closet",
        description: "Portas de correr ou de abrir, gaveteiro, sapateira e cabideiros na altura certa.",
        photo: "moveis/closet.webp",
        price: 1590,
        measure: { kind: "linear" },
        variants: [
          { id: "portas", label: "Portas", options: [{ label: "De correr" }, { label: "De abrir" }, { label: "Sem portas (closet)", extra: -260 }] },
          { id: "acabamento", label: "Acabamento", options: [{ label: "MDF branco" }, { label: "Carvalho", extra: 240 }, { label: "Off-white texturizado", extra: 120 }] },
        ],
        specs: [["Altura", "Até o teto"], ["Material", "MDF 18 mm"], ["Prazo", "30 dias úteis"]],
      },
      {
        id: "sala",
        category: "Sala",
        name: "Painel de TV e estante",
        description: "Painel ripado ou liso, com nichos, rack suspenso e passagem de fios escondida.",
        photo: "moveis/sala.webp",
        price: 1290,
        measure: { kind: "linear" },
        variants: [{ id: "acabamento", label: "Acabamento", options: [{ label: "Freijó ripado" }, { label: "MDF grafite" }, { label: "Laca branca", extra: 350 }] }],
        specs: [["Iluminação", "LED opcional"], ["Prazo", "25 dias úteis"]],
      },
      {
        id: "banheiro",
        category: "Banheiro",
        name: "Gabinete de banheiro",
        description: "Gabinete suspenso com gavetas e espelheira. Resistente à umidade.",
        photo: "moveis/banheiro.webp",
        price: 1150,
        measure: { kind: "linear" },
        variants: [{ id: "acabamento", label: "Acabamento", options: [{ label: "MDF BP branco" }, { label: "Freijó", extra: 160 }] }],
        specs: [["Material", "MDF resistente à umidade"], ["Prazo", "20 dias úteis"]],
      },
      {
        id: "escritorio",
        category: "Escritório",
        name: "Home office",
        description: "Bancada, gaveteiro e prateleiras para trabalhar em casa com tudo no lugar.",
        photo: "moveis/escritorio.webp",
        price: 1390,
        measure: { kind: "linear" },
        variants: [{ id: "acabamento", label: "Acabamento", options: [{ label: "Carvalho" }, { label: "MDF branco" }, { label: "Preto fosco", extra: 120 }] }],
        specs: [["Bancada", "Profundidade de 60 cm"], ["Prazo", "20 dias úteis"]],
      },
    ],
  },

  marmoraria: {
    slug: "marmoraria",
    name: "Granitto Marmoraria",
    short: "Granitto",
    kind: "Marmoraria",
    headline: "Pedra natural cortada na medida da sua casa.",
    intro: "Escolha a pedra, informe as medidas e veja o metro quadrado na hora. O orçamento final sai depois da medição no local.",
    hero: "pedra/capa.webp",
    promises: [
      { title: "Medição grátis", text: "Em São Paulo e Grande ABC." },
      { title: "Corte por máquina", text: "Acabamento reto e sem emenda aparente." },
      { title: "Instalação inclusa", text: "Em bancadas e soleiras." },
    ],
    categories: ["Granitos", "Mármores", "Quartzos", "Peças prontas"],
    quoteLabel: "Seu orçamento",
    addTo: "ao orçamento",
    extraField: { label: "Onde vai a pedra?", placeholder: "Ex.: bancada da cozinha e lavabo" },
    address: "Estrada das Lágrimas, 1500, São Caetano do Sul",
    hours: "Seg a sex, 8h às 17h30. Sáb, 8h às 12h",
    theme: {
      "--accent": "#2f3337",
      "--accent-ink": "#ffffff",
      "--ink": "#25282b",
      "--soft": "#f1f1ef",
      "--line": "#dcdcd8",
      "--deep": "#a98a4f",
      "--focus": "#a98a4f",
    },
    fonts: { display: "'Playfair Display', Georgia, serif", body: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    products: [
      {
        id: "sao-gabriel",
        category: "Granitos",
        name: "Granito preto São Gabriel",
        description: "Preto com pontos discretos. Resistente e fácil de limpar, ótimo para cozinha.",
        photo: "pedra/preto.webp",
        price: 489,
        measure: { kind: "area" },
        variants: [
          { id: "acabamento", label: "Acabamento", options: [{ label: "Polido" }, { label: "Escovado", extra: 60 }] },
          { id: "borda", label: "Borda", options: [{ label: "Reta" }, { label: "Meia-esquadria", extra: 95 }] },
        ],
        specs: [["Espessura", "2 cm"], ["Origem", "Espírito Santo"], ["Uso", "Cozinha, lavanderia, área gourmet"]],
        badge: "Mais vendido",
      },
      {
        id: "itaunas",
        category: "Granitos",
        name: "Granito branco Itaúnas",
        description: "Fundo claro com grãos cinza. Deixa o ambiente iluminado.",
        photo: "pedra/granito.webp",
        price: 459,
        measure: { kind: "area" },
        variants: [{ id: "borda", label: "Borda", options: [{ label: "Reta" }, { label: "Meia-esquadria", extra: 95 }] }],
        specs: [["Espessura", "2 cm"], ["Origem", "Espírito Santo"]],
      },
      {
        id: "carrara",
        category: "Mármores",
        name: "Mármore branco Carrara",
        description: "Veios cinza suaves sobre o branco. Clássico em banheiros e lavabos.",
        photo: "pedra/marmore.webp",
        price: 1290,
        measure: { kind: "area" },
        variants: [{ id: "acabamento", label: "Acabamento", options: [{ label: "Polido" }, { label: "Levigado" }] }],
        specs: [["Espessura", "2 cm"], ["Origem", "Itália"], ["Cuidado", "Impermeabilizar a cada 2 anos"]],
      },
      {
        id: "quartzo",
        category: "Quartzos",
        name: "Quartzo branco",
        description: "Superfície industrializada, sem poros e uniforme. Não mancha com café ou vinho.",
        photo: "pedra/cozinha.webp",
        price: 1590,
        measure: { kind: "area" },
        specs: [["Espessura", "2 cm"], ["Garantia", "10 anos"], ["Poros", "Não tem"]],
      },
      {
        id: "lavatorio",
        category: "Peças prontas",
        name: "Lavatório esculpido",
        description: "Bancada com cuba esculpida na própria pedra, sob medida para o lavabo.",
        photo: "pedra/pia.webp",
        price: 1850,
        measure: { kind: "units", unit: "peça", plural: "peças" },
        variants: [{ id: "pedra", label: "Pedra", options: [{ label: "Granito São Gabriel" }, { label: "Mármore Carrara", extra: 900 }] }],
        specs: [["Largura", "Até 90 cm"], ["Inclui", "Válvula e instalação"]],
      },
      {
        id: "escada",
        category: "Peças prontas",
        name: "Degrau de escada",
        description: "Piso e espelho do degrau, com acabamento antiderrapante na frente.",
        photo: "pedra/escada.webp",
        price: 290,
        measure: { kind: "units", unit: "degrau", plural: "degraus" },
        variants: [{ id: "pedra", label: "Pedra", options: [{ label: "Granito cinza" }, { label: "Granito São Gabriel", extra: 60 }, { label: "Mármore travertino", extra: 140 }] }],
        specs: [["Largura padrão", "Até 1,20 m"], ["Inclui", "Instalação"]],
      },
    ],
  },
};
