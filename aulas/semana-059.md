Chegou a tela que dá cara ao projeto: caixas ligadas por linhas. Hoje um viveiro monta a sua linha de produção: semente, vaso, estufa e entrega.

## O modelo: nós e ligações

- 🎬 [React Flow Course in 30 Minutes](https://www.youtube.com/watch?v=EvgdirLeYaQ) (usa uma versão anterior da biblioteca)
- 📄 [React Flow: Quick Start](https://reactflow.dev/learn) (documentação oficial, em inglês)
- 📄 [Migrate to React Flow 13](https://reactflow.dev/learn/troubleshooting/migrate-to-v13) (documentação oficial, em inglês)

O desenho inteiro são duas listas. É o grafo da leitura paralela da semana 16, agora na tela:

```tsx title="src/Editor.tsx"
import { addEdge, Background, Controls, MiniMap, ReactFlow, useEdgesState, useNodesState } from '@xyflow/react'
import { useState } from 'react'

import { Etapa, type NoDeEtapa } from './nodes/Etapa'
import { motivoDaRecusa } from './regras'

import '@xyflow/react/style.css'

const tiposDeNo = { etapa: Etapa }

const INICIO: NoDeEtapa[] = [
  { id: 'a', type: 'etapa', position: { x: 0, y: 0 }, data: { tipo: 'semente' } },
  { id: 'b', type: 'etapa', position: { x: 240, y: 0 }, data: { tipo: 'vaso' } },
  { id: 'c', type: 'etapa', position: { x: 480, y: 0 }, data: { tipo: 'entrega' } },
]

export function Editor() {
  const [nos, , mudarNos] = useNodesState(INICIO)
  const [ligacoes, setLigacoes, mudarLigacoes] = useEdgesState<{ id: string; source: string; target: string }>([])
  const [aviso, setAviso] = useState('')

  return (
    <div style={{ height: 500 }}>
      <ReactFlow
        nodes={nos}
        edges={ligacoes}
        nodeTypes={tiposDeNo}
        onNodesChange={mudarNos}
        onEdgesChange={mudarLigacoes}
        onConnect={(nova) => {
          const motivo = motivoDaRecusa(nova, nos, ligacoes)
          setAviso(motivo ?? '')
          if (!motivo) setLigacoes((atuais) => addEdge(nova, atuais))
        }}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
      <p role="status">{aviso}</p>
    </div>
  )
}
```

As duas listas são **suas**. O React Flow desenha e avisa o que a pessoa tentou fazer, e você decide se aceita. Por isso dá para salvar, desfazer e validar.

**Cuidado com os tutoriais.** A versão 13 saiu em novembro de 2026. Quase todo vídeo mostra `applyNodeChanges` e `useStore`, que **não existem mais**. O pacote também mudou de nome faz tempo: é `@xyflow/react`, e não `reactflow`.

Repare que o `tiposDeNo` está **fora** do componente. Dentro, seria um objeto novo a cada quadro do arraste, e a memorização da semana 56 iria embora.

Dois tropeços da primeira hora: sem altura no elemento de fora, aparece um vazio; sem importar o CSS, aparece um amontoado.

## Nós próprios e pontos de ligação

- 🎬 [Master React Flow in 1 Video](https://www.youtube.com/watch?v=rk_WSjrmHp8) (usa uma versão anterior da biblioteca)
- 📄 [Custom Nodes](https://reactflow.dev/learn/customization/custom-nodes) (documentação oficial, em inglês)

Um nó é um componente comum. As bolinhas onde a linha encaixa são os `Handle`:

```tsx title="src/nodes/Etapa.tsx"
import { Handle, type Node, type NodeProps, Position } from '@xyflow/react'

import { ETAPAS, type TipoDeEtapa } from '../regras'

export type NoDeEtapa = Node<{ tipo: TipoDeEtapa }, 'etapa'>

export function Etapa({ data, selected }: NodeProps<NoDeEtapa>) {
  const { titulo, recebe, entrega } = ETAPAS[data.tipo]
  return (
    <div className={selected ? 'no no-escolhido' : 'no'}>
      {recebe && <Handle type="target" position={Position.Left} />}
      {titulo}
      {entrega && <Handle type="source" position={Position.Right} />}
    </div>
  )
}
```

A semente não tem entrada, e a entrega não tem saída. O melhor jeito de impedir um erro é **não oferecer** o encaixe.

Repare no que há em `data`: só o tipo. O título, o ícone e as regras vêm de uma tabela. Assim, um workflow salvo hoje ganha o ícone novo de amanhã. Nunca guarde uma função ou um componente ali: não dá para salvar em um arquivo.

Um campo de texto dentro do nó precisa da classe `nodrag`. Sem ela, selecionar o texto arrasta o nó.

## Validar as conexões

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Validation](https://reactflow.dev/examples/interaction/validation) (exemplo oficial, em inglês)

As regras ficam em um arquivo que **não conhece o React Flow**. Assim os testes são instantâneos, e o motor em Python pode ter as mesmas:

```ts title="src/regras.ts"
export type TipoDeEtapa = 'semente' | 'vaso' | 'entrega'

export const ETAPAS: Record<TipoDeEtapa, { titulo: string; recebe: number; entrega: boolean }> = {
  semente: { titulo: 'Semente', recebe: 0, entrega: true },
  vaso: { titulo: 'Vaso', recebe: 1, entrega: true },
  entrega: { titulo: 'Entrega', recebe: 1, entrega: false },
}

interface No {
  id: string
  data: { tipo: TipoDeEtapa }
}
interface Ligacao {
  source: string
  target: string
}

export function motivoDaRecusa(nova: Ligacao, nos: No[], ligacoes: Ligacao[]): string | null {
  if (nova.source === nova.target) return 'Uma etapa não pode alimentar ela mesma.'
  const destino = nos.find((n) => n.id === nova.target)
  if (!destino) return 'Essa etapa não existe mais.'
  const { titulo, recebe } = ETAPAS[destino.data.tipo]
  const entradas = ligacoes.filter((l) => l.target === nova.target).length
  if (entradas >= recebe) return `${titulo} aceita ${recebe} entrada, e já está ocupada.`
  return null
}
```

Ela devolve o **motivo**, e não só sim ou não. "Não deu" irrita; "Vaso aceita 1 entrada, e já está ocupada" ensina.

O React Flow também tem a prop `isValidConnection`, que roda **enquanto** a pessoa arrasta e deixa o encaixe vermelho. Ela pede só sim ou não: use `(l) => motivoDaRecusa(l, nos, ligacoes) === null`. Os dois juntos dão a cor na hora e a explicação depois.

Falta uma regra ali: o **ciclo**. A liga em B, B em C e C em A, e nada termina nunca. A ordenação topológica da semana 16 só existe quando não há ciclo. Achar um fica para o laboratório.

## Mini-mapa, atalhos e fluidez

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Performance](https://reactflow.dev/learn/advanced-use/performance) (documentação oficial, em inglês)

Já vêm prontos: Backspace apaga o que está escolhido, Shift arrasta uma área de seleção, e as setas movem o nó focado. Para os seus, teste antes se a pessoa está digitando em um campo: ninguém quer apagar um nó ao corrigir uma palavra.

Quantos nós aguenta? Medi aqui, arrastando um nó no Chromium. Um quadro a cada 17 ms é o que o olho vê como liso:

| Nós | Elementos na página | Quadro típico | Os 5% piores |
|---|---|---|---|
| 500 | 3.931 | 17 ms | 17 ms |
| 2.000 | 15.839 | 17 ms | 33 ms |
| 2.000, com `onlyRenderVisibleElements` | 523 | 17 ms | 17 ms |

A última linha desenha só o que está na tela. São nós **simples**: um ícone e um texto. Com um gráfico dentro de cada nó, a conta é outra. Meça os seus, na sua máquina.

**Experimente:** com `onlyRenderVisibleElements` ligado, tire o zoom até aparecerem os 2.000 nós. Ainda está liso?

??? tip "Resposta"
    A vantagem some: agora todos estão visíveis. Uma saída é mostrar um nó mais simples, sem texto, quando o zoom fica pequeno. Ninguém lê mesmo.

## 🧪 Laboratório: `react-04-editor-de-nos`

Tempo estimado: 5 horas.

1. Crie o projeto a partir do seu modelo e instale com `pnpm add @xyflow/react`.
2. Faça 5 tipos de nó, com os ícones da semana passada: ler, filtrar, juntar (2 entradas), testar e gravar.
3. Complete as regras até passar:

    ```ts title="tests/regras.test.ts"
    import { expect, test } from 'vitest'

    import { fecharia } from '../src/ciclo'

    const liga = (texto: string) =>
      texto.split(' ').filter(Boolean).map((par) => ({ source: par[0]!, target: par[1]! }))

    test('voltar ao começo fecha um ciclo', () => {
      expect(fecharia({ source: 'c', target: 'a' }, liga('ab bc'))).toBe(true)
      expect(fecharia({ source: 'a', target: 'a' }, [])).toBe(true)
    })

    test('dois caminhos para o mesmo lugar não são um ciclo', () => {
      expect(fecharia({ source: 'c', target: 'd' }, liga('ab ac bd'))).toBe(false)
    })

    test('10 mil nós em fila não estouram nem demoram', () => {
      const fila = Array.from({ length: 10_000 }, (_, i) => ({ source: `${i}`, target: `${i + 1}` }))
      const inicio = performance.now()
      expect(fecharia({ source: '10000', target: '0' }, fila)).toBe(true)
      expect(performance.now() - inicio).toBeLessThan(500)
    })
    ```

    ??? tip "Pista: a pergunta certa"
        Ligar A em B fecha um ciclo se **já dá para ir de B até A**. Ande a partir de B.

    ??? tip "Pista: 10 mil em fila"
        Uma função que chama a si mesma pode estourar a pilha. Use uma lista de "a visitar". E monte antes um `Map` de "quem vem depois de quem", em vez de varrer todas as ligações a cada passo.

    ??? success "Uma solução possível"
        ```ts title="src/ciclo.ts"
        interface Ligacao {
          source: string
          target: string
        }

        export function fecharia(nova: Ligacao, ligacoes: Ligacao[]): boolean {
          const seguintes = new Map<string, string[]>()
          for (const { source, target } of ligacoes) {
            const lista = seguintes.get(source)
            if (lista) lista.push(target)
            else seguintes.set(source, [target])
          }
          const vistos = new Set<string>()
          const visitar = [nova.target]
          while (visitar.length > 0) {
            const no = visitar.pop()!
            if (no === nova.source) return true
            if (vistos.has(no)) continue
            vistos.add(no)
            visitar.push(...(seguintes.get(no) ?? []))
          }
          return false
        }
        ```

4. Faça a barra de ferramentas: clicar em uma ferramenta cria o nó. Arrastar é um extra. Clicar funciona também no teclado e no celular.
5. Um atalho para cada ferramenta, e uma tela de ajuda com a lista deles.
6. Gere 500 e 2.000 nós e meça na aba *Performance* do navegador. Use os **seus** nós, com ícone.
7. Escreva a decisão em um ADR no `atalaia`: manter o React Flow ou não, com os números, e o que faria você mudar de ideia.
