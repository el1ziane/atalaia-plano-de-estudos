Último passo da base web. Você vai montar as primeiras telas do Atalaia com tudo o que viu desde a semana 47. Os dados ainda são de mentira, e o jeito de guardar essa mentira decide quanto trabalho você terá quando ela virar verdade.

## Revisão

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Learn CSS](https://web.dev/learn/css/welcome) (web.dev, em inglês)

Responda em voz alta, sem olhar. Se travar, volte à semana entre parênteses:

1. Por que um `div` com `onclick` não é um botão? (47)
2. Quando usar grid, e quando usar flex? (48)
3. Por que `--cor-destaque` é um nome melhor do que `--verde`? (49)
4. O que o `const` impede, e o que ele não impede? (50)
5. O `fetch` recebeu um 500. O `catch` roda? (51)
6. O `tsc` passou. Isso garante que a API mandou os campos certos? (52)

## Organizar um projeto com Vite

- 🎬 [Melhor estrutura de pastas para projetos de programação](https://www.youtube.com/watch?v=ZciuOvxEHnQ)
- 📄 [Features](https://vite.dev/guide/features) (Vite, em inglês)

Um exemplo do viveiro:

```text
index.html
public/            vai para o site como está (ícone)
src/
  main.ts          liga tudo, e quase não tem código
  rotas.ts         qual tela mostrar
  dominio/         tipos e contas, sem nada de tela
  dados/           de onde vêm os dados
  telas/           uma função por tela
  componentes/     pedaços usados em mais de uma tela
  estilos/
tests/
```

A regra que faz isso funcionar é a **direção**: `telas` conhece `dominio`, e `dominio` não conhece `telas`. Se uma conta importa algo da tela, ela está na pasta errada. É a mesma ideia do motor do Atalaia, que não sabe que existe uma linha de comando.

**Duas telas sem recarregar.** O pedaço do endereço depois do `#` muda sem buscar outra página. Dá para navegar com ele, sem biblioteca:

```ts title="rotas.ts"
export const ROTAS = ['guia', 'pedidos'] as const
export type Rota = (typeof ROTAS)[number]

export function rotaDe(hash: string): Rota {
  const nome = hash.replace(/^#\/?/, '')
  return ROTAS.find((r) => r === nome) ?? 'guia'
}
```

```ts
import { rotaDe } from './rotas.ts'

console.log(rotaDe('#/pedidos'), rotaDe(''), rotaDe('#/nao-existe'))
// → pedidos guia guia
```

No navegador, escute o evento `hashchange` e desenhe a tela de `rotaDe(location.hash)`. O botão Voltar funciona de graça, e o link pode ser compartilhado. Um endereço errado cai em uma tela que existe, em vez de quebrar.

Ao trocar de tela, atualize o `document.title` e leve o foco para o `h1`. Sem isso, quem usa leitor de tela não percebe que algo mudou.

## Dados de mentira, com contrato de verdade

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) (documentação oficial, em inglês; a parte das interfaces)

O jeito rápido é escrever `94%` dentro da tela. O problema aparece na trilha T10, quando você troca por dados de verdade e precisa mexer em todas as telas.

Ponha um **contrato** no meio. A tela conhece o contrato, e não de onde vem o dado:

```ts title="fonte.ts"
export interface Pedido {
  id: string
  planta: string
  quantidade: number
}

export interface Fonte {
  pedidos(): Promise<Pedido[]>
}

export const fonteDeMentira = (quantos: number): Fonte => ({
  async pedidos() {
    return Array.from({ length: quantos }, (_, i) => ({
      id: `p-${i + 1}`,
      planta: ['Cacto', 'Ipê', 'Samambaia-de-metro-rendada'][i % 3] ?? 'Cacto',
      quantidade: (i * 7) % 12,
    }))
  },
})
```

```ts
import { fonteDeMentira, type Fonte } from './fonte.ts'

async function telaDePedidos(fonte: Fonte): Promise<string> {
  const lista = await fonte.pedidos()
  if (lista.length === 0) return 'Nenhum pedido ainda'
  const mudas = lista.reduce((soma, p) => soma + p.quantidade, 0)
  return `${lista.length} pedidos, ${mudas} mudas`
}

console.log(await telaDePedidos(fonteDeMentira(200)))
// → 200 pedidos, 1096 mudas
console.log(await telaDePedidos(fonteDeMentira(0)))
// → Nenhum pedido ainda
```

Você já fez isso duas vezes no Python: o conector da semana 36, e o repositório de histórico da 38.

Repare que `pedidos` devolve uma **Promise**, mesmo sem precisar esperar nada. É de propósito: a API vai demorar, e a tela já nasce com o estado "carregando".

**Dado de mentira bom é chato.** Se todo nome tem 8 letras e toda lista tem 5 itens, a tela parece pronta e não está. Faça de propósito: nome enorme, zero, lista vazia, duzentos itens, algo que falhou, acento. E use uma semente ou uma conta fixa, para a tela sair igual toda vez.

**Experimente:** ponha `fonteDeMentira(200)` em uma lista sem estilo nenhum. O que você procura na tela?

??? tip "Resposta"
    A página toda rola, ou só a lista? O cabeçalho da tabela some? O nome comprido empurra as colunas? Dá para chegar ao item 150 pelo teclado sem apertar Tab 150 vezes? Duzentos itens o navegador desenha sem esforço. Com dezenas de milhares, a conversa muda, e volta na trilha T9.

## 🧪 Laboratório: `atalaia-ui-estatica`

Tempo estimado: 6 horas. São as primeiras telas do Atalaia, então aqui não há solução pronta: há decisões suas, testes e pistas.

1. Comece pelo seu modelo `web-07-tooling`, já com lint, testes e CI.
2. Antes do código, responda no README:
    - Que perguntas a tela **Painel** responde nos primeiros 5 segundos?
    - Quais estados uma conexão pode ter? O que a pessoa pode fazer em cada um?
    - Quais dados são da conexão, e quais **nunca** podem chegar à tela? (Lembre a semana 36.)
3. Escreva os tipos em `src/dominio/` e o contrato da fonte em `src/dados/`. Os dados ficam em `src/mock/`.
4. Testes mínimos:
    - a taxa de aprovação sai da lista de resultados, e não de um número escrito. Com lista vazia, ela **não** é 0% nem 100%;
    - endereço desconhecido cai no Painel;
    - toda conexão com falha tem uma mensagem;
    - as duas telas desenham com 0, 5 e 200 itens.

    ??? tip "Pista: testar algo que mexe na página"
        O Node não tem `document`. O Vitest tem o ambiente `happy-dom`, que imita um navegador: `pnpm add -D happy-dom`, e `// @vitest-environment happy-dom` na primeira linha do teste. Quanto mais conta ficar em `dominio`, menos você precisa disso.

    ??? tip "Pista: taxa sem nenhum teste"
        Que tipo diz "não há o que mostrar"? Volte ao `??` da semana 50 e às uniões da 52.

    ??? tip "Pista: o formulário de nova conexão"
        Que campo **não** deveria existir? No Atalaia, a senha fica em uma variável de ambiente. A tela pede o **nome** da variável.

5. Faça a tela **Conexões**: cartões com tipo, nome e estado, e o botão "Testar conexão", que mostra carregando e depois o resultado de mentira.
6. Troque os dados por 200 itens e corrija o que quebrar. Anote no README o que quebrou.
7. Confira: 360, 768 e 1440 px; claro e escuro; só com o teclado; contraste.
8. Grave o GIF em `docs/painel.gif`, publique no Pages e feche a `v0.1.0`.

**Post no blog:** "Do HTML ao TypeScript: as primeiras telas da plataforma". Conte um erro que o TypeScript pegou e um que ele não pegaria.

**Antes de seguir**, responda sem olhar: para que serve o HTML semântico, se a página fica igual sem ele? Qual a diferença entre `const lista = []` e uma lista que nunca muda? O que o TypeScript encontra que o JavaScript deixa passar?
