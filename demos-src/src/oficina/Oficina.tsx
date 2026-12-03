import { useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router";
import { Check, ClipboardList, LayoutDashboard, MessageCircle, Minus, Package, Plus, Printer, Trash2, Users, Wrench } from "lucide-react";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { dateFull, dateShort, daysFromToday, matches, money, plural, todayIso } from "../shared/format";
import { useTitle } from "../shared/hooks";
import { newId, useStore } from "../shared/store";
import { lines } from "../shared/whatsapp";
import Shell from "../sistema/Shell";
import { defaultTheme, themeStyle } from "../sistema/theme";
import RaceShell from "./RaceShell";
import { PitWall, RaceOrderCard } from "./PitWall";
import { Badge, Button, Card, EmptyState, Field, PageHeader, SearchInput, Stat, TableWrap, buttonClass, cx, inputClass, tdClass, thClass, toast } from "../sistema/ui";
import {
  configs,
  consumeStock,
  itemSummary,
  orderTotal,
  osStatus,
  statusFlow,
  storeFor,
  subtotal,
  withStatus,
  type Config,
  type Order,
  type OsItem,
  type OsStatus,
} from "./data";

export function useOficina() {
  const { tipo = "mecanica" } = useParams();
  const config = configs[tipo] ?? configs.mecanica;
  const store = storeFor(config.tipo);
  const state = useStore(store);
  const base = `/oficina/${config.tipo}`;
  const clientOf = (id: string) => state.clients.find((c) => c.id === id);
  const updateOrder = (order: Order) => store.set((s) => ({ ...s, orders: s.orders.map((o) => (o.id === order.id ? order : o)) }));
  return { config, store, state, base, clientOf, updateOrder };
}

// O modal é sempre claro (fundo branco), então usa o tema claro nas cores da oficina
const modalStyleFor = (config: Config) => themeStyle(defaultTheme(config.accent, config.accentStrong, config.accentSoft));

export function OrderCard({ order }: { order: Order }) {
  const { config, base, clientOf } = useOficina();
  if (config.tipo === "mecanica") return <RaceOrderCard order={order} base={base} client={clientOf(order.clientId)?.name} />;
  const late = order.due < todayIso() && order.status !== "pronta";
  return (
    <Link to={`${base}/os/${order.id}`} className="block rounded-lg border border-(--line) bg-(--card) p-3.5 shadow-sm hover:border-(--accent)">
      <div className="flex items-center justify-between gap-2">
        <span className="tabular text-sm font-bold">OS {order.number}</span>
        <span className={cx("text-xs", late ? "font-semibold text-red-700" : "text-(--muted)")}>{late ? "Atrasada" : `Até ${dateShort(order.due)}`}</span>
      </div>
      <p className="mt-1 font-semibold">{clientOf(order.clientId)?.name}</p>
      <p className="truncate text-sm text-(--muted)">{itemSummary(config, order)}</p>
      <p className="mt-2 line-clamp-2 text-sm">{order.complaint}</p>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-(--muted)">{order.technician}</span>
        <span className="tabular font-semibold">{order.items.length ? money(orderTotal(order)) : "Sem orçamento"}</span>
      </div>
    </Link>
  );
}

function Painel() {
  const { config, state, base } = useOficina();
  useTitle(`Painel | ${config.brand}`);
  if (config.tipo === "mecanica") return <PitWall state={state} base={base} />;
  const open = state.orders.filter((o) => !["entregue", "cancelada"].includes(o.status));
  const delivered = state.orders.filter((o) => o.status === "entregue" && o.history.at(-1)!.date >= daysFromToday(-30));
  const revenue = delivered.reduce((s, o) => s + orderTotal(o), 0);
  const low = state.stock.filter((s) => s.qty <= s.min);
  const columns: OsStatus[] = ["orcamento", "aguardando", "execucao", "pronta"];

  return (
    <>
      <PageHeader title="Ordens de serviço" subtitle={`${plural(open.length, "OS aberta", "OS abertas")} agora.`} actions={<Link to={`${base}/os/nova`} className={buttonClass()}><Plus className="size-4" aria-hidden="true" />Nova OS</Link>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Abertas" value={open.length} />
        <Stat label="Prontas para retirada" value={state.orders.filter((o) => o.status === "pronta").length} tone="ok" hint="Avise o cliente" />
        <Stat label="Faturado em 30 dias" value={money(revenue)} hint={plural(delivered.length, "OS entregue", "OS entregues")} />
        <Stat label="Peças com estoque baixo" value={low.length} tone={low.length ? "warn" : undefined} hint={low.length ? low.map((l) => l.name.split(" ")[0]).slice(0, 2).join(", ") : "Tudo certo"} />
      </div>

      <div className="mt-6 -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="grid min-w-[60rem] grid-cols-4 gap-4">
          {columns.map((status) => {
            const list = state.orders.filter((o) => o.status === status).sort((a, b) => a.due.localeCompare(b.due));
            return (
              <section key={status} aria-labelledby={`col-${status}`} className="rounded-xl bg-(--line)/45 p-3">
                <h2 id={`col-${status}`} className="mb-3 flex items-center justify-between px-1 text-sm font-semibold">
                  {osStatus[status].label}
                  <span className="tabular rounded-full bg-(--card) px-2 py-0.5 text-xs">{list.length}</span>
                </h2>
                <div className="space-y-3">
                  {list.map((o) => <OrderCard key={o.id} order={o} />)}
                  {!list.length && <p className="px-1 py-6 text-center text-sm text-(--muted)">Nenhuma OS aqui.</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Ordens() {
  const { config, state, base, clientOf } = useOficina();
  useTitle(`Ordens | ${config.brand}`);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OsStatus | "todas">("todas");
  const list = state.orders
    .filter((o) => status === "todas" || o.status === status)
    .filter((o) => matches(query, String(o.number), clientOf(o.clientId)?.name, itemSummary(config, o), o.complaint))
    .sort((a, b) => b.number - a.number);

  return (
    <>
      <PageHeader title="Todas as OS" actions={<Link to={`${base}/os/nova`} className={buttonClass()}><Plus className="size-4" aria-hidden="true" />Nova OS</Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder={`Número, cliente ou ${config.itemLabel.toLowerCase()}`} label="Buscar OS" />
        <select value={status} onChange={(e) => setStatus(e.target.value as OsStatus | "todas")} className="rounded-lg border border-(--line) bg-(--card) px-3 py-2.5" aria-label="Filtrar por situação">
          <option value="todas">Todas as situações</option>
          {Object.entries(osStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <Card bodyClass="p-0">
        {list.length ? (
          <TableWrap>
            <table className="w-full min-w-[46rem] text-[15px]">
              <thead><tr><th className={thClass}>OS</th><th className={thClass}>Cliente</th><th className={thClass}>{config.itemLabel}</th><th className={thClass}>Situação</th><th className={`${thClass} text-right`}>Total</th></tr></thead>
              <tbody>
                {list.map((o) => (
                  <tr key={o.id} className="cursor-pointer hover:bg-(--bg)" onClick={() => navigate(`${base}/os/${o.id}`)}>
                    <td className={`${tdClass} tabular font-bold`}><Link to={`${base}/os/${o.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">{o.number}</Link><span className="block text-xs font-normal text-(--muted)">{dateShort(o.createdAt)}</span></td>
                    <td className={tdClass}>{clientOf(o.clientId)?.name}</td>
                    <td className={tdClass}>{itemSummary(config, o)}</td>
                    <td className={tdClass}><Badge tone={osStatus[o.status].tone}>{osStatus[o.status].label}</Badge></td>
                    <td className={`${tdClass} tabular text-right font-semibold`}>{o.items.length ? money(orderTotal(o)) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        ) : <div className="p-5"><EmptyState title="Nenhuma OS encontrada" /></div>}
      </Card>
    </>
  );
}

function NovaOS() {
  const { config, store, state, base } = useOficina();
  useTitle(`Nova OS | ${config.brand}`);
  const navigate = useNavigate();
  const [clientMode, setClientMode] = useState<"existente" | "novo">("existente");
  const [clientId, setClientId] = useState("");
  const [newClient, setNewClient] = useState({ name: "", phone: "" });
  const [item, setItem] = useState<Record<string, string>>(Object.fromEntries(config.itemFields.map((f) => [f.key, f.options?.[0] ?? ""])));
  const [complaint, setComplaint] = useState("");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [due, setDue] = useState(daysFromToday(3));
  const [technician, setTechnician] = useState(config.technicians[0]);
  const [tried, setTried] = useState(false);

  const mainField = config.itemFields.find((f) => f.summary)!;
  const errors = {
    client: clientMode === "existente" ? (!clientId ? "Escolha o cliente." : "") : !newClient.name.trim() || newClient.phone.replace(/\D/g, "").length < 10 ? "Nome e celular com DDD." : "",
    item: !item[mainField.key]?.trim() ? `Informe ${mainField.label.toLowerCase()}.` : "",
    complaint: complaint.trim().length < 5 ? "Descreva o problema que o cliente relatou." : "",
  };

  const save = () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const id = newId("os");
    const cid = clientMode === "existente" ? clientId : newId("cl");
    const number = Math.max(...state.orders.map((o) => o.number)) + 1;
    const order: Order = {
      id, number, clientId: cid, createdAt: todayIso(), due, status: "orcamento", item, complaint: complaint.trim(), diagnosis: "",
      checklist, items: [], discount: 0, technician, history: [{ date: todayIso(), status: "orcamento", note: "OS aberta" }],
    };
    store.set((s) => ({
      ...s,
      clients: clientMode === "novo" ? [...s.clients, { id: cid, name: newClient.name.trim(), phone: newClient.phone }] : s.clients,
      orders: [...s.orders, order],
    }));
    toast(`OS ${number} aberta`);
    navigate(`${base}/os/${id}`);
  };

  return (
    <>
      <PageHeader title="Nova ordem de serviço" subtitle="Preencha na entrada, com o cliente no balcão." />
      <div className="grid gap-5 *:min-w-0 xl:grid-cols-2">
        <Card title="Cliente">
          <div className="flex gap-1" role="group" aria-label="Cliente">
            {(["existente", "novo"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={clientMode === m} onClick={() => setClientMode(m)} className="rounded-lg border border-(--line) px-3 py-1.5 text-sm aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white">
                {m === "existente" ? "Já é cliente" : "Cliente novo"}
              </button>
            ))}
          </div>
          {clientMode === "existente" ? (
            <Field label="Cliente" className="mt-4" error={tried && errors.client}>
              <select value={clientId} onChange={(e) => setClientId(e.target.value)} className={inputClass} aria-invalid={(tried && !!errors.client) || undefined}>
                <option value="">Selecione</option>
                {[...state.clients].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Nome" error={tried && errors.client}><input value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })} className={inputClass} /></Field>
              <Field label="Celular"><input inputMode="tel" placeholder="(11) 90000-0000" value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })} className={inputClass} /></Field>
            </div>
          )}
        </Card>

        <Card title={config.itemLabel}>
          <div className="grid gap-3 sm:grid-cols-2">
            {config.itemFields.map((f) => (
              <Field key={f.key} label={f.label} error={tried && f.key === mainField.key && errors.item}>
                {f.options ? (
                  <select value={item[f.key]} onChange={(e) => setItem({ ...item, [f.key]: e.target.value })} className={inputClass}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                ) : (
                  <input value={item[f.key]} placeholder={f.placeholder} onChange={(e) => setItem({ ...item, [f.key]: f.key === "placa" ? e.target.value.toUpperCase().slice(0, 7) : e.target.value })} className={inputClass} />
                )}
              </Field>
            ))}
          </div>
        </Card>

        <Card title="Problema relatado">
          <Field label="O que o cliente disse" error={tried && errors.complaint}>
            <textarea rows={3} value={complaint} onChange={(e) => setComplaint(e.target.value)} className={`${inputClass} resize-none`} placeholder={config.tipo === "mecanica" ? "Ex.: barulho na suspensão dianteira em lombadas" : "Ex.: tela piscando e não carrega"} />
          </Field>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Previsão de entrega"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inputClass} /></Field>
            <Field label="Técnico"><select value={technician} onChange={(e) => setTechnician(e.target.value)} className={inputClass}>{config.technicians.map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
        </Card>

        <Card title="Checklist de entrada">
          <div className="grid gap-2 sm:grid-cols-2">
            {config.checklist.map((c) => (
              <label key={c} className="flex cursor-pointer items-center gap-3 rounded-lg border border-(--line) px-3 py-2.5 has-[:checked]:border-(--accent) has-[:checked]:bg-(--accent-soft)">
                <input type="checkbox" checked={checklist.includes(c)} onChange={() => setChecklist((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))} className="size-4 accent-(--accent)" />
                {c}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-(--muted)">O checklist sai impresso na OS para o cliente conferir e assinar.</p>
        </Card>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Link to={base} className={buttonClass("secondary")}>Cancelar</Link>
        <Button onClick={save}>Abrir OS</Button>
      </div>
    </>
  );
}

// ---------------------------------------------------------------

function AddItem({ config, onAdd }: { config: Config; onAdd: (item: OsItem) => void }) {
  const [catalogId, setCatalogId] = useState("");
  const [custom, setCustom] = useState({ description: "", price: "" });
  const [mode, setMode] = useState<"tabela" | "outro">("tabela");

  return (
    <div className="mt-4 rounded-lg bg-(--bg) p-3">
      <div className="mb-2 flex gap-1" role="group" aria-label="Como adicionar">
        {(["tabela", "outro"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className="rounded-md px-3 py-1 text-sm font-medium text-(--muted) aria-pressed:bg-(--card) aria-pressed:text-(--ink) aria-pressed:shadow-sm">
            {m === "tabela" ? "Da tabela" : "Outro item"}
          </button>
        ))}
      </div>
      {mode === "tabela" ? (
        <div className="flex flex-wrap gap-2">
          <select value={catalogId} onChange={(e) => setCatalogId(e.target.value)} aria-label="Serviço ou peça da tabela" className="min-w-0 flex-1 rounded-lg border border-(--line) bg-(--card) px-3 py-2">
            <option value="">Escolha um serviço ou peça</option>
            <optgroup label="Serviços">{config.catalog.filter((c) => c.kind === "servico").map((c) => <option key={c.id} value={c.id}>{c.name} ({money(c.price)})</option>)}</optgroup>
            <optgroup label="Peças">{config.catalog.filter((c) => c.kind === "peca").map((c) => <option key={c.id} value={c.id}>{c.name} ({money(c.price)})</option>)}</optgroup>
          </select>
          <Button size="sm" disabled={!catalogId} onClick={() => {
            const c = config.catalog.find((x) => x.id === catalogId)!;
            onAdd({ id: newId("it"), kind: c.kind, description: c.name, qty: 1, price: c.price, catalogId: c.id });
            setCatalogId("");
          }}>Adicionar</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <input value={custom.description} onChange={(e) => setCustom({ ...custom, description: e.target.value })} placeholder="Descrição" aria-label="Descrição" className="min-w-0 flex-1 rounded-lg border border-(--line) bg-(--card) px-3 py-2" />
          <input inputMode="decimal" value={custom.price} onChange={(e) => setCustom({ ...custom, price: e.target.value })} placeholder="Valor" aria-label="Valor" className="w-28 rounded-lg border border-(--line) bg-(--card) px-3 py-2" />
          <Button size="sm" disabled={!custom.description.trim() || !Number(custom.price.replace(",", "."))} onClick={() => {
            onAdd({ id: newId("it"), kind: "servico", description: custom.description.trim(), qty: 1, price: Number(custom.price.replace(",", ".")) });
            setCustom({ description: "", price: "" });
          }}>Adicionar</Button>
        </div>
      )}
    </div>
  );
}

function Detalhe() {
  const { id = "" } = useParams();
  const { config, store, state, base, clientOf, updateOrder } = useOficina();
  const order = state.orders.find((o) => o.id === id);
  const [message, setMessage] = useState<{ title: string; text: string } | null>(null);
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState("Pix");
  useTitle(order ? `OS ${order.number} | ${config.brand}` : config.brand);

  if (!order) return <EmptyState title="OS não encontrada" action={<Link to={base} className={buttonClass()}>Voltar ao painel</Link>} />;

  const client = clientOf(order.clientId)!;
  const editable = order.status === "orcamento" || order.status === "execucao" || order.status === "aguardando";
  const total = orderTotal(order);
  const stepIndex = statusFlow.indexOf(order.status);
  const setItems = (items: OsItem[]) => updateOrder({ ...order, items });

  const budgetText = lines(
    `Olá, ${client.name.split(" ")[0]}! Aqui é da ${config.brand}.`,
    `Segue o orçamento da OS ${order.number} (${itemSummary(config, order)}):`,
    "",
    ...order.items.map((i) => `• ${i.description}${i.qty > 1 ? ` (${i.qty}x)` : ""}: ${money(i.qty * i.price)}`),
    order.discount ? `Desconto: ${money(order.discount)}` : null,
    `*Total: ${money(total)}*`,
    "",
    "Posso seguir com o serviço? É só responder SIM.",
  );

  const actions: Partial<Record<OsStatus, React.ReactNode>> = {
    orcamento: (
      <Button disabled={!order.items.length} onClick={() => { updateOrder(withStatus(order, "aguardando", "Orçamento enviado ao cliente")); setMessage({ title: "Orçamento para o cliente", text: budgetText }); }}>
        <MessageCircle className="size-4" aria-hidden="true" />Enviar orçamento
      </Button>
    ),
    aguardando: (
      <>
        <Button variant="danger" onClick={() => { updateOrder(withStatus(order, "cancelada", "Cliente não aprovou")); toast(`OS ${order.number} cancelada`); }}>Cliente recusou</Button>
        <Button onClick={() => {
          store.set((s) => ({ ...s, stock: consumeStock(s.stock, order.items), orders: s.orders.map((o) => (o.id === order.id ? withStatus(order, "execucao", "Cliente aprovou o orçamento") : o)) }));
          toast("Aprovado. Peças baixadas do estoque");
        }}><Check className="size-4" aria-hidden="true" />Cliente aprovou</Button>
      </>
    ),
    execucao: (
      <Button onClick={() => {
        updateOrder(withStatus(order, "pronta"));
        setMessage({ title: "Avisar o cliente", text: lines(`Olá, ${client.name.split(" ")[0]}! Boa notícia: ${config.readyMessage} (OS ${order.number}).`, `Total: ${money(total)}. Atendemos de segunda a sábado.`) });
      }}><Check className="size-4" aria-hidden="true" />Marcar como pronta</Button>
    ),
    pronta: <Button onClick={() => setPaying(true)}>Entregar e receber</Button>,
  };

  return (
    <>
      <div className="print:hidden">
        <Link to={base} className="text-sm font-semibold text-(--accent-strong) hover:underline">Ordens de serviço</Link>
      </div>
      <div className="mt-2 mb-5 flex flex-wrap items-center gap-3">
        <h1 className="tabular mr-auto text-2xl font-bold tracking-tight">OS {order.number} <span className="ml-2 align-middle"><Badge tone={osStatus[order.status].tone}>{osStatus[order.status].label}</Badge></span></h1>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="secondary" onClick={() => window.print()}><Printer className="size-4" aria-hidden="true" />Imprimir</Button>
          {actions[order.status]}
        </div>
      </div>

      {order.status !== "cancelada" && (
        <ol className="mb-6 grid grid-cols-5 gap-1 print:hidden" aria-label="Andamento da OS">
          {statusFlow.map((s, i) => (
            <li key={s} className="text-center">
              <span className={cx("block h-1.5 rounded-full", i <= stepIndex ? "bg-(--accent)" : "bg-(--line)")} />
              <span className={cx("mt-1.5 block text-xs", i === stepIndex ? "font-semibold" : "text-(--muted)")} aria-current={i === stepIndex ? "step" : undefined}>{osStatus[s].label}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-5 *:min-w-0 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card title="Serviços e peças">
            {order.items.length ? (
              <TableWrap>
                <table className="w-full min-w-[34rem] text-[15px]">
                  <thead><tr><th className={thClass}>Item</th><th className={thClass}>Qtd.</th><th className={`${thClass} text-right`}>Valor</th><th className={`${thClass} text-right`}>Total</th>{editable && <th className={`${thClass} print:hidden`}><span className="sr-only">Tirar</span></th>}</tr></thead>
                  <tbody>
                    {order.items.map((i) => (
                      <tr key={i.id}>
                        <td className={tdClass}>{i.description}<span className="block text-xs text-(--muted)">{i.kind === "servico" ? "Serviço" : "Peça"}</span></td>
                        <td className={tdClass}>
                          {editable ? (
                            <span className="inline-flex items-center rounded-md border border-(--line) print:border-0">
                              <button type="button" className="grid size-7 place-items-center print:hidden" aria-label={`Diminuir ${i.description}`} onClick={() => setItems(order.items.map((x) => (x.id === i.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))}><Minus className="size-3.5" aria-hidden="true" /></button>
                              <span className="tabular w-6 text-center">{i.qty}</span>
                              <button type="button" className="grid size-7 place-items-center print:hidden" aria-label={`Aumentar ${i.description}`} onClick={() => setItems(order.items.map((x) => (x.id === i.id ? { ...x, qty: x.qty + 1 } : x)))}><Plus className="size-3.5" aria-hidden="true" /></button>
                            </span>
                          ) : <span className="tabular">{i.qty}</span>}
                        </td>
                        <td className={`${tdClass} tabular text-right`}>{money(i.price)}</td>
                        <td className={`${tdClass} tabular text-right font-semibold`}>{money(i.qty * i.price)}</td>
                        {editable && <td className={`${tdClass} print:hidden`}><button type="button" onClick={() => setItems(order.items.filter((x) => x.id !== i.id))} className="grid size-8 place-items-center rounded-md hover:bg-(--bg)" aria-label={`Tirar ${i.description}`}><Trash2 className="size-4" aria-hidden="true" /></button></td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            ) : <p className="text-(--muted)">Nenhum item ainda. Adicione os serviços e peças do orçamento.</p>}

            {editable && <div className="print:hidden"><AddItem config={config} onAdd={(item) => setItems([...order.items, item])} /></div>}

            <dl className="tabular mt-4 ml-auto max-w-xs space-y-1 text-[15px]">
              <div className="flex justify-between"><dt className="text-(--muted)">Serviços</dt><dd>{money(subtotal(order.items, "servico"))}</dd></div>
              <div className="flex justify-between"><dt className="text-(--muted)">Peças</dt><dd>{money(subtotal(order.items, "peca"))}</dd></div>
              <div className="flex items-center justify-between">
                <dt className="text-(--muted)">Desconto</dt>
                <dd>{editable ? <input inputMode="decimal" aria-label="Desconto em reais" value={order.discount || ""} placeholder="0" onChange={(e) => updateOrder({ ...order, discount: Number(e.target.value.replace(",", ".")) || 0 })} className="w-24 rounded-md border border-(--line) px-2 py-1 text-right print:border-0" /> : money(order.discount)}</dd>
              </div>
              <div className="flex justify-between border-t border-(--line) pt-2 text-lg font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
          </Card>

          <Card title="Diagnóstico do técnico">
            {editable ? (
              <textarea rows={3} value={order.diagnosis} onChange={(e) => updateOrder({ ...order, diagnosis: e.target.value })} aria-label="Diagnóstico" placeholder="O que o técnico encontrou" className={`${inputClass} mt-0 resize-y`} />
            ) : <p>{order.diagnosis || "—"}</p>}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Cliente">
            <p className="font-semibold">{client.name}</p>
            <p className="text-(--muted)">{client.phone}</p>
            <Button size="sm" variant="secondary" className="mt-3 print:hidden" onClick={() => setMessage({ title: "Mensagem para o cliente", text: `Olá, ${client.name.split(" ")[0]}! Aqui é da ${config.brand}, sobre a OS ${order.number}.` })}>
              <MessageCircle className="size-4" aria-hidden="true" />WhatsApp
            </Button>
          </Card>
          <Card title={config.itemLabel}>
            <dl className="grid grid-cols-2 gap-3 text-[15px]">
              {config.itemFields.filter((f) => order.item[f.key]).map((f) => (
                <div key={f.key}><dt className="text-sm text-(--muted)">{f.label}</dt><dd className="font-medium">{order.item[f.key]}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-(--muted)">Problema relatado</p>
            <p>{order.complaint}</p>
          </Card>
          <Card title="Checklist de entrada">
            <ul className="grid grid-cols-2 gap-1.5 text-sm">
              {config.checklist.map((c) => (
                <li key={c} className={cx("flex items-center gap-2", !order.checklist.includes(c) && "text-(--muted)")}>
                  <span className={cx("grid size-4 place-items-center rounded border", order.checklist.includes(c) ? "border-(--accent) bg-(--accent) text-white" : "border-(--line)")} aria-hidden="true">{order.checklist.includes(c) && <Check className="size-3" />}</span>
                  {c}<span className="sr-only">{order.checklist.includes(c) ? ": sim" : ": não"}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Histórico">
            <ol className="space-y-3 text-sm">
              {[...order.history].reverse().map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="tabular w-12 shrink-0 text-(--muted)">{dateShort(h.date)}</span>
                  <span><strong>{osStatus[h.status].label}</strong>{h.note ? <span className="block text-(--muted)">{h.note}</span> : null}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-(--muted)">Técnico: {order.technician}. Previsão: {dateFull(order.due)}.{order.payment ? ` Pago com ${order.payment}.` : ""}</p>
          </Card>
        </div>
      </div>

      {paying && (
        <Modal open onClose={() => setPaying(false)} title={`Entregar a OS ${order.number}`} style={modalStyleFor(config)}
          footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setPaying(false)}>Cancelar</Button>
            <Button onClick={() => { updateOrder({ ...withStatus(order, "entregue", `Pago com ${payment}`), payment }); toast(`OS ${order.number} entregue`); setPaying(false); }}>Confirmar entrega</Button></div>}>
          <p className="tabular text-3xl font-bold">{money(total)}</p>
          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Forma de pagamento</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {["Pix", "Dinheiro", "Cartão de débito", "Cartão de crédito"].map((p) => (
                <label key={p} className="cursor-pointer rounded-lg border border-(--line) px-3 py-2.5 text-center has-[:checked]:border-(--accent) has-[:checked]:bg-(--accent) has-[:checked]:text-white has-[:focus-visible]:outline-2">
                  <input type="radio" name="pagamento" className="sr-only" checked={payment === p} onChange={() => setPayment(p)} />{p}
                </label>
              ))}
            </div>
          </fieldset>
        </Modal>
      )}
      {message && <WhatsAppPreview open business={client.name} message={message.text} title={message.title} onClose={() => setMessage(null)} />}
    </>
  );
}

// ---------------------------------------------------------------

function Clientes() {
  const { config, state, base } = useOficina();
  useTitle(`Clientes | ${config.brand}`);
  const [query, setQuery] = useState("");
  const list = state.clients.filter((c) => matches(query, c.name, c.phone)).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHeader title="Clientes" subtitle={plural(state.clients.length, "cliente", "clientes")} />
      <div className="mb-4"><SearchInput value={query} onChange={setQuery} placeholder="Nome ou telefone" label="Buscar cliente" /></div>
      <Card bodyClass="p-0">
        <TableWrap>
          <table className="w-full min-w-[36rem] text-[15px]">
            <thead><tr><th className={thClass}>Cliente</th><th className={thClass}>Celular</th><th className={thClass}>OS</th><th className={`${thClass} text-right`}>Já gastou</th></tr></thead>
            <tbody>
              {list.map((c) => {
                const orders = state.orders.filter((o) => o.clientId === c.id);
                const last = orders.sort((a, b) => b.number - a.number)[0];
                return (
                  <tr key={c.id}>
                    <td className={`${tdClass} font-semibold`}>{c.name}</td>
                    <td className={`${tdClass} tabular`}>{c.phone}</td>
                    <td className={tdClass}>{last ? <Link to={`${base}/os/${last.id}`} className="hover:underline">{plural(orders.length, "OS", "OS")}, última {last.number}</Link> : "—"}</td>
                    <td className={`${tdClass} tabular text-right`}>{money(orders.filter((o) => o.status === "entregue").reduce((s, o) => s + orderTotal(o), 0))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      </Card>
    </>
  );
}

function Estoque() {
  const { config, store, state } = useOficina();
  useTitle(`Estoque | ${config.brand}`);
  const change = (id: string, delta: number) => store.set((s) => ({ ...s, stock: s.stock.map((x) => (x.id === id ? { ...x, qty: Math.max(0, x.qty + delta) } : x)) }));
  return (
    <>
      <PageHeader title="Estoque de peças" subtitle="A peça sai do estoque quando o cliente aprova o orçamento." />
      <Card bodyClass="p-0">
        <TableWrap>
          <table className="w-full min-w-[36rem] text-[15px]">
            <thead><tr><th className={thClass}>Peça</th><th className={thClass}>Quantidade</th><th className={thClass}>Mínimo</th><th className={`${thClass} text-right`}>Preço</th></tr></thead>
            <tbody>
              {state.stock.map((s) => (
                <tr key={s.id}>
                  <td className={tdClass}><span className="font-medium">{s.name}</span> {s.qty <= s.min && <Badge tone={s.qty === 0 ? "red" : "amber"} className="ml-2">{s.qty === 0 ? "Acabou" : "Repor"}</Badge>}</td>
                  <td className={tdClass}>
                    <span className="inline-flex items-center rounded-md border border-(--line)">
                      <button type="button" className="grid size-8 place-items-center" onClick={() => change(s.id, -1)} aria-label={`Tirar 1 ${s.name}`}><Minus className="size-4" aria-hidden="true" /></button>
                      <span className="tabular w-8 text-center font-semibold">{s.qty}</span>
                      <button type="button" className="grid size-8 place-items-center" onClick={() => change(s.id, 1)} aria-label={`Pôr 1 ${s.name}`}><Plus className="size-4" aria-hidden="true" /></button>
                    </span>
                  </td>
                  <td className={`${tdClass} tabular`}>{s.min}</td>
                  <td className={`${tdClass} tabular text-right`}>{money(s.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>
    </>
  );
}

export default function Oficina() {
  const { config, store, state, base } = useOficina();
  const ready = state.orders.filter((o) => o.status === "pronta").length;
  const low = state.stock.filter((s) => s.qty <= s.min).length;

  const nav = [
    { to: base, label: "Painel", icon: LayoutDashboard, end: true, badge: ready },
    { to: `${base}/os`, label: "Todas as OS", icon: ClipboardList, end: true },
    { to: `${base}/os/nova`, label: "Nova OS", icon: Wrench },
    { to: `${base}/clientes`, label: "Clientes", icon: Users },
    { to: `${base}/estoque`, label: "Estoque", icon: Package, badge: low },
  ];
  const onReset = () => { store.reset(); toast("Dados de exemplo restaurados"); };

  const routes = (
      <Routes>
        <Route index element={<Painel />} />
        <Route path="os" element={<Ordens />} />
        <Route path="os/nova" element={<NovaOS />} />
        <Route path="os/:id" element={<Detalhe />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="estoque" element={<Estoque />} />
      </Routes>
  );

  return config.tipo === "mecanica" ? (
    <RaceShell brand={config.brand} base={base} nav={nav} user={config.user} onReset={onReset}>
      {routes}
    </RaceShell>
  ) : (
    <Shell
      brand={config.brand}
      brandShort={config.short}
      theme={defaultTheme(config.accent, config.accentStrong, config.accentSoft)}
      user={config.user}
      onReset={onReset}
      nav={nav}
    >
      {routes}
    </Shell>
  );
}
