Uma tabela com 5 milhões de linhas não cabe na página. A boa notícia: ninguém vê 5 milhões de linhas. A tela mostra umas 20, e o truque é desenhar só essas.

## Virtualização

- 🎬 [Boost React Lists with TanStack Virtual](https://www.youtube.com/watch?v=3oTiUZXAitQ)
- 🎬 [Boost React Tables with TanStack Virtual](https://www.youtube.com/watch?v=xN0Y4FnxCG0)
- 📄 [TanStack Virtual: Introduction](https://tanstack.com/virtual/latest/docs/introduction) (documentação oficial, em inglês)

A página finge que tem a altura toda. A cada rolagem, você calcula quais linhas estão à vista e desenha só elas, no lugar certo.

Medi as duas formas, com 3 colunas:

| Tabela | Linhas | Elementos na página | Até aparecer |
|---|---|---|---|
| Comum | 50 mil | 200.009 | 1,8 s |
| Virtualizada | 50 mil | 37 | 0,1 s |

Com o TanStack Virtual, que só faz a conta e deixa o visual com você:

```tsx title="src/ListaVirtual.tsx"
import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef } from 'react'

export function ListaVirtual({ total, linha }: { total: number; linha: (i: number) => string }) {
  const caixa = useRef<HTMLDivElement>(null)
  const virtual = useVirtualizer({
    count: total,
    getScrollElement: () => caixa.current,
    estimateSize: () => 32,
    overscan: 10,
  })
  return (
    <div ref={caixa} style={{ height: 600, overflow: 'auto' }}>
      <div style={{ height: virtual.getTotalSize(), position: 'relative' }}>
        {virtual.getVirtualItems().map((item) => (
          <div
            key={item.key}
            style={{ position: 'absolute', height: 32, transform: `translateY(${item.start}px)` }}
          >
            {linha(item.index)}
          </div>
        ))}
      </div>
    </div>
  )
}
```

O `overscan` desenha algumas linhas a mais em cima e embaixo, para a rolagem não mostrar um vazio.

**Agora o tombo que ninguém conta.** Pus 5 milhões de linhas nessa mesma lista. Abriu em 0,2 s, rolou lisa. Fui até o fim. A última linha era a **1.048.585**. Quase 4 milhões de linhas não existiam, e nenhum erro apareceu.

O navegador tem um limite de altura. No Chromium, são 33.554.428 pixels. Eu pedi 160 milhões, e ele cortou em silêncio. Outros navegadores têm limites próprios.

Teste sempre a **última** linha.

A saída é parar de tratar a barra de rolagem como pixels, e tratar como **proporção**: metade da barra é metade das linhas. Você vai escrever essa conta no laboratório.

**O que se perde:** o Ctrl+F do navegador só acha o que está desenhado, e o leitor de tela também só enxerga essas. Ofereça uma busca sua, e diga quantas linhas existem, com `aria-rowcount`.

## Desenhar em vez de criar elementos

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Glide Data Grid](https://github.com/glideapps/glide-data-grid) (repositório oficial, em inglês)

O `<canvas>` é uma folha em branco. Em vez de criar 200 células, você **pinta** 200 textos. Fica muito leve, e o navegador deixa de saber que ali existe uma tabela.

O Glide Data Grid faz isso, com seleção, redimensionar coluna e copiar para a planilha já prontos. Você só responde "o que há na célula tal?":

```tsx title="src/Tabela.tsx"
import DataEditor, { type GridCell, GridCellKind, type Item } from '@glideapps/glide-data-grid'

import '@glideapps/glide-data-grid/dist/index.css'

import { celula, COLUNAS } from './dados/gerador'

const colunas = COLUNAS.map((title) => ({ title, width: 160 }))

function conteudo([coluna, linha]: Item): GridCell {
  const texto = celula(linha, coluna)
  return { kind: GridCellKind.Text, data: texto, displayData: texto, allowOverlay: false }
}

export function Tabela({ linhas }: { linhas: number }) {
  return <DataEditor columns={colunas} rows={linhas} getCellContent={conteudo} height={600} width="100%" />
}
```

Repita o teste do fim: com 5 milhões, ele mostrou a linha 4.999.999. Ele já resolve o limite de altura.

**Um aviso honesto.** Em dezembro de 2026, a versão estável, a 6.0.3, declara suporte só até o React 18, e o pnpm avisa isso na instalação. Aqui, com o React 19, mostrar e rolar funcionou. Editar tem um [problema relatado](https://github.com/glideapps/glide-data-grid/issues/1202) de letras perdidas. O Atalaia **só mostra** os dados, então dá para usar. Escreva isso em um ADR, com um plano B, e esconda a biblioteca atrás de um componente seu. Se precisar trocar, troca em um arquivo.

## Buscar só o pedaço da tela

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Infinite Queries](https://tanstack.com/query/v5/docs/framework/react/guides/infinite-queries) (TanStack Query, em inglês)

Cinco milhões de linhas também não cabem na memória da página, nem na rede. Peça em **blocos** de, por exemplo, 500 linhas, só os que estão perto da tela, e guarde alguns.

Enquanto o bloco não chega, mostre a célula como "carregando". Se a pessoa arrastar a barra do começo ao fim, passam milhares de blocos: espere ela parar uns 100 ms, e cancele os pedidos que ficaram para trás, com o `AbortController` da semana 51.

Do outro lado, `LIMIT 500 OFFSET 4000000` faz o banco percorrer 4 milhões de linhas para jogar fora. Funciona no DuckDB com Parquet, até certo ponto. Você volta a isso na trilha T10.

## Gráficos com um milhão de pontos

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [uPlot](https://github.com/leeoniya/uPlot) (repositório oficial, em inglês)

O **uPlot** faz uma coisa só, séries no tempo, e faz muito rápido. Com 1 milhão de pontos, levou **41 ms** aqui até aparecer. O **ECharts** é mais pesado e tem dezenas de tipos de gráfico. Para o histórico de métricas, uPlot. Para um mapa de calor, ECharts.

O uPlot recebe os dados em **colunas**: uma lista de x e uma lista de y. É o formato colunar da semana 25, pelo mesmo motivo.

Mas pense no que a pessoa vê: a tela tem uns 1.500 pixels de largura. Um milhão de pontos viram 1.500 colunas de qualquer jeito. Dá para mandar bem menos, com uma condição:

```ts
const TOTAL = 1_000_000
const consumo = Float64Array.from({ length: TOTAL }, (_, i) => 50 + Math.sin(i / 40_000) * 5)
consumo[123_457] = 400 // um vazamento de um segundo

const pular = consumo.filter((_, i) => i % 1000 === 0)
console.log('um a cada mil:', Math.round(Math.max(...pular)))
// → um a cada mil: 55

const resumo: number[] = []
for (let i = 0; i < TOTAL; i += 1000) {
  const pedaco = consumo.subarray(i, i + 1000)
  resumo.push(Math.min(...pedaco), Math.max(...pedaco))
}
console.log('menor e maior de cada mil:', Math.round(Math.max(...resumo)), '| pontos:', resumo.length)
// → menor e maior de cada mil: 400 | pontos: 2000
```

Pegar um a cada mil **apagou o vazamento**. Guardar o menor e o maior de cada pedaço manteve, com 2 mil pontos. Em uma ferramenta que existe para mostrar anomalias, a diferença é tudo. E essa conta o banco faz melhor do que a página.

**Experimente:** por que não usar a média de cada pedaço?

??? tip "Resposta"
    A média do pedaço com o vazamento sobe só uns 0,35. Ela esconde o pico. A média serve para ver a tendência; para ver problema, menor e maior.

## 🧪 Laboratório: `react-05-tabela-gigante`

Tempo estimado: 5 horas.

1. O gerador **calcula** a linha a partir do número dela, sem guardar nada. A linha 3.999.999 sai na hora, e sai sempre igual.
2. Escreva a conta da janela, com o limite do navegador:

    ```ts title="tests/janela.test.ts"
    import { expect, test } from 'vitest'

    import { alturaDaPagina, janela } from '../src/janela'

    const BASE = { visivel: 600, linha: 30, total: 5_000_000, maximo: 10_000_000 }
    const fim = alturaDaPagina(BASE) - BASE.visivel

    test('a página nunca passa do limite do navegador', () => {
      expect(alturaDaPagina(BASE)).toBe(10_000_000)
      expect(alturaDaPagina({ ...BASE, total: 100 })).toBe(3000)
    })

    test('no topo, começa na primeira', () => {
      expect(janela({ ...BASE, rolagem: 0 })).toEqual({ primeira: 0, ultima: 19 })
    })

    test('no fim, chega na última de verdade', () => {
      expect(janela({ ...BASE, rolagem: fim })).toEqual({ primeira: 4_999_980, ultima: 4_999_999 })
    })

    test('na metade, está na metade', () => {
      expect(Math.abs(janela({ ...BASE, rolagem: fim / 2 }).primeira - 2_499_990)).toBeLessThan(2)
    })

    test('menos linhas do que a tela, e nenhuma linha', () => {
      expect(janela({ ...BASE, total: 5, rolagem: 0 })).toEqual({ primeira: 0, ultima: 4 })
      expect(janela({ ...BASE, total: 0, rolagem: 0 })).toEqual({ primeira: 0, ultima: -1 })
    })
    ```

    ??? tip "Pista: a proporção"
        Quanto a barra **pode** andar: `alturaDaPagina - visivel`. Quantas linhas podem ser a primeira: de 0 até `total - cabem`. Uma regra de três liga os dois.

    ??? success "Uma solução possível"
        ```ts title="src/janela.ts"
        interface Medidas {
          visivel: number
          linha: number
          total: number
          maximo: number
        }

        export const alturaDaPagina = ({ linha, total, maximo }: Medidas): number =>
          Math.min(linha * total, maximo)

        export function janela(m: Medidas & { rolagem: number }): { primeira: number; ultima: number } {
          const cabem = Math.ceil(m.visivel / m.linha)
          const sobraDeRolagem = Math.max(alturaDaPagina(m) - m.visivel, 1)
          const ultimaPrimeira = Math.max(m.total - cabem, 0)
          const parte = Math.min(Math.max(m.rolagem / sobraDeRolagem, 0), 1)
          const primeira = Math.round(parte * ultimaPrimeira)
          return { primeira, ultima: Math.min(primeira + cabem, m.total) - 1 }
        }
        ```

        Com 5 milhões de linhas, um pixel da barra pula várias linhas. Por isso as grades prontas tratam a rodinha do mouse à parte, andando linha por linha.

3. Monte a tabela com a **sua** `janela`, e outra com o Glide. Vá até a última linha nas duas.
4. Um campo "Ir para a linha" que funcione com 4.321.098.
5. Desenhe 1 milhão de pontos com o uPlot, e o mesmo gráfico com menor e maior. Ponha um pico e confira se ele aparece nos dois.
6. Em `docs/medicoes.md`: elementos na página, memória e tempo por quadro. Diga a máquina e o navegador.
