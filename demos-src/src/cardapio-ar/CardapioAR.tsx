import { useCallback, useEffect, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router";
import { ArrowLeft, Box, Minus, Plus, ShoppingBag, Smartphone, Trash2 } from "lucide-react";
import QRCode from "qrcode";
import "@fontsource-variable/bricolage-grotesque";
import DemoBar from "../shared/DemoBar";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { money, plural } from "../shared/format";
import { useThemeColor, useTitle } from "../shared/hooks";
import { createStore, useStore } from "../shared/store";
import { lines } from "../shared/whatsapp";
import { arDishes, brasa, type ArDish } from "./data";
import ModelViewer from "./ModelViewer";

const theme = {
  "--mustard": "#f2b705",
  "--char": "#262422",
  "--ketchup": "#d62828",
  "--pickle": "#5f7d1c",
  "--line": "#e9e3d8",
  "--focus": "#d62828",
  fontFamily: "'Bricolage Grotesque Variable', system-ui, sans-serif",
} as React.CSSProperties;

const model = (file: string) => `${import.meta.env.BASE_URL}modelos/${file}`;

interface BagItem {
  id: string;
  qty: number;
}

const bagStore = createStore<BagItem[]>("brasa-sacola", 1, () => []);

const addToBag = (id: string, qty: number) =>
  bagStore.set((bag) => {
    const found = bag.find((item) => item.id === id);
    return found
      ? bag.map((item) => (item.id === id ? { ...item, qty: item.qty + qty } : item))
      : [...bag, { id, qty }];
  });

const bagTotal = (bag: BagItem[]) =>
  bag.reduce((sum, item) => sum + (arDishes.find((d) => d.id === item.id)?.price ?? 0) * item.qty, 0);

function BagSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bag = useStore(bagStore);
  const [table, setTable] = useState("");
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const change = (id: string, delta: number) =>
    bagStore.set((current) =>
      current
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );

  const send = () => {
    setTried(true);
    if (!table.trim()) {
      document.getElementById("mesa")?.focus();
      return;
    }
    setMessage(
      lines(
        `*Pedido da mesa ${table.trim()}, ${brasa.name}*`,
        "",
        ...bag.map((item) => {
          const dish = arDishes.find((d) => d.id === item.id)!;
          return `${item.qty}x ${dish.name}: ${money(dish.price * item.qty)}`;
        }),
        "",
        `*Total: ${money(bagTotal(bag))}*`,
      ),
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Seu pedido" variant="sheet" style={theme} className="text-(--char)">
      {!bag.length ? (
        <p className="py-8 text-center text-(--char)/60">Nenhum item ainda. Escolha um prato e veja em 3D.</p>
      ) : (
        <>
          <ul className="divide-y divide-(--line)">
            {bag.map((item) => {
              const dish = arDishes.find((d) => d.id === item.id)!;
              return (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="flex-1">
                    <p className="font-semibold">{dish.name}</p>
                    <p className="tabular text-sm text-(--char)/65">{money(dish.price * item.qty)}</p>
                  </div>
                  <div className="flex items-center rounded-full border border-(--line)">
                    <button type="button" onClick={() => change(item.id, -1)} className="grid size-9 place-items-center" aria-label={`Diminuir ${dish.name}`}>
                      {item.qty === 1 ? <Trash2 className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
                    </button>
                    <span className="tabular w-5 text-center font-semibold">{item.qty}</span>
                    <button type="button" onClick={() => change(item.id, 1)} className="grid size-9 place-items-center" aria-label={`Aumentar ${dish.name}`}>
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-end gap-3 border-t border-(--line) pt-4">
            <div className="w-28">
              <label htmlFor="mesa" className="text-sm font-medium">
                Número da mesa
              </label>
              <input
                id="mesa"
                inputMode="numeric"
                value={table}
                onChange={(event) => setTable(event.target.value.replace(/\D/g, "").slice(0, 3))}
                aria-invalid={(tried && !table) || undefined}
                className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5 text-lg font-semibold aria-invalid:border-(--ketchup)"
              />
            </div>
            <p className="tabular ml-auto text-right">
              <span className="block text-sm text-(--char)/60">Total</span>
              <span className="text-2xl font-extrabold">{money(bagTotal(bag))}</span>
            </p>
          </div>
          {tried && !table && <p className="mt-2 text-sm text-(--ketchup)">Diga o número da mesa para o garçom achar você.</p>}
          <button
            type="button"
            onClick={send}
            className="mt-4 w-full rounded-full bg-(--ketchup) py-3.5 text-lg font-bold text-white hover:brightness-95"
          >
            Enviar pedido pelo WhatsApp
          </button>
        </>
      )}
      {message && (
        <WhatsAppPreview open onClose={() => setMessage(null)} business={brasa.name} message={message} />
      )}
    </Modal>
  );
}

function Menu() {
  useTitle("Brasa Lab | Cardápio em 3D");
  const hero = arDishes[0];

  const groups = ["Lanches", "Acompanhamentos", "Sobremesas"] as const;

  return (
    <>
      <header className="bg-(--mustard)">
        <div className="mx-auto grid max-w-6xl items-center gap-4 px-5 pt-6 pb-10 md:grid-cols-[1.1fr_1fr] md:pt-10">
          <div>
            <p className="text-lg font-extrabold">Brasa Lab</p>
            <h1 className="mt-8 text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.03em] sm:text-7xl">
              Veja o lanche na sua mesa antes de pedir.
            </h1>
            <p className="mt-5 max-w-md text-lg text-(--char)/80">
              Comida de verdade, escaneada em 3D. Toque em um prato, gire com o dedo e coloque em
              cima da mesa pela câmera do celular, no tamanho de verdade.
            </p>
            <Link
              to={hero.id}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-(--char) px-6 py-3.5 font-bold text-white hover:bg-black"
            >
              <Box className="size-5" aria-hidden="true" />
              Ver o {hero.name} em 3D
            </Link>
          </div>
          <ModelViewer
            src={model(hero.model)}
            alt={`${hero.name} em 3D`}
            className="aspect-square w-full max-w-[520px] justify-self-center text-(--char)"
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {groups.map((group) => (
          <section key={group} aria-labelledby={`g-${group}`} className="mb-12">
            <h2 id={`g-${group}`} className="mb-5 text-3xl font-extrabold tracking-tight">
              {group}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {arDishes
                .filter((dish) => dish.group === group)
                .map((dish) => (
                  <li key={dish.id}>
                    <Link
                      to={dish.id}
                      className="group block overflow-hidden rounded-3xl border border-(--line) bg-white hover:border-(--char)"
                    >
                      <div className="aspect-[4/3] bg-[#f6f3ee]">
                        <ModelViewer src={model(dish.model)} alt="" className="h-full w-full text-(--char)" />
                      </div>
                      <div className="flex items-start justify-between gap-3 p-4">
                        <div>
                          <p className="text-xl font-bold">{dish.name}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-(--char)/65">{dish.description}</p>
                        </div>
                        <p className="tabular shrink-0 text-lg font-extrabold">{money(dish.price)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}

function QrPanel() {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(window.location.href, { margin: 1, width: 220, color: { dark: "#262422", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, []);
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-(--line) bg-white p-4">
      {qr && <img src={qr} alt="QR Code desta página" className="size-28 shrink-0" />}
      <div>
        <p className="flex items-center gap-2 font-bold">
          <Smartphone className="size-5" aria-hidden="true" />
          Ver na sua mesa
        </p>
        <p className="mt-1 text-sm text-(--char)/70">
          A realidade aumentada usa a câmera do celular. Aponte a câmera para o código e toque em
          “Ver na minha mesa”.
        </p>
      </div>
    </div>
  );
}

function DishPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dish = arDishes.find((d) => d.id === id) as ArDish | undefined;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const onArSupport = useCallback((supported: boolean) => setArSupported(supported), []);
  useTitle(dish ? `${dish.name} | Brasa Lab` : "Brasa Lab");

  if (!dish) {
    return (
      <div className="p-10 text-center">
        <p className="font-bold">Esse prato não está no cardápio.</p>
        <Link to=".." className="underline">Voltar ao cardápio</Link>
      </div>
    );
  }

  const others = arDishes.filter((d) => d.id !== dish.id).slice(0, 3);

  return (
    <main className="mx-auto max-w-6xl px-5 pt-4 pb-16">
      <button
        type="button"
        onClick={() => navigate("/cardapio-ar")}
        className="inline-flex items-center gap-2 py-2 font-semibold hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Cardápio
      </button>

      <div className="mt-2 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-(--mustard)">
          <ModelViewer
            key={dish.id}
            src={model(dish.model)}
            alt={`${dish.name} em 3D. Arraste para girar.`}
            interactive
            ar
            onArSupport={onArSupport}
            className="aspect-square w-full text-(--char) md:aspect-[4/4.2]"
            arButton={
              <button
                slot="ar-button"
                type="button"
                className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-(--char) px-6 py-3.5 font-bold whitespace-nowrap text-white shadow-lg"
              >
                <Box className="size-5" aria-hidden="true" />
                Ver na minha mesa
              </button>
            }
          />
          <p className="pointer-events-none absolute top-4 left-4 rounded-full bg-white/80 px-3 py-1 text-sm font-medium">
            Arraste para girar em volta do prato
          </p>
        </div>

        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">{dish.name}</h1>
          <p className="tabular mt-3 text-3xl font-extrabold text-(--ketchup)">{money(dish.price)}</p>
          <p className="mt-4 text-lg text-(--char)/80">{dish.description}</p>
          <p className="mt-2 text-sm text-(--char)/60">Tamanho real: {dish.size}</p>
          <p className="mt-1 text-xs text-(--char)/50">
            Modelo 3D escaneado por{" "}
            <a href={dish.credit.source} target="_blank" rel="noopener" className="underline hover:text-(--char)">{dish.credit.author}</a>
            , licença {dish.credit.license}.
          </p>

          <h2 className="mt-6 font-bold">Vai no prato</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {dish.ingredients.map((item) => (
              <li key={item} className="rounded-full border border-(--line) px-3 py-1 text-sm">
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-(--line)">
              <button type="button" className="grid size-12 place-items-center disabled:opacity-40" onClick={() => setQty((n) => Math.max(1, n - 1))} disabled={qty === 1} aria-label="Diminuir quantidade">
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="tabular w-6 text-center text-lg font-bold" aria-live="polite">{qty}</span>
              <button type="button" className="grid size-12 place-items-center" onClick={() => setQty((n) => n + 1)} aria-label="Aumentar quantidade">
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                addToBag(dish.id, qty);
                setAdded(true);
                setQty(1);
                setTimeout(() => setAdded(false), 2000);
              }}
              className="flex-1 rounded-full bg-(--ketchup) px-5 py-3.5 text-lg font-bold text-white hover:brightness-95"
            >
              {added ? "Adicionado ao pedido" : `Adicionar ${money(dish.price * qty)}`}
            </button>
          </div>

          {arSupported === false && (
            <div className="mt-8">
              <QrPanel />
            </div>
          )}
        </div>
      </div>

      <section aria-labelledby="outros" className="mt-14">
        <h2 id="outros" className="text-2xl font-extrabold">Veja também</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {others.map((other) => (
            <li key={other.id}>
              <Link to={`/cardapio-ar/${other.id}`} className="flex items-center justify-between rounded-2xl border border-(--line) p-4 font-bold hover:border-(--char)">
                {other.name}
                <span className="tabular font-semibold text-(--char)/70">{money(other.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default function CardapioAR() {
  useThemeColor("#f2b705");
  const bag = useStore(bagStore);
  const [bagOpen, setBagOpen] = useState(false);
  const count = bag.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div style={theme} className="min-h-dvh bg-white text-(--char)">
      <DemoBar onReset={() => bagStore.reset()} />
      <Routes>
        <Route index element={<Menu />} />
        <Route path=":id" element={<DishPage />} />
      </Routes>

      <footer className="border-t border-(--line) px-5 py-8 text-center text-sm text-(--char)/60">
        <p>{brasa.name}, {brasa.address}. {brasa.hours}.</p>
        <p className="mx-auto mt-3 max-w-3xl text-xs text-(--char)/50">
          Modelos 3D:{" "}
          {arDishes.map((dish, i) => (
            <span key={dish.id}>
              {i > 0 && ", "}
              {dish.name} por <a href={dish.credit.source} target="_blank" rel="noopener" className="underline hover:text-(--char)">{dish.credit.author}</a> ({dish.credit.license})
            </span>
          ))}
          .
        </p>
      </footer>

      {count > 0 && (
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="anim-pop fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-(--char) px-5 py-3.5 font-bold text-white shadow-xl"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          Pedido ({plural(count, "item", "itens")})
          <span className="tabular">{money(bagTotal(bag))}</span>
        </button>
      )}
      <BagSheet open={bagOpen} onClose={() => setBagOpen(false)} />
    </div>
  );
}
