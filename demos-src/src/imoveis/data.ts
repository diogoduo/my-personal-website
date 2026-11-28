// Imóveis fictícios da Alameda Imóveis (endereços e valores inventados).

export type Purpose = "venda" | "aluguel";
export type PropertyType = "Apartamento" | "Casa" | "Cobertura" | "Studio" | "Sala comercial";

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  purpose: Purpose;
  district: string;
  city: string;
  street: string;
  price: number;
  condo: number;
  iptu: number;
  area: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  photos: string[];
  features: string[];
  description: string;
  /** há quantos dias foi anunciado */
  listedDaysAgo: number;
  /** posição do alfinete no mapa ilustrado (0 a 100) */
  pin: [number, number];
}

export const agency = {
  name: "Alameda Imóveis",
  broker: "Renata Alameda",
  creci: "CRECI 00000-J (fictício)",
  phone: "(11) 3000-0000",
  address: "Alameda dos Arapanés, 500, Moema",
};

export const properties: Property[] = [
  {
    id: "ap-moema",
    title: "Apartamento com varanda gourmet perto do Ibirapuera",
    type: "Apartamento",
    purpose: "venda",
    district: "Moema",
    city: "São Paulo",
    street: "Alameda dos Maracatins",
    price: 1_290_000,
    condo: 1_450,
    iptu: 420,
    area: 98,
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 2,
    photos: ["imoveis/ap-moema-1.webp", "imoveis/ap-moema-2.webp", "imoveis/ap-moema-3.webp"],
    features: ["Varanda gourmet", "Piscina", "Academia", "Portaria 24 h", "Aceita pet"],
    description:
      "Andar alto, sol da manhã e vista para o parque. Sala para dois ambientes integrada à varanda, cozinha planejada e suíte com closet. Prédio com lazer completo, a seis quadras do Ibirapuera.",
    listedDaysAgo: 3,
    pin: [58, 64],
  },
  {
    id: "casa-granja",
    title: "Casa térrea com piscina em condomínio fechado",
    type: "Casa",
    purpose: "venda",
    district: "Granja Viana",
    city: "Cotia",
    street: "Estrada do Embu",
    price: 2_450_000,
    condo: 1_100,
    iptu: 610,
    area: 320,
    bedrooms: 4,
    suites: 3,
    bathrooms: 5,
    parking: 4,
    photos: ["imoveis/casa-granja-1.webp", "imoveis/casa-granja-2.webp", "imoveis/casa-granja-3.webp"],
    features: ["Piscina aquecida", "Churrasqueira", "Jardim", "Condomínio com segurança", "Escritório"],
    description:
      "Casa térrea em terreno de 600 m², com piscina aquecida, área gourmet e jardim. Quatro dormitórios, três suítes, e escritório com entrada independente.",
    listedDaysAgo: 12,
    pin: [18, 72],
  },
  {
    id: "studio-vila-mariana",
    title: "Studio mobiliado a 300 m do metrô",
    type: "Studio",
    purpose: "aluguel",
    district: "Vila Mariana",
    city: "São Paulo",
    street: "Rua Domingos de Morais",
    price: 2_800,
    condo: 650,
    iptu: 90,
    area: 32,
    bedrooms: 1,
    suites: 0,
    bathrooms: 1,
    parking: 0,
    photos: ["imoveis/studio-vila-mariana-1.webp", "imoveis/studio-vila-mariana-2.webp"],
    features: ["Mobiliado", "Lavanderia coletiva", "Coworking", "Bicicletário"],
    description:
      "Studio pronto para morar, com cama, armários, cooktop e geladeira. Prédio novo com coworking e lavanderia. A 300 m da estação Ana Rosa.",
    listedDaysAgo: 1,
    pin: [56, 52],
  },
  {
    id: "ap-pinheiros",
    title: "Apartamento reformado em rua arborizada",
    type: "Apartamento",
    purpose: "aluguel",
    district: "Pinheiros",
    city: "São Paulo",
    street: "Rua dos Pinheiros",
    price: 5_200,
    condo: 980,
    iptu: 210,
    area: 68,
    bedrooms: 2,
    suites: 1,
    bathrooms: 2,
    parking: 1,
    photos: ["imoveis/ap-pinheiros-1.webp", "imoveis/ap-pinheiros-2.webp", "imoveis/ap-pinheiros-3.webp"],
    features: ["Reformado", "Varanda", "Aceita pet", "Portaria 24 h"],
    description:
      "Reforma completa em 2025: piso de madeira, cozinha aberta e iluminação nova. Varanda com vista para as árvores da rua. Perto de bares, restaurantes e do metrô Fradique Coutinho.",
    listedDaysAgo: 6,
    pin: [36, 44],
  },
  {
    id: "cobertura-perdizes",
    title: "Cobertura duplex com terraço e vista",
    type: "Cobertura",
    purpose: "venda",
    district: "Perdizes",
    city: "São Paulo",
    street: "Rua Monte Alegre",
    price: 2_100_000,
    condo: 2_300,
    iptu: 780,
    area: 180,
    bedrooms: 3,
    suites: 2,
    bathrooms: 4,
    parking: 3,
    photos: ["imoveis/cobertura-perdizes-1.webp", "imoveis/cobertura-perdizes-2.webp", "imoveis/cobertura-perdizes-3.webp"],
    features: ["Terraço", "Spa", "Churrasqueira", "Depósito", "Vista livre"],
    description:
      "Duplex com terraço de 60 m², spa e churrasqueira. No andar de baixo, três suítes e sala ampla; no de cima, a área de lazer privativa com vista para a cidade.",
    listedDaysAgo: 20,
    pin: [40, 30],
  },
  {
    id: "sobrado-mooca",
    title: "Sobrado com quintal e edícula",
    type: "Casa",
    purpose: "venda",
    district: "Mooca",
    city: "São Paulo",
    street: "Rua Taquari",
    price: 980_000,
    condo: 0,
    iptu: 260,
    area: 150,
    bedrooms: 3,
    suites: 1,
    bathrooms: 3,
    parking: 2,
    photos: ["imoveis/sobrado-mooca-1.webp", "imoveis/sobrado-mooca-2.webp", "imoveis/sobrado-mooca-3.webp"],
    features: ["Quintal", "Edícula", "Sem condomínio", "Perto de escolas"],
    description:
      "Sobrado em rua tranquila, com três dormitórios, quintal e edícula com banheiro, boa para escritório ou visitas. A dez minutos do metrô Bresser-Mooca.",
    listedDaysAgo: 9,
    pin: [78, 40],
  },
  {
    id: "sala-paulista",
    title: "Sala comercial na Avenida Paulista",
    type: "Sala comercial",
    purpose: "aluguel",
    district: "Bela Vista",
    city: "São Paulo",
    street: "Avenida Paulista",
    price: 4_500,
    condo: 1_200,
    iptu: 380,
    area: 45,
    bedrooms: 0,
    suites: 0,
    bathrooms: 1,
    parking: 1,
    photos: ["imoveis/sala-paulista-1.webp", "imoveis/sala-paulista-2.webp"],
    features: ["Ar-condicionado", "Piso elevado", "Recepção no térreo", "Metrô na porta"],
    description:
      "Sala pronta para uso, com ar-condicionado, piso elevado e copa. Prédio com recepção e controle de acesso, a uma quadra da estação Trianon-Masp.",
    listedDaysAgo: 15,
    pin: [50, 42],
  },
  {
    id: "ap-tatuape",
    title: "Apartamento novo com lazer completo",
    type: "Apartamento",
    purpose: "venda",
    district: "Tatuapé",
    city: "São Paulo",
    street: "Rua Tuiuti",
    price: 640_000,
    condo: 720,
    iptu: 150,
    area: 62,
    bedrooms: 2,
    suites: 1,
    bathrooms: 2,
    parking: 1,
    photos: ["imoveis/ap-tatuape-1.webp", "imoveis/ap-tatuape-2.webp", "imoveis/ap-tatuape-3.webp"],
    features: ["Piscina", "Salão de festas", "Playground", "Aceita financiamento"],
    description:
      "Primeira locação em condomínio com piscina, academia e playground. Dois dormitórios, um deles suíte, e varanda com churrasqueira. Aceita financiamento bancário.",
    listedDaysAgo: 4,
    pin: [86, 34],
  },
  {
    id: "casa-butanta",
    title: "Casa com jardim perto da USP",
    type: "Casa",
    purpose: "aluguel",
    district: "Butantã",
    city: "São Paulo",
    street: "Rua Alvarenga",
    price: 6_800,
    condo: 0,
    iptu: 320,
    area: 140,
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 2,
    photos: ["imoveis/casa-butanta-1.webp", "imoveis/casa-butanta-2.webp"],
    features: ["Jardim", "Aceita pet", "Sem condomínio", "Lareira"],
    description:
      "Casa clara com jardim na frente e nos fundos, lareira na sala e três dormitórios. Perto da USP e da estação Butantã.",
    listedDaysAgo: 30,
    pin: [24, 54],
  },
];

export const districts = [...new Set(properties.map((p) => p.district))].sort((a, b) =>
  a.localeCompare(b, "pt-BR"),
);

export const types: PropertyType[] = ["Apartamento", "Casa", "Cobertura", "Studio", "Sala comercial"];
