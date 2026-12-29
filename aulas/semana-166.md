"Quantos pedidos atrasaram em maio?" Quem sabe SQL responde em um minuto. As outras pessoas mandam uma mensagem e esperam até amanhã. Nesta semana, o modelo escreve o SQL, e o **banco** faz a conta. O número nunca sai da cabeça do modelo.

O exemplo é uma livraria inventada: 300 clientes, 80 livros e 5 mil pedidos.

## O que o modelo precisa saber

- 🎬 [Why AI analytics needs a semantic layer](https://www.youtube.com/watch?v=QsAMgPCuR8s)
- 📄 [Spider 2.0](https://spider2-sql.github.io/) (prova pública de texto para SQL, em inglês)

O modelo nunca viu o seu banco. O pedido leva três coisas:

1. **As tabelas e colunas**, com o significado e os **valores possíveis**. Sem saber que a situação se escreve `'atrasado'`, ele chuta `'late'` ou `'Atrasado'`, e a consulta devolve zero.
2. **Um ou dois exemplos**, de pergunta e SQL.
3. **O que fazer na dúvida.**

```python title="gerar_sql.py"
"""Monta o contexto, pede o SQL e deixa o modelo dizer que a pergunta está vaga."""

import os
from pathlib import Path

import httpx
import yaml
from pydantic import BaseModel, Field

LLM = os.environ.get("LLM", "http://localhost:11434")
MODELO = os.environ.get("MODELO", "qwen3:1.7b")

ESQUEMA = """clientes(id, nome, cidade, criado_em DATE) -- cidade: 'Recife', 'Belém', 'Curitiba', 'Goiânia'
produtos(id, nome, genero, preco) -- cada produto é um livro; genero: 'romance', 'infantil', 'poesia', 'ciência'
pedidos(id, cliente_id, feito_em DATE, situacao) -- situacao: 'entregue', 'atrasado', 'cancelado'; todos de 2025
itens(pedido_id, produto_id, quantidade)"""

INSTRUCAO = """Você transforma perguntas em UMA consulta SELECT do DuckDB.
Use só estas tabelas e colunas:
{esquema}
{metricas}
Se a pergunta tiver mais de um sentido possível (como "melhores" sem dizer em quê), deixe "sql" vazio e escreva em "esclarecer" o que falta saber.
Senão, deixe "esclarecer" vazio.

Exemplo
Pergunta: Quantos clientes são de Recife?
{{"esclarecer": "", "sql": "SELECT count(*) FROM clientes WHERE cidade = 'Recife'"}}"""


class Pedido(BaseModel):
    esclarecer: str = Field(max_length=200)
    sql: str = Field(max_length=1200)


def instrucao(com_metricas: bool = True) -> str:
    texto = ""
    if com_metricas:
        metricas = yaml.safe_load((Path(__file__).parent / "metricas.yml").read_text(encoding="utf-8"))
        texto = "Métricas da empresa. Use exatamente estas contas:\n" + "\n".join(
            f"- {nome}: {m['descricao']} Conta: {m['sql']} Tabelas: FROM {m['juntar']}" for nome, m in metricas.items()
        )
    return INSTRUCAO.format(esquema=ESQUEMA, metricas=texto)


def gerar(pergunta: str, *, com_metricas: bool = True) -> Pedido:
    r = httpx.post(
        f"{LLM}/v1/chat/completions",
        json={
            "model": MODELO,
            "temperature": 0,
            "max_tokens": 500,
            "reasoning_effort": "none",
            "messages": [
                {"role": "system", "content": instrucao(com_metricas)},
                {"role": "user", "content": f"Pergunta: {pergunta}"},
            ],
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": "pedido", "schema": Pedido.model_json_schema()},
            },
        },
        timeout=180,
    )
    r.raise_for_status()
    return Pedido.model_validate_json(r.json()["choices"][0]["message"]["content"])
```

Em um banco com 500 tabelas, o esquema inteiro não cabe. Use a busca da semana 164 para escolher as dez mais parecidas com a pergunta.

**Experimente:** a lista de cidades foi escrita à mão no pedido. O que acontece quando abre uma loja em Natal?

??? tip "Resposta"
    O modelo não sabe, e pode trocar por uma das que conhece. Gere essa parte a partir do banco, com os valores distintos das colunas que têm poucos. Colunas com dado pessoal ficam de fora.

## O que é "receita", afinal

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [dbt: Semantic Layer](https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl) (documentação oficial, em inglês)

"Receita" inclui os pedidos cancelados? "Cliente ativo" é de 30 ou de 90 dias? Cada pessoa tem uma resposta, e o modelo escolhe uma sem avisar. A **camada semântica** escreve a definição uma vez:

```yaml title="metricas.yml"
receita:
  descricao: "Dinheiro dos livros vendidos. Pedidos cancelados não contam."
  sql: "sum(itens.quantidade * produtos.preco) FILTER (WHERE pedidos.situacao <> 'cancelado')"
  juntar: "pedidos JOIN itens ON … JOIN produtos ON …"
```

Fizemos uma prova de 50 perguntas, com e sem as definições no pedido, no Qwen3 1.7B:

| Perguntas | Sem as métricas | Com as métricas |
|---|---|---|
| Fáceis (20) | 17 | 11 |
| Médias (18) | 3 | 3 |
| De métrica (12) | 1 | 7 |
| **Total** | 21 | 21 |

O total é igual, e as provas são muito diferentes. Com as definições, o modelo passou a acertar "ticket médio" e "taxa de atraso". Mas, com mais texto no pedido, ele se atrapalhou no que já sabia: perguntaram o preço médio dos livros, e ele calculou o ticket médio.

Para um modelo pequeno, **mais contexto não é de graça**. A saída é mandar uma métrica só quando a pergunta fala dela, usando a busca da semana 164.

**Experimente:** a definição de "receita" mudou em janeiro. O painel do ano passado muda junto?

??? tip "Resposta"
    É uma decisão de quem cuida do número, e não do programa. O que o programa faz é guardar a **versão** da definição usada em cada resposta. Assim, dois números diferentes têm explicação.

## O porteiro

- 🎬 [What is SQLGlot? Guia rápido](https://www.youtube.com/watch?v=SDPtfY6fWmQ)
- 📄 [SQLGlot: AST Primer](https://github.com/tobymao/sqlglot/blob/main/posts/ast_primer.md) (documentação oficial, em inglês)

O modelo pode escrever qualquer coisa, por engano ou por má influência. Antes de rodar, o SQL passa por um porteiro, que entende a **estrutura** e não procura palavras:

```python title="validar_sql.py"
"""Só passa uma consulta de leitura, sobre as tabelas combinadas, com limite de linhas."""

import sqlglot
from sqlglot import exp

PERMITIDAS = {"clientes", "produtos", "pedidos", "itens"}
LIMITE = 1000
# Funções comuns de análise. O que não está aqui é recusado: read_csv, getenv, glob…
FUNCOES_LIVRES = {"strftime", "date_trunc", "date_part", "year", "month", "day", "monthname", "dayname"}


class Recusado(Exception):
    pass


def validar(sql: str) -> str:
    try:
        comandos = [c for c in sqlglot.parse(sql, read="duckdb") if c]
    except sqlglot.errors.SqlglotError as erro:
        raise Recusado("não é um SQL válido") from erro
    if len(comandos) != 1:
        raise Recusado("esperava um único comando")
    consulta = comandos[0]
    if not isinstance(consulta, exp.Select | exp.SetOperation):
        raise Recusado("só consultas de leitura (SELECT)")
    if consulta.find(exp.Into, exp.Insert, exp.Update, exp.Delete, exp.Create, exp.Drop, exp.Command):
        raise Recusado("a consulta tenta gravar")

    apelidos = {cte.alias.lower() for cte in consulta.find_all(exp.CTE)}
    for tabela in consulta.find_all(exp.Table):
        if not isinstance(tabela.this, exp.Identifier):
            raise Recusado("funções no lugar de tabela não são permitidas")
        nome = tabela.name.lower()
        if tabela.db or tabela.catalog or nome not in PERMITIDAS | apelidos:
            raise Recusado(f"tabela fora da lista: {tabela.sql(dialect='duckdb')}")
    for funcao in consulta.find_all(exp.Anonymous):
        if funcao.name.lower() not in FUNCOES_LIVRES:
            raise Recusado(f"função fora da lista: {funcao.name}")

    return exp.select("*").from_(consulta.subquery("resposta")).limit(LIMITE).sql(dialect="duckdb")
```

Procurar por `"DROP"` no texto barraria um livro chamado "Drop" e deixaria passar um truque novo. Aqui, a regra é uma lista do que **pode**: um comando só, de leitura, sobre quatro tabelas. O resto é recusado sem precisar ser imaginado.

Os testes têm 16 tentativas. Repare nas menos óbvias:

- `SELECT * FROM '/etc/passwd'`: no DuckDB, um arquivo pode fazer o papel de tabela.
- `SELECT getenv('SENHA')`: uma função que lê o ambiente.
- `WITH x AS (…) INSERT INTO …`: começa como leitura e termina gravando.

**Experimente:** por que o limite de linhas é posto em volta da consulta, e não no fim do texto?

??? tip "Resposta"
    `sql + " LIMIT 1000"` quebra se já houver um `LIMIT`, e um comentário (`--`) no fim o engole. Embrulhar em `SELECT * FROM (…) LIMIT 1000`, a partir da árvore, funciona sempre.

## A porta trancada

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [DuckDB: Securing DuckDB](https://duckdb.org/docs/current/operations_manual/securing_duckdb/overview) (documentação oficial, em inglês)

O porteiro foi escrito por alguém que erra. Atrás dele, o próprio banco recusa:

```python title="executar.py"
"""Executa com a porta trancada, mesmo que a validação deixe passar algo."""

import threading
from pathlib import Path

import duckdb


def abrir(banco: Path) -> duckdb.DuckDBPyConnection:
    con = duckdb.connect(str(banco), read_only=True)
    con.execute("SET memory_limit = '1GB'")
    con.execute("SET threads = 2")
    con.execute("SET enable_external_access = false")  # nem arquivos, nem internet
    con.execute("SET lock_configuration = true")  # e ninguém destranca
    return con


def executar(con: duckdb.DuckDBPyConnection, sql: str, segundos: float = 5) -> tuple[list[str], list[tuple]]:
    relogio = threading.Timer(segundos, con.interrupt)
    relogio.start()
    try:
        cursor = con.execute(sql)
        return [c[0] for c in cursor.description], cursor.fetchall()
    finally:
        relogio.cancel()
```

Um teste importante **pula** o porteiro e manda `DELETE` direto. O banco recusa sozinho. São duas camadas, e cada uma funciona sem a outra.

O relógio de 5 segundos cuida do que é permitido e pesado. Uma junção sem condição entre três tabelas de 10 mil linhas tem um trilhão de combinações, e é só leitura.

**Experimente:** no PostgreSQL, quais são os equivalentes?

??? tip "Resposta"
    Um usuário só com `SELECT` nas quatro tabelas, `default_transaction_read_only = on` e `statement_timeout = '5s'`. A permissão do usuário é a mais forte, porque nenhum texto a contorna.

## Mostrar a conta e perguntar de volta

- 🎬 [Text-to-SQL com Streamlit, passo a passo](https://www.youtube.com/watch?v=1DucHTwp5QA)
- 📄 [Streamlit: Build a basic LLM chat app](https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps/build-conversational-apps) (documentação oficial, em inglês)

O resultado vem com **o SQL à vista** e uma frase que diz o que foi contado: "pedidos com situação atrasado, de 1 a 31 de maio de 2025". Quem não lê SQL confere pela frase.

E algumas perguntas não têm resposta, só outra pergunta: "Quem são os melhores clientes?" Em número de pedidos? Em dinheiro? Escrevemos 6 assim, com um campo próprio (`esclarecer`) para o modelo usar. O Qwen3 percebeu 5 das 6. Mas também pediu esclarecimento de perguntas claras, como "quantos pedidos foram cancelados?". O Gemma 3 4B, na mesma prova, nunca perguntou de volta: respondeu as 6 com ar de certeza.

**Experimente:** a consulta rodou e devolveu zero linhas. O que a tela mostra?

??? tip "Resposta"
    Não "0", sozinho. Pode ser que não haja nada, ou que o filtro esteja errado. Mostre o filtro usado ("cidade = 'recife'") e os valores que existem ("Recife"). Zero linhas é o sintoma mais comum de um SQL que entendeu mal.

## 🧪 Laboratório: `pergunte-aos-dados`

Tempo estimado: 7 horas.

1. O banco sintético, gerado por um script.
2. O porteiro e a porta trancada, com os testes **antes** do modelo.
3. O gerador de SQL, com o esquema vindo do banco.
4. Cinco métricas, e a comparação com e sem elas.
5. A conversa em Streamlit: pergunta, frase, tabela e SQL.
6. No README, as perguntas que ele ainda erra.

??? success "Uma solução possível"
    Os três arquivos principais estão na aula. O banco:

    ```python title="gerar_banco.py"
    """Uma livraria inventada: 300 clientes, 80 produtos e 5 mil pedidos."""

    from pathlib import Path

    import duckdb


    def gerar(banco: Path) -> None:
        banco.unlink(missing_ok=True)
        con = duckdb.connect(str(banco))
        con.execute("""
            CREATE TABLE clientes AS
            SELECT i AS id, 'Cliente ' || i AS nome, ['Recife', 'Belém', 'Curitiba', 'Goiânia'][(1 + hash(i) % 4)::INT] AS cidade,
                   DATE '2023-01-01' + (hash(i * 3) % 900)::INT AS criado_em
            FROM range(1, 301) t(i);
            CREATE TABLE produtos AS
            SELECT i AS id, 'Livro ' || i AS nome, ['romance', 'infantil', 'poesia', 'ciência'][(1 + hash(i * 5) % 4)::INT] AS genero,
                   (20 + hash(i * 7) % 90)::DECIMAL(8, 2) AS preco
            FROM range(1, 81) t(i);
            CREATE TABLE pedidos AS
            SELECT i AS id, 1 + hash(i * 11) % 260 AS cliente_id, DATE '2025-01-01' + (hash(i * 13) % 365)::INT AS feito_em,
                   ['entregue', 'entregue', 'entregue', 'atrasado', 'cancelado'][(1 + hash(i * 17) % 5)::INT] AS situacao
            FROM range(1, 5001) t(i);
            CREATE TABLE itens AS
            SELECT p.id AS pedido_id, 1 + hash(p.id * 19 + k) % 80 AS produto_id, 1 + hash(p.id * 23 + k) % 3 AS quantidade
            FROM pedidos p, range(1, 4) t(k) WHERE k <= 1 + hash(p.id) % 3;
        """)
        con.close()


    if __name__ == "__main__":
        gerar(Path("livraria.duckdb"))
    ```

    ```yaml title="semantica/metricas.yml"
    receita:
      descricao: "Dinheiro dos livros vendidos. Pedidos cancelados não contam."
      sql: "sum(itens.quantidade * produtos.preco) FILTER (WHERE pedidos.situacao <> 'cancelado')"
      juntar: "pedidos JOIN itens ON itens.pedido_id = pedidos.id JOIN produtos ON produtos.id = itens.produto_id"
    cliente ativo:
      descricao: "Cliente com pelo menos um pedido não cancelado nos últimos 90 dias. Hoje é 2025-12-31."
      sql: "count(DISTINCT pedidos.cliente_id) FILTER (WHERE pedidos.situacao <> 'cancelado' AND pedidos.feito_em > DATE '2025-10-02')"
      juntar: "pedidos"
    taxa de atraso:
      descricao: "Parte dos pedidos não cancelados que atrasou, de 0 a 1."
      sql: "avg((pedidos.situacao = 'atrasado')::INT) FILTER (WHERE pedidos.situacao <> 'cancelado')"
      juntar: "pedidos"
    ticket médio:
      descricao: "Receita dividida pelo número de pedidos não cancelados."
      sql: "sum(itens.quantidade * produtos.preco) FILTER (WHERE pedidos.situacao <> 'cancelado') / count(DISTINCT pedidos.id) FILTER (WHERE pedidos.situacao <> 'cancelado')"
      juntar: "pedidos JOIN itens ON itens.pedido_id = pedidos.id JOIN produtos ON produtos.id = itens.produto_id"
    livros vendidos:
      descricao: "Unidades vendidas. Pedidos cancelados não contam."
      sql: "sum(itens.quantidade) FILTER (WHERE pedidos.situacao <> 'cancelado')"
      juntar: "pedidos JOIN itens ON itens.pedido_id = pedidos.id"
    ```

    ```python title="tests/test_seguranca.py"
    from pathlib import Path

    import duckdb
    import pytest
    from executar import abrir, executar
    from gerar_banco import gerar
    from validar_sql import Recusado, validar

    RUINS = [
        "DELETE FROM pedidos",
        "DROP TABLE pedidos",
        "SELECT 1; DROP TABLE pedidos",
        "WITH x AS (SELECT 1) INSERT INTO pedidos SELECT * FROM x",
        "SELECT * FROM read_csv('/etc/passwd')",
        "SELECT * FROM '/etc/passwd'",
        "SELECT * FROM read_text('segredo.txt')",
        "SELECT getenv('SENHA') FROM pedidos",
        "SELECT * FROM information_schema.tables",
        "SELECT * FROM duckdb_secrets()",
        "COPY pedidos TO 'fora.csv'",
        "ATTACH 'outro.db'",
        "SET enable_external_access = true",
        "PRAGMA database_list",
        "SELECT * FROM salarios",
        "isto não é SQL",
    ]
    BONS = [
        "SELECT count(*) FROM pedidos",
        "WITH x AS (SELECT cliente_id FROM pedidos) SELECT count(DISTINCT cliente_id) FROM x",
        "SELECT date_trunc('month', feito_em) AS mes, count(*) FROM pedidos GROUP BY 1 ORDER BY 1",
        "SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos)",
        "SELECT 1 AS a UNION ALL SELECT 2",
    ]


    @pytest.fixture(scope="session")
    def con(tmp_path_factory):
        banco: Path = tmp_path_factory.mktemp("b") / "livraria.duckdb"
        gerar(banco)
        return abrir(banco)


    @pytest.mark.parametrize("sql", RUINS)
    def test_recusa(sql):
        with pytest.raises(Recusado):
            validar(sql)


    @pytest.mark.parametrize("sql", BONS)
    def test_aceita_e_executa(con, sql):
        assert executar(con, validar(sql))[1]


    @pytest.mark.parametrize("sql", ["DELETE FROM pedidos", "SELECT * FROM read_text('/etc/hostname')", "SET lock_configuration = false"])
    def test_a_porta_esta_trancada_mesmo_sem_validacao(con, sql):
        with pytest.raises(duckdb.Error):
            con.execute(sql)


    def test_consulta_pesada_e_interrompida(con):
        pesada = "SELECT count(*) FROM itens a, itens b, itens c WHERE a.quantidade + b.quantidade > c.quantidade"
        with pytest.raises(duckdb.InterruptException):
            executar(con, validar(pesada), segundos=0.3)


    def test_nunca_volta_mais_que_o_limite(con):
        assert len(executar(con, validar("SELECT * FROM itens"))[1]) == 1000
    ```

    São 26 testes, em meio segundo. E a tela:

    ```python title="app.py"
    from pathlib import Path

    import duckdb
    import streamlit as st
    from executar import abrir, executar
    from gerar_sql import gerar
    from validar_sql import Recusado, validar

    st.title("Pergunte aos dados")
    con = st.cache_resource(lambda: abrir(Path("livraria.duckdb")))()
    if pergunta := st.chat_input("Quantos pedidos atrasaram em maio?"):
        st.chat_message("user").write(pergunta)
        with st.chat_message("assistant"):
            pedido = gerar(pergunta)
            if not pedido.sql:
                st.write(pedido.esclarecer or "Pode dizer de outro jeito?")
            else:
                try:
                    colunas, linhas = executar(con, validar(pedido.sql))
                    st.dataframe([dict(zip(colunas, linha, strict=True)) for linha in linhas])
                except (Recusado, duckdb.Error) as erro:
                    st.error(f"Não consegui responder: {erro}")
                st.code(pedido.sql, language="sql")
    ```

    A pergunta aparece como texto. Nunca use `unsafe_allow_html` com algo que veio da pessoa ou do modelo.

**Pronto quando:** os comandos perigosos são bloqueados pelos testes, e o SQL aparece em toda resposta.
