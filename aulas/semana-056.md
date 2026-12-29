Um componente é uma função que roda de novo a cada mudança. Entender **quando** ela roda resolve a maior parte dos bugs e da lentidão em React. Esta semana você para de adivinhar e passa a medir.

## `useState`: a memória do componente

- 🎬 [Aprenda useState](https://www.youtube.com/watch?v=3m3UaEvQkhQ)
- 🎬 [useState: aprenda o React Hook neste tutorial](https://www.youtube.com/watch?v=KdQa4Rd6K1A)
- 📄 [State: a memória de um componente](https://pt-br.react.dev/learn/state-a-components-memory) (React, em português)

```tsx
const [copos, setCopos] = useState(0)
```

`copos` é o valor **nesta** execução da função. Chamar `setCopos` não muda essa variável: ele pede que a função rode de novo, com o valor novo.

Daí vem o teste que confunde todo mundo. Dois botões, cada um pedindo +1 três vezes:

```tsx
setCopos(copos + 1); setCopos(copos + 1); setCopos(copos + 1)
setCopos((c) => c + 1); setCopos((c) => c + 1); setCopos((c) => c + 1)
```

O primeiro soma **1**, e não 3. As três linhas leram o mesmo `copos`, que era 0. O segundo soma 3, porque cada função recebe o valor mais recente. Regra: se o novo depende do anterior, passe uma função.

**Nunca altere o estado no lugar.** `plantas.push(nova)` muda a lista e não avisa ninguém: para o React, é a mesma lista de antes. Crie outra: `setPlantas([...plantas, nova])`.

**Guarde o mínimo.** Se dá para calcular, não é estado:

```tsx
const [plantas, setPlantas] = useState(TODAS)
const [busca, setBusca] = useState('')
const achadas = plantas.filter((p) => p.nome.includes(busca)) // calculado, e não guardado
```

Um terceiro `useState` para `achadas` é um valor que um dia alguém esquece de atualizar.

## Como o React renderiza

- 🎬 [Otimização de performance no React: guia completo](https://www.youtube.com/watch?v=gLxQXlWgZVI)
- 📄 [Renderizar e confirmar](https://pt-br.react.dev/learn/render-and-commit) (React, em português)

São três passos:

1. algo muda o estado;
2. o React **roda** o componente e **todos os que estão dentro dele**, com mudança ou sem;
3. ele compara com o que havia e mexe na página só onde ficou diferente.

"Renderizar" é o passo 2: rodar a função. Não é mexer na tela. Rodar à toa costuma ser barato, e só vira problema com muitos itens ou contas pesadas.

Medi uma tela com um campo de busca e 1.000 linhas. Digitei 3 letras e contei quantas vezes as linhas rodaram:

| Versão | Linhas que rodaram |
|---|---|
| Sem cuidado nenhum | 3.000 |
| Linha com `memo`, função criada na hora | **3.000** |
| Linha com `memo` e função com `useCallback` | 0 |
| O campo virou um componente próprio | 0 |

Olhe a última. Não tem técnica nenhuma: o estado foi morar **mais perto de quem usa**. A lista não está dentro do campo, então não roda. Tente isso antes de tudo.

## `useMemo`, `useCallback` e `memo`

- 🎬 [Tudo o que você precisa saber sobre useCallback e useMemo](https://www.youtube.com/watch?v=pF3rqQzS3Jo)
- 📄 [memo](https://pt-br.react.dev/reference/react/memo) (React, em português)
- 📄 [React Compiler](https://react.dev/learn/react-compiler/introduction) (React, em inglês)

- **`memo(Linha)`**: não rode se as props forem as mesmas;
- **`useCallback(fn, [x])`**: devolva a mesma função até `x` mudar;
- **`useMemo(() => conta, [x])`**: guarde o resultado até `x` mudar.

Por que a segunda linha da tabela não adiantou? Em JavaScript, `() => {}` escrito duas vezes são **duas funções diferentes**. A cada letra, o pai criava uma função nova, a prop mudava, e o `memo` não servia para nada. Os dois andam juntos.

**O compilador faz isso por você.** O React Compiler lê o código e acrescenta a memorização sozinho. Liguei no mesmo teste, sem mudar uma linha: a versão sem cuidado nenhum foi de 3.000 para **0**.

```ts title="vite.config.ts"
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
```

```bash
pnpm add -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler
```

Então por que aprender os três? Porque você vai ler muito código com eles, e porque o compilador só ajuda quem segue as regras: não alterar props nem estado, e não fazer nada escondido durante a renderização. No laboratório, faça primeiro à mão.

## `useEffect`: falar com o lado de fora

- 🎬 [Você não deveria usar useEffect](https://www.youtube.com/watch?v=6rdD4itgDVk)
- 🎬 [Aprenda useEffect](https://www.youtube.com/watch?v=ojzuilNld1s)
- 📄 [Talvez você não precise de um Effect](https://pt-br.react.dev/learn/you-might-not-need-an-effect) (React, em português)

O `useEffect` serve para **sincronizar com algo que não é React**: um relógio, o título da aba, um gráfico de outra biblioteca.

```tsx
useEffect(() => {
  const id = setInterval(medirUmidade, 1000)
  return () => clearInterval(id)
}, [])
```

A função devolvida é a **limpeza**. Sem ela, cada visita à tela deixa um relógio rodando para sempre. A lista no fim diz de quais valores o efeito depende.

Em desenvolvimento, o React liga, desliga e liga de novo cada efeito, de propósito. Se algo saiu em dobro, falta limpeza.

Os três usos errados mais comuns:

| Queria... | Em vez de `useEffect` |
|---|---|
| Calcular algo a partir do estado | Calcule direto na função |
| Reagir a um clique | Faça no próprio `onClick` |
| Buscar dados | TanStack Query, na semana 57 |

**Experimente:** este componente roda quantas vezes quando a busca muda?

```tsx
const [busca, setBusca] = useState('')
const [achadas, setAchadas] = useState(TODAS)
useEffect(() => { setAchadas(filtrar(TODAS, busca)) }, [busca])
```

??? tip "Resposta"
    Duas. Na primeira, a tela mostra a busca nova com a lista **velha**. O efeito roda, muda o estado, e tudo roda de novo. Com `const achadas = filtrar(TODAS, busca)`, é uma vez só, e nunca fica errado.

## Prática paralela P3: acessibilidade e design tokens

- 🎬 [Escalabilidade com design tokens](https://www.youtube.com/watch?v=VCEJtRAb0JA)
- 📄 [WCAG 2.2: referência rápida](https://www.w3.org/WAI/WCAG22/quickref/) (W3C, em inglês)

As **WCAG** são as regras internacionais de acessibilidade, com três níveis: A, AA e AAA. O alvo de quase todo produto é o **AA**. Você já praticou várias: contraste de 4,5, foco visível, rótulo em cada campo.

**Design tokens** são as suas variáveis da semana 49, com dois andares:

- **de base**: `verde-700: #0f766e`. Diz o que é;
- **de papel**: `cor-destaque: verde-700`. Diz para que serve.

A tela só usa os de papel. O tema escuro troca a ligação entre os dois, e nenhuma tela muda.

**Entregável:** em `docs/acessibilidade.md`, no `atalaia-ux-research`:

1. escolha 10 critérios AA que importam em uma tela de dados, e diga como testar cada um;
2. navegue 10 minutos só com um leitor de tela (NVDA no Windows, VoiceOver no Mac, Orca no Linux). Anote onde você se perdeu;
3. liste os tokens do Atalaia, com o contraste medido nos dois temas.

## 🧪 Laboratório: `react-02-estado-performance`

Tempo estimado: 4 horas.

1. Faça `ListaLenta`: 10 mil testes de qualidade, um campo de busca e um botão de favorito em cada linha. Sem cuidado nenhum.
2. Instale a extensão **React Developer Tools**. Na aba *Profiler*, grave você digitando 5 letras. Anote o tempo e veja, em "Why did this render?", o motivo.
3. Conte também no código. Este teste serve para as duas listas:

    ```tsx title="tests/renders.test.tsx"
    import { render, screen } from '@testing-library/react'
    import userEvent from '@testing-library/user-event'
    import { Profiler } from 'react'
    import { expect, test } from 'vitest'

    import { contador } from '../src/contador'
    import { ListaRapida } from '../src/ListaRapida'

    const ITENS = Array.from({ length: 300 }, (_, i) => ({ id: i, nome: `teste ${i}` }))

    test('favoritar um item não roda os outros', async () => {
      render(<ListaRapida itens={ITENS} />)
      contador.linhas = 0
      await userEvent.click(screen.getByRole('button', { name: 'Favoritar teste 7' }))
      expect(contador.linhas).toBe(1)
      expect(screen.getByRole('button', { name: 'Favoritar teste 7' }).getAttribute('aria-pressed')).toBe('true')
    })

    test('a busca calcula, em vez de renderizar duas vezes', async () => {
      let vezes = 0
      render(
        <Profiler id="lista" onRender={() => vezes++}>
          <ListaRapida itens={ITENS} />
        </Profiler>,
      )
      vezes = 0
      await userEvent.type(screen.getByRole('searchbox'), '9')
      expect(vezes).toBe(1)
    })
    ```

    ??? tip "Pista: o contador"
        `export const contador = { linhas: 0 }`, e um `contador.linhas++` na primeira linha do componente da linha. É só para medir: um componente de verdade não mexe em nada de fora. Tire depois.

    ??? tip "Pista: o `useCallback` que depende dos favoritos"
        Se a função lê `favoritos`, ela muda a cada clique, e todas as linhas rodam. Use a forma `setFavoritos((atuais) => ...)`: aí ela não lê nada.

    ??? success "Uma solução possível"
        ```tsx title="src/ListaRapida.tsx"
        import { memo, useCallback, useState } from 'react'

        import { contador } from './contador'

        interface Item {
          id: number
          nome: string
        }

        const Linha = memo(function Linha(props: {
          item: Item
          favorito: boolean
          onFavoritar: (id: number) => void
        }) {
          contador.linhas++
          const { item, favorito, onFavoritar } = props
          return (
            <li>
              {item.nome}
              <button
                type="button"
                aria-label={`Favoritar ${item.nome}`}
                aria-pressed={favorito}
                onClick={() => onFavoritar(item.id)}
              >
                {favorito ? '★' : '☆'}
              </button>
            </li>
          )
        })

        export function ListaRapida({ itens }: { itens: Item[] }) {
          const [busca, setBusca] = useState('')
          const [favoritos, setFavoritos] = useState<ReadonlySet<number>>(new Set())
          const favoritar = useCallback((id: number) => {
            setFavoritos((atuais) => {
              const novos = new Set(atuais)
              if (!novos.delete(id)) novos.add(id)
              return novos
            })
          }, [])
          const achados = itens.filter((i) => i.nome.includes(busca))
          return (
            <>
              <input
                type="search"
                aria-label="Buscar teste"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <ul>
                {achados.map((i) => (
                  <Linha key={i.id} item={i} favorito={favoritos.has(i.id)} onFavoritar={favoritar} />
                ))}
              </ul>
            </>
          )
        }
        ```

4. Meça de novo no Profiler. Depois ligue o compilador na `ListaLenta` e compare os três números em `docs/profiler.md`.
5. Ache um `useEffect` desnecessário, seu ou de um tutorial, e tire.
6. Mesmo rápida, a lista cria 10 mil itens na página. Rolar ainda pesa? A resposta de verdade está na semana 61.
