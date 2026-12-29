A mesma página vai ser aberta em um celular na fila do banco e em um monitor enorme, de dia e de madrugada. Esta semana você faz uma tela só que se vira em todos esses casos.

## Responsivo: comece pelo celular

- 🎬 [Media Queries explicado](https://www.youtube.com/watch?v=fKk_GFjNfJc)
- 📄 [Design responsivo](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) (MDN, em português)

Escreva primeiro para a tela pequena, sem condição nenhuma. Depois **acrescente** o que muda quando há espaço:

```css
.painel { display: grid; gap: 16px; }

@media (min-width: 800px) {
  .painel { grid-template-columns: 2fr 1fr; }
}
```

Isso se chama ***mobile first***. O celular recebe a versão simples, e o arquivo fica com menos regras que se desfazem.

Não procure "a largura do iPhone": existe celular de todo tamanho. Alargue a janela devagar e ponha a quebra **onde o seu layout fica feio**.

Mais três ideias que evitam muita quebra:

- `max-width: 100%` nas imagens, para nenhuma vazar;
- tamanho de letra em `rem`, que respeita quem aumentou a letra do navegador;
- `clamp(1.25rem, 4vw, 2rem)` para um título que cresce com a tela, com mínimo e máximo.

**E o componente que aparece em dois lugares?** Um cartão no menu estreito e o mesmo cartão no conteúdo largo estão na mesma tela. O `@media` olha para a tela, e não resolve. Para isso existem as **container queries**, que olham para a caixa de fora:

```css
.coluna { container-type: inline-size; }

@container (min-width: 400px) {
  .cartao { display: flex; }
}
```

## Variáveis de CSS

- 🎬 [Tutorial de variáveis CSS: crie um tema claro e escuro](https://www.youtube.com/watch?v=1jkD92rmhD4)
- 📄 [Propriedades CSS personalizadas](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) (MDN, em português)

```css title="css/tokens.css"
:root {
  --cor-fundo: #ffffff;
  --cor-texto: #1b2430;
  --cor-destaque: #0f766e;
  --espaco-2: 16px;
}
```

```css
.cartao {
  background: var(--cor-fundo);
  color: var(--cor-texto);
  padding: var(--espaco-2);
}
```

Dê nome pelo **papel**, e não pela aparência. Uma `--verde` que fica azul no tema escuro é uma mentira no código. Já `--cor-destaque` continua verdadeira.

Esses valores com nome são chamados de **design tokens**. A mesma lista alimenta o CSS, o Figma e, na trilha T8, o Tailwind.

As variáveis passam de pai para filho e podem mudar no meio do caminho. Se `.alerta` redefinir `--cor-destaque`, tudo dentro dela usa o novo valor. E, ao contrário das variáveis de outras ferramentas, elas existem no navegador: dá para mudar com a página aberta. É o truque do tema escuro.

## Tema escuro

- 🎬 [Dark mode com CSS puro](https://www.youtube.com/watch?v=BvhYm0BOLvA)
- 📄 [prefers-color-scheme](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme) (MDN, em português)

O sistema da pessoa já sabe se ela prefere claro ou escuro. Pergunte:

```css
:root { color-scheme: light dark; }

@media (prefers-color-scheme: dark) {
  :root {
    --cor-fundo: #12151c;
    --cor-texto: #e6e9ef;
    --cor-destaque: #2dd4bf;
  }
}
```

Nenhum cartão, botão ou título mudou de regra: só as variáveis. O `color-scheme` avisa o navegador para escurecer também o que é dele, como barras de rolagem e campos.

Existe um atalho mais novo, `light-dark(claro, escuro)`, que põe os dois valores na mesma linha. Os navegadores atuais aceitam.

Para testar, sem mexer no computador: no inspetor, aba **Rendering**, opção *Emulate CSS media feature prefers-color-scheme*. O botão para a pessoa escolher o tema precisa de JavaScript, e chega na semana 50.

## Contraste se mede

- 🎬 [Contraste no CSS: ferramentas e boas práticas](https://www.youtube.com/watch?v=DQ7J1xrjvOo)
- 🎬 [3 ferramentas para testar contraste de cor na sua interface](https://www.youtube.com/watch?v=Y9qp2jr52ZQ)
- 📄 [Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (W3C, em inglês)

"Dá para ler" depende do monitor, do sol e da idade de quem lê. Por isso há uma conta. O contraste vai de 1 (igual) a 21 (preto no branco). A regra pede **4,5** para texto comum e **3** para texto grande.

```python title="contraste.py"
def luminancia(cor: str) -> float:
    canais = [int(cor[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a: str, b: str) -> float:
    clara, escura = sorted((luminancia(a), luminancia(b)), reverse=True)
    return round((clara + 0.05) / (escura + 0.05), 2)
```

Veja a mesma cor de destaque nos dois temas:

```python
from contraste import contraste

print(contraste("#2dd4bf", "#12151c"))
# → 9.81
print(contraste("#2dd4bf", "#ffffff"))
# → 1.86
print(contraste("#0f766e", "#ffffff"))
# → 5.47
```

O verde-água que brilha no escuro **some** no claro. Por isso os dois temas precisam de cores próprias, e não da mesma cor em outro fundo. Repare também que o verde pesa mais do que o azul na conta: nosso olho é assim.

**Experimente:** o cinza `#9aa4b5` serve para texto de apoio no fundo claro? Ache um que sirva.

??? tip "Resposta"
    Não: dá 2,51, bem abaixo de 4,5. Escureça até passar. O `#5b6575`, por exemplo, dá 5,89.

**Contraste não é tudo.** Uma bolinha vermelha e uma verde podem ter bom contraste com o fundo e ser **iguais** para quem não distingue as duas cores. Ponha também uma palavra ou uma forma: "● Falhou", "▲ Aviso", "✓ Passou".

## 🧪 Laboratório: `web-03-painel-estatico`

Tempo estimado: 4 horas. É a primeira tela do Atalaia de verdade, ainda parada.

O protótipo do Painel tem estas partes. Se ele ainda mostrar um nome antigo do projeto, escreva **Atalaia**:

- barra do topo, com o nome e a conexão em uso;
- menu lateral: Painel, Conexões, Biblioteca de testes, Workflows, Perfil e ML, Execuções;
- 4 cartões: taxa de aprovação (94%), testes ativos (128), falhas abertas (7) e anomalias em 7 dias (3);
- gráfico de barras com a taxa de aprovação dos últimos 14 dias;
- lista de falhas recentes, com o teste e a tabela.

1. Comece pelo HTML, com as etiquetas da semana 47. O menu é um `nav` com `ul`, e o item atual tem `aria-current="page"`.
2. Ponha as cores e os espaços em `css/tokens.css`. O `css/painel.css` não pode ter **nenhuma cor escrita direto**. Confira:

    ```bash
    grep -nE '#[0-9a-fA-F]{3,8}|rgb|hsl' css/painel.css && echo "tem cor solta"
    ```

3. Monte o tema escuro só com variáveis.
4. As barras do gráfico são `div` com altura em porcentagem. Dê a ele um texto alternativo.

    ??? tip "Pista: barras sem biblioteca"
        No HTML, `<div class="barra" style="--v: 94"></div>`. No CSS, `height: calc(var(--v) * 1%)` em um pai com altura definida e `align-items: flex-end`.

    ??? tip "Pista: texto do gráfico"
        `role="img"` e `aria-label="Taxa de aprovação por dia: entre 90% e 97%, com queda para 70% no último dia"` no conjunto. Diga a **conclusão**, e não as 14 barras.

    ??? tip "Pista: eixo honesto"
        Uma barra que não começa em zero exagera a diferença. Aqui, de 0 a 100, a queda para 70% ainda aparece?

5. Meça todos os pares de texto e fundo, nos dois temas, com o `contraste.py`. Escreva a tabela no README e corrija o que ficar abaixo de 4,5.
6. No protótipo, o estado da falha é só uma bolinha colorida. Melhore isso.
7. Tire 3 prints (360, 768 e 1440 px) em cada tema e publique no GitHub Pages.
