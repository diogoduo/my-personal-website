import { useEffect, useMemo, useRef, useState } from "react";
import { Bike, Clock, MapPin, Search, ShoppingBag, X } from "lucide-react";
import "@fontsource-variable/fraunces";
import DemoBar from "../shared/DemoBar";
import Modal from "../shared/Modal";
import { matches, money, plural } from "../shared/format";
import { useThemeColor, useTitle } from "../shared/hooks";
import { img } from "../shared/img";
import { useStore } from "../shared/store";
import { categories, dishes, restaurant, type Dish } from "./data";
import { addLine, cartStore, summarize } from "./cart";
import ItemSheet from "./ItemSheet";
import CartPanel from "./CartPanel";

// Cores da Cantina Dona Ida: oliva, tomate, muçarela.
const theme = {
  "--olive": "#36421b",
  "--tomato": "#c42d22",
  "--basil": "#4c7a33",
  "--ink": "#241f1a",
  "--paper": "#fffdf8",
  "--line": "#e7dfcf",
  "--focus": "#c42d22",
  "--display": "'Fraunces Variable', Georgia, serif",
} as React.CSSProperties;

export default function Cardapio() {
  useTitle("Cantina Dona Ida | Cardápio");
  useThemeColor("#36421b");

  const cart = useStore(cartStore);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Dish | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState(categories[0].id);
  const [toast, setToast] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const totals = summarize(cart, "entrega");

  const visible = useMemo(
    () => dishes.filter((dish) => matches(query, dish.name, dish.description)),
    [query],
  );

  // Destaca a categoria que está na tela
  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(`cat-${category.id}`))
      .filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id.replace("cat-", ""));
        });
      },
      { rootMargin: "-140px 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [visible]);

  // Mantém a aba ativa visível na barra de categorias
  useEffect(() => {
    navRef.current
      ?.querySelector(`[data-cat="${active}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  const add = (dish: Dish, selections: Record<string, string[]>, qty: number, note: string) => {
    cartStore.set((current) => addLine(current, dish.id, selections, qty, note));
    setOpen(null);
    setToast(`${qty}x ${dish.name} no pedido`);
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <div style={theme} className="min-h-dvh bg-(--paper) text-(--ink)">
      <DemoBar onReset={() => cartStore.reset()} />

      <header className="relative bg-(--olive) text-white">
        {/* Toalha xadrez: a marca da cantina */}
        <div
          aria-hidden="true"
          className="h-4 w-full"
          style={{
            backgroundColor: "#fffdf8",
            backgroundImage:
              "linear-gradient(90deg, rgba(196,45,34,.85) 50%, transparent 50%), linear-gradient(rgba(196,45,34,.85) 50%, transparent 50%)",
            backgroundSize: "16px 16px",
            opacity: 0.9,
          }}
        />
        <div className="mx-auto grid max-w-6xl gap-6 px-5 pt-8 pb-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h1
              className="text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl"
              style={{ fontFamily: "var(--display)", fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}
            >
              Cantina Dona Ida
            </h1>
            <p className="mt-3 max-w-md text-[15px] text-white/80">
              Massa feita todo dia de manhã e molho que cozinha devagar, desde 1987 na Bela
              Vista.
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
            <li className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              {restaurant.hours}
            </li>
            <li className="flex items-center gap-1.5">
              <Bike className="size-4" aria-hidden="true" />
              Entrega em {restaurant.deliveryTime}, {money(restaurant.deliveryFee)}
            </li>
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {restaurant.neighborhood}
            </li>
          </ul>
        </div>
      </header>

      {/* Barra de categorias fixa ao rolar */}
      <nav
        aria-label="Categorias do cardápio"
        className="sticky top-0 z-30 border-b border-(--line) bg-(--paper)/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">
          <div ref={navRef} className="no-scrollbar -my-1 flex flex-1 gap-1 overflow-x-auto py-1">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`#cat-${category.id}`}
                data-cat={category.id}
                onClick={(event) => {
                  event.preventDefault();
                  document
                    .getElementById(`cat-${category.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                aria-current={active === category.id ? "true" : undefined}
                className="shrink-0 rounded-full px-4 py-2 text-[15px] font-medium text-(--ink)/70 hover:text-(--ink) aria-[current]:bg-(--olive) aria-[current]:text-white"
              >
                {category.label}
              </a>
            ))}
          </div>
          <label className="relative hidden md:block">
            <span className="sr-only">Buscar no cardápio</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--ink)/45" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar prato"
              className="w-56 rounded-full border border-(--line) bg-white py-2 pr-3 pl-9 text-[15px]"
            />
          </label>
        </div>
      </nav>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-6 pb-32 lg:grid-cols-[1fr_22rem] lg:pb-16">
        <main>
          <label className="relative mb-6 block md:hidden">
            <span className="sr-only">Buscar no cardápio</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--ink)/45" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar prato"
              className="w-full rounded-full border border-(--line) bg-white py-2.5 pr-3 pl-9 text-[15px]"
            />
          </label>

          {query && !visible.length && (
            <div className="rounded-xl border border-dashed border-(--line) p-8 text-center">
              <p className="font-semibold">Nenhum prato com “{query}”.</p>
              <button
                type="button"
                className="mt-2 text-(--tomato) underline"
                onClick={() => setQuery("")}
              >
                Ver o cardápio inteiro
              </button>
            </div>
          )}

          {categories.map((category) => {
            const items = visible.filter((dish) => dish.category === category.id);
            if (!items.length) return null;
            return (
              <section
                key={category.id}
                id={`cat-${category.id}`}
                aria-labelledby={`h-${category.id}`}
                className="scroll-mt-20 pt-4 pb-6"
              >
                <h2
                  id={`h-${category.id}`}
                  className="mb-2 text-[1.75rem] font-semibold"
                  style={{ fontFamily: "var(--display)" }}
                >
                  {category.label}
                </h2>
                <ul className="divide-y divide-(--line)">
                  {items.map((dish) => (
                    <li key={dish.id}>
                      <button
                        type="button"
                        onClick={() => setOpen(dish)}
                        className="group flex w-full gap-4 py-4 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className="text-lg leading-snug font-semibold group-hover:text-(--tomato)"
                            style={{ fontFamily: "var(--display)" }}
                          >
                            {dish.name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[15px] leading-snug text-(--ink)/70">
                            {dish.description}
                          </p>
                          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="tabular font-semibold">
                              {dish.options?.some((g) => g.choices.some((c) => c.price < 0))
                                ? `a partir de ${money(
                                    dish.price +
                                      Math.min(
                                        0,
                                        ...dish.options.flatMap((g) => g.choices.map((c) => c.price)),
                                      ),
                                  )}`
                                : money(dish.price)}
                            </span>
                            {dish.tags?.map((tag) => (
                              <span
                                key={tag}
                                className={`text-xs font-medium ${
                                  tag === "Mais pedido" ? "text-(--tomato)" : "text-(--basil)"
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </p>
                        </div>
                        {dish.photo && (
                          <img
                            src={img(dish.photo)}
                            alt=""
                            loading="lazy"
                            className="size-24 shrink-0 rounded-xl object-cover sm:size-28"
                          />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </main>

        {/* Pedido sempre à vista no computador */}
        <aside className="hidden lg:block" aria-labelledby="pedido-titulo">
          <div className="sticky top-20 rounded-2xl border border-(--line) bg-white p-5">
            <h2 id="pedido-titulo" className="text-xl font-semibold" style={{ fontFamily: "var(--display)" }}>
              Seu pedido
            </h2>
            <CartPanel />
          </div>
        </aside>
      </div>

      {/* Barra do pedido no celular */}
      {totals.items > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 lg:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="anim-slide-up mx-auto flex w-full max-w-lg items-center justify-between gap-3 rounded-full bg-(--tomato) px-5 py-3.5 font-semibold text-white shadow-lg"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="size-5" aria-hidden="true" />
              Ver pedido
              <span className="rounded-full bg-white/20 px-2 text-sm">
                {plural(totals.items, "item", "itens")}
              </span>
            </span>
            <span className="tabular">{money(totals.subtotal)}</span>
          </button>
        </div>
      )}

      <Modal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title="Seu pedido"
        variant="sheet"
        style={theme}
        className="bg-(--paper) text-(--ink)"
      >
        <CartPanel />
      </Modal>

      <ItemSheet dish={open} onClose={() => setOpen(null)} onAdd={add} themeStyle={theme} />

      {toast && (
        <div
          role="status"
          className="anim-pop fixed inset-x-0 bottom-24 z-50 mx-auto flex w-max max-w-[90vw] items-center gap-2 rounded-full bg-(--ink) px-4 py-2.5 text-sm text-white shadow-lg lg:bottom-8"
        >
          {toast}
          <button type="button" onClick={() => setToast(null)} aria-label="Fechar aviso">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
