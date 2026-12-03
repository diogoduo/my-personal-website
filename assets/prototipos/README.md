# Prints dos protótipos

Cada card da seção Protótipos usa a prévia desta pasta, pelo `id` da demo
na lista `PROTOTIPOS` do `script.js`. Se o arquivo faltar, o card mostra
um placeholder com o ícone e o nome da demo.

Os prints atuais foram tirados das próprias demos (pasta `demos/`), numa
tela de 1440 × 900, sem a faixa de demonstração do topo.

## Nome

`<id>.webp`, com o mesmo `id` da lista:

| Demo | Arquivo |
| --- | --- |
| Cardápio digital | `cardapio.webp` |
| Cardápio com realidade aumentada | `cardapio-ar.webp` |
| Imobiliária e corretor | `imoveis.webp` |
| Catálogo com orçamento | `catalogo.webp` |
| Site institucional | `institucional.webp` |
| Clínica odontológica | `odonto.webp` |
| Clínica veterinária | `vet.webp` |
| Ordem de serviço | `oficina.webp` |

Nas demos com versões vale um print só: o da primeira versão da lista,
que é a que o "Abrir demo" do card abre.

## Tamanho

- 1200 × 750 px (proporção 16:10)
- formato `.webp`
- abaixo de 150 KB

O card corta a imagem a partir do topo, então deixe o mais importante no
alto. Para converter um PNG, use o [Squoosh](https://squoosh.app) (WebP,
qualidade 75) ou `cwebp -q 75 print.png -o cardapio.webp`.

Ao trocar um print, revise o `alt` da demo no `script.js` para descrever o
que aparece nele.
