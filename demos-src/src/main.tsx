import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* HashRouter: o GitHub Pages não sabe redirecionar rotas,
        então todas ficam depois do # (ex.: demos/#/odonto) */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
