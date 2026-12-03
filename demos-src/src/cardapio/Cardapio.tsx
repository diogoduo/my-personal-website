import { useEffect, useMemo, useRef, useState } from "react";
import { Bike, Clock, CupSoda, IceCreamCone, MapPin, Pizza, Plus, Salad, Search, ShoppingBag, Soup, UtensilsCrossed, X, type LucideIcon } from "lucide-react";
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
  "--paper": "#fbf6ea",
  "--line": "#e7dfcf",
  "--focus": "#c42d22",
  "--display": "'Fraunces Variable', Georgia, serif",
} as React.CSSProperties;

// Cada seção do cardápio tem o nome em italiano e um ícone no menu
const CATEGORY_STYLE: Record<string, { italian: string; icon: LucideIcon }> = {
  entradas: { italian: "Antipasti", icon: Salad },
  pizzas: { italian: "Pizze", icon: Pizza },
  massas: { italian: "Primi piatti", icon: Soup },
  pratos: { italian: "Secondi", icon: UtensilsCrossed },
  sobremesas: { italian: "Dolci", icon: IceCreamCone },
  bebidas: { italian: "Bevande", icon: CupSoda },
};

/** Toalha xadrez vermelha e branca (a marca da cantina) */
const checkered = {
  backgroundColor: "#fffdf8",
  backgroundImage:
    "linear-gradient(90deg, rgba(196,45,34,.85) 50%, transparent 50%), linear-gradient(rgba(196,45,34,.85) 50%, transparent 50%)",
  backgroundSize: "16px 16px",
} as React.CSSProperties;

const displayFont = { fontFamily: "var(--display)", fontVariationSettings: "'SOFT' 100, 'WONK' 1" } as React.CSSProperties;

/** Preço mostrado no cardápio ("a partir de" quando o broto é mais barato) */
const priceFrom = (dish: Dish) =>
  dish.options?.some((g) => g.choices.some((c) => c.price < 0))
    ? `a partir de ${money(dish.price + Math.min(0, ...dish.options.flatMap((g) => g.choices.map((c) => c.price))))}`
    : money(dish.price);

/** Foto redonda, como um prato visto de cima */
function Plate({ src, className = "" }: { src: string; className?: string }) {
  return (
    <span className={`block shrink-0 rounded-full bg-white p-1.5 shadow-[0_10px_25px_-10px_rgba(36,31,26,0.55)] ring-1 ring-(--line) ${className}`}>
      <img src={img(src)} alt="" loading="lazy" className="size-full rounded-full object-cover" />
    </span>
  );
}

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
  const favorites = dishes.filter((d) => d.photo && d.tags?.includes("Mais pedido"));
  const heroPlates = ["espaguete", "horta", "tiramisu"].map((id) => dishes.find((d) => d.id === id)!).filter((d) => d?.photo);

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

  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div style={theme} className="min-h-dvh bg-(--paper) text-(--ink)">
      <DemoBar onReset={() => cartStore.reset()} />

      <header className="relative overflow-hidden bg-(--olive) text-white">
        <div aria-hidden="true" className="h-4 w-full opacity-90" style={checkered} />
        {/* Folhas de manjericão desenhadas ao fundo */}
        <svg className="pointer-events-none absolute -bottom-10 -left-16 size-80 text-white/5" viewBox="0 0 100 100" aria-hidden="true">
          <path fill="currentColor" d="M50 95C20 80 5 50 20 15c25 10 45 40 30 80zm5-5C60 60 75 35 95 25c5 30-10 55-40 65z" />
        </svg>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-14 md:grid-cols-[1.1fr_1fr] md:pt-14 md:pb-20">
          <div>
            <p className="text-lg text-[#f3d27a] italic" style={displayFont}>Trattoria da família, desde 1987</p>
            <h1 className="mt-2 text-[3.2rem] leading-[0.95] font-semibold tracking-tight sm:text-7xl" style={displayFont}>
              Cantina<br />Dona Ida
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/80">
              Massa aberta à mão todo dia de manhã e molho que cozinha devagar, do jeito que a Nonna ensinou. Peça para entregar ou venha buscar na Bela Vista.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => goTo("cat-pizzas")} className="rounded-full bg-(--tomato) px-6 py-3 font-semibold text-white shadow-lg hover:brightness-110">
                Ver o cardápio
              </button>
              <button type="button" onClick={() => goTo("queridinhos")} className="rounded-full border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">
                Mais pedidos
              </button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
              <li className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#7ed957] shadow-[0_0_8px_#7ed957]" aria-hidden="true" />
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

          {/* Três pratos na "mesa" com a toalha xadrez */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-md md:block" aria-hidden="true">
            <div className="absolute inset-6 rotate-6 rounded-[2.5rem] opacity-95 shadow-2xl" style={checkered} />
            {heroPlates[0] && <Plate src={heroPlates[0].photo!} className="absolute top-[8%] left-[4%] size-[58%] -rotate-6" />}
            {heroPlates[1] && <Plate src={heroPlates[1].photo!} className="absolute top-[2%] right-[2%] size-[44%] rotate-12" />}
            {heroPlates[2] && <Plate src={heroPlates[2].photo!} className="absolute right-[10%] bottom-[4%] size-[46%] -rotate-3" />}
            <span className="absolute bottom-[14%] left-[6%] -rotate-6 rounded-full bg-(--tomato) px-4 py-2 text-sm font-semibold text-white shadow-lg" style={displayFont}>
              Feito hoje às 7h
            </span>
          </div>
        </div>
      </header>

      {/* Barra de categorias fixa ao rolar */}
      <nav
        aria-label="Categorias do cardápio"
        className="sticky top-0 z-30 border-b border-(--line) bg-(--paper)/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">
          <div ref={navRef} className="no-scrollbar -my-1 flex flex-1 gap-1 overflow-x-auto py-1">
            {categories.map((category) => {
              const Icon = CATEGORY_STYLE[category.id]?.icon ?? UtensilsCrossed;
              return (
                <a
                  key={category.id}
                  href={`#cat-${category.id}`}
                  data-cat={category.id}
                  onClick={(event) => {
                    event.preventDefault();
                    goTo(`cat-${category.id}`);
                  }}
                  aria-current={active === category.id ? "true" : undefined}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[15px] font-medium text-(--ink)/70 hover:text-(--ink) aria-[current]:bg-(--olive) aria-[current]:text-white"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {category.label}
                </a>
              );
            })}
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

      {/* Os mais pedidos, em cards grandes que rolam para o lado */}
      {!query && favorites.length > 0 && (
        <section id="queridinhos" className="scroll-mt-20 pt-10" aria-labelledby="queridinhos-t">
          <div className="mx-auto max-w-6xl px-5">
            <p className="text-(--tomato) italic" style={displayFont}>I preferiti</p>
            <h2 id="queridinhos-t" className="text-3xl font-semibold" style={displayFont}>Os queridinhos da casa</h2>
          </div>
          <ul className="no-scrollbar mx-auto mt-5 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4">
            {favorites.map((dish) => (
              <li key={dish.id} className="w-64 shrink-0 snap-start sm:w-72">
                <button type="button" onClick={() => setOpen(dish)} className="group block w-full overflow-hidden rounded-3xl bg-white text-left shadow-[0_14px_30px_-20px_rgba(36,31,26,0.5)] ring-1 ring-(--line)">
                  <span className="relative block overflow-hidden">
                    <img src={img(dish.photo!)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute top-3 left-3 rounded-full bg-(--tomato) px-3 py-1 text-xs font-semibold text-white">Mais pedido</span>
                  </span>
                  <span className="flex items-end justify-between gap-3 p-4">
                    <span className="min-w-0">
                      <span className="block text-lg leading-snug font-semibold" style={displayFont}>{dish.name}</span>
                      <span className="tabular text-sm text-(--ink)/70">{priceFrom(dish)}</span>
                    </span>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--olive) text-white transition-transform group-hover:scale-110" aria-hidden="true">
                      <Plus className="size-5" />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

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

          {categories.map((category, index) => {
            const items = visible.filter((dish) => dish.category === category.id);
            if (!items.length) return null;
            const style = CATEGORY_STYLE[category.id];
            return (
              <section
                key={category.id}
                id={`cat-${category.id}`}
                aria-labelledby={`h-${category.id}`}
                className="scroll-mt-20 pt-6 pb-8"
              >
                {/* Cabeçalho de cardápio impresso: nome em italiano, título e um fio com ornamento */}
                <div className="mb-3 text-center">
                  {style && <p className="text-(--tomato) italic" style={displayFont}>{style.italian}</p>}
                  <h2 id={`h-${category.id}`} className="text-[2rem] leading-tight font-semibold" style={displayFont}>
                    {category.label}
                  </h2>
                  <div className="mt-2 flex items-center justify-center gap-3 text-(--olive)/50" aria-hidden="true">
                    <span className="h-px w-16 bg-current" />
                    <span className="size-1.5 rotate-45 bg-(--tomato)" />
                    <span className="h-px w-16 bg-current" />
                  </div>
                </div>
                <ul className="grid gap-x-8 sm:grid-cols-2">
                  {items.map((dish) => (
                    <li key={dish.id} className="border-b border-dashed border-(--line)">
                      <button type="button" onClick={() => setOpen(dish)} className="group flex w-full items-center gap-4 py-4 text-left">
                        {dish.photo && <Plate src={dish.photo} className="size-20 transition-transform duration-500 group-hover:rotate-12 sm:size-24" />}
                        <span className="min-w-0 flex-1">
                          {/* Nome ....... preço, com pontilhado como no cardápio de papel */}
                          <span className="flex items-baseline gap-2">
                            <span className="text-lg leading-snug font-semibold group-hover:text-(--tomato)" style={displayFont}>{dish.name}</span>
                            <span className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-(--ink)/20" aria-hidden="true" />
                            <span className="tabular shrink-0 font-semibold">{priceFrom(dish).replace("a partir de ", "")}</span>
                          </span>
                          <span className="mt-1 line-clamp-2 block text-[15px] leading-snug text-(--ink)/70">{dish.description}</span>
                          {!!dish.tags?.length && (
                            <span className="mt-2 flex flex-wrap gap-1.5">
                              {dish.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tag === "Mais pedido" ? "bg-(--tomato)/10 text-(--tomato)" : "bg-(--basil)/12 text-(--basil)"}`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                {/* Um recado da Nonna no meio do cardápio */}
                {index === 1 && !query && (
                  <figure className="relative mt-10 overflow-hidden rounded-3xl bg-(--olive) p-7 text-white sm:p-9">
                    <div aria-hidden="true" className="absolute inset-y-0 right-0 w-3 opacity-80" style={checkered} />
                    <blockquote className="max-w-xl text-2xl leading-snug italic" style={displayFont}>
                      “Molho bom não tem pressa. Aqui ele fica quatro horas no fogo, mexendo de vez em quando, como na casa da minha mãe.”
                    </blockquote>
                    <figcaption className="mt-4 text-sm text-white/70">Dona Ida, fundadora da cantina</figcaption>
                  </figure>
                )}
              </section>
            );
          })}
        </main>

        {/* Pedido sempre à vista no computador */}
        <aside className="hidden lg:block" aria-labelledby="pedido-titulo">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-(--line) bg-white">
            <div aria-hidden="true" className="h-2.5 w-full" style={checkered} />
            <div className="p-5">
              <h2 id="pedido-titulo" className="flex items-center gap-2 text-xl font-semibold" style={displayFont}>
                <ShoppingBag className="size-5 text-(--tomato)" aria-hidden="true" />
                Seu pedido
              </h2>
              <CartPanel />
            </div>
          </div>
        </aside>
      </div>

      <footer className="bg-(--olive) text-white/80">
        <div aria-hidden="true" className="h-3 w-full opacity-90" style={checkered} />
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm sm:flex-row sm:justify-between">
          <p className="text-lg text-white" style={displayFont}>Cantina Dona Ida</p>
          <p>{restaurant.neighborhood} · {restaurant.hours}</p>
        </div>
      </footer>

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
