A página já tem esqueleto e roupa. Agora ela reage: você digita, e a lista muda na hora. Quem faz isso é o JavaScript.

Você já sabe programar em Python, então vamos direto ao que é **diferente**.

🎓 O [freeCodeCamp](https://www.freecodecamp.org/news/freecodecamps-new-javascript-certification-is-now-live/) tem uma certificação gratuita de JavaScript, boa para as semanas 50 e 51.

## JavaScript para quem vem do Python

- 🎬 [Fundamentos com JavaScript: curso completo](https://www.youtube.com/watch?v=aA31cVca_hI) (para consultar por partes)
- 📄 [Guia de JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide) (MDN, em português)

```js
const plantas = [
  { nome: 'Samambaia', luz: 'sombra', dias: 2 },
  { nome: 'Cacto', luz: 'sol', dias: 20 },
  { nome: 'Jiboia', luz: 'sombra', dias: 7 },
]

const deSombra = plantas.filter((p) => p.luz === 'sombra').map((p) => p.nome)
console.log(deSombra)
// → [ 'Samambaia', 'Jiboia' ]
console.log(`Média: ${plantas.reduce((soma, p) => soma + p.dias, 0) / plantas.length} dias`)
// → Média: 9.666666666666666 dias
```

O `(p) => p.nome` é uma **função de seta**, parente do `lambda`, mas que pode ter várias linhas. O texto entre crases é a f-string daqui.

| Python | JavaScript |
|---|---|
| `x = 1` | `const x = 1`, ou `let` se for trocar depois |
| `[p["nome"] for p in l]` | `l.map((p) => p.nome)` |
| `{"a": 1}` | `{ a: 1 }` |
| `==` | `===` |
| `None` | `null` e `undefined` |
| `len(l)` | `l.length` |

**`const` não congela.** Ele impede trocar a variável por outra, e não mexer dentro dela:

```js
const vaso = ['terra']
vaso.push('adubo')
console.log(vaso)
// → [ 'terra', 'adubo' ]
```

**Use sempre `===`.** O `==` converte os tipos antes de comparar, com resultados que ninguém decora:

```js
console.log(0 == '', 0 === '')
// → true false
console.log([10, 9, 1].sort())
// → [ 1, 10, 9 ]
console.log([10, 9, 1].sort((a, b) => a - b))
// → [ 1, 9, 10 ]
```

O `sort` sem nada compara **como texto**. É a pegadinha mais famosa da linguagem. Outra: `sort` muda a lista original. O `toSorted` devolve uma nova.

**Vazio também engana.** Zero, texto vazio, `null` e `undefined` contam como falso. Uma lista vazia conta como **verdadeira**, ao contrário do Python:

```js
const falhas = 0
console.log(falhas || 'sem dado')
// → sem dado
console.log(falhas ?? 'sem dado')
// → 0
console.log([] ? 'lista vazia é verdadeira' : 'falsa')
// → lista vazia é verdadeira
```

O `??` só troca quando falta mesmo o valor. Em um painel de qualidade, confundir "zero falhas" com "sem dado" é grave.

**Experimente:** quanto dá `0.1 + 0.2 === 0.3`? E em Python?

??? tip "Resposta"
    `false` nos dois. O problema é do número de ponto flutuante, e não da linguagem. O JavaScript usa esse tipo até para inteiros: acima de 9.007.199.254.740.991 ele começa a errar. Um `id` muito grande deve viajar como texto.

## O DOM e os eventos

- 🎬 [Eventos em JavaScript em 6 minutos](https://www.youtube.com/watch?v=Cq0UFeEY6mM)
- 📄 [Introdução a eventos](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/Events) (MDN, em português)

O **DOM** é a página em forma de objetos. Mudou o objeto, mudou a tela:

```html title="index.html"
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <title>Viveiro</title>
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <label for="busca">Buscar planta</label>
    <input id="busca" type="search">
    <p id="resumo" role="status"></p>
    <ul id="lista"></ul>
  </body>
</html>
```

```js title="app.js"
const plantas = ['Samambaia', 'Cacto', 'Jiboia']
const busca = document.querySelector('#busca')
const lista = document.querySelector('#lista')
const resumo = document.querySelector('#resumo')

function desenhar() {
  const achadas = plantas.filter((p) => p.toLowerCase().includes(busca.value.toLowerCase()))
  lista.replaceChildren(
    ...achadas.map((nome) => {
      const item = document.createElement('li')
      item.textContent = nome
      return item
    }),
  )
  resumo.textContent = `${achadas.length} de ${plantas.length} plantas`
}

busca.addEventListener('input', desenhar)
desenhar()
```

Guarde o desenho da ideia: **o estado muda, e uma função redesenha tudo a partir dele**. Não saia corrigindo pedacinhos da tela em cada clique. É assim que o React pensa, na trilha T8.

O `role="status"` faz o leitor de tela anunciar "2 de 3 plantas" sem tirar a pessoa do campo.

**`textContent`, e não `innerHTML`.** O `innerHTML` interpreta o texto como HTML. Se o nome de uma planta for `<img src=x onerror="...">`, o navegador **executa** o que estiver ali. Isso se chama XSS, e é uma das falhas mais comuns da web. No Atalaia, os nomes de tabelas e os valores de exemplo vêm do banco dos outros: nunca confie neles.

**Muitos itens?** Em vez de um `addEventListener` por linha, ponha **um** na lista e pergunte quem foi clicado, com `evento.target.closest('li')`. Isso se chama delegação, e funciona até para linhas criadas depois.

O arquivo com `type="module"` não abre com dois cliques: precisa de um servidor. Você já tem um:

```bash
python -m http.server 8000
```

## Lembrar da escolha

- 🎬 [Local Storage](https://www.youtube.com/watch?v=6deCUoDuMQc)
- 📄 [Window.localStorage](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage) (MDN, em português)

O `localStorage` é uma gavetinha de textos no navegador da pessoa. Este curso guarda ali os seus checks.

```js
const gaveta = new Map() // no navegador, use localStorage no lugar
const guardar = (chave, valor) => gaveta.set(chave, JSON.stringify(valor))
const ler = (chave, padrao) => {
  try {
    return JSON.parse(gaveta.get(chave)) ?? padrao
  } catch {
    return padrao
  }
}

console.log(ler('filtro', { luz: 'todas' }))
// → { luz: 'todas' }
guardar('filtro', { luz: 'sol' })
console.log(ler('filtro', { luz: 'todas' }))
// → { luz: 'sol' }
gaveta.set('filtro', '{estragado')
console.log(ler('filtro', { luz: 'todas' }))
// → { luz: 'todas' }
```

No navegador, troque por `localStorage.setItem` e `localStorage.getItem`. Três cuidados:

- só guarda **texto**, por isso o JSON;
- o que está lá pode ter vindo de uma versão antiga do seu programa. Tenha sempre um valor padrão;
- qualquer script da página lê. **Nunca guarde senha** ali.

## Ferramentas do navegador

- 🎬 [Debugger de JavaScript no DevTools](https://www.youtube.com/watch?v=ReL1M9m2wqc) (o mesmo da semana 48)
- 📄 [O que são as ferramentas de desenvolvimento do navegador](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools) (MDN, em português)

Deu errado e "não aparece nada"? Abra o F12 nesta ordem:

1. **Console.** O erro está lá, em vermelho, com o arquivo e a linha. Use `console.table(plantas)` para ver uma lista como tabela.
2. **Rede** (*Network*). Todo pedido da página, com código e tempo. O seu `app.js` deu 404? Está explicado.
3. **Fontes** (*Sources*). Clique no número da linha para criar um **ponto de parada**. A página congela ali, e você vê o valor de cada variável. É o `breakpoint()` do Python.

`Cannot read properties of null` quase sempre quer dizer que o `querySelector` não achou o elemento. Confira o `#`.

## 🧪 Laboratório: `web-04-js-dom`

Tempo estimado: 4 horas.

Os testes rodam fora do navegador, com o **Node**. Instale a versão LTS pelo [site oficial](https://nodejs.org/) e confira com `node -v`. A semana 53 explica o que ele é.

1. Em `src/dados.js`, exporte uns 12 testes de qualidade inventados: `{ nome, categoria, tabela, estado }`.
2. Separe a **conta** da **tela**. A função de filtro não sabe que existe página, e por isso é fácil de testar:

    ```js title="tests/filtros.test.js"
    import assert from 'node:assert/strict'
    import { test } from 'node:test'

    import { filtrar } from '../src/filtros.js'

    const LISTA = [
      { nome: 'E-mail único', categoria: 'unicidade' },
      { nome: 'Preço não vazio', categoria: 'completude' },
      { nome: 'E-mail válido', categoria: 'formato' },
    ]
    const nomes = (opcoes) => filtrar(LISTA, opcoes).map((t) => t.nome)

    test('sem filtro, volta tudo', () => {
      assert.equal(filtrar(LISTA, {}).length, 3)
    })

    test('busca sem ligar para acento e maiúscula', () => {
      assert.deepEqual(nomes({ busca: 'PRECO' }), ['Preço não vazio'])
      assert.deepEqual(nomes({ busca: '  único ' }), ['E-mail único'])
    })

    test('busca e categoria valem juntas', () => {
      assert.deepEqual(nomes({ busca: 'e-mail', categoria: 'formato' }), ['E-mail válido'])
    })

    test('não altera a lista original', () => {
      filtrar(LISTA, { busca: 'zzz' })
      assert.equal(LISTA.length, 3)
    })
    ```

    Rode com `node --test`.

    ??? tip "Pista: tirar os acentos"
        `texto.normalize('NFD')` separa a letra do acento. Depois, `replace(/\p{M}/gu, '')` joga os acentos fora.

    ??? success "Uma solução possível"
        ```js title="src/filtros.js"
        const simples = (texto) =>
          texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

        export function filtrar(testes, { busca = '', categoria = 'todas' } = {}) {
          const alvo = simples(busca)
          return testes.filter(
            (t) =>
              (categoria === 'todas' || t.categoria === categoria) && simples(t.nome).includes(alvo),
          )
        }
        ```

3. Em `src/app.js`, junte tudo: campo de busca, `<select>` de categoria e uma função `desenhar`.
4. Sem resultado, mostre uma mensagem que **ajuda**: "Nenhum teste com 'xyz' em formato", e um botão "Limpar filtros".
5. Guarde os filtros no `localStorage`. Depois estrague o valor à mão, na aba *Application*, e recarregue. A página tem que abrir.
6. Ponha na lista um teste chamado `<img src=x onerror="alert(1)">`. Ele deve aparecer **escrito**, sem abrir nada.
7. Aproveite e faça o botão de tema da semana 49: ele troca um `data-tema` no `<html>` e lembra da escolha.
8. Grave o GIF e publique.
