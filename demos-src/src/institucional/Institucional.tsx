import { useState } from "react";
import { Link, useParams } from "react-router";
import { Check, Clock, Mail, MapPin, Menu, MessageCircle, Phone, Plus } from "lucide-react";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/space-grotesk";
import DemoBar from "../shared/DemoBar";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { initials, money } from "../shared/format";
import { useThemeColor, useTitle } from "../shared/hooks";
import { img } from "../shared/img";
import { lines } from "../shared/whatsapp";
import { offices, type Office, type Project } from "./data";

// Rolagem até a seção sem mexer no # (o # é das rotas)
const scrollTo = (id: string) => (event: React.MouseEvent) => {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function Heading({ office, children, id, className = "" }: { office: Office; children: React.ReactNode; id?: string; className?: string }) {
  const serif = office.slug === "advocacia";
  return (
    <h2
      id={id}
      className={`tracking-tight ${serif ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"} ${className}`}
      style={{ fontFamily: office.fonts.display, fontWeight: office.displayWeight }}
    >
      {children}
    </h2>
  );
}

function Plans({ office }: { office: Office }) {
  const [employees, setEmployees] = useState(2);
  const [chosen, setChosen] = useState(1);
  const plans = office.plans!;
  const price = (i: number) => plans[i].base + (i === 0 ? 0 : plans[i].perEmployee * employees);

  return (
    <section id="planos" className="bg-(--soft) py-20" aria-labelledby="planos-t">
      <div className="mx-auto max-w-6xl px-5">
        <Heading office={office} id="planos-t">Quanto custa por mês</Heading>
        <p className="mt-3 max-w-xl text-lg text-(--ink)/75">Escolha o tipo de empresa e o número de funcionários. O preço já sai certo, sem taxa escondida.</p>

        <label className="mt-8 block max-w-md">
          <span className="flex justify-between font-semibold">
            Funcionários registrados <span className="tabular">{employees}</span>
          </span>
          <input type="range" min={0} max={20} value={employees} onChange={(e) => setEmployees(Number(e.target.value))} className="mt-3 w-full accent-(--accent)" />
        </label>

        <div className="mt-8 grid gap-4 md:grid-cols-3" role="radiogroup" aria-label="Plano">
          {plans.map((plan, i) => (
            <button
              key={plan.name}
              type="button"
              role="radio"
              aria-checked={chosen === i}
              onClick={() => setChosen(i)}
              className="rounded-2xl border-2 border-transparent bg-white p-6 text-left shadow-sm aria-checked:border-(--accent)"
            >
              <p className="text-xl font-extrabold">{plan.name}</p>
              <p className="text-sm text-(--ink)/65">{plan.forWhom}</p>
              <p className="tabular mt-4 text-3xl font-extrabold">
                {money(price(i)).replace(",00", "")}<span className="text-base font-medium text-(--ink)/60">/mês</span>
              </p>
              {i === 0 && employees > 1 && <p className="mt-1 text-xs text-(--ink)/60">MEI pode ter 1 funcionário.</p>}
              <ul className="mt-4 space-y-1.5 text-sm">
                {plan.includes.map((item) => (
                  <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-(--accent)" aria-hidden="true" />{item}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>
        <a href="#contato" onClick={scrollTo("contato")} className="mt-8 inline-block rounded-full bg-(--accent) px-6 py-3.5 font-semibold text-(--accent-ink)">
          Contratar o plano {plans[chosen].name}
        </a>
      </div>
    </section>
  );
}

function Portfolio({ office }: { office: Office }) {
  const [filter, setFilter] = useState<"Todos" | Project["kind"]>("Todos");
  const [open, setOpen] = useState<Project | null>(null);
  const projects = office.projects!.filter((p) => filter === "Todos" || p.kind === filter);

  return (
    <section id="projetos" className="py-20" aria-labelledby="projetos-t">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Heading office={office} id="projetos-t">Projetos</Heading>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar projetos">
            {(["Todos", "Residencial", "Interiores", "Comercial"] as const).map((kind) => (
              <button key={kind} type="button" aria-pressed={filter === kind} onClick={() => setFilter(kind)} className="rounded-full px-4 py-2 text-sm text-(--ink)/70 aria-pressed:bg-(--ink) aria-pressed:text-white">
                {kind}
              </button>
            ))}
          </div>
        </div>
        {/* linhas de altura fixa: cada foto cobre a célula inteira, e a primeira ocupa 2 × 2 */}
        <ul className="mt-8 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[16rem] lg:grid-cols-3">
          {projects.map((project, i) => (
            <li key={project.title} className={i === 0 && filter === "Todos" ? "row-span-2 sm:col-span-2" : ""}>
              <button type="button" onClick={() => setOpen(project)} className="group relative block h-full w-full overflow-hidden text-left">
                <img src={img(project.photo)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12 text-white">
                  <span className="block text-lg font-medium">{project.title}</span>
                  <span className="text-sm text-white/80">{project.kind}, {project.place}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ""} width="60rem" style={{ ...office.theme, fontFamily: office.fonts.body }}>
        {open && (
          <>
            <img src={img(open.photo)} alt={open.title} className="w-full" />
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[["Tipo", open.kind], ["Local", open.place], ["Ano", String(open.year)], ["Área", open.area]].map(([k, v]) => (
                <div key={k}><dt className="text-(--ink)/55">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </>
        )}
      </Modal>
    </section>
  );
}

function ContactForm({ office }: { office: Office }) {
  const empty = { name: "", contact: "", subject: office.contact.subjects[0], message: "" };
  const [form, setForm] = useState(empty);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [whats, setWhats] = useState(false);

  const errors = {
    name: !form.name.trim() ? "Diga seu nome." : "",
    contact: !/\S+@\S+\.\S+/.test(form.contact) && form.contact.replace(/\D/g, "").length < 10 ? "Informe um e-mail ou telefone com DDD." : "",
    message: form.message.trim().length < 10 ? "Conte um pouco mais, em pelo menos 10 letras." : "",
  };
  const invalid = Object.values(errors).some(Boolean);

  const whatsMessage = lines(
    `Olá, ${office.short}! Meu nome é ${form.name.trim() || "..."}.`,
    `${office.contact.subjectLabel}: ${form.subject}`,
    form.message.trim(),
  );

  if (sent) {
    return (
      <div className="rounded-2xl border border-(--line) bg-white p-8" role="status">
        <Check className="size-10 rounded-full bg-(--accent) p-2 text-(--accent-ink)" aria-hidden="true" />
        <p className="mt-4 text-xl font-semibold">Recebemos sua mensagem, {form.name.split(" ")[0]}.</p>
        <p className="mt-2 text-(--ink)/70">
          Respondemos em até um dia útil no {/\S+@\S+/.test(form.contact) ? "e-mail" : "telefone"} {form.contact}. Nesta demonstração nada foi enviado de verdade.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => setWhats(true)} className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-5 py-3 font-semibold text-(--accent-ink)">
            <MessageCircle className="size-5" aria-hidden="true" />
            Prefiro falar pelo WhatsApp
          </button>
          <button type="button" onClick={() => { setForm(empty); setSent(false); setTried(false); }} className="rounded-full border border-(--line) px-5 py-3 font-semibold">
            Enviar outra mensagem
          </button>
        </div>
        {whats && <WhatsAppPreview open business={office.name} message={whatsMessage} onClose={() => setWhats(false)} />}
      </div>
    );
  }

  const field = "mt-1 w-full rounded-lg border border-(--line) bg-white px-3 py-3 aria-invalid:border-red-600";

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!invalid) setSent(true);
      }}
      className="space-y-4 rounded-2xl border border-(--line) bg-white p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Nome</span>
          <input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={(tried && !!errors.name) || undefined} className={field} />
          {tried && errors.name && <span className="mt-1 block text-xs text-red-700">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="text-sm font-medium">E-mail ou telefone</span>
          <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} aria-invalid={(tried && !!errors.contact) || undefined} className={field} />
          {tried && errors.contact && <span className="mt-1 block text-xs text-red-700">{errors.contact}</span>}
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-medium">{office.contact.subjectLabel}</span>
        <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={field}>
          {office.contact.subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Mensagem</span>
        <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={(tried && !!errors.message) || undefined} className={`${field} resize-y`} />
        {tried && errors.message && <span className="mt-1 block text-xs text-red-700">{errors.message}</span>}
      </label>
      <button type="submit" className="w-full rounded-full bg-(--accent) py-3.5 font-semibold text-(--accent-ink) hover:brightness-110 sm:w-auto sm:px-8">
        Enviar mensagem
      </button>
    </form>
  );
}

export default function Institucional() {
  const { area = "" } = useParams();
  const office = offices[area];
  useTitle(office ? office.name : "Site institucional");
  useThemeColor(office?.theme["--accent"] ?? "#ffffff");
  const [menu, setMenu] = useState(false);

  if (!office) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-xl font-semibold">Esse site não existe.</p>
          <Link to="/" className="mt-2 inline-block underline">Ver as demos</Link>
        </div>
      </div>
    );
  }

  const legal = office.slug === "advocacia";
  const arch = office.slug === "arquitetura";
  const special = office.plans ? { id: "planos", label: "Planos" } : office.projects ? { id: "projetos", label: "Projetos" } : null;
  const nav = [
    { id: "sobre", label: "Sobre" },
    ...(special ? [special] : []),
    { id: "servicos", label: office.servicesTitle },
    { id: "equipe", label: "Equipe" },
    { id: "contato", label: "Contato" },
  ];
  const display = { fontFamily: office.fonts.display, fontWeight: office.displayWeight };

  return (
    <div style={{ ...office.theme, fontFamily: office.fonts.body } as React.CSSProperties} className="min-h-dvh bg-white text-(--ink)">
      <DemoBar />

      <header className="sticky top-0 z-30 border-b border-(--line) bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
          <p className={`mr-auto ${legal ? "text-2xl" : "text-lg"}`} style={display}>
            {office.name}
          </p>
          <nav aria-label="Seções" className="hidden items-center gap-6 text-[15px] md:flex">
            {nav.map((item) => (
              <a key={item.id} href={`#${item.id}`} onClick={scrollTo(item.id)} className="text-(--ink)/75 hover:text-(--ink)">
                {item.label}
              </a>
            ))}
          </nav>
          <button type="button" onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-lg border border-(--line) md:hidden" aria-label="Abrir menu">
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <Modal open={menu} onClose={() => setMenu(false)} title={office.short} variant="drawer" width="20rem" style={{ ...office.theme, fontFamily: office.fonts.body }}>
        <nav aria-label="Seções" className="flex flex-col">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                // o # é das rotas: impede a navegação e rola depois de fechar o menu
                e.preventDefault();
                setMenu(false);
                setTimeout(() => document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" }), 80);
              }}
              className="border-b border-(--line) py-4 text-lg"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </Modal>

      {/* Capa: cada escritório tem a sua composição */}
      {arch ? (
        <section>
          <img src={img(office.hero)} alt="" className="h-[58vh] min-h-80 w-full object-cover" />
          <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h1 className="text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl" style={display}>{office.tagline}</h1>
            <p className="text-lg text-(--ink)/75">{office.intro}</p>
          </div>
        </section>
      ) : (
        <section className={legal ? "" : "bg-(--soft)"}>
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
            <div>
              {legal && <div className="mb-6 h-px w-20 bg-(--gold)" aria-hidden="true" />}
              <h1 className={`leading-[1.02] tracking-tight ${legal ? "text-5xl sm:text-7xl" : "text-4xl sm:text-6xl"}`} style={display}>
                {office.tagline}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-(--ink)/75">{office.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contato" onClick={scrollTo("contato")} className="rounded-full bg-(--accent) px-6 py-3.5 font-semibold text-(--accent-ink) hover:brightness-110">
                  {legal ? "Agendar uma consulta" : "Falar com um contador"}
                </a>
                <a href={`#${special?.id ?? "servicos"}`} onClick={scrollTo(special?.id ?? "servicos")} className="rounded-full border border-(--ink)/20 px-6 py-3.5 font-semibold hover:border-(--ink)">
                  {special ? `Ver ${special.label.toLowerCase()}` : `Ver ${office.servicesTitle.toLowerCase()}`}
                </a>
              </div>
            </div>
            <img src={img(office.hero)} alt="" className={`w-full object-cover ${legal ? "aspect-[4/5]" : "aspect-[4/3] rounded-3xl"}`} />
          </div>
        </section>
      )}

      <section id="sobre" className="scroll-mt-20 py-20" aria-labelledby="sobre-t">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2 md:items-center">
          <img src={img(office.about.photo)} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover ${legal ? "" : "rounded-2xl"}`} />
          <div>
            <Heading office={office} id="sobre-t">{office.about.title}</Heading>
            {office.about.text.map((p) => (
              <p key={p.slice(0, 20)} className={`mt-4 text-lg text-(--ink)/80 ${legal ? "leading-[1.75]" : "leading-relaxed"}`}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {office.plans && <Plans office={office} />}
      {office.projects && <Portfolio office={office} />}

      <section id="servicos" className={`scroll-mt-20 py-20 ${office.plans ? "" : "bg-(--soft)"}`} aria-labelledby="serv-t">
        <div className="mx-auto max-w-6xl px-5">
          <Heading office={office} id="serv-t">{office.servicesTitle}</Heading>
          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {office.services.map((s) => (
              <li key={s.title} className="border-t border-(--ink)/15 py-6">
                <p className={`text-xl ${legal ? "" : "font-semibold"}`} style={legal ? display : undefined}>{s.title}</p>
                <p className="mt-2 text-(--ink)/70">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20" aria-labelledby="passos-t">
        <div className="mx-auto max-w-6xl px-5">
          <Heading office={office} id="passos-t">{office.stepsTitle}</Heading>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {office.steps.map((step, i) => (
              <li key={step.title}>
                <span className="tabular text-sm font-semibold text-(--accent)">Passo {i + 1}</span>
                <p className="mt-1 text-lg font-semibold">{step.title}</p>
                <p className="mt-1 text-(--ink)/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="equipe" className="scroll-mt-20 bg-(--soft) py-20" aria-labelledby="eq-t">
        <div className="mx-auto max-w-6xl px-5">
          <Heading office={office} id="eq-t">Equipe</Heading>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {office.team.map((person) => (
              <li key={person.name}>
                <span className={`grid size-16 place-items-center text-xl font-semibold ${legal ? "bg-(--accent) text-(--gold)" : "rounded-full bg-(--accent) text-(--accent-ink)"}`} aria-hidden="true">
                  {initials(person.name)}
                </span>
                <p className="mt-4 text-lg font-semibold">{person.name}</p>
                <p className="text-(--ink)/75">{person.role}</p>
                <p className="mt-1 text-sm text-(--ink)/55">{person.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20" aria-label="Depoimentos">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-2">
          {office.testimonials.map((t) => (
            <figure key={t.author}>
              <blockquote className={`${legal ? "text-3xl leading-snug" : "text-2xl leading-snug"}`} style={legal ? display : { fontWeight: 500 }}>
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-4 text-(--ink)/70">
                <strong className="text-(--ink)">{t.author}</strong>, {t.context}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="border-t border-(--line) py-20" aria-labelledby="faq-t">
        <div className="mx-auto max-w-3xl px-5">
          <Heading office={office} id="faq-t">Perguntas frequentes</Heading>
          <div className="mt-8 divide-y divide-(--line) border-y border-(--line)">
            {office.faq.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-(--ink)/75">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contato" className="scroll-mt-20 bg-(--soft) py-20" aria-labelledby="ct-t">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Heading office={office} id="ct-t">{office.contact.title}</Heading>
            <ul className="mt-8 space-y-4 text-(--ink)/80">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-(--gold)" aria-hidden="true" />{office.contact.address}</li>
              <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-(--gold)" aria-hidden="true" />{office.contact.hours}</li>
              <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-(--gold)" aria-hidden="true" />{office.contact.phone}</li>
              <li className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-(--gold)" aria-hidden="true" />{office.contact.email}</li>
            </ul>
          </div>
          <ContactForm office={office} />
        </div>
      </section>

      <footer className="bg-(--accent) text-(--accent-ink)">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm opacity-90 sm:flex-row sm:justify-between">
          <p style={display} className="text-base">{office.name}</p>
          <p>Site de demonstração. Empresa, pessoas e dados fictícios.</p>
        </div>
      </footer>
    </div>
  );
}
