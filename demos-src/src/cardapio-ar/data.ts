// Cardápio fictício da Brasa Lab. Cada prato tem um modelo 3D de comida
// de verdade (escaneada por fotogrametria) em public/modelos, em tamanho
// real. Autor e licença de cada modelo em `credit` (e na página).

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
  /** autor e licença do modelo 3D */
  credit: { author: string; license: "CC BY 4.0" | "CC0"; source: string };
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
    description: "Blend de 120 g prensado na chapa, cheddar inglês e molho da casa no pão de brioche selado na manteiga.",
    ingredients: ["Pão brioche", "Blend bovino 120 g", "Cheddar", "Molho da casa"],
    price: 34,
    model: "smash-classico.glb",
    size: "12 cm de diâmetro",
    group: "Lanches",
    credit: { author: "Whynotmake", license: "CC BY 4.0", source: "https://sketchfab.com/3d-models/burger-aebff3e80d30473b83cb5306d5e35c9c" },
  },
  {
    id: "combo-brasa",
    name: "Combo Brasa",
    description: "Burger com alface, tomate e cebola roxa, mais batata frita na tábua. O pedido mais pedido da casa.",
    ingredients: ["Pão de hambúrguer", "Blend bovino 150 g", "Alface", "Tomate", "Cebola roxa", "Batata frita"],
    price: 49,
    model: "combo-brasa.glb",
    size: "Tábua de 30 × 21 cm",
    group: "Lanches",
    credit: { author: "Keith Ito", license: "CC BY 4.0", source: "https://sketchfab.com/3d-models/burger-0d339a3a91304192b4fc8d61ebd48bb1" },
  },
  {
    id: "pizza-brasa",
    name: "Pizza de presunto cru e rúcula",
    description: "Massa de longa fermentação, molho de tomate, muçarela, presunto cru e rúcula fresca. Serve duas pessoas.",
    ingredients: ["Massa de fermentação natural", "Molho de tomate", "Muçarela", "Presunto cru", "Rúcula"],
    price: 62,
    model: "pizza-brasa.glb",
    size: "35 cm de diâmetro, na tábua",
    group: "Lanches",
    credit: { author: "Rigsters", license: "CC BY 4.0", source: "https://sketchfab.com/3d-models/pizza-40d50989fec1460f8838b608d999ccd0" },
  },
  {
    id: "batata-frita",
    name: "Batata frita",
    description: "Batata cortada na casa, frita duas vezes e salgada com flor de sal. Vem com ketchup.",
    ingredients: ["Batata", "Flor de sal", "Ketchup"],
    price: 22,
    model: "batata-frita.glb",
    size: "Porção de 250 g",
    group: "Acompanhamentos",
    credit: { author: "Emm (edemaistre)", license: "CC BY 4.0", source: "https://sketchfab.com/3d-models/french-fries-tray-51a0806ac1674209baa6dd89d830d1a8" },
  },
  {
    id: "aneis-cebola",
    name: "Anéis de cebola",
    description: "Cebola empanada na cerveja, servida no papel, com molho barbecue defumado.",
    ingredients: ["Cebola", "Empanado de cerveja", "Barbecue defumado"],
    price: 24,
    model: "aneis-cebola.glb",
    size: "Porção com 6 anéis",
    group: "Acompanhamentos",
    credit: { author: "seirogan", license: "CC BY 4.0", source: "https://sketchfab.com/3d-models/onion-ring-scans-with-iphone12-pro-1-af41b96765e447789ba3ea04790f0e69" },
  },
  {
    id: "torta-morango",
    name: "Torta de chocolate com morango",
    description: "Massa de chocolate, creme de cacau e morangos frescos por cima. Inteira, para dividir com a mesa.",
    ingredients: ["Massa de chocolate", "Creme de cacau", "Morango", "Biscoito triturado"],
    price: 89,
    model: "torta-morango.glb",
    size: "24 cm de diâmetro, serve 8",
    group: "Sobremesas",
    credit: { author: "Kuutti Siitonen (Poly Haven)", license: "CC0", source: "https://polyhaven.com/a/strawberry_chocolate_cake" },
  },
  {
    id: "bolo-cenoura",
    name: "Bolo de cenoura com cream cheese",
    description: "Bolo de cenoura fofinho com cobertura de cream cheese e nozes. Fatia ou inteiro.",
    ingredients: ["Cenoura", "Cream cheese", "Nozes", "Canela"],
    price: 79,
    model: "bolo-cenoura.glb",
    size: "22 cm de diâmetro, serve 10",
    group: "Sobremesas",
    credit: { author: "Greg Zaal e James Ray Cock (Poly Haven)", license: "CC0", source: "https://polyhaven.com/a/carrot_cake" },
  },
];
