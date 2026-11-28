import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ClipboardList, Minus, Plus, Search, Trash2 } from "lucide-react";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/dm-serif-display";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/700.css";
import DemoBar from "../shared/DemoBar";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { matches, money, number, plural } from "../shared/format";
import { useThemeColor, useTitle } from "../shared/hooks";
import { img } from "../shared/img";
import { createStore, newId, useStore, type Store as DataStore } from "../shared/store";
import { stores, type Product, type Store } from "./data";
import {
  areaM2,
  buildQuoteMessage,
  itemTotal,
  priceUnitLabel,
  quantityLabel,
  roundToStep,
  unitPriceOf,
  type Customer,
  type QuoteItem,
} from "./quote";

// Um store de orçamento por loja (cada ramo guarda a sua lista)
const quoteStores: Record<string, DataStore<QuoteItem[]>> = {};
const quoteStoreFor = (slug: string) =>
  (quoteStores[slug] ??= createStore<QuoteItem[]>(`catalogo-${slug}`, 1, () => []));

function ProductSheet({ store, product, onClose, onAdd }: {
  store: Store;
  product: Product;
  onClose: () => void;
  onAdd: (item: Omit<QuoteItem, "key">) => void;
}) {
  const [choices, setChoices] = useState<Record<string, string>>(
    Object.fromEntries((product.variants ?? []).map((v) => [v.id, v.options[0].label])),
  );
  const [units, setUnits] = useState(product.measure.kind === "units" && product.measure.step ? 10 : 1);
  const [length, setLength] = useState(180);
  const [width, setWidth] = useState(60);
  const [pieces, setPieces] = useState(1);
  const [wall, setWall] = useState(2.4);

  const m = product.measure;
  let qty = units;
  let detail: string | undefined;
  if (m.kind === "area") {
    qty = Math.round(areaM2(length, width) * pieces * 100) / 100;
    detail = `${plural(pieces, "peça", "peças")} de ${length} × ${width} cm`;
  } else if (m.kind === "linear") {
    qty = wall;
  } else if (m.step) {
    qty = roundToStep(units, m.step);
    detail = `${number(qty / m.step)} caixas`;
  }

  const unit = unitPriceOf(product, choices);
  const valid = qty > 0;

  const numberField = (label: string, value: number, set: (n: number) => void, opts: { min: number; max: number; step?: number; suffix: string }) => (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <span className="mt-1 flex items-center rounded-lg border border-(--line) bg-white focus-within:outline-2 focus-within:outline-(--focus)">
        <input
          type="number"
          inputMode="decimal"
          value={Number.isNaN(value) ? "" : value}
          min={opts.min}
          max={opts.max}
          step={opts.step ?? 1}
          onChange={(e) => set(Math.min(opts.max, Math.max(0, Number(e.target.value))))}
          className="tabular w-full rounded-lg bg-transparent px-3 py-2.5 outline-none"
        />
        <span className="pr-3 text-sm text-(--ink)/55">{opts.suffix}</span>
      </span>
    </label>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={product.name}
      variant="sheet"
      width="36rem"
      style={{ ...store.theme, fontFamily: store.fonts.body }}
      className="text-(--ink)"
      footer={
        <div className="flex items-center justify-between gap-4">
          <div className="tabular">
            <p className="text-xs text-(--ink)/60">Estimativa</p>
            <p className="text-xl font-bold">{product.price ? money(unit * qty) : "Sob consulta"}</p>
          </div>
          <button
            type="button"
            disabled={!valid}
            onClick={() => onAdd({ productId: product.id, choices, qty, detail })}
            className="rounded-lg bg-(--accent) px-5 py-3 font-semibold text-(--accent-ink) hover:brightness-110 disabled:opacity-50"
          >
            Adicionar {store.addTo}
          </button>
        </div>
      }
    >
      <img src={img(product.photo)} alt="" className="-mx-5 -mt-4 mb-4 aspect-[16/9] w-[calc(100%+2.5rem)] max-w-none object-cover" />
      <p className="leading-relaxed text-(--ink)/80">{product.description}</p>
      <p className="tabular mt-3 font-semibold">
        {money(unit)} <span className="font-normal text-(--ink)/60">{priceUnitLabel(product)}</span>
      </p>

      {product.variants?.map((variant) => (
        <fieldset key={variant.id} className="mt-5">
          <legend className="text-sm font-semibold">{variant.label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {variant.options.map((option) => (
              <label key={option.label} className="cursor-pointer rounded-lg border border-(--line) px-3 py-2 text-sm has-[:checked]:border-(--accent) has-[:checked]:bg-(--accent) has-[:checked]:text-(--accent-ink) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--focus)">
                <input
                  type="radio"
                  className="sr-only"
                  name={`${product.id}-${variant.id}`}
                  checked={choices[variant.id] === option.label}
                  onChange={() => setChoices({ ...choices, [variant.id]: option.label })}
                />
                {option.label}
                {option.extra ? <span className="opacity-70"> {option.extra > 0 ? "+" : "−"}{money(Math.abs(option.extra))}</span> : null}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="mt-6 rounded-xl bg-(--soft) p-4">
        {m.kind === "area" && (
          <>
            <p className="text-sm font-semibold">Medidas da peça</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {numberField("Comprimento", length, setLength, { min: 10, max: 400, suffix: "cm" })}
              {numberField("Largura", width, setWidth, { min: 10, max: 200, suffix: "cm" })}
              {numberField("Peças", pieces, setPieces, { min: 1, max: 30, suffix: "un." })}
            </div>
            <p className="tabular mt-3 text-sm">Área total: <strong>{number(qty, 2)} m²</strong></p>
          </>
        )}
        {m.kind === "linear" && (
          <>
            {numberField("Largura da parede", wall, setWall, { min: 0.5, max: 12, step: 0.1, suffix: "metros" })}
            <p className="mt-2 text-sm text-(--ink)/65">Na visita técnica a gente mede tudo de novo, com laser.</p>
          </>
        )}
        {m.kind === "units" && (
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold">{m.step ? "Quantos m² você precisa?" : "Quantidade"}</p>
            {m.step ? (
              <div className="w-36">{numberField("Metros quadrados", units, setUnits, { min: 1, max: 999, suffix: "m²" })}</div>
            ) : (
              <div className="flex items-center rounded-lg border border-(--line) bg-white">
                <button type="button" onClick={() => setUnits((n) => Math.max(1, n - 1))} className="grid size-10 place-items-center" aria-label="Diminuir">
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <span className="tabular w-10 text-center font-semibold" aria-live="polite">{units}</span>
                <button type="button" onClick={() => setUnits((n) => n + 1)} className="grid size-10 place-items-center" aria-label="Aumentar">
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
        {m.kind === "units" && m.step && (
          <p className="tabular mt-2 text-sm text-(--ink)/65">
            Vendido em caixas de {number(m.step, 2)} m²: {detail} ({number(qty, 2)} m²).
          </p>
        )}
      </div>

      <dl className="mt-5 divide-y divide-(--line) text-sm">
        {product.specs.map(([key, value]) => (
          <div key={key} className="flex justify-between gap-4 py-2">
            <dt className="text-(--ink)/60">{key}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

function QuoteSheet({ store, open, onClose }: { store: Store; open: boolean; onClose: () => void }) {
  const quote = quoteStoreFor(store.slug);
  const items = useStore(quote);
  const [customer, setCustomer] = useState<Customer>({ name: "", extra: "", note: "" });
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const total = items.reduce((sum, item) => {
    const product = store.products.find((p) => p.id === item.productId);
    return product ? sum + itemTotal(product, item) : sum;
  }, 0);

  return (
    <Modal open={open} onClose={onClose} title={store.quoteLabel} variant="drawer" width="30rem" style={{ ...store.theme, fontFamily: store.fonts.body }} className="text-(--ink)">
      {!items.length ? (
        <div className="py-10 text-center">
          <ClipboardList className="mx-auto size-10 text-(--ink)/30" aria-hidden="true" />
          <p className="mt-3 font-semibold">Nada aqui ainda.</p>
          <p className="text-sm text-(--ink)/60">Abra um produto e toque em “Adicionar”.</p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-(--line)">
            {items.map((item) => {
              const product = store.products.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <li key={item.key} className="flex gap-3 py-3">
                  <img src={img(product.photo)} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{product.name}</p>
                    <p className="text-sm text-(--ink)/65">
                      {[...Object.values(item.choices), quantityLabel(product, item.qty), item.detail].filter(Boolean).join(", ")}
                    </p>
                    <p className="tabular text-sm font-semibold">{money(itemTotal(product, item))}</p>
                  </div>
                  <button type="button" onClick={() => quote.set((list) => list.filter((x) => x.key !== item.key))} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-black/5" aria-label={`Tirar ${product.name}`}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="tabular mt-2 flex justify-between border-t border-(--line) pt-3 text-lg font-bold">
            <span>Estimativa</span>
            <span>{money(total)}</span>
          </p>
          <p className="text-xs text-(--ink)/55">Valor de referência. O orçamento final vem pelo WhatsApp.</p>

          <form
            noValidate
            className="mt-6 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              setTried(true);
              if (!customer.name.trim()) return;
              setMessage(buildQuoteMessage(store, items, customer));
            }}
          >
            <label className="block">
              <span className="text-sm font-medium">Seu nome</span>
              <input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} aria-invalid={(tried && !customer.name.trim()) || undefined} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5 aria-invalid:border-red-600" />
              {tried && !customer.name.trim() && <span className="mt-1 block text-xs text-red-700">Diga seu nome para a loja saber com quem fala.</span>}
            </label>
            <label className="block">
              <span className="text-sm font-medium">{store.extraField.label}</span>
              <input value={customer.extra} placeholder={store.extraField.placeholder} onChange={(e) => setCustomer({ ...customer, extra: e.target.value })} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Observações (opcional)</span>
              <textarea rows={2} value={customer.note} onChange={(e) => setCustomer({ ...customer, note: e.target.value })} className="mt-1 w-full resize-none rounded-lg border border-(--line) px-3 py-2.5" />
            </label>
            <button type="submit" className="w-full rounded-lg bg-(--accent) py-3.5 font-semibold text-(--accent-ink) hover:brightness-110">
              Pedir orçamento pelo WhatsApp
            </button>
          </form>
        </>
      )}
      {message && <WhatsAppPreview open business={store.name} message={message} onClose={() => setMessage(null)} />}
    </Modal>
  );
}

export default function Catalogo() {
  const { ramo = "" } = useParams();
  const store = stores[ramo];
  useTitle(store ? `${store.name} | Catálogo` : "Catálogo");
  useThemeColor(store?.theme["--accent"] ?? "#ffffff");

  const quote = quoteStoreFor(ramo);
  const items = useStore(quote);
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Product | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [toast, setToast] = useState(false);

  const list = useMemo(
    () =>
      (store?.products ?? []).filter(
        (p) => (category === "Todos" || p.category === category) && matches(query, p.name, p.description, p.category),
      ),
    [store, category, query],
  );

  if (!store) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-xl font-semibold">Esse catálogo não existe.</p>
          <Link to="/" className="mt-2 inline-block underline">Ver as demos</Link>
        </div>
      </div>
    );
  }

  const display = { fontFamily: store.fonts.display };
  const condensed = store.slug === "material-de-construcao";

  return (
    <div style={{ ...store.theme, fontFamily: store.fonts.body } as React.CSSProperties} className="min-h-dvh bg-white text-(--ink)">
      <DemoBar onReset={() => quote.reset()} />

      <header className="sticky top-0 z-30 border-b border-(--line) bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
          <p className={`mr-auto text-2xl leading-none ${condensed ? "font-bold" : ""}`} style={display}>
            {store.short}
            <span className="ml-2 align-middle text-xs font-normal text-(--ink)/55" style={{ fontFamily: store.fonts.body }}>
              {store.kind}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-(--accent) px-4 py-2.5 text-sm font-semibold text-(--accent-ink) hover:brightness-110"
          >
            <ClipboardList className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{store.quoteLabel}</span>
            <span className="tabular rounded bg-white/20 px-1.5">{items.length}</span>
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-[1fr_1.1fr] md:py-14">
        <div>
          <h1
            className={`leading-[1.02] tracking-tight ${condensed ? "text-5xl font-bold sm:text-7xl" : "text-4xl sm:text-6xl"}`}
            style={display}
          >
            {store.headline}
          </h1>
          <p className="mt-5 max-w-md text-lg text-(--ink)/75">{store.intro}</p>
          <a href="#produtos" className="mt-7 inline-block rounded-lg bg-(--accent) px-6 py-3.5 font-semibold text-(--accent-ink) hover:brightness-110">
            Ver produtos
          </a>
        </div>
        <img src={img(store.hero)} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
      </section>

      <section className="border-y border-(--line) bg-(--soft)" aria-label="Diferenciais">
        <ul className="mx-auto grid max-w-6xl divide-(--line) px-5 sm:grid-cols-3 sm:divide-x">
          {store.promises.map((promise) => (
            <li key={promise.title} className="py-5 sm:px-6 sm:first:pl-0">
              <p className={`text-xl ${condensed ? "font-bold" : ""}`} style={display}>{promise.title}</p>
              <p className="mt-1 text-sm text-(--ink)/70">{promise.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <main id="produtos" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categorias">
            {["Todos", ...store.categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className="shrink-0 rounded-full border border-(--line) px-4 py-2 text-sm font-medium aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-(--accent-ink)"
              >
                {c}
              </button>
            ))}
          </div>
          <label className="relative block md:w-64">
            <span className="sr-only">Buscar produto</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--ink)/45" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar produto" className="w-full rounded-lg border border-(--line) py-2.5 pr-3 pl-9" />
          </label>
        </div>

        {list.length ? (
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((product) => (
              <li key={product.id}>
                <button type="button" onClick={() => setOpen(product)} className="group block w-full text-left">
                  <div className="relative overflow-hidden rounded-xl bg-(--soft)">
                    <img src={img(product.photo)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    {product.badge && (
                      <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">{product.badge}</span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-(--ink)/55">{product.category}</p>
                  <p className={`mt-0.5 text-xl leading-snug group-hover:underline ${condensed ? "font-semibold" : ""}`} style={display}>
                    {product.name}
                  </p>
                  <p className="tabular mt-1.5">
                    {product.measure.kind === "linear" ? "a partir de " : ""}
                    <strong>{money(product.price)}</strong>{" "}
                    <span className="text-sm text-(--ink)/60">{priceUnitLabel(product)}</span>
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-(--line) p-10 text-center">
            <p className="font-semibold">Nenhum produto com “{query}”.</p>
            <p className="mt-1 text-sm text-(--ink)/65">Não achou? Escreva o que precisa nas observações do orçamento.</p>
          </div>
        )}
      </main>

      <footer className="border-t border-(--line) bg-(--soft)">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 py-8 text-sm text-(--ink)/75 sm:grid-cols-3">
          <p className="text-lg text-(--ink)" style={display}>{store.name}</p>
          <p>{store.address}</p>
          <p>{store.hours}</p>
        </div>
      </footer>

      {open && (
        <ProductSheet
          key={open.id}
          store={store}
          product={open}
          onClose={() => setOpen(null)}
          onAdd={(item) => {
            quote.set((current) => [...current, { ...item, key: newId("q") }]);
            setOpen(null);
            setToast(true);
            setTimeout(() => setToast(false), 2500);
          }}
        />
      )}

      <QuoteSheet store={store} open={quoteOpen} onClose={() => setQuoteOpen(false)} />

      {toast && (
        <div role="status" className="anim-pop fixed inset-x-0 bottom-6 z-50 mx-auto flex w-max max-w-[92vw] items-center gap-3 rounded-full bg-(--ink) py-2 pr-2 pl-4 text-sm text-white shadow-lg">
          Adicionado {store.addTo}
          <button type="button" onClick={() => { setToast(false); setQuoteOpen(true); }} className="rounded-full bg-white px-3 py-1.5 font-semibold text-(--ink)">
            Ver
          </button>
        </div>
      )}
    </div>
  );
}
