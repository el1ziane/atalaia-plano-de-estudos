Um editor em que não dá para desfazer dá medo de usar. Um que salva um arquivo ilegível não combina com Git. As duas coisas têm a mesma raiz: tratar o desenho como um **dado**, e não como uma tela.

## Desfazer e refazer

- 🎬 [Build an Undo-Redo Hook in React](https://www.youtube.com/watch?v=pR1r-1KGtNU)
- 📄 [Implementing Undo History](https://redux.js.org/usage/implementing-undo-history) (Redux, em inglês; a ideia vale sem o Redux)

São três coisas: o que passou, o que é agora e o que viria depois.

```ts title="historico.ts"
export interface Historico<T> {
  passado: T[]
  agora: T
  futuro: T[]
}

export const comecar = <T,>(agora: T): Historico<T> => ({ passado: [], agora, futuro: [] })

export function mudar<T>(h: Historico<T>, novo: T, limite = 100): Historico<T> {
  if (Object.is(novo, h.agora)) return h
  return { passado: [...h.passado, h.agora].slice(-limite), agora: novo, futuro: [] }
}

export function desfazer<T>(h: Historico<T>): Historico<T> {
  const anterior = h.passado.at(-1)
  if (anterior === undefined) return h
  return { passado: h.passado.slice(0, -1), agora: anterior, futuro: [h.agora, ...h.futuro] }
}

export function refazer<T>(h: Historico<T>): Historico<T> {
  const [seguinte, ...resto] = h.futuro
  if (seguinte === undefined) return h
  return { passado: [...h.passado, h.agora], agora: seguinte, futuro: resto }
}
```

```ts
import { comecar, desfazer, mudar, refazer } from './historico.ts'

let canteiro = comecar(['alface'])
canteiro = mudar(canteiro, ['alface', 'couve'])
canteiro = mudar(canteiro, ['alface', 'couve', 'salsa'])
canteiro = desfazer(desfazer(canteiro))
console.log(canteiro.agora, canteiro.futuro.length)
// → [ 'alface' ] 2
canteiro = refazer(canteiro)
console.log(canteiro.agora)
// → [ 'alface', 'couve' ]
canteiro = mudar(canteiro, ['alface', 'milho'])
console.log(refazer(canteiro).agora)
// → [ 'alface', 'milho' ]
```

Uma mudança nova **apaga o futuro**. Quem desfez três passos e escreveu algo começou outra história.

**Isso não gasta memória demais?** Menos do que parece. Como você nunca altera, só cria, os nós que não mudaram são **os mesmos** em todas as fotos. Cem fotos de um workflow de 200 nós guardam a lista cem vezes, e cada nó só quando ele muda.

**Três decisões que fazem parecer bem feito:**

- **Arrastar é um passo só.** O arraste dispara dezenas de mudanças. Guarde a foto no começo do arraste, e não a cada pixel. Digitar um nome é igual.
- **O que entra na foto?** Nós, ligações e configurações. Seleção e zoom não: ninguém espera que Ctrl+Z tire a seleção.
- **O atalho cede para o campo de texto.** Com o cursor em um campo, Ctrl+Z desfaz a digitação, e não o workflow.

## Salvar em um arquivo que o Git entende

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Save and Restore](https://reactflow.dev/examples/interaction/save-and-restore) (React Flow, em inglês)

**Serializar** é transformar o que está na memória em texto. O React Flow tem o `toObject()`, que devolve tudo. "Tudo" é o problema: vem tamanho medido, seleção, posição da câmera. Só de abrir e olhar, o arquivo muda, e o `git diff` vira ruído.

Escreva a sua tradução, só com o que importa, **sempre na mesma ordem**:

```ts title="receita.ts"
interface Etapa {
  id: string
  tipo: string
  x: number
  y: number
}

export function salvar(etapas: Etapa[]): string {
  const limpas = etapas
    .map(({ id, tipo, x, y }) => ({ id, tipo, x: Math.round(x), y: Math.round(y) }))
    .sort((a, b) => (a.id < b.id ? -1 : 1))
  return JSON.stringify({ versao: 2, etapas: limpas }, null, 2) + '\n'
}

export function abrir(texto: string): Etapa[] {
  let lido: { versao?: unknown; etapas?: unknown }
  try {
    lido = JSON.parse(texto)
  } catch {
    throw new Error('O arquivo não é um JSON válido. Ele pode ter sido cortado ao salvar.')
  }
  if (typeof lido.versao !== 'number') throw new Error('Falta o campo "versao".')
  if (lido.versao > 2) throw new Error(`O arquivo é da versão ${lido.versao}. Atualize o programa para abrir.`)
  if (!Array.isArray(lido.etapas)) throw new Error('Falta a lista "etapas".')
  return lido.etapas as Etapa[]
}
```

```ts
import { abrir, salvar } from './receita.ts'

const receita = [
  { id: 'vaso', tipo: 'plantar', x: 240.33333, y: 10, selected: true },
  { id: 'agua', tipo: 'regar', x: 0, y: 10, selected: false },
]
const texto = salvar(receita)
console.log(salvar(abrir(texto)) === texto)
// → true
for (const ruim of ['{"versao": 2, "eta', '{}', '{"versao": 9}']) {
  try {
    abrir(ruim)
  } catch (erro) {
    console.log((erro as Error).message)
  }
}
// → O arquivo não é um JSON válido. Ele pode ter sido cortado ao salvar.
// → Falta o campo "versao".
// → O arquivo é da versão 9. Atualize o programa para abrir.
```

**Salvar, abrir e salvar de novo dá o mesmo texto.** Esse teste vale ouro: ele pega campo esquecido, ordem que muda e número que perde casas.

A **versão** vai no arquivo desde o primeiro dia. No futuro, você converte da 1 para a 2, da 2 para a 3, um passo de cada vez, como as migrações de banco da semana 38.

O `as Etapa[]` do fim é um pedido de confiança: ninguém conferiu o que há dentro da lista. É aqui que o **Zod** entra. Você descreve a forma uma vez, e ele confere os dados e ainda gera o tipo:

```ts
import { z } from 'zod'

const Etapa = z.object({ id: z.string().min(1), tipo: z.string(), x: z.number(), y: z.number() })
const erro = Etapa.safeParse({ id: 'vaso', tipo: 'plantar', x: '240' }).error
console.log(erro?.issues.map((i) => i.path.join('.')))
// → [ 'x', 'y' ]
```

Ele aponta **todos** os campos ruins de uma vez, com o caminho. É o Pydantic deste lado.

**Experimente:** no `salvar`, tire o `Math.round`. O que muda no dia a dia?

??? tip "Resposta"
    A posição vira `240.33333333333334`. Encostar em um nó já muda o arquivo, e o diff fica cheio de linhas sem importância. Arredondar para inteiro não se vê na tela.

## Copiar e colar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) (MDN, em inglês)

Colar é abrir um pedacinho de arquivo no meio de outro. Três cuidados:

1. **Identidades novas.** Colar com o mesmo `id` quebra tudo. Faça um mapa de velho para novo e troque também nas ligações.
2. **Só as ligações de dentro.** Uma linha que ligava o grupo a algo de fora fica para trás.
3. **Um pouco para o lado.** Colar exatamente em cima parece que não funcionou.

Use o mesmo formato do arquivo. De quebra, dá para colar um pedaço de workflow no chat para um colega.

O que vem da área de transferência é texto de fora: pode ser uma receita de bolo. Passe pela mesma conferência.

## Grupos de nós

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Sub Flows](https://reactflow.dev/learn/layouting/sub-flows) (React Flow, em inglês)

Um *container* é uma moldura em volta de vários nós, com título: "Limpeza", "Testes". No React Flow, o nó de dentro ganha um `parentId`, e a posição dele passa a ser contada **a partir do canto da moldura**.

Essa é a fonte da maioria dos bugs. Ao pôr um nó dentro, subtraia a posição da moldura. Ao tirar, some. Senão ele pula na tela.

Decida o que acontece ao apagar a moldura: vai tudo junto, ou os nós ficam? Qualquer uma serve, se o Ctrl+Z trouxer de volta.

O container é só **organização**. O motor não precisa saber dele: o mesmo workflow, com e sem moldura, tem que rodar igual.

## 🧪 Laboratório: `lab-react-undo-redo`

Tempo estimado: 3 horas.

1. Copie as quatro funções do histórico e embrulhe em um hook:

    ```tsx title="tests/useHistorico.test.tsx"
    import { act, renderHook } from '@testing-library/react'
    import { expect, test } from 'vitest'

    import { useHistorico } from '../src/useHistorico'

    test('desfaz, refaz e avisa quando não há mais para onde ir', () => {
      const { result } = renderHook(() => useHistorico('a'))
      expect([result.current.podeDesfazer, result.current.podeRefazer]).toEqual([false, false])
      act(() => result.current.mudar('b'))
      act(() => result.current.desfazer())
      expect([result.current.agora, result.current.podeRefazer]).toEqual(['a', true])
      act(() => result.current.refazer())
      expect(result.current.agora).toBe('b')
    })

    test('um arraste inteiro é um passo só', () => {
      const { result } = renderHook(() => useHistorico(0))
      act(() => result.current.comecarGesto())
      for (const x of [1, 2, 3, 4]) act(() => result.current.mudar(x))
      act(() => result.current.terminarGesto())
      expect(result.current.agora).toBe(4)
      act(() => result.current.desfazer())
      expect(result.current.agora).toBe(0)
    })

    test('um gesto que não mudou nada não gasta um passo', () => {
      const { result } = renderHook(() => useHistorico(0))
      act(() => result.current.comecarGesto())
      act(() => result.current.terminarGesto())
      expect(result.current.podeDesfazer).toBe(false)
    })
    ```

    ??? tip "Pista: o gesto"
        Durante o gesto, troque só o `agora`, sem mexer no passado. Guarde como estava no começo. No fim, se mudou, essa foto entra no passado.

    ??? success "Uma solução possível"
        ```tsx title="src/useHistorico.ts"
        import { useCallback, useState } from 'react'

        import * as h from './historico'

        interface Estado<T> {
          historico: h.Historico<T>
          antesDoGesto: { valor: T } | null
        }

        export function useHistorico<T>(inicial: T) {
          const [{ historico }, setEstado] = useState<Estado<T>>(() => ({
            historico: h.comecar(inicial),
            antesDoGesto: null,
          }))

          const mudar = useCallback((novo: T) => {
            setEstado((e) => ({
              ...e,
              historico: e.antesDoGesto ? { ...e.historico, agora: novo } : h.mudar(e.historico, novo),
            }))
          }, [])

          const comecarGesto = useCallback(() => {
            setEstado((e) => ({ ...e, antesDoGesto: { valor: e.historico.agora } }))
          }, [])

          const terminarGesto = useCallback(() => {
            setEstado((e) => {
              if (!e.antesDoGesto) return e
              const antes = { ...e.historico, agora: e.antesDoGesto.valor }
              return { historico: h.mudar(antes, e.historico.agora), antesDoGesto: null }
            })
          }, [])

          const desfazer = useCallback(() => {
            setEstado((e) => ({ ...e, historico: h.desfazer(e.historico) }))
          }, [])

          const refazer = useCallback(() => {
            setEstado((e) => ({ ...e, historico: h.refazer(e.historico) }))
          }, [])

          return {
            agora: historico.agora,
            podeDesfazer: historico.passado.length > 0,
            podeRefazer: historico.futuro.length > 0,
            mudar,
            comecarGesto,
            terminarGesto,
            desfazer,
            refazer,
          }
        }
        ```

2. Ligue em um editor mínimo: criar, mover e apagar caixas. No React Flow, os avisos são `onNodeDragStart` e `onNodeDragStop`.
3. Ponha Ctrl+Z e Ctrl+Shift+Z, com Cmd no Mac. Os botões ficam desligados quando não há o que fazer.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-60`. O que sai daqui, o arquivo `.qflow`, é um **contrato**: o motor vai ler na trilha T9 e o Git vai guardar por anos.

1. Escreva primeiro o `docs/formato-qflow.md`, com um exemplo pequeno. Responda nele:
    - o que é do **workflow** (o motor usa) e o que é do **desenho** (só a tela usa)? Ficam separados?
    - JSON ou YAML? O que é melhor de ler em um pull request?
    - uma conexão com o banco aparece como? Nunca com a senha;
    - um tipo de nó que esta versão não conhece: recusa o arquivo, ou abre e avisa?
2. Testes mínimos:
    - salvar, abrir e salvar dá um arquivo idêntico, byte a byte;
    - mover um nó muda **poucas** linhas. Confira com `git diff`;
    - arquivo vazio, cortado, sem versão, de versão futura e com ligação para um nó que não existe: cada um com um erro que diz o que fazer;
    - colar duas vezes não repete nenhum `id`;
    - pôr em um grupo e tirar deixa o nó no mesmo lugar da tela.
3. Fechar a aba com mudança sem salvar precisa avisar.

    ??? tip "Pista"
        O evento é o `beforeunload`. "Tem mudança" é comparar o texto de agora com o último salvo.

4. O GIF do README mostra desfazer, copiar e colar.
