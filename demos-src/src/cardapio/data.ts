// Cardápio fictício da Cantina Dona Ida.

export interface Choice {
  id: string;
  label: string;
  /** acréscimo sobre o preço base */
  price: number;
}

export interface OptionGroup {
  id: string;
  label: string;
  /** single: escolhe uma; multi: escolhe várias (adicionais) */
  type: "single" | "multi";
  choices: Choice[];
}

export interface Dish {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  photo?: string;
  tags?: ("Vegetariano" | "Mais pedido" | "Serve 2" | "Novo")[];
  options?: OptionGroup[];
}

export const restaurant = {
  name: "Cantina Dona Ida",
  neighborhood: "Bela Vista, São Paulo",
  hours: "Aberto hoje até 23h",
  deliveryTime: "40 a 55 min",
  deliveryFee: 8,
  minimumOrder: 40,
};

export const categories = [
  { id: "entradas", label: "Entradas" },
  { id: "pizzas", label: "Pizzas" },
  { id: "massas", label: "Massas" },
  { id: "pratos", label: "Pratos" },
  { id: "sobremesas", label: "Sobremesas" },
  { id: "bebidas", label: "Bebidas" },
];

const pizzaOptions = (grande: number): OptionGroup[] => [
  {
    id: "tamanho",
    label: "Tamanho",
    type: "single",
    choices: [
      { id: "grande", label: "Grande, 8 fatias", price: 0 },
      { id: "broto", label: "Broto, 4 fatias", price: -Math.round(grande * 0.38) },
    ],
  },
  {
    id: "borda",
    label: "Borda",
    type: "single",
    choices: [
      { id: "tradicional", label: "Tradicional", price: 0 },
      { id: "catupiry", label: "Recheada com catupiry", price: 12 },
      { id: "cheddar", label: "Recheada com cheddar", price: 12 },
    ],
  },
];

const pastaOptions: OptionGroup[] = [
  {
    id: "massa",
    label: "Tipo de massa",
    type: "single",
    choices: [
      { id: "espaguete", label: "Espaguete", price: 0 },
      { id: "penne", label: "Penne", price: 0 },
      { id: "fettuccine", label: "Fettuccine fresco", price: 6 },
    ],
  },
  {
    id: "extras",
    label: "Adicionais",
    type: "multi",
    choices: [
      { id: "parmesao", label: "Parmesão ralado na hora", price: 5 },
      { id: "burrata", label: "Meia burrata", price: 18 },
      { id: "almondegas", label: "Duas almôndegas", price: 14 },
    ],
  },
];

export const dishes: Dish[] = [
  {
    id: "bruschetta",
    category: "entradas",
    name: "Bruschetta da casa",
    description: "Três fatias de pão italiano tostado com tomate, manjericão e azeite.",
    price: 32,
    photo: "cantina/bruschetta.webp",
    tags: ["Vegetariano"],
  },
  {
    id: "caprese",
    category: "entradas",
    name: "Salada caprese",
    description: "Tomate, muçarela de búfala, manjericão fresco e redução de balsâmico.",
    price: 38,
    photo: "cantina/caprese.webp",
    tags: ["Vegetariano"],
  },
  {
    id: "pao-alho",
    category: "entradas",
    name: "Pão de alho da Nonna",
    description: "Pão de fermentação natural com manteiga de alho e ervas.",
    price: 24,
    tags: ["Vegetariano"],
  },
  {
    id: "horta",
    category: "pizzas",
    name: "Da horta",
    description: "Molho de tomate, muçarela, pimentões, tomate-cereja, milho e cogumelos.",
    price: 69,
    photo: "cantina/horta.webp",
    tags: ["Mais pedido", "Vegetariano"],
    options: pizzaOptions(69),
  },
  {
    id: "margherita",
    category: "pizzas",
    name: "Margherita",
    description: "Molho de tomate pelado, muçarela, manjericão e azeite.",
    price: 64,
    tags: ["Vegetariano"],
    options: pizzaOptions(64),
  },
  {
    id: "calabresa",
    category: "pizzas",
    name: "Calabresa",
    description: "Calabresa fatiada, cebola roxa, muçarela e azeitonas pretas.",
    price: 66,
    photo: "cantina/calabresa.webp",
    options: pizzaOptions(66),
  },
  {
    id: "quatro-queijos",
    category: "pizzas",
    name: "Quatro queijos",
    description: "Muçarela, provolone, gorgonzola e parmesão.",
    price: 74,
    photo: "cantina/queijos.webp",
    tags: ["Vegetariano"],
    options: pizzaOptions(74),
  },
  {
    id: "portuguesa",
    category: "pizzas",
    name: "Portuguesa",
    description: "Presunto, ovos, cebola, ervilha, muçarela e azeitonas.",
    price: 72,
    options: pizzaOptions(72),
  },
  {
    id: "bolonhesa",
    category: "massas",
    name: "Massa à bolonhesa",
    description: "Ragù de carne cozido por quatro horas, com parmesão.",
    price: 54,
    photo: "cantina/espaguete.webp",
    tags: ["Mais pedido"],
    options: pastaOptions,
  },
  {
    id: "lasanha",
    category: "massas",
    name: "Lasanha da Nonna",
    description: "Camadas de massa fresca, ragù, bechamel e muçarela gratinada.",
    price: 62,
    photo: "cantina/lasanha.webp",
  },
  {
    id: "nhoque",
    category: "massas",
    name: "Nhoque ao sugo",
    description: "Nhoque de batata feito na casa, molho de tomate e manjericão.",
    price: 52,
    photo: "cantina/nhoque.webp",
    tags: ["Vegetariano"],
  },
  {
    id: "parmegiana",
    category: "pratos",
    name: "Parmegiana de frango",
    description: "Filé empanado, molho de tomate e muçarela gratinada. Acompanha arroz e fritas.",
    price: 89,
    tags: ["Serve 2", "Mais pedido"],
  },
  {
    id: "risoto",
    category: "pratos",
    name: "Risoto de cogumelos",
    description: "Arbóreo com shiitake, champignon, vinho branco e parmesão.",
    price: 68,
    photo: "cantina/risoto.webp",
    tags: ["Vegetariano", "Novo"],
  },
  {
    id: "tiramisu",
    category: "sobremesas",
    name: "Tiramisù",
    description: "Biscoito embebido em café, creme de mascarpone e cacau.",
    price: 26,
    photo: "cantina/tiramisu.webp",
    tags: ["Mais pedido"],
  },
  {
    id: "pannacotta",
    category: "sobremesas",
    name: "Panna cotta",
    description: "Creme de baunilha com calda de frutas vermelhas.",
    price: 22,
    photo: "cantina/pannacotta.webp",
  },
  {
    id: "cannoli",
    category: "sobremesas",
    name: "Cannoli siciliano",
    description: "Dois cannoli recheados com ricota, laranja e pistache.",
    price: 18,
  },
  {
    id: "vinho",
    category: "bebidas",
    name: "Vinho tinto da casa",
    description: "Montepulciano d'Abruzzo.",
    price: 28,
    photo: "cantina/vinho.webp",
    options: [
      {
        id: "dose",
        label: "Quantidade",
        type: "single",
        choices: [
          { id: "taca", label: "Taça", price: 0 },
          { id: "garrafa", label: "Garrafa, 750 ml", price: 70 },
        ],
      },
    ],
  },
  {
    id: "limonada",
    category: "bebidas",
    name: "Limonada siciliana",
    description: "Feita na hora, 500 ml.",
    price: 14,
    photo: "cantina/limonada.webp",
  },
  {
    id: "refrigerante",
    category: "bebidas",
    name: "Refrigerante lata",
    description: "Cola, cola zero, guaraná ou laranja. 350 ml.",
    price: 8,
  },
  {
    id: "agua",
    category: "bebidas",
    name: "Água mineral",
    description: "Com ou sem gás, 500 ml.",
    price: 6,
  },
];
