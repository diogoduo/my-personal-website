import { daysFromToday } from "../shared/format";
import { createStore, type Store } from "../shared/store";

// Sistema de ordem de serviço com duas versões: oficina mecânica e
// assistência técnica. Muda o que se conserta (veículo ou aparelho),
// o checklist de entrada e a tabela de serviços e peças.

export type OsStatus = "orcamento" | "aguardando" | "execucao" | "pronta" | "entregue" | "cancelada";

export const statusFlow: OsStatus[] = ["orcamento", "aguardando", "execucao", "pronta", "entregue"];

export const osStatus: Record<OsStatus, { label: string; tone: "gray" | "amber" | "blue" | "green" | "violet" | "red" }> = {
  orcamento: { label: "Em orçamento", tone: "gray" },
  aguardando: { label: "Aguardando aprovação", tone: "amber" },
  execucao: { label: "Em execução", tone: "blue" },
  pronta: { label: "Pronta para retirada", tone: "green" },
  entregue: { label: "Entregue", tone: "violet" },
  cancelada: { label: "Cancelada", tone: "red" },
};

export interface ItemField {
  key: string;
  label: string;
  placeholder?: string;
  options?: string[];
  /** aparece no resumo do cartão da OS */
  summary?: boolean;
}

export interface CatalogEntry {
  id: string;
  kind: "servico" | "peca";
  name: string;
  price: number;
}

export interface Config {
  tipo: string;
  brand: string;
  short: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  itemLabel: string;
  itemFields: ItemField[];
  checklist: string[];
  catalog: CatalogEntry[];
  technicians: string[];
  user: { name: string; role: string };
  readyMessage: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
}

export interface OsItem {
  id: string;
  kind: "servico" | "peca";
  description: string;
  qty: number;
  price: number;
  catalogId?: string;
}

export interface Order {
  id: string;
  number: number;
  clientId: string;
  createdAt: string;
  due: string;
  status: OsStatus;
  item: Record<string, string>;
  complaint: string;
  diagnosis: string;
  checklist: string[];
  items: OsItem[];
  discount: number;
  technician: string;
  history: { date: string; status: OsStatus; note?: string }[];
  payment?: string;
}

export interface StockItem {
  id: string;
  name: string;
  qty: number;
  min: number;
  price: number;
}

export interface OficinaState {
  clients: Client[];
  orders: Order[];
  stock: StockItem[];
}

export const configs: Record<string, Config> = {
  mecanica: {
    tipo: "mecanica",
    brand: "Torque Auto Center",
    short: "TA",
    accent: "#c2372b",
    accentStrong: "#99291f",
    accentSoft: "#fbeae8",
    itemLabel: "Veículo",
    itemFields: [
      { key: "modelo", label: "Marca e modelo", placeholder: "Ex.: Fiat Argo 1.3", summary: true },
      { key: "placa", label: "Placa", placeholder: "ABC1D23", summary: true },
      { key: "ano", label: "Ano", placeholder: "2021" },
      { key: "km", label: "Quilometragem", placeholder: "58.000" },
      { key: "combustivel", label: "Combustível na entrada", options: ["Reserva", "1/4", "1/2", "3/4", "Cheio"] },
    ],
    checklist: ["Estepe", "Macaco e chave de roda", "Triângulo", "Documento do veículo", "Multimídia funcionando", "Sem avarias na lataria"],
    catalog: [
      { id: "s-oleo", kind: "servico", name: "Troca de óleo e filtro", price: 120 },
      { id: "s-alinhamento", kind: "servico", name: "Alinhamento e balanceamento", price: 160 },
      { id: "s-freio", kind: "servico", name: "Revisão de freios", price: 180 },
      { id: "s-diagnostico", kind: "servico", name: "Diagnóstico com scanner", price: 150 },
      { id: "s-embreagem", kind: "servico", name: "Troca de embreagem", price: 650 },
      { id: "s-ar", kind: "servico", name: "Higienização do ar-condicionado", price: 140 },
      { id: "p-oleo", kind: "peca", name: "Óleo 5W30 sintético (litro)", price: 48 },
      { id: "p-filtro", kind: "peca", name: "Filtro de óleo", price: 45 },
      { id: "p-pastilha", kind: "peca", name: "Pastilha de freio dianteira", price: 189 },
      { id: "p-disco", kind: "peca", name: "Disco de freio (par)", price: 420 },
      { id: "p-correia", kind: "peca", name: "Kit correia dentada", price: 380 },
      { id: "p-bateria", kind: "peca", name: "Bateria 60 Ah", price: 590 },
    ],
    technicians: ["Josué", "Wellington", "Marcos"],
    user: { name: "Sérgio Lima", role: "Dono da oficina" },
    readyMessage: "seu carro está pronto para retirada",
  },
  assistencia: {
    tipo: "assistencia",
    brand: "Conecta Assistência Técnica",
    short: "CT",
    accent: "#1f5fd1",
    accentStrong: "#174aa6",
    accentSoft: "#e8effc",
    itemLabel: "Aparelho",
    itemFields: [
      { key: "tipo", label: "Tipo", options: ["Celular", "Notebook", "Tablet", "Videogame", "Smartwatch"] },
      { key: "modelo", label: "Marca e modelo", placeholder: "Ex.: Samsung Galaxy A54", summary: true },
      { key: "serie", label: "Nº de série ou IMEI", placeholder: "Últimos 6 dígitos" },
      { key: "senha", label: "Senha ou padrão", placeholder: "Se o cliente quiser deixar" },
      { key: "cor", label: "Cor", placeholder: "Preto", summary: true },
    ],
    checklist: ["Liga", "Tela trincada", "Com chip", "Com cartão de memória", "Com capinha", "Com carregador"],
    catalog: [
      { id: "s-tela", kind: "servico", name: "Troca de tela (mão de obra)", price: 120 },
      { id: "s-bateria", kind: "servico", name: "Troca de bateria (mão de obra)", price: 80 },
      { id: "s-conector", kind: "servico", name: "Troca de conector de carga", price: 150 },
      { id: "s-liquido", kind: "servico", name: "Limpeza após contato com líquido", price: 220 },
      { id: "s-backup", kind: "servico", name: "Formatação com backup", price: 120 },
      { id: "s-teclado", kind: "servico", name: "Troca de teclado de notebook", price: 140 },
      { id: "p-tela", kind: "peca", name: "Tela compatível (linha premium)", price: 480 },
      { id: "p-bateria", kind: "peca", name: "Bateria de celular", price: 140 },
      { id: "p-conector", kind: "peca", name: "Conector de carga USB-C", price: 60 },
      { id: "p-ssd", kind: "peca", name: "SSD 480 GB", price: 290 },
      { id: "p-teclado", kind: "peca", name: "Teclado de notebook", price: 180 },
      { id: "p-pasta", kind: "peca", name: "Pasta térmica", price: 25 },
    ],
    technicians: ["Aline", "Bruno"],
    user: { name: "Aline Nunes", role: "Técnica responsável" },
    readyMessage: "seu aparelho está pronto para retirada",
  },
};

export const subtotal = (items: OsItem[], kind?: OsItem["kind"]) =>
  items.filter((i) => !kind || i.kind === kind).reduce((sum, i) => sum + i.qty * i.price, 0);

export const orderTotal = (order: Pick<Order, "items" | "discount">) => Math.max(0, subtotal(order.items) - order.discount);

/** Resumo do veículo ou aparelho: "Fiat Argo 1.3, ABC1D23" */
export const itemSummary = (config: Config, order: Pick<Order, "item">) =>
  config.itemFields.filter((f) => f.summary && order.item[f.key]).map((f) => order.item[f.key]).join(", ");

/** Muda a situação e registra no histórico */
export const withStatus = (order: Order, status: OsStatus, note?: string): Order => ({
  ...order,
  status,
  history: [...order.history, { date: daysFromToday(0), status, note }],
});

/** Ao aprovar, as peças com código do estoque saem do estoque */
export const consumeStock = (stock: StockItem[], items: OsItem[]) =>
  stock.map((s) => {
    const used = items.filter((i) => i.kind === "peca" && i.catalogId === s.id).reduce((sum, i) => sum + i.qty, 0);
    return used ? { ...s, qty: Math.max(0, s.qty - used) } : s;
  });

// ---------------------------------------------------------------

function seedFor(config: Config): OficinaState {
  const mech = config.tipo === "mecanica";
  const clients: Client[] = (mech
    ? ["André Castilho", "Priscila Moura", "José Antônio Reis", "Vanessa Brito", "Rogério Tavares", "Cláudia Pacheco", "Diego Freitas", "Simone Araújo", "Leandro Viana"]
    : ["Gabriela Torres", "Henrique Dias", "Larissa Campos", "Otávio Ramos", "Renata Figueira", "Caio Mendonça", "Yasmin Barros", "Paulo Sérgio Neves", "Camila Siqueira"]
  ).map((name, i) => ({ id: `cl${i + 1}`, name, phone: `(11) 90000-${String(5100 + i * 11).padStart(4, "0")}` }));

  const cat = (id: string, qty = 1): OsItem => {
    const entry = config.catalog.find((c) => c.id === id)!;
    return { id: `${id}-${qty}`, kind: entry.kind, description: entry.name, qty, price: entry.price, catalogId: entry.id };
  };

  const items = mech
    ? [
        { modelo: "Fiat Argo 1.3", placa: "FTA3B21", ano: "2021", km: "58.000", combustivel: "1/2" },
        { modelo: "VW Gol 1.0", placa: "EZK8C45", ano: "2018", km: "112.400", combustivel: "1/4" },
        { modelo: "Honda Civic 2.0", placa: "GHR1A09", ano: "2020", km: "71.900", combustivel: "3/4" },
        { modelo: "Chevrolet Onix 1.0 Turbo", placa: "HPL5D33", ano: "2022", km: "34.200", combustivel: "Reserva" },
        { modelo: "Toyota Corolla 2.0", placa: "FKD9E12", ano: "2019", km: "96.000", combustivel: "1/2" },
        { modelo: "Hyundai HB20 1.0", placa: "GTB4F78", ano: "2021", km: "49.300", combustivel: "Cheio" },
        { modelo: "Renault Kwid 1.0", placa: "HAA2G56", ano: "2023", km: "21.800", combustivel: "1/4" },
        { modelo: "Jeep Renegade 1.8", placa: "FPX7H90", ano: "2018", km: "88.700", combustivel: "1/2" },
        { modelo: "Ford Ka 1.5", placa: "DZR6J14", ano: "2017", km: "130.100", combustivel: "1/4" },
      ]
    : [
        { tipo: "Celular", modelo: "Samsung Galaxy A54", serie: "381-922", senha: "Padrão em L", cor: "Preto" },
        { tipo: "Notebook", modelo: "Dell Inspiron 15", serie: "7XK2Q1", senha: "", cor: "Prata" },
        { tipo: "Celular", modelo: "iPhone 12", serie: "550-118", senha: "Cliente vai informar", cor: "Azul" },
        { tipo: "Celular", modelo: "Motorola Moto G84", serie: "902-447", senha: "", cor: "Verde" },
        { tipo: "Videogame", modelo: "PlayStation 5", serie: "CF-1215", senha: "", cor: "Branco" },
        { tipo: "Notebook", modelo: "Lenovo IdeaPad 3", serie: "PF3ZL8", senha: "1234", cor: "Cinza" },
        { tipo: "Tablet", modelo: "Samsung Galaxy Tab A9", serie: "R52W-0911", senha: "", cor: "Grafite" },
        { tipo: "Celular", modelo: "Xiaomi Redmi Note 13", serie: "718-305", senha: "", cor: "Preto" },
        { tipo: "Smartwatch", modelo: "Apple Watch SE", serie: "GY4-221", senha: "", cor: "Meia-noite" },
      ];

  const plans: [OsStatus, number, string, string, OsItem[]][] = mech
    ? [
        ["orcamento", 0, "Barulho ao frear e pedal baixo", "", []],
        ["aguardando", -1, "Revisão dos 60 mil km", "Óleo vencido, pastilhas com 20% e correia no limite.", [cat("s-oleo"), cat("p-oleo", 4), cat("p-filtro"), cat("s-freio"), cat("p-pastilha"), cat("p-correia")]],
        ["aguardando", -2, "Ar-condicionado com cheiro ruim", "Filtro de cabine saturado.", [cat("s-ar")]],
        ["execucao", -3, "Luz da injeção acesa", "Sensor de oxigênio com defeito, código P0135.", [cat("s-diagnostico")]],
        ["execucao", -2, "Carro puxando para a direita", "Desalinhamento e pneu dianteiro gasto por dentro.", [cat("s-alinhamento")]],
        ["pronta", -4, "Troca de óleo", "Feito conforme o manual.", [cat("s-oleo"), cat("p-oleo", 4), cat("p-filtro")]],
        ["pronta", -5, "Embreagem patinando", "Disco e platô no fim da vida útil.", [cat("s-embreagem")]],
        ["entregue", -9, "Bateria descarregando", "Bateria com 4 anos, sem carga.", [cat("p-bateria")]],
        ["entregue", -15, "Revisão de freios", "Discos e pastilhas trocados.", [cat("s-freio"), cat("p-disco"), cat("p-pastilha")]],
      ]
    : [
        ["orcamento", 0, "Tela trincada depois de uma queda, touch falhando", "", []],
        ["aguardando", -1, "Não carrega, só com o cabo em uma posição", "Conector de carga oxidado.", [cat("s-conector"), cat("p-conector")]],
        ["aguardando", -2, "Bateria descarrega antes do meio-dia", "Bateria com 71% de saúde.", [cat("s-bateria"), cat("p-bateria")]],
        ["execucao", -3, "Notebook lento e esquentando", "HD antigo e pasta térmica seca.", [cat("p-ssd"), cat("p-pasta"), cat("s-backup")]],
        ["execucao", -2, "Caiu na piscina", "Oxidação na placa, em limpeza.", [cat("s-liquido")]],
        ["pronta", -4, "Tela quebrada", "Tela trocada e testada.", [cat("s-tela"), cat("p-tela")]],
        ["pronta", -5, "Teclado com teclas falhando", "Teclado trocado.", [cat("s-teclado"), cat("p-teclado")]],
        ["entregue", -9, "Formatar e salvar as fotos", "Backup de 38 GB feito.", [cat("s-backup")]],
        ["entregue", -15, "Não liga", "Bateria estufada, trocada.", [cat("s-bateria"), cat("p-bateria")]],
      ];

  const orders: Order[] = plans.map(([status, day, complaint, diagnosis, list], i) => {
    const createdAt = daysFromToday(day - 1);
    const history: Order["history"] = [{ date: createdAt, status: "orcamento" }];
    for (const step of statusFlow.slice(1, statusFlow.indexOf(status) + 1)) history.push({ date: daysFromToday(Math.min(0, day + statusFlow.indexOf(step) - 1)), status: step });
    return {
      id: `os${i + 1}`,
      number: 1031 + i,
      clientId: `cl${i + 1}`,
      createdAt,
      due: daysFromToday(day + 3),
      status,
      item: items[i],
      complaint,
      diagnosis,
      checklist: config.checklist.filter((_, k) => (k + i) % 3 !== 0),
      items: list,
      discount: i === 1 ? 50 : 0,
      technician: config.technicians[i % config.technicians.length],
      history,
      payment: status === "entregue" ? (i % 2 ? "Pix" : "Cartão de crédito") : undefined,
    };
  });

  const stock: StockItem[] = config.catalog
    .filter((c) => c.kind === "peca")
    .map((c, i) => ({ id: c.id, name: c.name, qty: [14, 3, 6, 2, 1, 8][i % 6], min: [10, 4, 4, 2, 2, 3][i % 6], price: c.price }));

  return { clients, orders, stock };
}

const stores: Record<string, Store<OficinaState>> = {};
export const storeFor = (tipo: string) =>
  (stores[tipo] ??= createStore<OficinaState>(`oficina-${tipo}`, 1, () => seedFor(configs[tipo])));
