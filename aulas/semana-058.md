O Atalaia vai ter dezenas de telas. Se cada uma escolher seu azul e seu espaçamento, em três meses ele parece feito por dez pessoas. Esta semana você cria o guia de estilo **em código**, e os ícones que dão cara própria ao projeto.

## Tailwind

- 🎬 [Tutorial do Tailwind CSS v4: o que é e por que mudou tudo](https://www.youtube.com/watch?v=m-IGibAiJo8)
- 📄 [Styling with utility classes](https://tailwindcss.com/docs/styling-with-utility-classes) (Tailwind, em inglês)
- 📄 [Dark mode](https://tailwindcss.com/docs/dark-mode) (Tailwind, em inglês)

O Tailwind troca o arquivo de CSS por classes pequenas, escritas no próprio elemento:

```tsx
<article className="rounded-lg border p-4 hover:shadow-md sm:p-6">
```

Parece bagunça no começo. O que você ganha: não inventa nome para tudo, vê o estilo onde ele é usado, e apagar o componente apaga o estilo. No fim, só vai para o site o que você usou.

Desde a versão 4, a configuração fica no próprio CSS. As suas variáveis da semana 49 entram direto:

```css title="src/index.css"
@import 'tailwindcss';

@custom-variant dark (&:where([data-tema='escuro'], [data-tema='escuro'] *));

:root {
  --papel-fundo: #ffffff;
  --papel-destaque: #0f766e;
}

[data-tema='escuro'] {
  --papel-fundo: #12151c;
  --papel-destaque: #2dd4bf;
}

@theme inline {
  --color-fundo: var(--papel-fundo);
  --color-destaque: var(--papel-destaque);
}
```

Agora existem `bg-fundo`, `text-destaque` e `border-destaque`. Eles trocam sozinhos no tema escuro, sem `dark:` em lugar nenhum. O `dark:` fica para exceções, como uma sombra.

**O erro que todo mundo comete uma vez:** montar o nome da classe com pedaços.

```tsx
<p className={`text-${cor}`}>           {/* não funciona */}
<p className={CORES[estado]}>            {/* funciona */}
```

O Tailwind **lê o seu código como texto** e procura nomes completos. Ele não roda o programa, então nunca vê `text-destaque` se você escrever `text-${cor}`. Use um objeto com os nomes inteiros.

## Radix, Base UI e shadcn

- 🎬 [Construindo componentes com shadcn/ui](https://www.youtube.com/watch?v=pr9CMCHuEjg)
- 📄 [Theming](https://ui.shadcn.com/docs/theming) (shadcn/ui, em inglês)
- 📄 [Base UI como padrão](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) (shadcn/ui, em inglês)

Botão e cartão você faz. Um menu, uma janela por cima da tela ou uma lista com busca parecem simples e não são. Uma janela bem feita prende o foco dentro dela, fecha no Esc, devolve o foco para o botão que a abriu e avisa o leitor de tela.

São três coisas diferentes, e os nomes confundem:

| Nome | O que é |
|---|---|
| **Radix** e **Base UI** | Peças com todo o comportamento e **nenhum estilo** |
| **shadcn/ui** | Um comando que **copia** para o seu projeto componentes prontos, feitos com essas peças e Tailwind |

O shadcn não é uma dependência. O código passa a ser seu: você muda o que quiser, e também cuida dele. Desde julho de 2026 ele usa o Base UI por padrão. O Radix continua valendo: `pnpm dlx shadcn init -b radix`.

Copie **só** o que for usar, e troque o visual. Um projeto com a cara padrão do shadcn se parece com milhares de outros.

## Acessibilidade em componentes

- 🎬 [Design systems e componentes acessíveis com Stitches e Radix](https://www.youtube.com/watch?v=c_hrvOaZRNo)
- 📄 [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) (W3C, em inglês)

**ARIA** são atributos que contam ao leitor de tela o que o HTML não conta. A primeira regra dela mesma é: **não use ARIA se o HTML já resolve**. Um `<button>` vale mais do que uma `<div role="button">`.

Onde ela faz falta no Atalaia:

- botão só com ícone: `aria-label="Rodar workflow"`, e o SVG com `aria-hidden="true"`;
- botão que liga e desliga: `aria-pressed`;
- algo que abre e fecha: `aria-expanded`;
- mensagem que aparece sozinha: `role="status"`.

O guia da W3C mostra, para cada tipo de componente, quais teclas devem funcionar. Antes de inventar um, procure lá.

**Experimente:** abra uma janela de confirmação de um site qualquer. Aperte Tab várias vezes. O foco sai da janela e vai para a página de trás?

??? tip "Resposta"
    Se sai, quem usa teclado está clicando em coisas que não vê. O elemento `<dialog>`, aberto com `showModal()`, já impede isso, sem biblioteca nenhuma.

## Tema escuro com três opções

- 🎬 [Dark mode com CSS puro](https://www.youtube.com/watch?v=BvhYm0BOLvA) (o mesmo da semana 49)
- 📄 [color-scheme](https://tailwindcss.com/docs/color-scheme) (Tailwind, em inglês)

"Claro", "escuro" e "**igual ao sistema**". A terceira é a melhor como padrão, e a mais esquecida.

```ts title="src/tema.ts"
export type Escolha = 'claro' | 'escuro' | 'sistema'

export const temaFinal = (escolha: Escolha, sistemaEscuro: boolean): 'claro' | 'escuro' =>
  escolha === 'sistema' ? (sistemaEscuro ? 'escuro' : 'claro') : escolha
```

A conta ficou separada da página, e por isso é fácil de testar. Quem escuta o sistema é o `matchMedia('(prefers-color-scheme: dark)')`, com o evento `change`: se a pessoa mudar o sistema com o Atalaia aberto, ele acompanha.

**O clarão branco.** Se o tema só é aplicado quando o React começa, a tela pisca em branco antes. Leia a escolha em um script pequeno no `<head>` do `index.html`, antes de tudo.

## 🧪 Laboratório: `atalaia-icon-set`

Tempo estimado: 3 horas.

São 20 ícones seus, para as ferramentas do editor: ler arquivo, ler tabela, filtrar, juntar, ordenar, testar, gravar e o que mais fizer sentido.

1. Escolha uma regra de desenho e siga nos 20: caixa de 24 por 24, traço de 2, pontas redondas, 2 px de margem.
2. Desenhe no Inkscape, no Figma ou à mão, no próprio SVG:

    ```xml title="icones/filtrar.svg"
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 5h18l-7 8v5l-4 2v-7z" />
    </svg>
    ```

    O `currentColor` usa a cor do texto em volta. Um arquivo serve para os dois temas.

3. Um teste guarda a regra, para o ícone 21 não fugir dela:

    ```ts title="tests/icones.test.ts"
    import { readdirSync, readFileSync } from 'node:fs'
    import { expect, test } from 'vitest'

    const arquivos = readdirSync('icones').filter((a) => a.endsWith('.svg'))

    test('há ícones para conferir', () => {
      expect(arquivos.length).toBeGreaterThan(0)
    })

    test.each(arquivos)('%s segue a regra do conjunto', (arquivo) => {
      const svg = readFileSync(`icones/${arquivo}`, 'utf8')
      expect(arquivo).toMatch(/^[a-z]+(-[a-z]+)*\.svg$/)
      expect(svg).toContain('viewBox="0 0 24 24"')
      expect(svg).toContain('stroke="currentColor"')
      expect(svg).toContain('stroke-width="2"')
      expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b|<style|<image|<script/i)
    })
    ```

4. Faça a página que mostra todos em 16, 24 e 32 px, nos dois temas.
5. Mostre os de 16 px a alguém, sem os nomes. O que a pessoa não adivinhar, redesenhe.
6. Escolha a licença. Se partiu de um ícone de outra pessoa, a licença dela vale também.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-58`, em `app/ui`.

1. Comece pelo que você já tem: os tokens da 49, o `Button`, o `Card` e o `Badge` da 55, e os ícones.
2. Decida e escreva no catálogo:
    - quais tokens de **papel** existem? Tente ficar em menos de 15;
    - que componentes você faz, e quais vêm de uma biblioteca? Por quê?
    - como um ícone entra na tela? Um componente `<Icone nome="filtrar" />` com `nome` de tipo `string` aceita erro de digitação.
3. Testes mínimos:
    - `temaFinal` nas seis combinações;
    - todo par de texto e fundo passa de 4,5, nos dois temas. Você tem a conta em Python desde a 49: leve para TypeScript, e deixe a CI vigiar;
    - botão só com ícone **não compila** sem um nome.

    ??? tip "Pista: obrigar o nome no tipo"
        Uma união resolve: `{ children: ReactNode } | { icone: NomeDoIcone; 'aria-label': string }`.

    ??? tip "Pista: conferir os tokens na CI"
        Guarde os tokens em um arquivo TypeScript e gere o CSS a partir dele, ou leia o CSS no teste. Escolha um só como fonte da verdade.

4. A página de catálogo mostra tudo nos dois temas. É ela que vai no print do README.
