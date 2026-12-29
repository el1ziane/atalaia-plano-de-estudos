Na semana 50 você escreveu uma função que redesenha a lista toda quando o estado muda. O React é essa ideia levada a sério: você descreve **como a tela deve ficar**, e ele descobre o que mudar.

O viveiro de plantas continua nos exemplos.

🎓 O [freeCodeCamp](https://www.freecodecamp.org/news/freecodecamp-certifications/) tem certificação gratuita que inclui React.

## Componentes

- 🎬 [Por que componentes são a coisa mais incrível já criada](https://www.youtube.com/watch?v=NvBVE1zmVIE)
- 📄 [Seu primeiro componente](https://pt-br.react.dev/learn/your-first-component) (React, em português)

Um componente é uma **função que devolve um pedaço de tela**. O nome começa com maiúscula:

```tsx title="src/CartaoDePlanta.tsx"
interface Props {
  nome: string
  dias: number
  comSede?: boolean
}

export function CartaoDePlanta({ nome, dias, comSede = false }: Props) {
  return (
    <article className="cartao">
      <h2>{nome}</h2>
      <p>Regar a cada {dias} dias</p>
      {comSede && <strong>Está com sede!</strong>}
    </article>
  )
}
```

Para usar, escreva como uma etiqueta: `<CartaoDePlanta nome="Cacto" dias={20} />`.

**Quando criar um componente?** Quando um pedaço se repete, ou quando ele tem um nome claro na conversa: "o cartão", "a barra de filtros". Não quebre a tela em cinquenta pedaços logo no começo. É mais fácil dividir depois do que juntar o que foi dividido errado.

## JSX

- 🎬 [Curso React completo para iniciantes](https://www.youtube.com/watch?v=-GPQNQzeO7M) (para consultar por partes)
- 📄 [Renderizando listas](https://pt-br.react.dev/learn/rendering-lists) (React, em português)

Aquele HTML dentro do TypeScript se chama **JSX**. Parece HTML, mas é código, e tem regras próprias:

| No HTML | No JSX | Por quê |
|---|---|---|
| `class` | `className` | `class` já é palavra do JavaScript |
| `for` | `htmlFor` | Idem |
| `<img>` | `<img />` | Tudo precisa fechar |
| `style="color: red"` | `style={{ color: 'red' }}` | É um objeto |
| `onclick="x()"` | `onClick={x}` | É a função, sem os parênteses |

As chaves abrem espaço para uma expressão de JavaScript. O texto dentro delas aparece como **texto**, nunca como HTML: o React já faz o `textContent` da semana 50.

**A pegadinha do zero.** `{falhas && <Alerta />}` com `falhas` igual a 0 mostra um **0** solto na tela. O `&&` devolve o próprio zero, e o React desenha números. Escreva `{falhas > 0 && <Alerta />}`.

**Listas e a `key`.** Uma lista sai de um `map`, e cada item precisa de uma `key`:

```tsx
<ul>
  {plantas.map((p) => (
    <li key={p.id}>{p.nome}</li>
  ))}
</ul>
```

A `key` é a identidade do item. Fiz o teste: uma lista com Cacto e Ipê, cada um com um campo de anotação. Escrevi "anotação" no Cacto e acrescentei a Jiboia no começo:

| `key` | Jiboia | Cacto | Ipê |
|---|---|---|---|
| posição na lista | **anotação** | | |
| nome da planta | | anotação | |

Com a posição, o React entendeu que "o item 0 mudou de nome", e a anotação foi parar na planta errada. Em uma tela de dados, isso é editar a linha do vizinho. Use um `id` que venha do dado.

**Experimente:** o que acontece com `key={Math.random()}`?

??? tip "Resposta"
    Toda vez que a tela muda, o React acha que são itens novos. Ele apaga tudo e cria de novo. Os campos perdem o texto e o foco, e fica lento.

## Props

- 🎬 [Tutorial de React: components, props e state](https://www.youtube.com/watch?v=WPYI2CcRX7c)
- 📄 [Passando props a um componente](https://pt-br.react.dev/learn/passing-props-to-a-component) (React, em português)

**Props** são os parâmetros. Três regras de convivência:

1. **Descem, e não sobem.** O pai entrega. Se o filho precisa avisar algo, o pai entrega também uma função: `onRegar`.
2. **Não se alteram.** O componente lê as props e nunca escreve nelas.
3. **`children` é o recheio.** `<Cartao><p>Oi</p></Cartao>` entrega o parágrafo na prop `children`. Prefira isso a dez props como `titulo`, `subtitulo` e `rodape`.

**Variantes, e não um monte de sim e não.** Um botão com `primario`, `perigo` e `fantasma` permite os três ao mesmo tempo, o que não faz sentido. Com `variante: 'primario' | 'perigo' | 'fantasma'`, só existe uma. É a união da semana 52.

**Herde o que o HTML já sabe.** Um botão seu deve aceitar `type`, `disabled` e `aria-label` sem você listar tudo:

```tsx
import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & { variante?: 'primario' | 'perigo' }
```

## 🧪 Laboratório: `react-01-componentes`

Tempo estimado: 4 horas.

1. Crie o projeto e deixe a CI igual à da semana 53:

    ```bash
    pnpm create vite react-01-componentes --template react-ts
    cd react-01-componentes
    pnpm add -D vitest happy-dom @testing-library/react @testing-library/user-event
    ```

    O modelo de React já traz o **Oxlint**, um primo mais rápido do ESLint, feito em Rust. Pode ficar com ele: `pnpm lint` funciona, e ele não depende da versão do TypeScript.

2. Diga ao Vitest para imitar um navegador:

    ```ts title="vitest.config.ts"
    import react from '@vitejs/plugin-react'
    import { defineConfig } from 'vitest/config'

    export default defineConfig({
      plugins: [react()],
      test: { environment: 'happy-dom', globals: true },
    })
    ```

3. Faça o `Button` passar nestes testes. Eles procuram o botão **como uma pessoa**, pelo papel e pelo nome:

    ```tsx title="tests/Button.test.tsx"
    import { render, screen } from '@testing-library/react'
    import userEvent from '@testing-library/user-event'
    import { expect, test, vi } from 'vitest'

    import { Button } from '../src/components/Button'

    test('dentro de um formulário, não envia sem querer', () => {
      render(<Button>Limpar</Button>)
      expect(screen.getByRole('button', { name: 'Limpar' }).getAttribute('type')).toBe('button')
    })

    test('a variante muda a classe e mantém a que você passou', () => {
      render(<Button variante="perigo" className="largo">Apagar</Button>)
      expect(screen.getByRole('button').className.split(' ').sort()).toEqual(['botao', 'botao-perigo', 'largo'])
    })

    test('carregando: avisa e não deixa clicar de novo', async () => {
      const salvar = vi.fn()
      render(<Button carregando onClick={salvar}>Salvar</Button>)
      const botao = screen.getByRole('button', { name: 'Salvar' })
      await userEvent.click(botao)
      expect(salvar).not.toHaveBeenCalled()
      expect(botao.getAttribute('aria-busy')).toBe('true')
    })
    ```

    ??? tip "Pista: repassar o resto"
        `function Button({ variante = 'primario', carregando = false, className, ...resto }: Props)`. Depois, `<button {...resto}>`. A ordem importa: o que vem depois ganha.

    ??? success "Uma solução possível"
        ```tsx title="src/components/Button.tsx"
        import type { ComponentProps } from 'react'

        type Props = ComponentProps<'button'> & {
          variante?: 'primario' | 'neutro' | 'perigo'
          carregando?: boolean
        }

        export function Button({
          variante = 'primario',
          carregando = false,
          className,
          disabled,
          ...resto
        }: Props) {
          return (
            <button
              type="button"
              {...resto}
              disabled={disabled || carregando}
              aria-busy={carregando}
              className={['botao', `botao-${variante}`, className].filter(Boolean).join(' ')}
            />
          )
        }
        ```

        O `children` vai junto em `...resto`. O `type="button"` vem antes, para quem precisar de um `submit` poder pedir.

4. Faça o `Badge` com os estados `passou`, `aviso` e `falhou`. A cor não pode ser a única diferença.
5. Faça o `Card` com `children`, e uma prop opcional para o que vai no canto do título.
6. A página de demonstração sai de uma lista: um `map` sobre as variantes. Variante nova aparece sozinha.
7. Leve as cores e o tema escuro da semana 49. No README, ponha a tabela de props de cada um.
