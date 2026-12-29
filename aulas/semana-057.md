Até aqui, cada tela cuidava da própria vida. Agora várias telas precisam da mesma informação, e parte dela mora em um servidor. A pergunta da semana é uma só: **quem é o dono deste dado?**

## Onde mora cada informação

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) (React, em inglês)

| A informação... | Mora em | Exemplo no viveiro |
|---|---|---|
| Só interessa a um pedaço da tela | `useState` | Menu aberto |
| Deveria sobreviver a copiar o link | **Endereço** (rota) | Planta aberta, filtro |
| Vem do servidor | **TanStack Query** | Lista de plantas |
| É da pessoa, e várias telas usam | **Zustand** | Tema, menu recolhido |

Vá descendo na tabela e pare na primeira que servir. O erro mais comum é copiar o dado do servidor para o estado global: agora existem dois, e um deles está velho.

## Zustand

- 🎬 [Zustand na prática: do prop drilling ao estado global](https://www.youtube.com/watch?v=ApUwqCsTkHQ)
- 📄 [Zustand: Introduction](https://zustand.docs.pmnd.rs/learn/getting-started/introduction) (documentação oficial, em inglês)

Uma loja pequena, fora dos componentes:

```tsx title="src/store/preferencias.ts"
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Preferencias {
  tema: 'claro' | 'escuro'
  menuAberto: boolean
  trocarTema: () => void
}

export const usePreferencias = create<Preferencias>()(
  persist(
    (set) => ({
      tema: 'claro',
      menuAberto: true,
      trocarTema: () => set((s) => ({ tema: s.tema === 'claro' ? 'escuro' : 'claro' })),
    }),
    { name: 'viveiro-preferencias', version: 1 },
  ),
)
```

```tsx
const tema = usePreferencias((s) => s.tema)
```

A função dentro do `usePreferencias` é o **seletor**. O componente só roda de novo quando o que ela devolve muda. Sem seletor, ele roda a cada mudança da loja inteira.

**A pegadinha:** um seletor que cria um objeto novo, como `(s) => ({ tema: s.tema })`, devolve algo "diferente" a cada vez. Aqui no teste, a tela caiu com `Maximum update depth exceeded`. Escolha um valor por vez, ou embrulhe com o `useShallow`, de `zustand/react/shallow`.

O `persist` guarda no `localStorage`. O `version` permite converter dados antigos quando você mudar o formato.

**Por que não o Context do React?** Ele serve bem para o que quase nunca muda. Quando muda, **todos** os que o leem rodam de novo, sem seletor.

## TanStack Query

- 🎬 [Como utilizar React Query nos seus projetos](https://www.youtube.com/watch?v=n3Aj575jnpI) (o exemplo usa Next.js, e a ideia é a mesma)
- 🎬 [Simplest TanStack Query Tutorial](https://www.youtube.com/watch?v=w9r55wd2CAk)
- 📄 [Important Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) (documentação oficial, em inglês)

O dado do servidor é emprestado: pode mudar a qualquer hora, sem avisar. O Query cuida da cópia:

```tsx title="src/telas/Plantas.tsx"
import { useQuery } from '@tanstack/react-query'

import { listarPlantas } from '../api/mock'

export function Plantas() {
  const { data, isPending, isError, refetch, dataUpdatedAt } = useQuery({
    queryKey: ['plantas'],
    queryFn: listarPlantas,
    staleTime: 30_000,
  })

  if (isPending) return <p role="status">Carregando…</p>
  if (!data) return <button onClick={() => refetch()}>Não deu certo. Tentar de novo</button>
  return (
    <>
      {isError && (
        <p role="alert">Sem conexão. Dados de {new Date(dataUpdatedAt).toLocaleTimeString('pt-BR')}.</p>
      )}
      <ul>{data.map((p) => <li key={p}>{p}</li>)}</ul>
    </>
  )
}
```

- **`queryKey`** é a etiqueta da gaveta. Tudo que muda a resposta entra nela: `['plantas', { luz }]`.
- Dois componentes com a mesma etiqueta fazem **um** pedido só. No meu teste, duas telas, uma chamada.
- **`staleTime`** é por quanto tempo o dado conta como fresco. O padrão é **zero**: ele busca de novo ao voltar para a aba. Para métricas que saem uma vez por dia, isso é desperdício.
- Se der erro, ele tenta mais 3 vezes, esperando cada vez mais. É o seu decorador `retry` da semana 15.

**Leia a ordem dos `if`.** Se já havia dado e a nova busca falha, `isError` é verdadeiro **e** `data` continua lá. Quem testa `isError` primeiro joga fora uma tela boa por causa de um soluço da rede.

Sem internet, ele nem tenta: fica em pausa, com `fetchStatus` igual a `'paused'`, e continua quando a rede volta.

Para **mudar** algo no servidor, use o `useMutation`, e no fim peça para a lista se atualizar, com `queryClient.invalidateQueries({ queryKey: ['plantas'] })`.

## Roteamento

- 🎬 [React Router DOM: criando rotas e navegando entre páginas](https://www.youtube.com/watch?v=rKsevEpvCck)
- 📄 [Picking a Mode](https://reactrouter.com/start/modes) (React Router, em inglês)

O React Router tem três modos, do mais simples ao mais completo. Para o Atalaia, o do meio, *data*, basta:

```tsx title="src/rotas/index.tsx"
import { createHashRouter, NavLink, Outlet, useSearchParams } from 'react-router'

import { Plantas } from '../telas/Plantas'

function Moldura() {
  return (
    <>
      <nav aria-label="Principal">
        <NavLink to="/">Plantas</NavLink> <NavLink to="/pedidos">Pedidos</NavLink>
      </nav>
      <main><Outlet /></main>
    </>
  )
}

function Pedidos() {
  const [filtros, setFiltros] = useSearchParams()
  const estado = filtros.get('estado') ?? 'todos'
  return (
    <select aria-label="Estado" value={estado} onChange={(e) => setFiltros({ estado: e.target.value })}>
      <option>todos</option>
      <option>entregue</option>
    </select>
  )
}

export const rotas = [
  {
    element: <Moldura />,
    children: [
      { index: true, element: <Plantas /> },
      { path: 'pedidos', element: <Pedidos /> },
      { path: '*', element: <p>Esta página não existe.</p> },
    ],
  },
]

export const criarRoteador = () => createHashRouter(rotas)
```

O `Outlet` é o buraco onde a tela da vez aparece. A moldura fica parada, e o menu não pisca.

O filtro mora no endereço: `#/pedidos?estado=entregue`. Dá para mandar o link para alguém, e o botão Voltar desfaz o filtro.

**`createHashRouter` ou `createBrowserRouter`?** O segundo dá endereços sem o `#`, mais bonitos. Só que o servidor precisa devolver o `index.html` para **qualquer** caminho, e o GitHub Pages não faz isso: recarregar a página dá 404. Lá, use o hash.

**Tutoriais antigos** importam de `react-router-dom`. Hoje o pacote é só `react-router`.

**Experimente:** abra as ferramentas do navegador, ponha a rede em *Offline* e volte para a tela de plantas. O que muda se o `staleTime` for zero?

??? tip "Resposta"
    A lista continua, porque veio da gaveta. Com `staleTime` zero, ele quer atualizar, vê que está sem rede e fica em pausa. Nos dois casos, a pessoa vê as plantas. Avise de quando elas são.

## 🧪 Laboratório: `react-03-app-multitelas`

Tempo estimado: 5 horas.

1. Instale o que é novo com `pnpm add zustand @tanstack/react-query react-router`, e monte um app com 3 telas: lista de execuções, detalhe de uma execução (`/execucoes/:id`) e preferências. Dados inventados, em `src/api/mock.ts`, com atraso de 400 ms e um jeito de forçar erro.
2. Antes do código, faça a tabela do exercício 3: 8 informações, e o dono de cada uma.
3. Testes mínimos. Este vale para qualquer tela de lista que use o Query; troque os nomes pelos seus:

    ```tsx title="tests/plantas.test.tsx"
    import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
    import { render, screen } from '@testing-library/react'
    import { beforeEach, expect, test, vi } from 'vitest'

    import * as api from '../src/api/mock'
    import { Plantas } from '../src/telas/Plantas'

    let cliente: QueryClient
    const abrir = () =>
      render(<QueryClientProvider client={cliente}><Plantas /></QueryClientProvider>)

    beforeEach(() => {
      cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    })

    test('se a atualização falha, a lista antiga fica, com um aviso', async () => {
      const rede = vi.spyOn(api, 'listarPlantas').mockResolvedValue(['Cacto'])
      abrir()
      expect(await screen.findByText('Cacto')).toBeTruthy()

      rede.mockRejectedValue(new Error('fora do ar'))
      await cliente.refetchQueries()
      expect((await screen.findByRole('alert')).textContent).toMatch(/Sem conexão/)
      expect(screen.getByText('Cacto')).toBeTruthy()
    })

    test('sem nada guardado, oferece tentar de novo', async () => {
      vi.spyOn(api, 'listarPlantas').mockRejectedValue(new Error('fora do ar'))
      abrir()
      expect(await screen.findByRole('button', { name: /Tentar de novo/ })).toBeTruthy()
    })
    ```

    ??? tip "Pista: `retry: false` no teste"
        Sem isso, ele tenta mais três vezes, com espera, e o teste estoura o tempo. Crie um `QueryClient` novo por teste, para um não ver a gaveta do outro.

    ??? tip "Pista: testar rotas"
        O `createMemoryRouter(rotas, { initialEntries: ['/pedidos'] })` faz o papel do navegador.

4. Abra uma execução, volte e abra de novo. Confira na aba Rede que não houve pedido repetido.
5. Desligue a rede e percorra as telas. Nenhuma pode ficar branca.
6. Um endereço com um `id` que não existe mostra uma mensagem, e um link para a lista.
7. Desenhe o mapa de telas no README. Um diagrama Mermaid basta.
