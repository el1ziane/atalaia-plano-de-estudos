Uma pessoa que não usa mouse consegue montar um fluxo no Atalaia? E uma que não lê português? As duas perguntas andam juntas: nos dois casos, o que está na tela precisa existir de outro jeito também.

## Textos fora do código

- 🎬 [Internacionalização de conteúdo no React com a react-i18next](https://www.youtube.com/watch?v=zfOfrBo_338)
- 🎬 [Vite + React + TypeScript + i18next](https://www.youtube.com/watch?v=37rcHVcQ6t0)
- 📄 [Quick start do react-i18next](https://react.i18next.com/guides/quick-start) (documentação oficial, em inglês)

**Internacionalizar** (a abreviação é *i18n*: um "i", 18 letras, um "n") é tirar os textos do código. Cada frase ganha uma chave, e cada idioma, um arquivo:

```json title="src/i18n/pt-BR.json"
{
  "titulo": "Viveiro",
  "regar": "Regar todas",
  "idioma": "Idioma",
  "plantas_one": "{{total}} planta",
  "plantas_many": "{{total}} de plantas",
  "plantas_other": "{{total}} plantas",
  "ultimaRega": "Última rega: {{quando}}"
}
```

```json title="src/i18n/en.json"
{
  "titulo": "Plant nursery",
  "regar": "Water all",
  "idioma": "Language",
  "plantas_one": "{{total}} plant",
  "plantas_other": "{{total}} plants",
  "ultimaRega": "Last watered: {{quando}}"
}
```

```ts title="src/i18n/index.ts"
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import ptBR from './pt-BR.json'

const guardado = localStorage.getItem('idioma')
const doSistema = navigator.language.startsWith('pt') ? 'pt-BR' : 'en'

i18n.on('languageChanged', (idioma) => {
  document.documentElement.lang = idioma
})

void i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
  },
  lng: guardado ?? doSistema,
  fallbackLng: 'pt-BR',
  interpolation: { escapeValue: false },
})

export default i18n
```

- **`fallbackLng`**: se faltar uma tradução, aparece em português, e não uma chave estranha.
- **`escapeValue: false`**: o React já protege o texto. Proteger duas vezes estragaria os acentos.
- **`lang` no documento**: é por ele que o leitor de tela escolhe a pronúncia. Inglês lido com voz em português é incompreensível.

**Experimente:** por que não montar a frase com pedaços, como `t('total') + n + t('plantas')`?

??? tip "Resposta"
    A ordem das palavras muda de um idioma para outro. Quem traduz precisa da frase **inteira**, com lacunas, para mover a lacuna de lugar.

## Plural, número e data

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Intl](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl) (MDN, em português)

O navegador já conhece as regras de cada lugar. Não escreva essas regras à mão:

```js
const numero = (idioma, opcoes) => new Intl.NumberFormat(idioma, opcoes)
const plural = (idioma, n) => new Intl.PluralRules(idioma).select(n)

console.log(numero('pt-BR').format(1234567.891), numero('en').format(1234567.891))
// → 1.234.567,891 1,234,567.891

console.log([0, 1, 2, 1_000_000].map((n) => plural('pt-BR', n)))
// → [ 'one', 'one', 'other', 'many' ]
console.log([0, 1, 2, 1_000_000].map((n) => plural('en', n)))
// → [ 'other', 'one', 'other', 'other' ]
```

Surpresas dessa saída:

- Em português, **zero** usa o singular ("0 planta"). Em inglês, o plural ("0 plants").
- Um milhão tem uma forma só dele em português, por causa do "de": "1 milhão **de** plantas".
- `04/03/2026` é 4 de março aqui. Nos Estados Unidos, `3/4/26` é o mesmo dia. Na dúvida, escreva o mês por extenso.

O componente junta tudo:

```tsx title="src/Painel.tsx"
import { useTranslation } from 'react-i18next'

export function Painel({ plantas, rega }: { plantas: number; rega: Date }) {
  const { t, i18n } = useTranslation()
  const total = new Intl.NumberFormat(i18n.language).format(plantas)
  const quando = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(rega)

  function trocar(idioma: string) {
    localStorage.setItem('idioma', idioma)
    void i18n.changeLanguage(idioma)
  }

  return (
    <main>
      <h1>{t('titulo')}</h1>
      <label>
        {t('idioma')}{' '}
        <select value={i18n.language} onChange={(e) => trocar(e.target.value)}>
          <option value="pt-BR" lang="pt-BR">Português</option>
          <option value="en" lang="en">English</option>
        </select>
      </label>
      <p>{t('plantas', { count: plantas, total })}</p>
      <p>{t('ultimaRega', { quando })}</p>
      <button>{t('regar')}</button>
    </main>
  )
}
```

O `count` escolhe a forma do plural. O `total` é o número já bonito. E cada idioma aparece escrito **nele mesmo**: quem só lê inglês procura "English", e não "Inglês".

**Experimente:** ordene `['Zinco', 'água', 'Azul']` com `.sort()` e depois com `.sort(new Intl.Collator('pt-BR').compare)`.

??? tip "Resposta"
    O primeiro dá `Azul, Zinco, água`: maiúsculas antes, acentos no fim. O segundo dá `água, Azul, Zinco`, a ordem do dicionário.

## A CI acha o texto esquecido

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [i18next-cli](https://github.com/i18next/i18next-cli) (projeto oficial, em inglês)

Sempre sobra um botão escrito direto no código. A ferramenta acha:

```ts title="i18next.config.ts"
import { defineConfig } from 'i18next-cli'

export default defineConfig({
  locales: ['pt-BR', 'en'],
  extract: {
    input: ['src/**/*.{ts,tsx}'],
    ignore: ['**/*.test.tsx'],
    defaultNS: false,
    output: 'src/i18n/{{language}}.json',
  },
  lint: { ignoredTags: ['option'] },
})
```

```text
$ pnpm exec i18next-cli lint
src/Painel.tsx
  25: Error: Found hardcoded string: "Regar agora"

$ pnpm exec i18next-cli status
- en: [■■■■■■■■■■■■■■■■□□□□] 83% (5/6 keys)  — 1 absent
Error: Incomplete translations detected.
```

Os dois terminam com erro, então bastam duas linhas no workflow. O `ignoredTags` existe porque os nomes dos idiomas ficam mesmo no código.

**Experimente:** a ferramenta garante que a tradução está **boa**?

??? tip "Resposta"
    Não, só que existe. Peça a alguém fluente para ler na tela, e não no arquivo: "Water all" sem contexto pode virar qualquer coisa. E teste com textos 30% maiores, porque o botão que cabia em um idioma pode estourar no outro.

## Usar sem ver, usar sem mouse

- 🎬 [Using NVDA to read a website for accessibility testing](https://www.youtube.com/watch?v=HAVs5GhwxtE)
- 🎬 [NVDA: software leitor de tela](https://www.youtube.com/watch?v=wJUGSLp4-EU)
- 📄 [WCAG 2.2, em português](https://www.w3.org/Translations/WCAG22-pt-BR/) (W3C, tradução autorizada)

As **WCAG** são as regras internacionais de acessibilidade, e o nível AA é a meta usual. Você já cuidou de rótulos, foco e contraste em várias semanas, e o axe confere parte disso desde a 62. Falta a parte que nenhum robô faz: **usar**.

**Só com o teclado, 10 minutos.** Tire o mouse da tomada.

- Você sempre sabe **onde está**? O foco precisa ser visível.
- A ordem do `Tab` acompanha a leitura?
- Dá para sair de toda janela com `Esc`, e o foco volta para onde estava?
- Tudo o que se arrasta tem outro caminho? A WCAG 2.2 pede isso de forma explícita: toda ação de arrastar precisa de uma alternativa com um clique só.

**Com leitor de tela, 10 minutos.** O [NVDA](https://www.nvaccess.org/) é gratuito no Windows, e o VoiceOver já vem no Mac (`Cmd + F5`). Desligue o monitor e tente a tarefa principal. Nos primeiros minutos é confuso para todo mundo: aprenda antes os atalhos de parar a fala e de pular entre títulos.

**Contraste** é conta, e texto normal precisa de pelo menos 4,5:

```js
function luz(cor) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(cor.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a, b) {
  const [clara, escura] = [luz(a), luz(b)].sort((x, y) => y - x)
  return ((clara + 0.05) / (escura + 0.05)).toFixed(2)
}

console.log(contraste('#9ca3af', '#ffffff'), contraste('#6b7280', '#ffffff'))
// → 2.54 4.83
```

Os dois são cinzas "bonitos" para texto secundário. Só o segundo passa.

**Experimente:** uma falha aparece em vermelho, e um sucesso, em verde. O que falta?

??? tip "Resposta"
    Outro sinal além da cor: ícone, palavra ou forma. Muita gente não distingue vermelho de verde, e ninguém distingue em uma impressão em preto e branco.

## 🧪 Laboratório: `lab-i18n-react`

Tempo estimado: 3 horas.

1. O painel do viveiro nos dois idiomas, com troca sem recarregar.
2. Os testes:

    ```tsx title="src/Painel.test.tsx"
    import '@testing-library/jest-dom/vitest'
    import { cleanup, render, screen } from '@testing-library/react'
    import userEvent from '@testing-library/user-event'
    import { afterEach, beforeEach, expect, test } from 'vitest'
    import i18n from './i18n'
    import en from './i18n/en.json'
    import ptBR from './i18n/pt-BR.json'
    import { Painel } from './Painel'

    const rega = new Date(2026, 2, 4)

    beforeEach(async () => {
      await i18n.changeLanguage('pt-BR')
    })
    afterEach(cleanup)

    test('troca de idioma sem recarregar, com número e data no formato certo', async () => {
      render(<Painel plantas={1500} rega={rega} />)
      expect(screen.getByText('1.500 plantas')).toBeInTheDocument()
      expect(screen.getByText('Última rega: 4 de março de 2026')).toBeInTheDocument()

      await userEvent.selectOptions(screen.getByLabelText('Idioma'), 'en')
      expect(screen.getByText('1,500 plants')).toBeInTheDocument()
      expect(screen.getByText('Last watered: March 4, 2026')).toBeInTheDocument()
      expect(document.documentElement.lang).toBe('en')
    })

    test.each([
      ['pt-BR', 0, '0 planta'],
      ['pt-BR', 1, '1 planta'],
      ['pt-BR', 2, '2 plantas'],
      ['en', 0, '0 plants'],
    ])('plural em %s para %i', async (idioma, plantas, esperado) => {
      await i18n.changeLanguage(idioma)
      render(<Painel plantas={plantas} rega={rega} />)
      expect(screen.getByText(esperado)).toBeInTheDocument()
    })

    test('os dois arquivos têm as mesmas chaves', () => {
      const chaves = (o: object) =>
        [...new Set(Object.keys(o).map((c) => c.replace(/_(one|many|other)$/, '')))].sort()
      expect(chaves(en)).toEqual(chaves(ptBR))
    })

    test('dá para usar só com o teclado', async () => {
      render(<Painel plantas={3} rega={rega} />)
      await userEvent.tab()
      expect(screen.getByLabelText('Idioma')).toHaveFocus()
      await userEvent.tab()
      expect(screen.getByRole('button', { name: 'Regar todas' })).toHaveFocus()
    })
    ```

3. Ponha `lint` e `status` do `i18next-cli` na CI. Quebre cada um de propósito, uma vez.
4. Um teste com o axe no Playwright, nos dois idiomas, como na semana 62.
5. Um `docs/teclado.md` com a lista que você conferiu à mão e o que consertou.

**Pronto quando:** o axe não acha nada crítico e tudo funciona só com o teclado.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-89`.

1. Use o app 10 minutos com leitor de tela, antes de mudar qualquer coisa. Anote cada tropeço. Essa lista é o seu trabalho da semana, em ordem de gravidade.
2. **O editor é o desafio.** Como alguém cria um nó, liga em outro e apaga a ligação sem arrastar? O React Flow já deixa mover nós com as setas. O que falta para o resto?
3. Extraia os textos em pedaços: uma tela por pull request. Dá para revisar, e nada fica pela metade.
4. As mensagens de erro que vêm do **motor** estão em português. Quem traduz? Compare duas ideias: o motor manda o texto pronto, ou manda um código e os valores, e a tela monta a frase.
5. Os rótulos dos testes no catálogo também precisam de tradução. Onde ela mora, para que quem criar um teste novo não esqueça?

??? tip "Pista: ligar sem arrastar"
    Um painel ao lado, com uma lista: "Recebe dados de: [escolha o nó]". É um campo comum, funciona com tudo, e muita gente que usa mouse também vai preferir em fluxos grandes.
