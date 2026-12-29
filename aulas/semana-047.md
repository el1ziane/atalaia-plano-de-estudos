Até aqui o Atalaia falou com você pelo terminal. Agora ele começa a ganhar uma tela. E toda tela, da mais simples à mais bonita, começa em HTML.

Os exemplos desta trilha são de um **viveiro de plantas**. O Atalaia entra nos projetos.

🎓 Quer certificado? O [freeCodeCamp](https://www.freecodecamp.org/news/freecodecamps-new-responsive-web-design-certification-is-now-live/) tem uma certificação gratuita de HTML e CSS que acompanha bem as semanas 47 a 49.

## HTML semântico

- 🎬 [Escreva HTML como um profissional: HTML semântico na prática](https://www.youtube.com/watch?v=IHMOu_KEW-0)
- 📄 [Estrutura de documento e sites](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Structuring_content/Structuring_documents) (MDN, em português)

HTML é texto com **etiquetas** (*tags*) que dizem o que cada pedaço é:

```html title="index.html"
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Guia de rega · Viveiro Ipê</title>
  </head>
  <body>
    <header>
      <nav aria-label="Principal">
        <a href="index.html">Guia</a>
        <a href="sobre.html">Sobre</a>
      </nav>
    </header>
    <main>
      <h1>Guia de rega</h1>
      <section>
        <h2>Samambaia</h2>
        <p>Regue a cada 2 dias, sem encharcar.</p>
        <img src="samambaia.jpg" alt="Samambaia em um vaso de barro">
      </section>
    </main>
    <footer><p>Dados inventados para estudo.</p></footer>
  </body>
</html>
```

Três linhas do começo evitam dor de cabeça:

- `lang="pt-BR"`: sem ela, o leitor de tela pode ler seu texto com sotaque de inglês;
- `charset="utf-8"`: sem ela, "não" pode virar "nÃ£o";
- `viewport`: sem ela, o celular mostra a página encolhida, como se fosse um monitor.

Daria para trocar `header`, `nav` e `main` por `div`, e a página ficaria **igual na tela**. O que muda é para quem não está olhando. Este é o mesmo trecho, do jeito que o navegador conta para um leitor de tela:

```text title="Com etiquetas semânticas"
topo do site
  navegação "Principal": link "Guia", link "Sobre"
conteúdo principal
  título 1 "Guia de rega"
  título 2 "Samambaia"
  parágrafo: Regue a cada 2 dias, sem encharcar.
  imagem "Samambaia em um vaso de barro"
rodapé
```

```text title="Só com div"
link "Guia"
link "Sobre"
texto: Guia de rega Samambaia
parágrafo: Regue a cada 2 dias, sem encharcar.
imagem "Samambaia em um vaso de barro"
```

No segundo, sumiu a navegação, sumiu o título, e não dá para pular direto ao conteúdo. O buscador do Google também se orienta por essa estrutura.

**Regras que resolvem quase tudo:** um `h1` por página; não pule níveis de título (depois do `h2` vem o `h3`); escolha o título pela **importância**, e não pelo tamanho da letra. Tamanho é assunto do CSS.

| Quer... | Use | E não |
|---|---|---|
| Ir para outro endereço | `<a href>` | `<button>` |
| Fazer algo na página | `<button>` | `<a href="#">` ou `<div>` |
| Mostrar dados em linhas e colunas | `<table>` | várias `<div>` |
| Agrupar só para dar estilo | `<div>` | `<section>` sem título |

## Formulários

- 🎬 [Criando formulário completo, com validações](https://www.youtube.com/watch?v=k7iMlH5YyK8) (usa também CSS e JavaScript, das próximas semanas)
- 📄 [Meu primeiro formulário HTML](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Forms/Your_first_form) (MDN, em português)

```html
<form>
  <label for="planta">Planta</label>
  <input id="planta" name="planta" required>

  <label for="dias">Regar a cada quantos dias?</label>
  <input id="dias" name="dias" type="number" min="1" max="60" value="7">

  <button type="submit">Salvar</button>
</form>
```

O `for` do rótulo aponta para o `id` do campo. Esse par faz duas coisas: o leitor de tela diz o nome do campo, e clicar no texto coloca o cursor nele. Em um celular, isso ajuda qualquer dedo.

O `name` é outra coisa: é o nome com que o valor **viaja** quando o formulário é enviado. Campo sem `name` não vai junto.

O `placeholder`, aquele texto cinza dentro do campo, **não substitui o rótulo**. Ele some quando a pessoa começa a digitar, justo quando ela pode esquecer o que era.

O navegador já valida `required`, `min` e `max`. É um conforto para quem preenche, e não uma proteção: qualquer pessoa pode mandar dados sem passar pela sua página. Quem protege é o servidor, na trilha T10.

**Experimente:** ponha dois botões no formulário, sem escrever o `type`. Clique em cada um. O que acontece?

??? tip "Resposta"
    Os dois enviam o formulário. Dentro de um `<form>`, o tipo padrão de um botão é `submit`. Para um botão que faz outra coisa, como "Limpar filtro", escreva `type="button"`.

## Acessibilidade

- 🎬 [Acessibilidade digital](https://www.youtube.com/watch?v=r2EhJWPpZ-w) (o porquê)
- 🎬 [Acessibilidade em páginas web](https://www.youtube.com/watch?v=pOmdL9LzDJg) (a prática)
- 📄 [HTML: boas práticas em acessibilidade](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Accessibility/HTML) (MDN, em português)
- 📄 [Easy Checks](https://www.w3.org/WAI/test-evaluate/preliminary/) (W3C, em inglês)

Acessível é o que funciona para quem não enxerga, não usa mouse, não ouve ou está com o braço quebrado este mês. A boa notícia: o HTML certo já entrega a maior parte de graça.

Compare dois botões iguais na tela:

```html
<div onclick="salvar()">Salvar</div>
<button type="button" onclick="salvar()">Salvar</button>
```

O `div` **não recebe o foco** da tecla Tab, não responde ao Enter e não se apresenta como botão. Quem usa teclado nunca vai conseguir salvar. O `button` faz tudo isso sozinho.

**O teste de 2 minutos:** largue o mouse e use Tab, Shift+Tab, Enter e espaço.

1. Dá para chegar a tudo o que é clicável?
2. Você sempre enxerga **onde está**? Nunca apague o contorno de foco sem pôr outro no lugar.
3. A ordem faz sentido?

Sobre o `alt` das imagens: descreva o que importa ali. Se a imagem é só enfeite, use `alt=""`, vazio de propósito, e o leitor de tela a ignora. Esquecer o `alt` é diferente: muitos leitores então falam o nome do arquivo.

## Como a web funciona

- 🎬 [Entenda como o HTTP e o HTTPS funcionam](https://www.youtube.com/watch?v=z9zdf63NV1I)
- 📄 [Como a Web funciona](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works) (MDN, em português)

Você digita `https://viveiro.exemplo/guia` e aperta Enter:

1. **DNS.** Computadores se acham por números. O DNS é a agenda que troca `viveiro.exemplo` por um endereço, como `203.0.113.10`.
2. **Conexão.** O navegador bate na porta 443 desse endereço, e os dois combinam uma chave secreta. É o **S** do HTTPS: ninguém no caminho lê nem altera a conversa.
3. **Pedido HTTP.** O navegador manda um texto: "GET /guia".
4. **Resposta HTTP.** O servidor devolve um **código** e, em geral, o HTML.
5. **Montagem.** O navegador lê o HTML, descobre que precisa de CSS, imagens e JavaScript, e **repete os passos 3 e 4** para cada um. Só então a página fica pronta.

O código da resposta diz de quem é o problema:

| Código | Quer dizer |
|---|---|
| 200 | Deu certo |
| 301, 308 | Mudou de endereço |
| 404 | Você pediu algo que não existe |
| 401, 403 | Falta entrar, ou falta permissão |
| 500 | O servidor quebrou |

O cadeado do HTTPS diz que a **conversa** é segura. Ele não diz que o dono do site é honesto.

**Experimente:** abra o terminal e rode `curl -I https://el1ziane.github.io/atalaia-plano-de-estudos/`. O `-I` pede só o cabeçalho da resposta. Ache o código e o tipo do conteúdo.

??? tip "Resposta"
    A primeira linha traz o `200`, e há uma linha `content-type: text/html; charset=utf-8`. Peça um endereço que não existe no mesmo site e veja o `404`.

## 🧪 Laboratório: `web-01-html`

Tempo estimado: 3 horas.

1. Escreva a página de documentação de algo inventado, com `index.html` e `sobre.html`. Pode ser um guia dos testes do Atalaia: o que é `not_null`, `unique` e `accepted_values`.
2. Inclua um formulário com 3 campos e uma tabela com `<th>`.
3. Você já sabe Python, então escreva o seu fiscal de HTML. Ele lê a página e devolve uma lista de problemas:

    ```python title="test_fiscal.py"
    from fiscal import problemas

    BOA = """<html lang="pt-BR"><body><h1>Guia</h1><h2>Rega</h2>
    <img src="a.png" alt="Vaso"><label for="d">Dias</label><input id="d"></body></html>"""


    def test_pagina_boa_nao_tem_problema():
        assert problemas(BOA) == []


    def test_acha_o_que_falta():
        assert len(problemas(BOA.replace(' lang="pt-BR"', ""))) == 1
        assert len(problemas(BOA.replace(' alt="Vaso"', ""))) == 1
        assert len(problemas(BOA.replace(' for="d"', ""))) == 1


    def test_titulo_que_pula_nivel():
        assert len(problemas(BOA.replace("h2", "h4"))) == 1


    def test_alt_vazio_e_permitido():
        assert problemas(BOA.replace('alt="Vaso"', 'alt=""')) == []
    ```

    ??? tip "Pista: por onde começar"
        A biblioteca padrão do Python tem o `html.parser.HTMLParser`. Herde dele e escreva o método `handle_starttag(self, tag, attrs)`. O `dict(attrs)` facilita.

    ??? tip "Pista: rótulos"
        O rótulo pode vir depois do campo. Guarde os `id` e os `for` em dois conjuntos, e compare só no fim.

    ??? success "Uma solução possível"
        ```python title="fiscal.py"
        from html.parser import HTMLParser


        class Fiscal(HTMLParser):
            def __init__(self):
                super().__init__()
                self.erros, self.campos, self.rotulos, self.nivel = [], set(), set(), 0

            def handle_starttag(self, tag, attrs):
                a = dict(attrs)
                if tag == "html" and not a.get("lang"):
                    self.erros.append("falta o lang no html")
                if tag == "img" and "alt" not in a:
                    self.erros.append(f"imagem sem alt: {a.get('src')}")
                if tag == "label":
                    self.rotulos.add(a.get("for"))
                if tag in ("input", "select", "textarea") and a.get("type") not in ("hidden", "submit"):
                    self.campos.add(a.get("id"))
                if len(tag) == 2 and tag[0] == "h" and tag[1].isdigit():
                    if int(tag[1]) > self.nivel + 1:
                        self.erros.append(f"título pula do h{self.nivel} para o {tag}")
                    self.nivel = int(tag[1])


        def problemas(html: str) -> list[str]:
            fiscal = Fiscal()
            fiscal.feed(html)
            return fiscal.erros + [f"campo sem rótulo: {c}" for c in fiscal.campos - fiscal.rotulos]
        ```

        Ele não entende um campo dentro do `<label>`, que também é válido. Se você usar esse jeito, ensine o fiscal.

4. Rode o fiscal nas suas páginas. Depois passe no [validador do W3C](https://validator.w3.org/) até zerar os erros. O que ele achou que o seu não achou?
5. Faça o teste do teclado e anote no README o que corrigiu.
6. Ligue o GitHub Pages em Settings › Pages, com a branch `main`, e ponha o link no About.
