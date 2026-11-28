// Três escritórios fictícios com o mesmo modelo de site institucional.

export interface Service {
  title: string;
  text: string;
}

export interface Person {
  name: string;
  role: string;
  bio: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  context: string;
}

export interface Plan {
  name: string;
  forWhom: string;
  base: number;
  perEmployee: number;
  includes: string[];
}

export interface Project {
  title: string;
  kind: "Residencial" | "Interiores" | "Comercial";
  place: string;
  year: number;
  area: string;
  photo: string;
}

export interface Office {
  slug: string;
  name: string;
  short: string;
  tagline: string;
  intro: string;
  hero: string;
  about: { title: string; text: string[]; photo: string };
  servicesTitle: string;
  services: Service[];
  steps: { title: string; text: string }[];
  stepsTitle: string;
  team: Person[];
  testimonials: Testimonial[];
  faq: [string, string][];
  contact: {
    title: string;
    subjectLabel: string;
    subjects: string[];
    address: string;
    hours: string;
    phone: string;
    email: string;
  };
  plans?: Plan[];
  projects?: Project[];
  theme: Record<string, string>;
  fonts: { display: string; body: string };
  displayWeight: number;
}

export const offices: Record<string, Office> = {
  advocacia: {
    slug: "advocacia",
    name: "Moura Bastos Advogados",
    short: "Moura Bastos",
    tagline: "Advocacia para pessoas e pequenas empresas, com resposta em até um dia útil.",
    intro:
      "Somos quatro advogados que preferem explicar o processo em português claro. Você sabe o que vai acontecer, quanto custa e quanto tempo leva antes de assinar qualquer coisa.",
    hero: "adv/capa.webp",
    about: {
      title: "Desde 2009 na Liberdade",
      text: [
        "O escritório nasceu atendendo comerciantes do bairro e cresceu com eles. Hoje cuidamos de cerca de 300 clientes, entre famílias, profissionais liberais e empresas de até 50 funcionários.",
        "Cada caso tem um advogado responsável do começo ao fim, com quem você fala direto, sem passar por recepção.",
      ],
      photo: "adv/escritorio.webp",
    },
    servicesTitle: "Áreas de atuação",
    services: [
      { title: "Trabalhista", text: "Reclamações, acordos e defesa de empresas. Cálculo de verbas antes de entrar com a ação." },
      { title: "Família e sucessões", text: "Divórcio, guarda, pensão e inventário, judicial ou em cartório quando dá." },
      { title: "Consumidor", text: "Cobranças indevidas, voos cancelados, planos de saúde e produtos com defeito." },
      { title: "Empresarial", text: "Contratos, abertura de sociedade, cobrança de clientes e consultoria mensal." },
      { title: "Imobiliário", text: "Compra e venda, locação, despejo e regularização de imóveis." },
      { title: "Previdenciário", text: "Aposentadoria, revisão de benefício e auxílio-doença negado." },
    ],
    stepsTitle: "Como funciona a primeira conversa",
    steps: [
      { title: "Você conta o caso", text: "Pelo formulário ou WhatsApp, em poucas linhas." },
      { title: "Respondemos em até 1 dia útil", text: "Com a área certa e o advogado que vai atender." },
      { title: "Consulta de 40 minutos", text: "Presencial ou por vídeo, com valor combinado antes." },
      { title: "Proposta por escrito", text: "Honorários, prazos e próximos passos, sem letra miúda." },
    ],
    team: [
      { name: "Helena Moura", role: "Sócia, família e sucessões", bio: "OAB/SP 000.001 (fictícia). Mediadora certificada." },
      { name: "Ricardo Bastos", role: "Sócio, trabalhista e empresarial", bio: "OAB/SP 000.002 (fictícia). Professor de pós-graduação." },
      { name: "Juliana Tavares", role: "Consumidor e imobiliário", bio: "OAB/SP 000.003 (fictícia)." },
      { name: "Paulo Nakamura", role: "Previdenciário", bio: "OAB/SP 000.004 (fictícia)." },
    ],
    testimonials: [
      { quote: "O inventário da minha mãe parecia que ia levar anos. Fizeram em cartório e terminou em quatro meses.", author: "Márcia R.", context: "Inventário extrajudicial" },
      { quote: "Respondem o WhatsApp no mesmo dia e explicam sem juridiquês. Isso fez toda a diferença.", author: "Fernando L.", context: "Ação trabalhista" },
    ],
    faq: [
      ["A primeira consulta é paga?", "Sim, R$ 250, abatidos dos honorários se você fechar com a gente. A conversa inicial pelo WhatsApp, para entender o caso, não tem custo."],
      ["Vocês atendem fora de São Paulo?", "Atendemos todo o estado e processos eletrônicos em qualquer lugar do Brasil, com reuniões por vídeo."],
      ["Quanto tempo leva um processo?", "Depende da área e do tribunal. Na consulta damos uma estimativa realista com base em casos parecidos."],
      ["Posso parcelar os honorários?", "Sim, na maioria dos casos em até 10 vezes no cartão ou boleto."],
    ],
    contact: {
      title: "Conte o seu caso",
      subjectLabel: "Assunto",
      subjects: ["Trabalhista", "Família e sucessões", "Consumidor", "Empresarial", "Imobiliário", "Previdenciário", "Outro"],
      address: "Rua Galvão Bueno, 400, sala 52, Liberdade, São Paulo",
      hours: "Seg a sex, das 9h às 18h",
      phone: "(11) 3000-0101",
      email: "contato@mourabastos.exemplo",
    },
    theme: {
      "--accent": "#14233c",
      "--accent-ink": "#ffffff",
      "--gold": "#a8894f",
      "--ink": "#1b1f27",
      "--soft": "#f3f4f6",
      "--line": "#dfe1e6",
      "--focus": "#a8894f",
    },
    fonts: { display: "'Cormorant Garamond Variable', Georgia, serif", body: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    displayWeight: 600,
  },

  contabilidade: {
    slug: "contabilidade",
    name: "Ápice Contábil",
    short: "Ápice",
    tagline: "Contabilidade para quem quer entender os números da própria empresa.",
    intro:
      "Abrimos sua empresa, cuidamos dos impostos e da folha, e todo mês você recebe um resumo de uma página: quanto entrou, quanto saiu e quanto vai pagar de imposto.",
    hero: "cont/capa.webp",
    about: {
      title: "Contadores que atendem o telefone",
      text: [
        "A Ápice atende pequenas empresas de serviço, comércio e profissionais liberais desde 2014. São 12 pessoas na equipe e cerca de 180 empresas na carteira.",
        "Você tem um contador responsável, com nome e WhatsApp, que conhece a sua empresa e avisa antes de um imposto vencer.",
      ],
      photo: "cont/escritorio.webp",
    },
    servicesTitle: "O que fazemos",
    services: [
      { title: "Abertura de empresa", text: "CNPJ, contrato social, alvará e inscrições, em até 15 dias úteis." },
      { title: "Troca de contador", text: "Cuidamos da transição e conferimos o que ficou para trás, sem custo extra." },
      { title: "Impostos e Simples Nacional", text: "Guias no prazo e escolha do regime que paga menos imposto." },
      { title: "Folha de pagamento", text: "Admissão, férias, 13º, eSocial e rescisão." },
      { title: "MEI", text: "Declaração anual, guias mensais e aviso quando passar do limite." },
      { title: "Imposto de renda", text: "Declaração de pessoa física para sócios e família." },
    ],
    stepsTitle: "Como é a troca de contador",
    steps: [
      { title: "Conversa de 20 minutos", text: "Entendemos a empresa e mandamos a proposta." },
      { title: "Pedimos os documentos", text: "Falamos direto com o contador atual, você não precisa." },
      { title: "Conferência", text: "Revisamos os últimos 12 meses e apontamos o que corrigir." },
      { title: "Primeiro resumo mensal", text: "No mês seguinte você já recebe o relatório de uma página." },
    ],
    team: [
      { name: "Camila Ápice", role: "Contadora responsável", bio: "CRC-SP 000001 (fictício). Especialista em Simples Nacional." },
      { name: "Thiago Moreira", role: "Departamento pessoal", bio: "Folha, eSocial e rotinas trabalhistas." },
      { name: "Beatriz Lins", role: "Abertura e legalização", bio: "Junta Comercial, alvarás e licenças." },
    ],
    testimonials: [
      { quote: "Trocar de contador parecia uma dor de cabeça. Eles resolveram tudo e ainda acharam um imposto pago a mais.", author: "Rafael M.", context: "Agência de marketing, 8 funcionários" },
      { quote: "O resumo mensal é a primeira vez que eu entendo o que está acontecendo com o dinheiro da clínica.", author: "Dra. Paula S.", context: "Clínica de fisioterapia" },
    ],
    faq: [
      ["Vocês atendem MEI?", "Sim. O plano MEI cuida das guias, da declaração anual e avisa quando você estiver perto do limite de faturamento."],
      ["Preciso ir até o escritório?", "Não. Tudo é feito online: documentos pelo portal, conversas pelo WhatsApp e reuniões por vídeo quando precisar."],
      ["Quanto tempo para abrir uma empresa?", "Em média 15 dias úteis em São Paulo, dependendo da atividade e das licenças."],
      ["Tem fidelidade?", "Não. Você pode cancelar com 30 dias de aviso."],
    ],
    contact: {
      title: "Fale com um contador",
      subjectLabel: "Você precisa de",
      subjects: ["Abrir uma empresa", "Trocar de contador", "Regularizar MEI", "Folha de pagamento", "Imposto de renda", "Outro"],
      address: "Av. Paulista, 2000, conjunto 1201, Bela Vista, São Paulo",
      hours: "Seg a sex, das 8h30 às 17h30",
      phone: "(11) 3000-0202",
      email: "ola@apicecontabil.exemplo",
    },
    plans: [
      { name: "MEI", forWhom: "Microempreendedor individual", base: 89, perEmployee: 45, includes: ["Guias mensais", "Declaração anual", "Aviso de limite"] },
      { name: "Serviços", forWhom: "Simples Nacional, prestação de serviço", base: 390, perEmployee: 45, includes: ["Impostos e guias", "Pró-labore", "Resumo mensal", "Contador no WhatsApp"] },
      { name: "Comércio", forWhom: "Simples Nacional, comércio", base: 520, perEmployee: 45, includes: ["Tudo do Serviços", "Notas de entrada e saída", "Controle de estoque fiscal"] },
    ],
    theme: {
      "--accent": "#1f7a5c",
      "--accent-ink": "#ffffff",
      "--gold": "#f2c14e",
      "--ink": "#13212b",
      "--soft": "#e9f4ef",
      "--line": "#d6e6df",
      "--focus": "#1f7a5c",
    },
    fonts: { display: "'Plus Jakarta Sans Variable', system-ui, sans-serif", body: "'Plus Jakarta Sans Variable', system-ui, sans-serif" },
    displayWeight: 800,
  },

  arquitetura: {
    slug: "arquitetura",
    name: "Estúdio Traço Arquitetura",
    short: "Estúdio Traço",
    tagline: "Casas e interiores que envelhecem bem.",
    intro:
      "Projetamos poucas obras por ano para acompanhar cada uma de perto, do primeiro croqui à última tomada. Concreto, madeira e luz natural são o nosso vocabulário.",
    hero: "arq/capa.webp",
    about: {
      title: "Um estúdio pequeno de propósito",
      text: [
        "Fundado em 2016 por duas arquitetas formadas na FAU, o Estúdio Traço faz de 8 a 10 projetos por ano, entre casas, apartamentos e pequenos comércios.",
        "Cada projeto passa por maquete física e visita a fornecedores com o cliente. A obra é acompanhada semanalmente por uma de nós.",
      ],
      photo: "arq/interior.webp",
    },
    servicesTitle: "Serviços",
    services: [
      { title: "Projeto residencial", text: "Casas novas e reformas completas, com aprovação na prefeitura." },
      { title: "Interiores", text: "Apartamentos, marcenaria, iluminação e escolha de cada acabamento." },
      { title: "Comercial", text: "Lojas, cafés e consultórios pensados para a marca e para o fluxo de pessoas." },
      { title: "Acompanhamento de obra", text: "Visitas semanais, compatibilização e controle de custos." },
    ],
    stepsTitle: "Como trabalhamos",
    steps: [
      { title: "Briefing", text: "Uma conversa longa sobre como você vive ou trabalha." },
      { title: "Estudo preliminar", text: "Plantas, croquis e uma maquete para decidir o partido." },
      { title: "Projeto executivo", text: "Todos os desenhos para a obra, com memorial e orçamento." },
      { title: "Obra", text: "Acompanhamento semanal até a entrega das chaves." },
    ],
    team: [
      { name: "Marina Okada", role: "Arquiteta, sócia", bio: "CAU A000001 (fictício). Residencial e obra." },
      { name: "Luísa Prado", role: "Arquiteta, sócia", bio: "CAU A000002 (fictício). Interiores e iluminação." },
      { name: "Diego Faria", role: "Projetos executivos", bio: "Compatibilização e detalhamento." },
    ],
    testimonials: [
      { quote: "A maquete na primeira reunião mudou tudo: entendemos a casa antes de existir.", author: "Ana e Bruno", context: "Casa em Cotia" },
      { quote: "A obra terminou no prazo, e o custo ficou 4% acima do previsto. Nunca vi isso acontecer.", author: "Carla T.", context: "Reforma de apartamento" },
    ],
    faq: [
      ["Quanto custa um projeto?", "Cobramos por metro quadrado, de R$ 140 a R$ 260, conforme a complexidade. Na primeira conversa mandamos a proposta fechada."],
      ["Vocês executam a obra?", "Não somos construtora, mas indicamos equipes e acompanhamos a obra toda semana."],
      ["Atendem fora de São Paulo?", "Sim, em todo o estado, com visitas de obra combinadas no contrato."],
    ],
    contact: {
      title: "Vamos conversar sobre o seu projeto",
      subjectLabel: "Tipo de projeto",
      subjects: ["Casa nova", "Reforma de apartamento", "Interiores", "Comercial", "Outro"],
      address: "Rua Fradique Coutinho, 900, Vila Madalena, São Paulo",
      hours: "Seg a sex, das 10h às 19h, com hora marcada",
      phone: "(11) 3000-0303",
      email: "estudio@traco.exemplo",
    },
    projects: [
      { title: "Casa Pátio", kind: "Residencial", place: "Cotia, SP", year: 2025, area: "280 m²", photo: "arq/casa.webp" },
      { title: "Apartamento Higienópolis", kind: "Interiores", place: "São Paulo, SP", year: 2025, area: "140 m²", photo: "arq/sala.webp" },
      { title: "Casa Concreto", kind: "Residencial", place: "Atibaia, SP", year: 2024, area: "320 m²", photo: "arq/concreto.webp" },
      { title: "Escada Vila Madalena", kind: "Interiores", place: "São Paulo, SP", year: 2024, area: "95 m²", photo: "arq/escada.webp" },
      { title: "Edifício Rua Harmonia", kind: "Comercial", place: "São Paulo, SP", year: 2023, area: "620 m²", photo: "arq/fachada.webp" },
      { title: "Apartamento Pinheiros", kind: "Interiores", place: "São Paulo, SP", year: 2023, area: "88 m²", photo: "arq/interior-2.webp" },
    ],
    theme: {
      "--accent": "#262626",
      "--accent-ink": "#ffffff",
      "--gold": "#b7791f",
      "--ink": "#262626",
      "--soft": "#ebe8e2",
      "--line": "#d9d5cd",
      "--focus": "#b7791f",
    },
    fonts: { display: "'Space Grotesk Variable', system-ui, sans-serif", body: "'Space Grotesk Variable', system-ui, sans-serif" },
    displayWeight: 500,
  },
};
