O motor tem cinco regras. Esta semana chega a quinze, e aparece um problema novo: como crescer sem virar bagunça. Você também ensina o Atalaia a diferenciar "fique de olho" de "pare tudo".

## Uma prateleira de regras

- 🎬 [Decoradores: modifique suas funções dinamicamente](https://www.youtube.com/watch?v=aDS0tfCfUt0) (revisão da semana 15)
- 📄 [Data tests no dbt](https://docs.getdbt.com/docs/build/data-tests) (em inglês)

Com cinco regras, um `if` resolve. Com quinze, cada regra nova obriga a mexer no meio do arquivo principal. A saída é um **registro**: um dicionário onde cada regra se apresenta.

Com receitas de cozinha:

```python
RECEITAS = {}


def receita(nome: str):
    def registrar(funcao):
        if nome in RECEITAS:
            raise ValueError(f"já existe uma receita chamada {nome}")
        RECEITAS[nome] = funcao
        return funcao
    return registrar


@receita("tapioca")
def fazer_tapioca(porcoes: int) -> str:
    """Goma hidratada na frigideira quente."""
    return f"{porcoes * 80} g de goma"


@receita("cuscuz")
def fazer_cuscuz(porcoes: int) -> str:
    """Flocos de milho no vapor."""
    return f"{porcoes * 50} g de flocos"


print(sorted(RECEITAS))
# → ['cuscuz', 'tapioca']
print(RECEITAS["tapioca"](2))
# → 160 g de goma
```

O `@receita("tapioca")` é um **decorador**, da semana 15: ele recebe a função e a guarda na prateleira. Três ganhos:

- regra nova é **arquivo novo**, sem mexer nos outros;
- a documentação pode ser gerada da própria prateleira, lendo o nome e a docstring;
- na semana 37, os plugins colocam regras na mesma prateleira.

**Pegadinha:** o decorador só roda quando o arquivo é **importado**. Se ninguém importar `cuscuz.py`, o cuscuz não existe, e nenhum erro aparece. Um teste que confere a lista completa de regras pega isso.

## Severidade e tolerância

- 🎬 [How to Use dbt for Data Quality Testing and Validation](https://www.youtube.com/watch?v=L5X1NlUvfbc)
- 📄 [severity, error_if e warn_if](https://docs.getdbt.com/reference/resource-configs/severity) (dbt, em inglês)

Nem toda falha vale acordar alguém. São duas decisões separadas:

- **Severidade**: se falhar, é **aviso** ou **erro**? O erro para o processo; o aviso só aparece no relatório.
- **Tolerância**: quanto de falha ainda é aceitável? Pode ser um número (até 10 linhas) ou uma porcentagem (até 1%).

O limite é onde os programas erram. "Até 1%" inclui o 1% exato? Decida que **sim**, escreva, e teste o valor exato. E cuidado com a conta:

```python
print(0.07 * 100)
# → 7.000000000000001
print(7 <= 0.07 * 100, 7 / 100 <= 0.07)
# → True True
print(3 * 0.1, 3 <= 30 * 0.1, 0.1 + 0.2 <= 0.3)
# → 0.30000000000000004 True False
```

Os números com vírgula do computador são aproximados, como você viu na semana 3. Um limite que reprova por causa de `0.00000000000000004` é um bug que aparece uma vez por ano. A saída é usar `Decimal`, criado a partir do **texto** que a pessoa escreveu:

```python
from decimal import Decimal


def dentro_do_limite(falhas: int, total: int, porcentagem: str) -> bool:
    return Decimal(falhas) * 100 <= Decimal(porcentagem) * total


print(dentro_do_limite(3, 1000, "0.3"), dentro_do_limite(4, 1000, "0.3"))
# → True False
```

Repare que não há divisão. Isso também resolve a **tabela vazia**, que daria uma divisão por zero.

**Experimente:** com `dentro_do_limite(0, 0, "1")`, qual a resposta? É a que você quer?

??? tip "Resposta"
    `True`, porque `0 <= 0`. Para "até 1% de vazios", está certo: não há nenhum vazio. Mas uma tabela de vendas sem nenhuma linha é um problema sério! Quem pega isso é **outro** teste, o `row_count` com mínimo de 1. Cada regra cuida de uma coisa, e a documentação avisa para usar as duas.

## O filho sem pai

- 🎬 [Chave primária, estrangeira e cardinalidade](https://www.youtube.com/watch?v=rfR3dUumo0U)
- 📄 [Restrições: chaves estrangeiras](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK) (PostgreSQL, em inglês)

**Integridade referencial**: todo pedido aponta para um cliente que existe. Os bancos garantem isso com uma chave estrangeira. Em arquivos Parquet, ninguém garante, e é aí que o seu teste entra.

Você já conhece a ferramenta: o `ANTI JOIN` da semana 21, as linhas **sem par**.

```python
import duckdb

con = duckdb.connect()
con.execute("CREATE TABLE autores AS SELECT * FROM (VALUES (1), (2), (NULL)) AS t(id)")
con.execute("CREATE TABLE livros AS SELECT * FROM (VALUES ('A', 1), ('B', 9), ('C', NULL)) AS t(titulo, autor_id)")

print(con.execute("""
    SELECT titulo FROM livros ANTI JOIN autores ON livros.autor_id = autores.id ORDER BY titulo
""").fetchall())
# → [('B',), ('C',)]

print(con.execute("SELECT titulo FROM livros WHERE autor_id NOT IN (SELECT id FROM autores)").fetchall())
# → []
```

Duas lições:

1. O livro `C`, sem autor informado, apareceu como órfão. Um banco **aceitaria** esse caso: chave estrangeira vazia é permitida. Quem reclama de vazio é o `not_null`. Então filtre `autor_id IS NOT NULL` antes.
2. O `NOT IN` não achou **nada**, nem o `B`, por causa de um único `NULL` na lista de autores. É a armadilha da semana 20 e, em uma ferramenta de qualidade, seria um desastre: o teste passaria sempre.

## Está atrasado?

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [zoneinfo](https://docs.python.org/pt-br/3/library/zoneinfo.html) (documentação do Python)

O teste `freshness` pergunta: qual o dado mais novo, e faz quanto tempo? Parece uma conta de menos. O problema é o fuso:

```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

agora = datetime(2026, 12, 28, 12, 0, tzinfo=ZoneInfo("UTC"))
ultimo = datetime(2026, 12, 28, 8, 30, tzinfo=ZoneInfo("America/Recife"))

print(agora - ultimo)
# → 0:30:00
print(agora - ultimo <= timedelta(hours=1))
# → True
```

São 12h em UTC e o último dado é das 8h30 de Recife. Quem subtrair sem olhar o fuso acha 3h30 de atraso, e o alarme toca à toa. Se a coluna não tem fuso, o Atalaia não tem como adivinhar: a pessoa precisa dizer.

Outros cuidados: um dado **do futuro** dá atraso negativo e passaria no teste, mas quase sempre é erro. E uma tabela vazia não tem dado mais novo: o que responder?

**Para testar, não use o relógio de verdade.** Faça a função receber o "agora". Senão o teste que passa hoje reprova amanhã.

## 🧪 Laboratório: `atalaia-checks-catalog`

Tempo estimado: 3 horas.

1. Escolha 10 regras. Para cada uma, monte uma tabela mínima que passa e uma que falha, com 3 a 5 linhas inventadas.
2. Guarde tudo em estruturas do Python (nome, explicação, exemplo bom, exemplo ruim) e gere uma página Markdown por regra, mais o índice do README.
3. O teste que dá valor ao projeto **roda os exemplos**. A documentação que diz "este falha" tem de falhar mesmo:

    ```python title="tests/test_catalogo.py"
    import pytest

    from atalaia_checks_catalog import CATALOGO, contar_falhas


    @pytest.mark.parametrize("ficha", CATALOGO, ids=lambda f: f.nome)
    def test_os_exemplos_dizem_a_verdade(ficha):
        assert contar_falhas(ficha, ficha.exemplo_bom) == 0
        assert contar_falhas(ficha, ficha.exemplo_ruim) > 0


    def test_sao_dez_com_nomes_diferentes():
        assert len({f.nome for f in CATALOGO}) >= 10
    ```

4. Escreva a explicação de cada regra em duas frases, sem jargão: o que confere e um caso real em que salva o dia.
5. Publique a `v0.1.0`. Você vai reaproveitar os exemplos na documentação do `atalaia`.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-35`. **Um commit por regra**, senão o pull request fica impossível de revisar.

1. Primeiro transforme as 5 regras que existem para o formato de prateleira, **sem mudar o comportamento**. Os testes antigos têm de passar sem nenhuma edição. Só depois acrescente regras novas.
2. Para cada regra: um caso que passa, um que falha, a tabela vazia e a coluna com `NULL`.
3. Para a tolerância: um caso abaixo, um **exatamente no limite** e um acima, em número e em porcentagem.
4. A `custom_sql` deixa a pessoa escrever a consulta. Decida: a consulta devolve as linhas ruins ou uma contagem? E escreva na documentação que ela roda **com as permissões da conexão**. Um `DELETE` ali apaga de verdade. A defesa é usar um usuário de banco que só lê.
5. Tabela de regras no README, gerada da prateleira.

??? tip "Pista: onde calcular a tolerância?"
    A regra conta as falhas. Decidir se aquela quantidade é aceitável é **outro** trabalho, igual para todas. Se cada regra fizer a sua conta de porcentagem, serão quinze lugares para errar.
