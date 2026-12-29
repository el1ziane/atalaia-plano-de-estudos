Você já testa contas. Agora testa a **tela**, do jeito que uma pessoa usa: clica, digita e confere o que apareceu. No fim da semana sai a `v0.3.0`, com interface.

## Que teste para cada coisa

- 🎬 [Criando testes com o Vitest em aplicações React](https://www.youtube.com/watch?v=j3nAKSF_jbU)
- 📄 [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) (martinfowler.com, em inglês)

| Pergunta | Ferramenta | Tempo |
|---|---|---|
| A conta está certa? | Vitest, sem tela | Milésimos |
| O componente reage direito? | Testing Library | Centésimos |
| O caminho inteiro funciona? | Playwright | Segundos |

Quanto mais embaixo, mais realista, mais lento e mais fácil de quebrar por motivo bobo. Tenha muitos dos primeiros, vários do meio e **poucos** do último: só os caminhos sem os quais o produto não serve.

O que você separou da tela nas últimas semanas, como `motivoDaRecusa`, `janela` e `salvar`, já está coberto pelos mais rápidos. Era esse o motivo.

## Testing Library

- 🎬 [Testando componentes React com Testing Library](https://www.youtube.com/watch?v=uOpIxoAPuqY)
- 🎬 [Testes no React com Jest e Testing Library: guia completo](https://www.youtube.com/watch?v=0hVXjqHwvI0) (usa o Jest, que é quase igual ao Vitest)
- 📄 [About Queries](https://testing-library.com/docs/queries/about/) (documentação oficial, em inglês)

Você vem usando desde a semana 55. A ideia dela em uma frase: quanto mais o teste parece com o uso, mais confiança ele dá. Por isso, procure as coisas nesta ordem:

1. `getByRole('button', { name: 'Salvar' })`: como o leitor de tela acha;
2. `getByLabelText('Host')`: campos de formulário;
3. `getByText('3 falhas')`: o que se lê;
4. `getByTestId`: último caso, quando nada acima serve.

Se o `getByRole` não acha o seu botão, talvez ele não seja um botão. **O teste acabou de achar um problema de acessibilidade.**

Três verbos, três usos:

| | Não achou | Use para |
|---|---|---|
| `getBy` | Erro na hora | O que já deve estar lá |
| `queryBy` | Devolve `null` | Provar que algo **não** está |
| `findBy` | Espera um pouco, e aí dá erro | O que vai aparecer depois |

**Não teste o que ninguém vê**, como o valor de um `useState` ou o nome de uma função interna. Se você reescrever o componente e ele continuar funcionando, o teste tem que continuar verde.

## Playwright

- 🎬 [Tutorial de testes E2E com Playwright](https://www.youtube.com/watch?v=iXDkQPcYnso)
- 🎬 [O teste automatizado mais difícil que já fiz: Playwright e E2E](https://www.youtube.com/watch?v=3A5Pdkt4K-k)
- 📄 [Best Practices](https://playwright.dev/docs/best-practices) (documentação oficial, em inglês)

O Playwright abre um navegador **de verdade** e usa a página pronta. É o teste **E2E**, de ponta a ponta. O exemplo usa o editor do viveiro, da semana 59:

```ts title="playwright.config.ts"
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
```

```ts title="tests/e2e/editor.spec.ts"
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const no = (page: Page, nome: string) => page.locator('.react-flow__node', { hasText: nome })

async function ligar(page: Page, de: string, para: string) {
  await no(page, de).locator('.source').dragTo(no(page, para).locator('.target'))
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('liga a semente ao vaso, e recusa a segunda ligação com um motivo', async ({ page }) => {
  await ligar(page, 'Semente', 'Vaso')
  await expect(page.locator('.react-flow__edge')).toHaveCount(1)

  await ligar(page, 'Semente', 'Vaso')
  await expect(page.locator('.react-flow__edge')).toHaveCount(1)
  await expect(page.getByRole('status').filter({ hasText: 'já está ocupada' })).toBeVisible()
})

test('apagar um nó leva a ligação junto', async ({ page }) => {
  await ligar(page, 'Semente', 'Vaso')
  await no(page, 'Semente').click()
  await page.keyboard.press('Backspace')
  await expect(no(page, 'Semente')).toHaveCount(0)
  await expect(page.locator('.react-flow__edge')).toHaveCount(0)
})

test('sem problemas graves de acessibilidade', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const graves = violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? ''))
  expect(graves.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})
```

**Não existe `sleep` ali.** O `expect` espera sozinho até a condição valer, ou até o prazo. Um `waitForTimeout(2000)` é lento quando a página é rápida, e falha quando ela é lenta.

**Cada teste começa do zero**, sem depender do anterior. Assim eles rodam em paralelo.

O teste que às vezes passa e às vezes não se chama ***flaky***. Ele ensina o time a ignorar o vermelho, e isso custa mais do que não ter teste. O `retries: 1` serve para a CI marcar quem é instável, e não para esconder.

Quando algo falhar na CI, abra o ***trace***: é o filme do teste, passo a passo, com a página, o console e a rede.

**O que o axe acha.** O último teste roda uma verificação automática de acessibilidade. No editor do viveiro, ele passou sem nenhum problema grave. Ele pega contraste, rótulo faltando e ARIA errada. Não pega ordem confusa, texto que não explica nada, nem foco que some. O teste do teclado, com as suas mãos, continua valendo.

**Experimente:** rode `pnpm exec playwright test --ui`. Clique em um passo e veja a página naquele momento.

??? tip "Resposta"
    É o melhor jeito de escrever testes: você vê o que o `locator` achou. O `playwright codegen` grava seus cliques e escreve um rascunho. Limpe depois: ele acerta o caminho, e não o que você queria provar.

## Prática paralela P4: teste de usabilidade

- 🎬 [Teste de usabilidade: tudo que você precisa saber](https://www.youtube.com/watch?v=vk2hvacAdFk)
- 📄 [Usability Testing 101](https://www.nngroup.com/articles/usability-testing-101/) (Nielsen Norman Group, em inglês)

O Playwright diz se funciona. Só uma pessoa diz se dá para **entender**.

1. **Tarefa, e não pergunta.** "Descubra por que o teste de ontem falhou", e nunca "o que achou do painel?".
2. **Peça para pensar em voz alta.**
3. **Fique em silêncio.** É a parte difícil. Se a pessoa travar, conte até dez. Se perguntar, devolva: "o que você esperava?".
4. Anote o que ela **fez**, e onde parou. Opinião vale menos.
5. Agradeça e lembre: quem está sendo testada é a tela, e não ela.

Faça um piloto com alguém próximo antes. Peça permissão, e não guarde nome nem gravação sem autorização. A demonstração usa dados inventados.

Para priorizar, dê a cada problema a gravidade (1 a 4) e quantas pessoas tropeçaram nele. Corrija do topo.

**Entregável:** `docs/teste-v0.3.0.md`, no `atalaia-ux-research`: roteiro, 3 a 5 sessões sem nomes, tabela de problemas e as 3 correções escolhidas.

## 🧪 Laboratório: `lab-react-e2e`

Tempo estimado: 3 horas.

1. Copie o editor da semana 59 e instale:

    ```bash
    pnpm add -D @playwright/test @axe-core/playwright
    pnpm exec playwright install --with-deps chromium
    ```

2. Faça passar os testes acima, com os seus nós.
3. Escreva três cenários seus: criar pela barra de ferramentas e ligar; salvar, recarregar a página e abrir; desfazer uma exclusão.

    ??? tip "Pista: testar o arquivo salvo"
        `const baixado = page.waitForEvent('download')`, **antes** do clique. Depois, `(await baixado).path()`. Para abrir, `setInputFiles` no campo de arquivo aceita um conteúdo escrito no teste.

    ??? tip "Pista: arrastar falha às vezes"
        Espere o encaixe estar visível. Se o `fitView` ainda estiver animando, o nó muda de lugar no meio do gesto.

4. Na CI, guarde o relatório mesmo quando falhar:

    ```yaml
    - run: pnpm exec playwright test
    - uses: actions/upload-artifact@v7
      if: ${{ !cancelled() }}
      with:
        name: relatorio-playwright
        path: playwright-report/
    ```

5. Quebre algo de propósito, abra o relatório e ache o motivo **só por ele**.

## 🗼 No `atalaia`: sua vez, até a `v0.3.0`

Trabalhe em `feat/semana-62`. É hora de juntar: Painel, Conexões, Biblioteca e Workflow, com dados simulados.

1. Antes, escolha: quais são os **3** caminhos sem os quais esta versão não serve? Só eles ganham E2E.
2. Testes mínimos:
    - montar um workflow de 3 nós, salvar, abrir de novo e ver o mesmo desenho;
    - cada tela com 0 itens, com muitos e com a fonte de dados falhando;
    - axe sem problemas graves nas 4 telas, **nos dois temas**;
    - do Painel até o detalhe de uma falha, só com o teclado.
3. O `ui.yml` roda só quando algo em `app/ui` muda.

    ??? tip "Pista"
        `on: pull_request: paths: ['app/ui/**']`. Se esse check for obrigatório para o merge, cuidado: quando ele não roda, o pull request fica esperando por ele.

4. Quanto pesa a página? Veja o `pnpm build`. O editor e a tabela são grandes: carregue cada tela só quando ela abrir, com `lazy`.
5. Escreva o `docs/ui.md`, o changelog e as notas da versão. Diga com clareza: os dados ainda são simulados.
6. Faça o teste de usabilidade da P4. O que aparecer vira issue, e não correria de última hora.

**Post no blog:** "Um editor de workflows com React Flow". Mostre os seus números de fluidez, e a última linha que a sua tabela conseguiu mostrar.

**Antes de seguir**, responda sem olhar: o que faz um componente ser desenhado de novo? Qual informação fica no componente, e qual vai para o estado global? Como mostrar milhões de linhas sem travar o navegador?
