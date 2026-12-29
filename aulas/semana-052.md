O JavaScript só descobre o erro quando a linha roda, na frente da pessoa que usa. O TypeScript descobre enquanto você digita. É a mesma ideia dos type hints do Python, na semana 13, só que aqui quase todo projeto sério usa.

## Tipos, e o que eles pegam

- 🎬 [TypeScript Tutorial 2025](https://www.youtube.com/watch?v=WvPlUwj2n5k)
- 📄 [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes) (documentação oficial, em inglês)
- 📄 [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) (documentação oficial, em inglês)

```ts title="vaso.ts"
interface Planta {
  nome: string
  dias: number
  apelido?: string
}

function regar(planta: Planta): string {
  return `${planta.nome}: a cada ${planta.dias} dias`
}

regar({ nome: 'Cacto', dias: '20' })
regar({ nome: 'Jiboia' })
```

O conferidor, `tsc`, aponta os dois erros antes de a página abrir:

```text
vaso.ts(11,24): error TS2322: Type 'string' is not assignable to type 'number'.
vaso.ts(12,7): error TS2345: Argument of type '{ nome: string; }' is not assignable to parameter of type 'Planta'.
  Property 'dias' is missing in type '{ nome: string; }' but required in type 'Planta'.
```

A `interface` descreve a forma de um objeto. O `?` marca o que pode faltar. Você escreve os tipos **nas bordas**: parâmetros, retornos e dados que chegam. No meio, ele descobre sozinho: `const total = 3` já é número.

**O tipo some na hora de rodar.** O navegador não conhece TypeScript. Antes de publicar, os tipos são apagados e sobra JavaScript puro. O Node atual até roda um arquivo `.ts` direto, só apagando os tipos, **sem conferir nada**:

```bash
node vaso.ts      # roda, mesmo com os dois erros
npx tsc --noEmit  # confere, e não gera arquivo
```

Daí vem a regra mais importante desta semana: **o tipo é uma promessa sua, e não uma verificação dos dados**. Se a API mandar texto onde você prometeu número, ninguém reclama:

```ts
interface Vaso { litros: number }
const chegou = JSON.parse('{"litros": "5"}') as Vaso
console.log(chegou.litros + 1)
// → 51
```

O compilador ficou satisfeito, e a conta saiu errada. O que vem de fora se confere com código, como o Pydantic faz no Python. No TypeScript, a biblioteca mais usada para isso é o Zod, que aparece na trilha T8.

## Uniões: só o que pode existir

- 🎬 [Discriminated Unions](https://www.youtube.com/watch?v=5V-y911AO5c)
- 📄 [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) (documentação oficial, em inglês)

O tipo `string` aceita qualquer texto. Quase nunca é isso que você quer dizer:

```ts
type Luz = 'sol' | 'sombra' | 'meia-sombra'
```

Agora `'sobra'`, com erro de digitação, não passa, e o editor completa as opções.

O melhor uso é dar **dados diferentes** para cada caso. Uma encomenda de mudas:

```ts title="encomenda.ts"
type Encomenda =
  | { estado: 'preparando' }
  | { estado: 'a-caminho'; previsao: string }
  | { estado: 'entregue'; quem: string }

export function frase(e: Encomenda): string {
  switch (e.estado) {
    case 'preparando':
      return 'Separando as mudas'
    case 'a-caminho':
      return `Chega ${e.previsao}`
    case 'entregue':
      return `Recebido por ${e.quem}`
    default: {
      const nunca: never = e
      return nunca
    }
  }
}
```

Três coisas boas aconteceram:

- dentro de cada `case`, ele sabe **qual** encomenda é. `e.quem` só existe em `'entregue'`;
- não dá para criar uma encomenda "entregue" sem dizer quem recebeu;
- o `never` cobra os casos que faltam. Acrescente `{ estado: 'devolvida' }` ao tipo, e veja o que o `tsc` diz:

```text
encomenda.ts(16,13): error TS2322: Type '{ estado: "devolvida"; }' is not assignable to type 'never'.
```

Em um programa grande, essa mensagem é a **lista de lugares para arrumar**. Compare com o estilo comum, `{ carregando: boolean, erro?: string, dados?: ... }`, que permite estar carregando e com erro ao mesmo tempo.

## Genéricos

- 🎬 [TypeScript: introdução aos tipos genéricos](https://www.youtube.com/watch?v=eXVlK2PzE1k)
- 📄 [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) (documentação oficial, em inglês)

Um genérico é um **tipo que se preenche depois**. "Uma caixa de alguma coisa", e quem usa diz de quê:

```ts
function agrupar<T>(itens: T[], chave: (item: T) => string): Map<string, T[]> {
  const grupos = new Map<string, T[]>()
  for (const item of itens) {
    const grupo = grupos.get(chave(item)) ?? []
    grupos.set(chave(item), [...grupo, item])
  }
  return grupos
}

const mudas = [
  { nome: 'Cacto', luz: 'sol' },
  { nome: 'Jiboia', luz: 'sombra' },
  { nome: 'Ipê', luz: 'sol' },
]
console.log(agrupar(mudas, (m) => m.luz).get('sol')?.map((m) => m.nome))
// → [ 'Cacto', 'Ipê' ]
```

Serve para plantas, testes ou pessoas, e ele lembra o que entrou: escrever `m.luzz` já dá erro. Se tivéssemos usado `any` no lugar de `T`, também funcionaria, e o editor não ajudaria mais em nada.

Alguns prontos que você vai usar sempre: `Partial<Planta>` (tudo opcional), `Pick<Planta, 'nome'>` (só alguns campos), `Omit` (menos alguns) e `Record<Luz, number>` (um número para cada luz, sem esquecer nenhuma).

## O `tsconfig`

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [TSConfig Reference](https://www.typescriptlang.org/tsconfig/) (documentação oficial, em inglês)

```json title="tsconfig.json"
{
  "compilerOptions": {
    "target": "es2023",
    "module": "nodenext",
    "lib": ["es2023", "dom", "dom.iterable"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "types": [],
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
```

As que importam agora:

- **`strict`** liga as conferências sérias, como avisar que algo pode ser `null`. Desde a versão 6 já vem ligado; deixe escrito, para todo mundo ver;
- **`noUncheckedIndexedAccess`**: `lista[0]` pode não existir, e ele passa a dizer isso;
- **`rewriteRelativeImportExtensions`** troca `./tipos.ts` por `./tipos.js` no arquivo gerado, que é o que o navegador entende.

**O `null` do `querySelector`** vai aparecer no primeiro minuto:

```ts
const busca = document.querySelector<HTMLInputElement>('#busca')
if (!busca) throw new Error('faltou o campo #busca no HTML')
busca.value // daqui para baixo, ele sabe que existe
```

Existe um atalho, o `busca!`, que quer dizer "confia em mim". O `as` diz a mesma coisa. Cada um deles é um lugar onde você **desligou** a conferência. Quando não souber o tipo, prefira `unknown` a `any`: o `unknown` obriga a conferir antes de usar.

**Qual versão instalar?** O TypeScript 7 foi reescrito e ficou muito mais rápido. Só que, em dezembro de 2026, o `typescript-eslint`, que você usa na semana que vem, ainda [pede uma versão menor que a 6.1](https://typescript-eslint.io/users/dependency-versions/). Por isso o curso usa a 6.0, e a linguagem é a mesma. Quando a página passar a aceitar a 7, troque.

## 🧪 Laboratório: `web-06-typescript`

Tempo estimado: 4 horas.

1. Copie o `web-04-js-dom` e instale:

    ```bash
    npm init -y
    npm pkg set type=module
    npm install --save-dev typescript@~6.0
    ```

    O `node_modules/` vai para o `.gitignore`.

2. Renomeie **um arquivo por vez** para `.ts`, começando pelo que não depende de ninguém: `dados`, `filtros`, `app`. Um commit para cada.
3. Em `src/tipos.ts`, modele o resultado de um teste. "Passou" tem o tempo; "aviso" e "falhou" têm também quantas linhas e a mensagem.
4. Escreva em `src/resumo.ts` uma função que passe nisto:

    ```ts title="tests/resumo.test.ts"
    import assert from 'node:assert/strict'
    import { test } from 'node:test'

    import { frase, resumir } from '../src/resumo.ts'
    import type { Resultado } from '../src/tipos.ts'

    const LISTA: Resultado[] = [
      { estado: 'passou', teste: 'id único', ms: 12 },
      { estado: 'falhou', teste: 'e-mail vazio', ms: 9, linhas: 1, mensagem: 'sem e-mail' },
      { estado: 'falhou', teste: 'preço', ms: 9, linhas: 3, mensagem: 'preço negativo' },
    ]

    test('conta todos os estados, até os que não apareceram', () => {
      assert.deepEqual(resumir(LISTA), { passou: 1, aviso: 0, falhou: 2 })
      assert.deepEqual(resumir([]), { passou: 0, aviso: 0, falhou: 0 })
    })

    test('a frase respeita singular e plural', () => {
      assert.deepEqual(LISTA.map(frase), [
        'id único: passou',
        'e-mail vazio: sem e-mail (1 linha)',
        'preço: preço negativo (3 linhas)',
      ])
    })
    ```

    Rode com `node --test`. Lembre: o Node não confere os tipos, então rode também o `npx tsc --noEmit`.

    ??? tip "Pista: contar sem esquecer nenhum"
        `Record<Resultado['estado'], number>` obriga o objeto a ter as três chaves. O `Resultado['estado']` pega os três nomes direto do tipo.

    ??? success "Uma solução possível"
        ```ts title="src/tipos.ts"
        interface Base {
          teste: string
          ms: number
        }

        interface Problema extends Base {
          linhas: number
          mensagem: string
        }

        export type Resultado =
          | (Base & { estado: 'passou' })
          | (Problema & { estado: 'aviso' })
          | (Problema & { estado: 'falhou' })
        ```

        ```ts title="src/resumo.ts"
        import type { Resultado } from './tipos.ts'

        export function resumir(resultados: Resultado[]): Record<Resultado['estado'], number> {
          const contas = { passou: 0, aviso: 0, falhou: 0 }
          for (const r of resultados) contas[r.estado] += 1
          return contas
        }

        export function frase(r: Resultado): string {
          switch (r.estado) {
            case 'passou':
              return `${r.teste}: passou`
            case 'aviso':
            case 'falhou':
              return `${r.teste}: ${r.mensagem} (${r.linhas} ${r.linhas === 1 ? 'linha' : 'linhas'})`
            default: {
              const nunca: never = r
              return nunca
            }
          }
        }
        ```

5. Gere o JavaScript com `npx tsc`, e aponte o HTML para `dist/app.js`. Para publicar **só nesta semana**, envie a pasta `dist/` também. Na próxima, uma ferramenta cuida disso.
6. Acrescente o estado `'pulado'` ao tipo e conte quantos lugares o `tsc` apontou. Desfaça.
7. No README, mostre 3 erros que ele pegou e que o JavaScript deixaria passar.
