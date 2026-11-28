import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { useScrollTop } from "./shared/hooks";
import Hub from "./hub/Hub";

// Cada demo vira um arquivo separado no build: quem abre o cardápio
// não baixa o código da clínica, e o 3D só carrega no cardápio AR.
const Cardapio = lazy(() => import("./cardapio/Cardapio"));
const CardapioAR = lazy(() => import("./cardapio-ar/CardapioAR"));
const Imoveis = lazy(() => import("./imoveis/Imoveis"));
const Catalogo = lazy(() => import("./catalogo/Catalogo"));
const Institucional = lazy(() => import("./institucional/Institucional"));
const Odonto = lazy(() => import("./odonto/Odonto"));
const Vet = lazy(() => import("./vet/Vet"));
const Oficina = lazy(() => import("./oficina/Oficina"));

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white" role="status">
      <span className="size-8 animate-spin rounded-full border-2 border-black/15 border-t-black/60" />
      <span className="sr-only">Carregando a demo</span>
    </div>
  );
}

function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-[#0b1730] p-6 text-center text-white">
      <div>
        <p className="text-2xl font-semibold">Essa página não existe.</p>
        <a href="#/" className="mt-4 inline-block text-[#7cc0ff] underline">
          Ver todas as demos
        </a>
      </div>
    </div>
  );
}

export default function App() {
  useScrollTop();

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/cardapio/*" element={<Cardapio />} />
        <Route path="/cardapio-ar/*" element={<CardapioAR />} />
        <Route path="/imoveis/*" element={<Imoveis />} />
        <Route path="/catalogo/:ramo/*" element={<Catalogo />} />
        <Route path="/institucional/:area" element={<Institucional />} />
        <Route path="/odonto/*" element={<Odonto />} />
        <Route path="/vet/*" element={<Vet />} />
        <Route path="/oficina/:tipo/*" element={<Oficina />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
