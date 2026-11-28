import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import "@fontsource-variable/inter";
import { useTitle } from "../shared/hooks";

// Página inicial das demos (demos/#/). Segue o visual do portfólio.

interface Entry {
  name: string;
  forWhom: string;
  links: { label: string; to: string }[];
}

const groups: { title: string; entries: Entry[] }[] = [
  {
    title: "Cardápios",
    entries: [
      {
        name: "Cardápio digital com pedido pelo WhatsApp",
        forWhom: "Cantina Dona Ida, restaurante italiano",
        links: [{ label: "Abrir", to: "/cardapio" }],
      },
      {
        name: "Cardápio com realidade aumentada",
        forWhom: "Brasa Lab, hamburgueria",
        links: [{ label: "Abrir", to: "/cardapio-ar" }],
      },
    ],
  },
  {
    title: "Sites com catálogo",
    entries: [
      {
        name: "Site de imobiliária e corretor",
        forWhom: "Alameda Imóveis",
        links: [{ label: "Abrir", to: "/imoveis" }],
      },
      {
        name: "Catálogo com orçamento pelo WhatsApp",
        forWhom: "Três ramos, um para cada loja",
        links: [
          { label: "Material de construção", to: "/catalogo/material-de-construcao" },
          { label: "Móveis planejados", to: "/catalogo/moveis-planejados" },
          { label: "Marmoraria", to: "/catalogo/marmoraria" },
        ],
      },
    ],
  },
  {
    title: "Sites institucionais",
    entries: [
      {
        name: "Site institucional",
        forWhom: "Escritórios e profissionais liberais",
        links: [
          { label: "Advocacia", to: "/institucional/advocacia" },
          { label: "Contabilidade", to: "/institucional/contabilidade" },
          { label: "Arquitetura", to: "/institucional/arquitetura" },
        ],
      },
    ],
  },
  {
    title: "Sistemas",
    entries: [
      {
        name: "Sistema de clínica odontológica",
        forWhom: "Sorriso Pleno Odontologia",
        links: [{ label: "Abrir", to: "/odonto" }],
      },
      {
        name: "Sistema de clínica veterinária",
        forWhom: "Patas & Pelos Clínica Veterinária",
        links: [{ label: "Abrir", to: "/vet" }],
      },
      {
        name: "Sistema de ordem de serviço",
        forWhom: "Oficinas e assistências técnicas",
        links: [
          { label: "Oficina mecânica", to: "/oficina/mecanica" },
          { label: "Assistência técnica", to: "/oficina/assistencia" },
        ],
      },
    ],
  },
];

export default function Hub() {
  useTitle("Demos | Diogo Duo");

  return (
    <div
      className="min-h-dvh bg-[#020817] text-[#f5f9ff]"
      style={{ fontFamily: "'Inter Variable', system-ui, sans-serif", ["--focus" as string]: "#38a7ff" }}
    >
      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
        <a
          href="../#prototipos"
          className="inline-flex items-center gap-2 text-sm text-[#91a4bf] hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao portfólio
        </a>

        <h1 className="mt-8 text-4xl font-extrabold tracking-tight sm:text-5xl">Demos</h1>
        <p className="mt-3 max-w-2xl text-lg text-[#91a4bf]">
          Sites e sistemas para pequenos negócios. Cada demo é uma empresa fictícia, com dados
          inventados, e dá para clicar em tudo.
        </p>

        <div className="mt-12 space-y-12">
          {groups.map((group) => (
            <section key={group.title} aria-labelledby={`g-${group.title}`}>
              <h2
                id={`g-${group.title}`}
                className="border-b border-[#1d3557] pb-3 text-sm font-semibold text-[#38a7ff]"
              >
                {group.title}
              </h2>
              <ul className="divide-y divide-[#13284a]">
                {group.entries.map((entry) => (
                  <li
                    key={entry.name}
                    className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-lg font-semibold">{entry.name}</p>
                      <p className="text-sm text-[#91a4bf]">{entry.forWhom}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entry.links.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          className="rounded-full border border-[#1683ff]/40 bg-[#1683ff]/10 px-4 py-1.5 text-sm text-[#cfe3ff] hover:border-[#38a7ff] hover:text-white"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-16 border-t border-[#1d3557] pt-6 text-sm text-[#91a4bf]">
          Empresas, pessoas e dados são fictícios. As fotos são de domínio público (CC0),
          encontradas pela{" "}
          <a href="https://openverse.org" target="_blank" rel="noopener" className="underline hover:text-white">
            Openverse<span className="sr-only"> (abre em nova aba)</span>
          </a>
          , com autor e origem de cada uma em{" "}
          <a href="img/creditos.json" className="underline hover:text-white">creditos.json</a>. Os
          pratos em 3D foram modelados por código.
        </p>
      </div>
    </div>
  );
}
