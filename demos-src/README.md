# Demos dos protótipos

Código das demos que aparecem na seção Protótipos do portfólio. O site
pronto sai na pasta `../demos`, que o GitHub Pages publica junto com o
portfólio: `diogoduo.github.io/my-personal-website/demos/`.

React, TypeScript, Tailwind CSS e React Router (HashRouter, porque o
GitHub Pages não redireciona rotas). Cada demo é carregada separadamente.

## Demos

| Rota | Empresa fictícia |
| --- | --- |
| `#/cardapio` | Cantina Dona Ida, cardápio com pedido pelo WhatsApp |
| `#/cardapio-ar` | Brasa Lab, cardápio com pratos em 3D e realidade aumentada |
| `#/imoveis` | Alameda Imóveis |
| `#/catalogo/material-de-construcao`, `moveis-planejados`, `marmoraria` | Catálogos com orçamento |
| `#/institucional/advocacia`, `contabilidade`, `arquitetura` | Sites institucionais |
| `#/odonto` | Sorriso Pleno, sistema de clínica odontológica |
| `#/vet` | Patas & Pelos, sistema de clínica veterinária |
| `#/oficina/mecanica`, `assistencia` | Sistema de ordem de serviço |

Os sistemas guardam o que você faz no navegador (localStorage). O botão
"Restaurar dados", no topo, volta para os dados de exemplo. As datas de
exemplo são relativas ao dia de hoje.

Nas demos, o WhatsApp abre sem número de destino (a pessoa escolhe o
contato), para nenhuma mensagem de teste ir para alguém de verdade.

## Comandos

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm test         # testes (Vitest)
npm run build    # gera ../demos
```

Depois do build, o portfólio inteiro pode ser visto com qualquer servidor
estático na pasta de cima, por exemplo `py -m http.server 8000` e
`http://localhost:8000/demos/`.

## Fotos e modelos 3D

- Fotos de domínio público (CC0), achadas pela Openverse. Autor e origem
  de cada uma em `public/img/creditos.json`.
- Os pratos em 3D (`public/modelos/*.glb`) são comida de verdade
  escaneada por fotogrametria: modelos do Sketchfab (CC BY 4.0, autor de
  cada um no `src/cardapio-ar/data.ts` e na página) e do Poly Haven (CC0).
  Foram reduzidos (triângulos e texturas de até 1024 px) e postos em
  tamanho real, em metros, para a realidade aumentada.
