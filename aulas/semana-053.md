Um projeto de front-end tem mais ajudantes do que uma cozinha de restaurante. Você já conhece quase todos com outro nome, do lado do Python:

| Para... | Python | Aqui |
|---|---|---|
| Rodar fora do navegador | `python` | **Node** |
| Instalar pacotes | uv | **pnpm** |
| Lista de dependências | `pyproject.toml` | `package.json` |
| Versões exatas | `uv.lock` | `pnpm-lock.yaml` |
| Apontar problemas | Ruff | **ESLint** |
| Arrumar a formatação | Ruff | **Prettier** |
| Testar | pytest | **Vitest** |
| Montar a versão final | | **Vite** |

## Node

- 🎬 [O que é NodeJs](https://www.youtube.com/watch?v=4WFMWDV8Haw)
- 🎬 [Curso de Node.js: o início da jornada](https://www.youtube.com/watch?v=p9WpBHEXTms)
- 📄 [Introduction to Node.js](https://nodejs.org/learn/getting-started/introduction-to-nodejs) (documentação oficial, em inglês)

O Node é o motor de JavaScript do Chrome, fora do Chrome. Ele não tem página, nem `document`. Em troca, lê arquivos e abre portas. Todas as outras ferramentas desta semana rodam nele.

Use sempre uma versão **LTS**, que recebe correções por anos. Em dezembro de 2026 é a 26. Escreva a versão no arquivo `.node-version`, para a CI e os colegas usarem a mesma.

## pnpm

- 🎬 [Migrating from npm to pnpm](https://www.youtube.com/watch?v=owTU_iVhVXg)
- 📄 [Motivation](https://pnpm.io/motivation) (documentação oficial, em inglês)

O `npm` vem com o Node e funciona. O **pnpm** faz o mesmo com duas vantagens: guarda cada pacote **uma vez** no computador e só aponta para ele em cada projeto, como o uv; e não deixa você importar um pacote que não está na sua lista.

```bash
npm install -g pnpm
pnpm create vite web-07-tooling --template vanilla-ts
cd web-07-tooling
pnpm install
pnpm dev
```

Abra o `package.json`. A parte `scripts` guarda os comandos do projeto: `pnpm dev`, `pnpm build`. E há duas listas: `dependencies`, que vai para quem usa, e `devDependencies`, que só ajuda você a construir.

O símbolo antes da versão importa. `^8.4.5` aceita qualquer 8 mais nova; `~6.0.3` aceita só correções da 6.0. Na CI, use `pnpm install --frozen-lockfile`: ele falha se o arquivo de versões estiver desatualizado, em vez de mudar as versões sem avisar.

**Cada pacote é código de um desconhecido rodando na sua máquina.** Antes de instalar, olhe quem mantém e quantos usam. Confira o nome letra por letra: existem pacotes falsos esperando um erro de digitação. Por segurança, o pnpm não roda os scripts de instalação dos pacotes sem você permitir.

## Vite

- 🎬 [Como criar projetos com Vite](https://www.youtube.com/watch?v=RO-G9zb8SHw)
- 🎬 [Learn Vite: Frontend Build Tool Course](https://www.youtube.com/watch?v=VAeRhmpcWEQ) (mais completo)
- 📄 [Getting Started](https://vite.dev/guide/) (documentação oficial, em inglês)

O Vite tem duas vidas:

- **`pnpm dev`**: um servidor que mostra a página e a atualiza assim que você salva;
- **`pnpm build`**: junta, encolhe e grava a versão final em `dist/`.

Os arquivos saem com um nome como `index-KV-sRYMb.js`. O pedaço estranho muda quando o conteúdo muda. Assim o navegador guarda o arquivo para sempre, e mesmo assim recebe a versão nova.

**Ele não confere os tipos.** O Vite só apaga, como o Node. Por isso o `build` do modelo é `tsc && vite build`: primeiro confere, depois monta. Não tire o `tsc` dali.

**O GitHub Pages e a página em branco.** Seu site fica em `/web-07-tooling/`, e não na raiz. Sem avisar, o Vite procura os arquivos no lugar errado, e aparece um 404 na aba Rede:

```ts title="vite.config.ts"
import { defineConfig } from 'vite'

export default defineConfig({ base: '/web-07-tooling/' })
```

## ESLint e Prettier

- 🎬 [ESLint e Prettier em 2024](https://www.youtube.com/watch?v=onoPSeN7V5I)
- 🎬 [ESLint 9 flat config](https://www.youtube.com/watch?v=IcCHLLEtiHM)
- 📄 [Getting Started with ESLint](https://eslint.org/docs/latest/use/getting-started) (documentação oficial, em inglês)
- 📄 [Why Prettier?](https://prettier.io/docs/why-prettier) (documentação oficial, em inglês)

O **ESLint** acha código suspeito: variável que ninguém usa, `==`, `any`. O **Prettier** cuida só da aparência, e acaba com a discussão sobre aspas e ponto e vírgula. Um não faz o trabalho do outro:

```bash
pnpm add -D typescript@~6.0 eslint @eslint/js typescript-eslint eslint-config-prettier prettier vitest
```

```js title="eslint.config.js"
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  tseslint.configs.recommended,
  prettier,
])
```

O `prettier` no fim **desliga** as regras do ESLint que brigariam com ele.

O `typescript@~6.0` está ali por um motivo. O modelo do Vite instala a versão 7, e com ela o ESLint parou aqui no meu teste, com a mensagem `typescript-eslint does not support TS 7.0`. Quando a [página de versões](https://typescript-eslint.io/users/dependency-versions/) aceitar a 7, tire o limite.

Tutoriais antigos usam um arquivo `.eslintrc`. Ele não funciona mais nas versões atuais.

## Vitest

- 🎬 [Testes unitários com Vitest](https://www.youtube.com/watch?v=KNcFTirghdY)
- 🎬 [Vitest do zero](https://www.youtube.com/watch?v=2A3ylIjy6qg)
- 📄 [Getting Started](https://vitest.dev/guide/) (documentação oficial, em inglês)

Ele entende TypeScript e usa a mesma configuração do Vite. A cara é familiar:

```ts title="tests/numeros.test.ts"
import { expect, test } from 'vitest'

import { formatarNumero, formatarReais } from '../src/numeros'

test('ponto no milhar e vírgula no decimal', () => {
  expect(formatarNumero(1234567.5, 1)).toBe('1.234.567,5')
  expect(formatarNumero(0)).toBe('0')
})

test('reais', () => {
  expect(formatarReais(1234.5)).toBe('R$\u00a01.234,50')
})
```

O `Intl` faz a conta das vírgulas, e já vem na linguagem:

```ts
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
console.log(reais.format(1234.5))
// → R$ 1.234,50
console.log(reais.format(1234.5) === 'R$ 1.234,50')
// → false
```

Parece igual e **não é**. Entre o `R$` e o número há um espaço que não quebra a linha, o `\u00a0`. É ótimo na tela e confunde qualquer teste. Se um teste mostrar dois textos idênticos e disser que são diferentes, desconfie de um caractere invisível. Isso também acontece com dados de verdade, copiados de um site ou de uma planilha.

`pnpm vitest` fica de olho e roda de novo a cada mudança. `pnpm vitest run` roda uma vez e termina: é o da CI.

## 🧪 Laboratório: `web-07-tooling`

Tempo estimado: 4 horas. Este repositório vira o seu **modelo** para os próximos.

1. Crie o projeto com o Vite e apague o que é de exemplo.
2. Escreva `src/numeros.ts` até os dois testes acima passarem.

    ??? success "Uma solução possível"
        ```ts title="src/numeros.ts"
        export function formatarNumero(valor: number, casas = 0): string {
          return new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: casas,
            maximumFractionDigits: casas,
          }).format(valor)
        }

        export function formatarReais(valor: number): string {
          return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
        }
        ```

        Criar o `Intl.NumberFormat` é a parte cara. Se for formatar milhares de células, crie uma vez, fora da função.

3. Deixe os scripts assim:

    ```json
    "scripts": {
      "dev": "vite",
      "build": "tsc && vite build",
      "lint": "eslint .",
      "format": "prettier --write .",
      "format:check": "prettier --check .",
      "test": "vitest run"
    }
    ```

    No `tsconfig.json`, troque para `"include": ["src", "tests"]`. Sem isso, ninguém confere os tipos dos testes.

4. A CI roda os mesmos comandos que você:

    ```yaml title=".github/workflows/ci.yml"
    name: CI
    on:
      push:
        branches: [main]
      pull_request:

    permissions:
      contents: read

    jobs:
      conferir:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v7
          - uses: pnpm/action-setup@v6
            with:
              version: 12
          - uses: actions/setup-node@v7
            with:
              node-version-file: .node-version
              cache: pnpm
          - run: pnpm install --frozen-lockfile
          - run: pnpm format:check
          - run: pnpm lint
          - run: pnpm test
          - run: pnpm build
    ```

    ??? tip "Pista: o Prettier reclama de arquivo que não é seu"
        Crie um `.prettierignore` com `dist` e `pnpm-lock.yaml`.

5. Instale uma biblioteca grande e use uma função dela. Rode `pnpm build` e anote o tamanho. Tire o uso, e depois tire o pacote. Quando o tamanho caiu?

    ??? tip "Pista"
        O Vite só leva o que o seu código **importa**. Um pacote instalado e sem uso não pesa na página. Pesa na instalação e na segurança.

6. Abra um pull request com um `any` de propósito e veja a CI barrar.
7. Marque o repositório como modelo em Settings › *Template repository*.
