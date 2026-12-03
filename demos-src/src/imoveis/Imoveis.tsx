import { useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router";
import {
  ArrowRight,
  Bath,
  BedDouble,
  CalendarCheck,
  Car,
  ChevronLeft,
  ChevronRight,
  Heart,
  KeyRound,
  MapPin,
  Maximize2,
  MessageCircle,
  Ruler,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import DemoBar from "../shared/DemoBar";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { money, moneyShort, plural } from "../shared/format";
import { useThemeColor, useTitle } from "../shared/hooks";
import { img } from "../shared/img";
import { createStore, useStore } from "../shared/store";
import { lines } from "../shared/whatsapp";
import { agency, districts, properties, types, type Property, type Purpose } from "./data";
import { simulate } from "./finance";

const theme = {
  "--petrol": "#0e4f5c",
  "--petrol-dark": "#0a3a44",
  "--brass": "#a8834a",
  "--ink": "#1b2428",
  "--mist": "#f1f4f4",
  "--line": "#dfe5e6",
  "--focus": "#0e4f5c",
  fontFamily: "'Manrope Variable', system-ui, sans-serif",
} as React.CSSProperties;

const favoritesStore = createStore<string[]>("alameda-favoritos", 1, () => []);

const toggleFavorite = (id: string) =>
  favoritesStore.set((current) =>
    current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
  );

const priceLabel = (p: Property) =>
  p.purpose === "aluguel" ? `${money(p.price).replace(",00", "")}/mês` : moneyShort(p.price);

// ---------------------------------------------------------------

function FavoriteButton({ id, className = "" }: { id: string; className?: string }) {
  const favorites = useStore(favoritesStore);
  const on = favorites.includes(id);
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        toggleFavorite(id);
      }}
      aria-pressed={on}
      aria-label={on ? "Tirar dos favoritos" : "Salvar nos favoritos"}
      className={`grid size-10 place-items-center rounded-full bg-white/95 shadow-sm hover:scale-105 ${className}`}
    >
      <Heart className={`size-5 ${on ? "fill-(--brass) text-(--brass)" : "text-(--ink)"}`} aria-hidden="true" />
    </button>
  );
}

function Specs({ p, compact = false }: { p: Property; compact?: boolean }) {
  const items = [
    { icon: Ruler, label: `${p.area} m²`, show: true },
    { icon: BedDouble, label: plural(p.bedrooms, "quarto", "quartos"), show: p.bedrooms > 0 },
    { icon: Bath, label: plural(p.bathrooms, "banheiro", "banheiros"), show: !compact },
    { icon: Car, label: p.parking ? plural(p.parking, "vaga", "vagas") : "Sem vaga", show: true },
  ].filter((item) => item.show);
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-(--ink)/75 ${compact ? "text-sm" : "text-[15px]"}`}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <Icon className="size-4 text-(--petrol)" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

function PropertyCard({ p, large = false }: { p: Property; large?: boolean }) {
  return (
    <article className="group relative">
      <Link to={`/imoveis/${p.id}`} className="block">
        <div className="relative overflow-hidden rounded-xl bg-(--mist)">
          <img
            src={img(p.photos[0])}
            alt=""
            loading="lazy"
            className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${large ? "aspect-[4/3] lg:aspect-[11/10]" : "aspect-[4/3]"}`}
          />
          <span className="absolute top-3 left-3 rounded-full bg-(--ink)/80 px-3 py-1 text-xs font-semibold text-white">
            {p.purpose === "venda" ? "Venda" : "Aluguel"}
          </span>
        </div>
        <p className="mt-3 text-sm text-(--ink)/60">
          {p.type} em {p.district}
        </p>
        <h3 className={`mt-0.5 line-clamp-2 leading-snug font-semibold group-hover:text-(--petrol) ${large ? "text-2xl" : ""}`}>{p.title}</h3>
        <p className="tabular mt-2 text-xl font-extrabold tracking-tight">{priceLabel(p)}</p>
        <div className="mt-2">
          <Specs p={p} compact />
        </div>
      </Link>
      <FavoriteButton id={p.id} className="absolute top-3 right-3" />
    </article>
  );
}

// ---------------------------------------------------------------

function SearchBar({ initialPurpose = "venda" as Purpose }) {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState<Purpose>(initialPurpose);
  const [type, setType] = useState("");
  const [district, setDistrict] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams({ finalidade: purpose });
        if (type) params.set("tipo", type);
        if (district) params.set("bairro", district);
        navigate(`/imoveis/busca?${params}`);
      }}
      className="rounded-2xl bg-white p-3 shadow-[0_20px_60px_-20px_rgba(14,79,92,.45)] sm:p-4"
    >
      <div className="mb-3 inline-flex rounded-full bg-(--mist) p-1" role="radiogroup" aria-label="Finalidade">
        {(["venda", "aluguel"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={purpose === value}
            onClick={() => setPurpose(value)}
            className="rounded-full px-5 py-2 text-sm font-semibold text-(--ink)/70 aria-checked:bg-(--petrol) aria-checked:text-white"
          >
            {value === "venda" ? "Comprar" : "Alugar"}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="sr-only">Tipo de imóvel</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-(--line) bg-white px-3 py-3">
            <option value="">Todos os tipos</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Bairro</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full rounded-xl border border-(--line) bg-white px-3 py-3">
            <option value="">Todos os bairros</option>
            {districts.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-(--petrol) px-6 py-3 font-semibold text-white hover:bg-(--petrol-dark)">
          <Search className="size-5" aria-hidden="true" />
          Buscar imóveis
        </button>
      </div>
    </form>
  );
}

function Home() {
  useTitle("Alameda Imóveis | Moema e região");
  const [ownerOpen, setOwnerOpen] = useState(false);
  const recent = [...properties].sort((a, b) => a.listedDaysAgo - b.listedDaysAgo).slice(0, 5);
  const featured = properties.find((p) => p.id === "casa-granja") ?? properties[0];
  const serif = { fontFamily: "'Fraunces Variable', Georgia, serif" };
  const districtTiles = districts.map((d) => {
    const list = properties.filter((p) => p.district === d);
    return { name: d, count: list.length, photo: list[0].photos[0], from: Math.min(...list.map((p) => p.price)), rent: list.every((p) => p.purpose === "aluguel") };
  });

  return (
    <>
      {/* Capa: texto à esquerda, mosaico de fotos à direita e a busca por cima das duas */}
      {/* Sem overflow-hidden na seção: a busca sai metade para fora da capa. Só o brilho do fundo é cortado. */}
      <section className="relative bg-[#f4efe6]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -left-32 size-96 rounded-full bg-(--petrol)/8 blur-3xl" />
        </div>
        {/* pb-36 no celular: a busca empilhada é mais alta e a metade dela não pode cobrir os números */}
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pt-12 pb-36 sm:pb-28 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-16 lg:pb-32">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-(--brass)/40 bg-white/60 px-3 py-1 text-sm font-semibold text-(--brass)">
              <Sparkles className="size-4" aria-hidden="true" />
              Imobiliária de bairro, desde 2011
            </p>
            <h1 className="mt-5 text-[2.75rem] leading-[1.02] tracking-tight text-(--petrol-dark) sm:text-[4.1rem]" style={{ ...serif, fontWeight: 600 }}>
              Casa nova em São Paulo, <em className="text-(--brass)">sem rodar</em> a cidade inteira.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-(--ink)/70">
              A gente conhece cada rua da zona sul e oeste. Diga o que procura e a visita sai na mesma semana.
            </p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {[
                [String(properties.length), "imóveis selecionados"],
                [String(districts.length), "bairros atendidos"],
                ["3 dias", "até a primeira visita"],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-(--ink)/60">{label}</dt>
                  <dd className="text-3xl text-(--petrol)" style={{ ...serif, fontWeight: 600 }}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden h-[30rem] lg:block" aria-hidden="true">
            <img src={img("imoveis/capa.webp")} alt="" className="absolute top-0 right-0 h-[78%] w-[72%] rounded-[2rem] object-cover shadow-2xl" />
            <img src={img(featured.photos[0])} alt="" className="absolute bottom-0 left-0 h-[52%] w-[48%] rounded-[1.5rem] border-[6px] border-[#f4efe6] object-cover shadow-xl" />
            <div className="absolute right-6 bottom-6 w-60 rounded-2xl bg-white p-4 shadow-xl">
              <p className="text-xs font-semibold tracking-wide text-(--brass) uppercase">Destaque da semana</p>
              <p className="mt-1 leading-snug font-bold">{featured.type} em {featured.district}</p>
              <p className="tabular mt-1 text-xl font-extrabold text-(--petrol)">{priceLabel(featured)}</p>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 translate-y-1/2 px-5">
          <div className="mx-auto max-w-4xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Destaque grande */}
      <section className="mx-auto mt-40 max-w-6xl px-5 sm:mt-28" aria-labelledby="destaque">
        <div className="grid overflow-hidden rounded-[2rem] bg-(--petrol-dark) text-white lg:grid-cols-[1.25fr_1fr]">
          <div className="grid grid-cols-3 grid-rows-2 gap-1.5 p-1.5">
            <img src={img(featured.photos[0])} alt="" loading="lazy" className="col-span-3 row-span-1 h-full min-h-56 w-full rounded-t-[1.6rem] object-cover lg:col-span-2 lg:row-span-2 lg:rounded-l-[1.6rem] lg:rounded-tr-none" />
            {featured.photos.slice(1, 3).map((photo, i) => (
              <img key={photo} src={img(photo)} alt="" loading="lazy" className={`h-full min-h-32 w-full object-cover ${i === 0 ? "col-span-1 lg:rounded-tr-[1.6rem]" : "col-span-2 lg:col-span-1"}`} />
            ))}
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="text-sm font-semibold tracking-[0.2em] text-(--brass) uppercase">Destaque da semana</p>
            <h2 id="destaque" className="mt-3 text-3xl leading-tight sm:text-4xl" style={{ ...serif, fontWeight: 600 }}>{featured.title}</h2>
            <p className="mt-2 flex items-center gap-1.5 text-white/70"><MapPin className="size-4" aria-hidden="true" />{featured.district}, {featured.city}</p>
            <p className="mt-4 line-clamp-3 text-white/80">{featured.description}</p>
            <div className="mt-5 [&_li]:text-white/85 [&_svg]:text-(--brass)">
              <Specs p={featured} />
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <p className="tabular text-3xl font-extrabold">{priceLabel(featured)}</p>
              <Link to={`/imoveis/${featured.id}`} className="inline-flex items-center gap-2 rounded-xl bg-(--brass) px-5 py-3 font-semibold text-white hover:brightness-95">
                Ver o imóvel
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recentes em mosaico: o primeiro ocupa dois espaços */}
      <section className="mx-auto max-w-6xl px-5 py-16" aria-labelledby="recentes">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-(--brass) uppercase">Novidades</p>
            <h2 id="recentes" className="mt-1 text-3xl tracking-tight sm:text-4xl" style={{ ...serif, fontWeight: 600 }}>
              Chegaram esta semana
            </h2>
          </div>
          <Link to="/imoveis/busca" className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-(--petrol) hover:underline">
            Ver todos os {properties.length}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((p, i) => (
            <div key={p.id} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}>
              <PropertyCard p={p} large={i === 0} />
            </div>
          ))}
        </div>
      </section>

      {/* Bairros em fotos */}
      <section className="bg-(--mist)" aria-labelledby="bairros">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="text-sm font-semibold tracking-[0.2em] text-(--brass) uppercase">Onde estamos</p>
          <h2 id="bairros" className="mt-1 text-3xl tracking-tight sm:text-4xl" style={{ ...serif, fontWeight: 600 }}>
            Explore por bairro
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {districtTiles.map((d, i) => (
              <li key={d.name} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                <Link
                  to={`/imoveis/busca?bairro=${encodeURIComponent(d.name)}`}
                  className="group relative block h-full min-h-40 overflow-hidden rounded-2xl"
                >
                  <img src={img(d.photo)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-(--petrol-dark)/90 via-(--petrol-dark)/20 to-transparent" aria-hidden="true" />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <span className={`block leading-tight ${i === 0 ? "text-3xl" : "text-xl"}`} style={{ ...serif, fontWeight: 600 }}>{d.name}</span>
                    <span className="text-sm text-white/80">
                      {plural(d.count, "imóvel", "imóveis")} · {d.rent ? "aluguel" : `a partir de ${moneyShort(d.from)}`}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Como funciona */}
      <section className="mx-auto max-w-6xl px-5 py-16" aria-labelledby="como">
        <h2 id="como" className="text-3xl tracking-tight sm:text-4xl" style={{ ...serif, fontWeight: 600 }}>Do primeiro clique às chaves</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: Search, title: "Você escolhe", text: "Filtre por bairro, quartos e vagas e salve os favoritos." },
            { icon: CalendarCheck, title: "A gente leva", text: "Visita marcada pelo WhatsApp, com o corretor que conhece a rua." },
            { icon: KeyRound, title: "Chaves na mão", text: "Cuidamos da proposta, da documentação e do financiamento." },
          ].map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border border-(--line) p-6">
              <span className="absolute top-5 right-6 text-5xl text-(--ink)/8" style={{ ...serif, fontWeight: 700 }} aria-hidden="true">{i + 1}</span>
              <span className="grid size-12 place-items-center rounded-xl bg-(--petrol) text-white" aria-hidden="true">
                <step.icon className="size-6" />
              </span>
              <p className="mt-5 text-lg font-bold">{step.title}</p>
              <p className="mt-1 text-(--ink)/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-(--petrol) text-white">
          <img src={img(properties[properties.length - 1].photos[0])} alt="" className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-40 md:block" />
          <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-r from-(--petrol) to-transparent md:block" aria-hidden="true" />
          <div className="relative max-w-xl p-8 sm:p-12">
            <h2 className="text-3xl leading-tight sm:text-4xl" style={{ ...serif, fontWeight: 600 }}>Quer vender ou alugar o seu?</h2>
            <p className="mt-3 text-lg text-white/80">
              Avaliamos o imóvel sem custo, fazemos as fotos e cuidamos das visitas e da documentação.
            </p>
            <button
              type="button"
              onClick={() => setOwnerOpen(true)}
              className="mt-7 rounded-xl bg-(--brass) px-6 py-3.5 font-semibold text-white hover:brightness-95"
            >
              Pedir uma avaliação
            </button>
          </div>
        </div>
      </section>

      <OwnerForm open={ownerOpen} onClose={() => setOwnerOpen(false)} />
    </>
  );
}

function OwnerForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", district: "", type: "Apartamento", purpose: "Vender" });
  const [message, setMessage] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  return (
    <>
      <Modal open={open && !message} onClose={onClose} title="Avaliação do seu imóvel" style={theme}>
        <form
          className="space-y-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (!form.name.trim() || !form.district.trim()) return;
            setMessage(
              lines(
                `Olá, ${agency.name}! Quero ${form.purpose.toLowerCase()} meu imóvel.`,
                `Tipo: ${form.type}`,
                `Bairro: ${form.district.trim()}`,
                `Meu nome: ${form.name.trim()}`,
              ),
            );
          }}
        >
          <label className="block">
            <span className="text-sm font-medium">Seu nome</span>
            <input data-autofocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={(tried && !form.name.trim()) || undefined} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5 aria-invalid:border-red-600" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium">Quero</span>
              <select value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5">
                <option>Vender</option>
                <option>Alugar</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Tipo</span>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5">
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-medium">Bairro do imóvel</span>
            <input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} aria-invalid={(tried && !form.district.trim()) || undefined} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5 aria-invalid:border-red-600" />
          </label>
          {tried && (!form.name.trim() || !form.district.trim()) && (
            <p className="text-sm text-red-700">Preencha o nome e o bairro.</p>
          )}
          <button type="submit" className="w-full rounded-xl bg-(--petrol) py-3 font-semibold text-white">
            Enviar pelo WhatsApp
          </button>
        </form>
      </Modal>
      {message && (
        <WhatsAppPreview
          open
          business={agency.name}
          message={message}
          onClose={() => {
            setMessage(null);
            onClose();
          }}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------

const sorts = {
  recentes: { label: "Mais recentes", fn: (a: Property, b: Property) => a.listedDaysAgo - b.listedDaysAgo },
  menor: { label: "Menor preço", fn: (a: Property, b: Property) => a.price - b.price },
  maior: { label: "Maior preço", fn: (a: Property, b: Property) => b.price - a.price },
  area: { label: "Maior área", fn: (a: Property, b: Property) => b.area - a.area },
};

function Filters({ params, set }: { params: URLSearchParams; set: (key: string, value: string) => void }) {
  const purpose = params.get("finalidade") ?? "";
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-sm font-semibold">Finalidade</legend>
        <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-(--mist) p-1">
          {[
            ["", "Todos"],
            ["venda", "Comprar"],
            ["aluguel", "Alugar"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={purpose === value}
              onClick={() => set("finalidade", value)}
              className="rounded-lg py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-(--petrol) aria-pressed:shadow-sm"
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="text-sm font-semibold">Tipo</span>
        <select value={params.get("tipo") ?? ""} onChange={(e) => set("tipo", e.target.value)} className="mt-2 w-full rounded-lg border border-(--line) bg-white px-3 py-2.5">
          <option value="">Todos</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Bairro</span>
        <select value={params.get("bairro") ?? ""} onChange={(e) => set("bairro", e.target.value)} className="mt-2 w-full rounded-lg border border-(--line) bg-white px-3 py-2.5">
          <option value="">Todos</option>
          {districts.map((d) => <option key={d}>{d}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Quartos</legend>
        <div className="mt-2 flex gap-1">
          {["", "1", "2", "3", "4"].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={(params.get("quartos") ?? "") === n}
              onClick={() => set("quartos", n)}
              className="flex-1 rounded-lg border border-(--line) py-2 text-sm aria-pressed:border-(--petrol) aria-pressed:bg-(--petrol) aria-pressed:text-white"
            >
              {n ? `${n}+` : "Todos"}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">Vagas</legend>
        <div className="mt-2 flex gap-1">
          {["", "1", "2", "3"].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={(params.get("vagas") ?? "") === n}
              onClick={() => set("vagas", n)}
              className="flex-1 rounded-lg border border-(--line) py-2 text-sm aria-pressed:border-(--petrol) aria-pressed:bg-(--petrol) aria-pressed:text-white"
            >
              {n ? `${n}+` : "Todas"}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function SearchPage() {
  useTitle("Buscar imóveis | Alameda Imóveis");
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const sort = (params.get("ordem") ?? "recentes") as keyof typeof sorts;

  const results = useMemo(() => {
    const purpose = params.get("finalidade");
    const type = params.get("tipo");
    const district = params.get("bairro");
    const bedrooms = Number(params.get("quartos") ?? 0);
    const parking = Number(params.get("vagas") ?? 0);
    return properties
      .filter((p) => !purpose || p.purpose === purpose)
      .filter((p) => !type || p.type === type)
      .filter((p) => !district || p.district === district)
      .filter((p) => p.bedrooms >= bedrooms)
      .filter((p) => p.parking >= parking)
      .sort(sorts[sort]?.fn ?? sorts.recentes.fn);
  }, [params, sort]);

  const active = ["finalidade", "tipo", "bairro", "quartos", "vagas"].filter((k) => params.get(k)).length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Imóveis</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-6">
            <Filters params={params} set={set} />
            {active > 0 && (
              <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-5 text-sm font-semibold text-(--petrol) underline">
                Limpar filtros
              </button>
            )}
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-(--ink)/70" aria-live="polite">
              {plural(results.length, "imóvel encontrado", "imóveis encontrados")}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-(--line) px-3 py-2 text-sm font-semibold lg:hidden"
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filtros{active ? ` (${active})` : ""}
              </button>
              <label className="flex items-center gap-2 text-sm">
                <span className="hidden sm:inline">Ordenar por</span>
                <select value={sort} onChange={(e) => set("ordem", e.target.value === "recentes" ? "" : e.target.value)} className="rounded-lg border border-(--line) bg-white px-3 py-2">
                  {Object.entries(sorts).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {results.length ? (
            <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => <PropertyCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-(--line) p-10 text-center">
              <p className="text-lg font-semibold">Nenhum imóvel com esses filtros.</p>
              <p className="mt-1 text-(--ink)/65">Tente outro bairro ou menos quartos, ou peça para a Renata avisar quando aparecer.</p>
              <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-4 rounded-xl bg-(--petrol) px-5 py-2.5 font-semibold text-white">
                Ver todos os imóveis
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros" style={theme}
        footer={<button type="button" onClick={() => setFiltersOpen(false)} className="w-full rounded-xl bg-(--petrol) py-3 font-semibold text-white">Ver {plural(results.length, "imóvel", "imóveis")}</button>}>
        <Filters params={params} set={set} />
      </Modal>
    </div>
  );
}

// ---------------------------------------------------------------

/** Mapa ilustrado (sem serviço de mapas): só mostra a região */
function IllustratedMap({ p }: { p: Property }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-(--line) bg-[#eef1ec]">
      <svg viewBox="0 0 100 60" className="block h-52 w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <path d="M-5 42 C 20 30, 40 50, 60 38 S 95 30, 110 36" stroke="#b9d3dc" strokeWidth="5" fill="none" />
        {[10, 26, 42, 58, 74, 90].map((x) => <path key={x} d={`M${x} -5 L ${x + 6} 65`} stroke="#fff" strokeWidth="1.6" />)}
        {[8, 20, 32, 48].map((y) => <path key={y} d={`M-5 ${y} L 105 ${y - 4}`} stroke="#fff" strokeWidth="1.6" />)}
        <rect x="62" y="12" width="14" height="10" rx="2" fill="#cfe1c4" />
      </svg>
      <div className="absolute" style={{ left: `${p.pin[0]}%`, top: `${p.pin[1]}%`, transform: "translate(-50%,-100%)" }}>
        <MapPin className="size-9 fill-(--petrol) text-white drop-shadow" aria-hidden="true" />
      </div>
      <p className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-xs font-medium">
        {p.street}, {p.district}. O número exato vai na visita.
      </p>
    </div>
  );
}

function Simulator({ p }: { p: Property }) {
  const [down, setDown] = useState(20);
  const [years, setYears] = useState(30);
  const rate = 0.115;
  const sim = simulate(p.price, (p.price * down) / 100, years, rate);

  return (
    <section aria-labelledby="sim" className="rounded-2xl border border-(--line) p-5">
      <h2 id="sim" className="text-lg font-bold">Simule o financiamento</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="flex justify-between text-sm font-medium">
            Entrada <span className="tabular">{down}% ({moneyShort((p.price * down) / 100)})</span>
          </span>
          <input type="range" min={20} max={80} step={5} value={down} onChange={(e) => setDown(Number(e.target.value))} className="mt-2 w-full accent-(--petrol)" />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm font-medium">
            Prazo <span className="tabular">{years} anos</span>
          </span>
          <input type="range" min={5} max={35} step={5} value={years} onChange={(e) => setYears(Number(e.target.value))} className="mt-2 w-full accent-(--petrol)" />
        </label>
      </div>
      <div className="tabular mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-(--mist) p-4">
          <p className="text-sm text-(--ink)/65">Parcela fixa (tabela Price)</p>
          <p className="text-2xl font-extrabold">{money(sim.price)}</p>
        </div>
        <div className="rounded-xl bg-(--mist) p-4">
          <p className="text-sm text-(--ink)/65">SAC: começa em</p>
          <p className="text-2xl font-extrabold">{money(sim.sacFirst)}</p>
          <p className="text-sm text-(--ink)/65">e termina em {money(sim.sacLast)}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-(--ink)/55">
        Valor financiado de {moneyShort(sim.financed)}, juros de 11,5% ao ano, sem seguros e taxas.
        Simulação aproximada: o banco faz a conta final.
      </p>
    </section>
  );
}

function VisitForm({ p }: { p: Property }) {
  const [form, setForm] = useState({ name: "", day: "", period: "Manhã" });
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const invalid = !form.name.trim() || !form.day;

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (invalid) return;
        const date = new Date(`${form.day}T12:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
        setMessage(
          lines(
            `Olá! Quero visitar o imóvel *${p.title}* (${p.district}, cód. ${p.id}).`,
            `Melhor dia: ${date}, de ${form.period.toLowerCase()}.`,
            `Meu nome: ${form.name.trim()}`,
          ),
        );
      }}
    >
      <label className="block">
        <span className="text-sm font-medium">Seu nome</span>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={(tried && !form.name.trim()) || undefined} className="mt-1 w-full rounded-lg border border-(--line) px-3 py-2.5 aria-invalid:border-red-600" />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-sm font-medium">Dia</span>
          <input type="date" value={form.day} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setForm({ ...form, day: e.target.value })} aria-invalid={(tried && !form.day) || undefined} className="mt-1 w-full rounded-lg border border-(--line) px-2 py-2.5 aria-invalid:border-red-600" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Período</span>
          <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="mt-1 w-full rounded-lg border border-(--line) px-2 py-2.5">
            <option>Manhã</option>
            <option>Tarde</option>
            <option>Noite</option>
          </select>
        </label>
      </div>
      {tried && invalid && <p className="text-sm text-red-700">Diga seu nome e o dia da visita.</p>}
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--petrol) py-3 font-semibold text-white hover:bg-(--petrol-dark)">
        <MessageCircle className="size-5" aria-hidden="true" />
        Agendar visita pelo WhatsApp
      </button>
      {message && <WhatsAppPreview open business={agency.name} message={message} onClose={() => setMessage(null)} />}
    </form>
  );
}

function Detail() {
  const { id } = useParams();
  const p = properties.find((x) => x.id === id);
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  useTitle(p ? `${p.title} | Alameda Imóveis` : "Alameda Imóveis");

  if (!p) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 text-center">
        <p className="text-xl font-bold">Esse imóvel saiu do ar.</p>
        <Link to="/imoveis/busca" className="mt-3 inline-block font-semibold text-(--petrol) underline">Ver outros imóveis</Link>
      </div>
    );
  }

  const go = (delta: number) => setPhoto((n) => (n + delta + p.photos.length) % p.photos.length);
  const similar = properties.filter((x) => x.id !== p.id && x.purpose === p.purpose).slice(0, 3);
  const monthly = p.purpose === "aluguel" ? p.price + p.condo + p.iptu : 0;

  return (
    <div className="mx-auto max-w-6xl px-5 py-6">
      <Link to="/imoveis/busca" className="inline-flex items-center gap-1 text-sm font-semibold text-(--petrol) hover:underline">
        <ChevronLeft className="size-4" aria-hidden="true" />
        Todos os imóveis
      </Link>

      <div className="mt-4 grid gap-3 md:h-[30rem] md:grid-cols-[2fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-(--mist)">
          <img src={img(p.photos[photo])} alt={`Foto ${photo + 1} de ${p.photos.length}: ${p.title}`} className="aspect-[16/10] h-full w-full object-cover md:aspect-auto" />
          {p.photos.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow" aria-label="Foto anterior">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(1)} className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow" aria-label="Próxima foto">
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </>
          )}
          <button type="button" onClick={() => setZoom(true)} className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold shadow">
            <Maximize2 className="size-4" aria-hidden="true" />
            {photo + 1}/{p.photos.length}
          </button>
          <FavoriteButton id={p.id} className="absolute top-3 right-3" />
        </div>
        <div className={`hidden min-h-0 gap-3 md:grid ${p.photos.length > 2 ? "md:grid-rows-2" : "md:grid-rows-1"}`}>
          {p.photos.filter((_, i) => i !== photo).slice(0, 2).map((src) => (
            <button key={src} type="button" onClick={() => setPhoto(p.photos.indexOf(src))} className="min-h-0 overflow-hidden rounded-2xl" aria-label="Ver esta foto">
              <img src={img(src)} alt="" className="h-full w-full object-cover hover:scale-[1.03]" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="text-(--ink)/60">{p.type} para {p.purpose === "venda" ? "comprar" : "alugar"} em {p.district}, {p.city}</p>
          <h1 className="mt-1 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{p.title}</h1>
          <div className="mt-4">
            <Specs p={p} />
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-(--ink)/80">{p.description}</p>

          <h2 className="mt-8 text-lg font-bold">O que tem</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.features.map((f) => (
              <li key={f} className="rounded-full bg-(--mist) px-3 py-1.5 text-sm font-medium">{f}</li>
            ))}
          </ul>

          <h2 className="mt-8 text-lg font-bold">Localização</h2>
          <div className="mt-3">
            <IllustratedMap p={p} />
          </div>

          {p.purpose === "venda" && (
            <div className="mt-8">
              <Simulator p={p} />
            </div>
          )}
        </div>

        <aside>
          <div className="sticky top-6 rounded-2xl border border-(--line) p-5 shadow-[0_20px_50px_-30px_rgba(14,79,92,.5)]">
            <p className="text-sm text-(--ink)/60">{p.purpose === "venda" ? "Valor de venda" : "Aluguel"}</p>
            <p className="tabular text-3xl font-extrabold tracking-tight">{priceLabel(p)}</p>
            <dl className="tabular mt-3 space-y-1 border-t border-(--line) pt-3 text-sm">
              <div className="flex justify-between"><dt>Condomínio</dt><dd>{p.condo ? money(p.condo) : "Não tem"}</dd></div>
              <div className="flex justify-between"><dt>IPTU por mês</dt><dd>{money(p.iptu)}</dd></div>
              {monthly > 0 && (
                <div className="flex justify-between pt-1 font-bold"><dt>Total por mês</dt><dd>{money(monthly)}</dd></div>
              )}
            </dl>
            <div className="mt-5 flex items-center gap-3 border-t border-(--line) pt-5">
              <span className="grid size-11 place-items-center rounded-full bg-(--petrol) font-bold text-white">RA</span>
              <div>
                <p className="font-semibold">{agency.broker}</p>
                <p className="text-xs text-(--ink)/60">{agency.creci}</p>
              </div>
            </div>
            <div className="mt-4">
              <VisitForm p={p} />
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16" aria-labelledby="parecidos">
          <h2 id="parecidos" className="text-2xl font-extrabold tracking-tight">Outros para {p.purpose === "venda" ? "comprar" : "alugar"}</h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((x) => <PropertyCard key={x.id} p={x} />)}
          </div>
        </section>
      )}

      <Modal open={zoom} onClose={() => setZoom(false)} title={`Foto ${photo + 1} de ${p.photos.length}`} width="64rem" style={theme}>
        <img src={img(p.photos[photo])} alt={p.title} className="w-full rounded-lg" />
        <div className="mt-3 flex justify-center gap-2">
          <button type="button" onClick={() => go(-1)} className="rounded-lg border border-(--line) px-4 py-2 font-semibold">Anterior</button>
          <button type="button" onClick={() => go(1)} className="rounded-lg border border-(--line) px-4 py-2 font-semibold">Próxima</button>
        </div>
      </Modal>
    </div>
  );
}

function Favorites() {
  useTitle("Favoritos | Alameda Imóveis");
  const favorites = useStore(favoritesStore);
  const list = properties.filter((p) => favorites.includes(p.id));
  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Seus favoritos</h1>
      {list.length ? (
        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <PropertyCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-(--line) p-10 text-center">
          <Heart className="mx-auto size-8 text-(--brass)" aria-hidden="true" />
          <p className="mt-3 text-lg font-semibold">Nenhum favorito ainda.</p>
          <p className="text-(--ink)/65">Toque no coração de um imóvel para guardar aqui e comparar depois.</p>
          <Link to="/imoveis/busca" className="mt-4 inline-block rounded-xl bg-(--petrol) px-5 py-2.5 font-semibold text-white">Ver imóveis</Link>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------

export default function Imoveis() {
  useThemeColor("#0e4f5c");
  const favorites = useStore(favoritesStore);

  const nav = "rounded-lg px-3 py-2 text-[15px] font-semibold hover:bg-(--mist) aria-[current=page]:text-(--petrol)";

  return (
    <div style={theme} className="min-h-dvh bg-white text-(--ink)">
      <DemoBar onReset={() => favoritesStore.reset()} />
      <header className="border-b border-(--line) bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-3">
          <Link to="/imoveis" className="mr-auto flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-(--petrol) text-sm text-white">A</span>
            Alameda <span className="font-medium text-(--ink)/60">Imóveis</span>
          </Link>
          <nav aria-label="Principal" className="flex items-center">
            <Link to="/imoveis/busca?finalidade=venda" className={`${nav} hidden sm:block`}>Comprar</Link>
            <Link to="/imoveis/busca?finalidade=aluguel" className={`${nav} hidden sm:block`}>Alugar</Link>
            <NavLink to="/imoveis/favoritos" className={`${nav} inline-flex items-center gap-1.5`}>
              <Heart className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Favoritos</span>
              {favorites.length > 0 && <span className="rounded-full bg-(--brass) px-1.5 text-xs text-white">{favorites.length}</span>}
            </NavLink>
          </nav>
        </div>
      </header>

      <Routes>
        <Route index element={<Home />} />
        <Route path="busca" element={<SearchPage />} />
        <Route path="favoritos" element={<Favorites />} />
        <Route path=":id" element={<Detail />} />
      </Routes>

      <footer className="mt-10 bg-(--petrol-dark) text-white/80">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:grid-cols-3">
          <div>
            <p className="text-lg font-extrabold text-white">Alameda Imóveis</p>
            <p className="mt-1 text-sm">{agency.creci}</p>
          </div>
          <p className="text-sm">{agency.address}<br />São Paulo, SP</p>
          <p className="text-sm">{agency.phone}<br />Seg a sáb, das 9h às 18h</p>
        </div>
      </footer>
    </div>
  );
}
