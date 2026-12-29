"De onde veio este número?" É a pergunta que mais faz alguém confiar, ou desconfiar, de um relatório. Esta semana o Atalaia aprende a responder. E aprende também a dizer o que deu errado, em português.

## Linhagem de coluna

- 🎬 [What is Data Lineage?](https://www.youtube.com/watch?v=p11p1IzfGFE)
- 📄 [Column-Level Lineage](https://github.com/tobymao/sqlglot/blob/main/sqlglot/lineage.py) (código do SQLGlot, em inglês)

Na semana 16, você viu a linhagem entre **tabelas**. A de **coluna** é mais fina: o `total` do relatório vem de `valor`, na tabela de vendas, e passou por uma soma e um desconto.

Serve em duas direções:

- **Para trás:** este número está estranho. Onde começo a olhar?
- **Para a frente:** vou apagar esta coluna. Quem quebra?

O SQLGlot descobre isso lendo a consulta, sem rodar nada:

```python
from sqlglot.lineage import lineage

CONSULTA = """
    WITH juntas AS (
        SELECT v.valor * 0.9 AS com_desconto, p.nome
        FROM vendas v JOIN paes p ON p.id = v.pao_id
    )
    SELECT nome, SUM(com_desconto) AS total FROM juntas GROUP BY nome
"""
ESQUEMA = {
    "vendas": {"valor": "DOUBLE", "pao_id": "INT"},
    "paes": {"id": "INT", "nome": "VARCHAR"},
}
for no in lineage("total", CONSULTA, schema=ESQUEMA, dialect="duckdb").walk():
    print(no.name, "<-", no.expression.sql("duckdb"))
# → total <- SUM(juntas.com_desconto) AS total
# → juntas.com_desconto <- v.valor * 0.9 AS com_desconto
# → v.valor <- vendas AS v
```

Entregue o **esquema**. Sem ele, um `SELECT *` ou uma coluna sem o nome da tabela viram adivinhação.

**O que ela não mostra.** O `total` também depende da **junção**: se o cadastro tiver um pão repetido, a soma dobra. E depende do filtro, se houver um. A linhagem de coluna segue o valor, e não quem decidiu quais linhas entram. Diga isso na tela, com uma lista à parte: "filtros e junções no caminho".

Um nó Python é uma parede aqui também. O contrato da semana 70 diz o que entra e o que sai, mas não quem virou quem. A resposta honesta é "todas as colunas de entrada", marcada como aproximada.

**Experimente:** qual é a linhagem de `COUNT(*)`?

??? tip "Resposta"
    Nenhuma coluna. Ele depende das **linhas**. Mostre "contagem de linhas de tal tabela", em vez de uma lista vazia, que parece defeito.

## Desenhar o caminho

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Mermaid: Flowcharts](https://mermaid.js.org/syntax/flowchart.html) (Mermaid, em inglês)

O GitHub desenha blocos `mermaid` sozinho. Gerar o texto é fácil:

```python
raiz = lineage("total", CONSULTA, schema=ESQUEMA, dialect="duckdb")
linhas = ["flowchart LR"]
numeros: dict[int, str] = {}
for no in raiz.walk():
    numeros[id(no)] = f"n{len(numeros)}"
    titulo = no.name.replace('"', "#quot;")
    linhas.append(f'  {numeros[id(no)]}["{titulo}"]')
for no in raiz.walk():
    linhas += [f"  {numeros[id(origem)]} --> {numeros[id(no)]}" for origem in no.downstream]
print("\n".join(linhas))
# → flowchart LR
# →   n0["total"]
# →   n1["juntas.com_desconto"]
# →   n2["v.valor"]
# →   n1 --> n0
# →   n2 --> n1
```

O resultado, desenhado:

```mermaid
flowchart LR
  n0["total"]
  n1["juntas.com_desconto"]
  n2["v.valor"]
  n1 --> n0
  n2 --> n1
```

Os números `n0`, `n1` existem para o nome da coluna nunca virar parte da sintaxe. E repare no nome enganoso: no SQLGlot, `downstream` aponta para a **origem**.

Na tela, um desenho com 40 colunas não ajuda ninguém. Mostre **uma** coluna por vez: a pessoa clica, o caminho acende e o resto apaga.

## Um erro que ajuda

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Error-Message Guidelines](https://www.nngroup.com/articles/error-message-guidelines/) (Nielsen Norman Group, em inglês)

Um bom erro responde a três perguntas: **o que** aconteceu, **onde** e **o que eu faço agora**.

O DuckDB escreve para quem escreveu o SQL. A pessoa do Atalaia não escreveu: quem escreveu foi o seu compilador. Então você precisa traduzir.

```python
import duckdb

con = duckdb.connect()
con.execute("CREATE TABLE paes (nome VARCHAR, preco VARCHAR)")
con.execute("INSERT INTO paes VALUES ('sonho', '4,50')")
for sql in ["SELECT precoo FROM paes", "SELECT CAST(preco AS DOUBLE) FROM paes"]:
    try:
        con.execute(sql).fetchall()
    except duckdb.Error as erro:
        print(type(erro).__name__, "|", str(erro).splitlines()[0])
# → BinderException | Binder Error: Referenced column "precoo" not found in FROM clause!
# → ConversionException | Conversion Error: Could not convert string '4,50' to DOUBLE when casting from source column preco
```

A **classe** do erro é estável, e o texto muda entre versões. Escolha pela classe, e use o texto só para completar:

| Classe | O que dizer |
|---|---|
| `BinderException` | A coluna não existe neste ponto. Você quis dizer …? |
| `ConversionException` | O texto `4,50` não virou número. Ele usa vírgula? Troque por ponto antes de converter |
| `OutOfMemoryException` | Faltou memória neste nó. Tente a amostra ou um filtro antes |
| Qualquer outra | Este nó falhou, e não sei explicar. Veja o detalhe técnico |

A última linha é a mais importante. Quem não sabe, diz que não sabe, e **mostra o original**. Uma tradução errada esconde a pista.

**De quem é a culpa?** Uma consulta fundida tem seis nós, e um erro só. Três ajudas, da mais simples à mais cara:

1. A conferência da semana 68 já pega quase tudo **antes** de rodar, e sabe o nó.
2. As CTEs têm o número do nó no nome. Às vezes, ele aparece no erro.
3. Se nada ajudar, rode de novo com `LIMIT 0` até cada nó, e ache o primeiro que falha. Um erro que depende dos **dados** não aparece assim: precisa rodar de verdade, pela metade, como em uma busca binária.

**Experimente:** a mensagem do banco traz o valor que falhou. O que pode haver de errado em mostrar?

??? tip "Resposta"
    Pode ser um CPF, um salário ou uma senha. Na tela da própria pessoa, que já vê os dados, tudo bem. No registro de erros, no relatório ou em um alerta, não. São públicos diferentes, e a mesma mensagem precisa de duas versões.

## 🧪 Laboratório: `atalaia-column-lineage`

Tempo estimado: 3 horas.

1. `origens(consulta, coluna, esquema)` devolve um conjunto de `(tabela, coluna)`. Olhe: o SQLGlot devolve `v.valor`, com o **apelido**. A pessoa quer `vendas.valor`.

    ??? tip "Pista: do apelido à tabela"
        Na folha do caminho, o `no.source` é o objeto da tabela. O nome de verdade está nele.

2. Dez consultas de teste, com a resposta escrita antes de rodar. Inclua: `SELECT *`; duas colunas somadas; a mesma tabela duas vezes, com dois apelidos; `UNION ALL`; `CASE WHEN`; uma função de janela; `COUNT(*)`; e uma subconsulta no `WHERE`.
3. Para cada resposta que surpreender, escreva por quê. No `CASE WHEN tipo = 'a' THEN valor END`, o `tipo` é origem? O que o SQLGlot acha?
4. Exporte em Mermaid e confira o desenho **no GitHub**, e não só o texto.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-73`.

1. Duas fontes possíveis: ler o SQL gerado com o SQLGlot, ou a sua IR, que já sabe o que cada nó faz. Escreva o `docs/linhagem.md` com a escolha.

    ??? tip "Pista"
        A IR conhece o nó e tem os nomes que a pessoa vê. O SQLGlot conhece um SQL **qualquer**, como o de um nó "SQL livre". Talvez os dois, cada um onde é melhor.

2. Testes mínimos:
    - uma coluna calculada a partir de duas tabelas;
    - uma coluna que mudou de nome três vezes;
    - um nó Python no caminho aparece como aproximado;
    - cinco erros do DuckDB traduzidos, com o **original** guardado;
    - um erro desconhecido não some.
3. Na tela, clicar em uma coluna acende o caminho. Não use só a cor: mude também a espessura da linha.
4. Peça a alguém para provocar três erros e ler as mensagens em voz alta. Onde a pessoa parar, reescreva. É o teste da semana 62.
