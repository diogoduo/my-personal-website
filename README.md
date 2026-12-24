# Portfólio de Diogo Duo

Site pessoal em português e inglês, com projetos, protótipos, habilidades,
experiência e certificações.

**No ar:** https://diogoduo.github.io/my-personal-website/

## Como é feito

- **Portfólio:** HTML, CSS e JavaScript puros, sem etapa de build.
- **Demos:** React, TypeScript, Tailwind CSS e Vite. O código fica em
  [`demos-src`](demos-src/README.md) e o build, em `demos`.
- **Publicação:** GitHub Pages, a cada push na `main`.

## Pastas

| Caminho | O que tem |
| --- | --- |
| `index.html`, `style.css`, `script.js` | a página do portfólio |
| `i18n.js` | textos em inglês e troca de idioma |
| `404.html` | aviso de página não encontrada |
| `assets` | fotos e capturas de tela dos projetos |
| `demos-src` | código das demos |
| `demos` | demos prontas (geradas, não edite à mão) |

## Rodar no PC

O portfólio abre com qualquer servidor de arquivos, por exemplo:

```bash
py -m http.server 8000
```

Depois acesse http://localhost:8000. Para mexer nas demos, veja o
[README delas](demos-src/README.md).
