// Cardápio fictício da Brasa Lab. Cada prato tem um modelo 3D em
// public/modelos (gerado por scripts/modelos-3d.mjs), em tamanho real.

export interface ArDish {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  price: number;
  model: string;
  /** tamanho real aproximado, mostrado na tela */
  size: string;
  group: "Lanches" | "Acompanhamentos" | "Sobremesas";
}

export const brasa = {
  name: "Brasa Lab",
  address: "Rua Augusta, 1200, Consolação",
  hours: "Ter a dom, das 18h à meia-noite",
};

export const arDishes: ArDish[] = [
  {
    id: "smash-classico",
    name: "Smash clássico",
    description: "Blend de 120 g prensado na chapa, cheddar inglês, alface, tomate e molho da casa no pão de brioche.",
    ingredients: ["Pão brioche", "Blend bovino 120 g", "Cheddar", "Alface americana", "Tomate", "Molho da casa"],
    price: 34,
    model: "smash-classico.glb",
    size: "12 cm de diâmetro",
    group: "Lanches",
  },
  {
    id: "duplo-bacon",
    name: "Duplo bacon",
    description: "Dois blends de 120 g, dobro de cheddar e bacon crocante. Para quem chegou com fome.",
    ingredients: ["Pão brioche", "2 blends de 120 g", "Cheddar em dobro", "Bacon", "Alface", "Tomate"],
    price: 46,
    model: "duplo-bacon.glb",
    size: "12 cm de diâmetro e 9 cm de altura",
    group: "Lanches",
  },
  {
    id: "pizza-brasa",
    name: "Pizza de forno a lenha",
    description: "Massa de longa fermentação, molho de tomate, muçarela e manjericão. Serve duas pessoas.",
    ingredients: ["Massa de fermentação natural", "Molho de tomate", "Muçarela", "Manjericão"],
    price: 58,
    model: "pizza-brasa.glb",
    size: "30 cm de diâmetro",
    group: "Lanches",
  },
  {
    id: "batata-rustica",
    name: "Batata frita",
    description: "Batata cortada na casa, frita duas vezes e salgada com flor de sal.",
    ingredients: ["Batata", "Flor de sal", "Maionese de alho à parte"],
    price: 22,
    model: "batata-rustica.glb",
    size: "Porção de 250 g",
    group: "Acompanhamentos",
  },
  {
    id: "aneis-cebola",
    name: "Anéis de cebola",
    description: "Cebola empanada na cerveja, com molho barbecue defumado.",
    ingredients: ["Cebola", "Empanado de cerveja", "Barbecue defumado"],
    price: 24,
    model: "aneis-cebola.glb",
    size: "Porção com 6 anéis",
    group: "Acompanhamentos",
  },
  {
    id: "milk-shake",
    name: "Milk-shake de morango",
    description: "Sorvete artesanal batido com morango, chantili e cereja. 400 ml.",
    ingredients: ["Sorvete de creme", "Morango", "Chantili", "Cereja"],
    price: 25,
    model: "milk-shake.glb",
    size: "Copo de 400 ml",
    group: "Sobremesas",
  },
  {
    id: "brownie",
    name: "Brownie com sorvete",
    description: "Brownie de chocolate meio amargo, bola de sorvete de creme e calda quente.",
    ingredients: ["Brownie", "Sorvete de creme", "Calda de chocolate"],
    price: 26,
    model: "brownie.glb",
    size: "Quadrado de 7 cm",
    group: "Sobremesas",
  },
];
