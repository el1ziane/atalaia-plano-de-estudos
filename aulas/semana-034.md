O compilador já escreve o SQL. Falta alguém para rodar e contar o que aconteceu. Esta semana sai o **executor**, e com ele a promessa do Atalaia: conferir muita coisa lendo os dados poucas vezes.

## Uma volta só pela casa

- 🎬 [Como usar GROUP BY, HAVING e CASE em consultas SQL](https://www.youtube.com/watch?v=VRPsBvN4hyY) (revisão da semana 20)
- 📄 [FILTER Clause](https://duckdb.org/docs/2.0/sql/query_syntax/filter) (DuckDB, em inglês)

Na semana 24 você viu a **agregação condicional**: contar só as linhas que interessam. Com ela, cada regra vira uma coluna do resultado, e todas saem da mesma leitura:

```python title="preparar.py"
import duckdb

with duckdb.connect() as con:
    con.execute("""
        COPY (
            SELECT i AS id,
                CASE WHEN i % 1000 = 0 THEN NULL ELSE i % 1000 END AS nota,
                ['PE', 'RN', 'PA', 'AM'][1 + i % 4] AS uf
            FROM range(100000) AS t(i)
        ) TO 'provas.parquet' (FORMAT parquet)
    """)
```

```python
import duckdb

con = duckdb.connect()
consulta = """
    SELECT
        COUNT(*) AS linhas,
        COUNT(*) FILTER (WHERE nota IS NULL) AS nota_vazia,
        COUNT(*) FILTER (WHERE nota NOT BETWEEN 0 AND 900) AS nota_fora,
        COUNT(*) FILTER (WHERE uf NOT IN ('PE', 'RN', 'PA')) AS uf_estranha
    FROM 'provas.parquet'
"""
print(con.execute(consulta).fetchall())
# → [(100000, 100, 9900, 25000)]
```

Como provar que foi uma leitura só? Pelo plano. Conte quantas vezes a leitura do arquivo aparece:

```python
plano = con.execute("EXPLAIN " + consulta).fetchall()[0][1]
print(plano.count("PARQUET_SCAN"))
# → 1
```

Medi com 10 milhões de linhas, 5 colunas e 8 regras, em uma máquina com 4 núcleos:

| Jeito | Mediana de 5 |
|---|---|
| Uma consulta por regra (8 leituras) | 539 ms |
| Tudo em uma consulta | 355 ms |

**Só 1,5 vez mais rápido, e não 8.** Por quê? O Parquet guarda por coluna, então cada consulta separada já lia só a coluna dela. E boa parte do tempo era a expressão regular, que custa o mesmo dos dois jeitos. O ganho cresce quando várias regras olham a **mesma** coluna e quando os dados estão longe, no banco de outra máquina.

É por isso que se mede. "Oito vezes mais rápido" seria bonito no README, e seria mentira.

## Quando a unicidade não cabe na volta

- 🎬 [Counting billions with just kilobytes? Meet HyperLogLog](https://www.youtube.com/watch?v=f69hh3KgFEk) (revisão da semana 26)
- 📄 [Approximate Aggregates](https://duckdb.org/docs/2.0/sql/functions/aggregates) (DuckDB, em inglês; na mesma página, mais abaixo)

Para saber se um `id` se repete, o motor precisa **lembrar** de todos os que já viu. A memória cresce com a quantidade de valores diferentes, e uma regra dessas atrapalha as outras. Por isso ela roda à parte.

O modo aproximado usa pouca memória. Mas olhe o que ele respondeu para uma coluna de 10 milhões de ids **sem nenhuma repetição**:

| Conta | Tempo | Repetidos encontrados |
|---|---|---|
| `count(id) - count(DISTINCT id)` | 165 ms | 0 |
| `count(id) - approx_count_distinct(id)` | 50 ms | **104.917** |

O aproximado inventou mais de 100 mil repetições. Ele erra por volta de 1%, e 1% de 10 milhões é muito. Um teste de unicidade com esse modo, reprovando com qualquer repetição, seria um **alarme falso garantido**.

Então, para que serve? Para triagem com folga: "avise se mais de 10% parece repetido". Se o aproximado disser que está muito ruim, está mesmo. Se der perto do limite, só o exato decide.

**Experimente:** o seu relatório vai mostrar "0 repetidos" ou "104.917 repetidos". O que mais ele precisa dizer quando o modo for aproximado?

??? tip "Resposta"
    Que é aproximado, e a margem de erro. Um número sem esse aviso será lido como verdade. O resultado precisa de um campo para isso.

## O resultado é um objeto, não um texto

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [dataclasses](https://docs.python.org/pt-br/3/library/dataclasses.html) (documentação do Python)

O executor não imprime nada. Ele devolve um resultado, e quem quiser mostra em tabela, HTML ou JSON (semana 38). Um bom resultado responde: qual teste, passou ou não, quantas linhas falharam, **de quantas**, quanto tempo levou e alguns exemplos.

Os exemplos vêm de outra consulta, só para as regras que falharam:

```python
print(con.execute("""
    SELECT id, nota FROM 'provas.parquet'
    WHERE nota NOT BETWEEN 0 AND 900
    ORDER BY id LIMIT 3
""").fetchall())
# → [(901, 901), (902, 902), (903, 903)]
```

O `ORDER BY` está ali para a amostra ser **sempre a mesma**. Sem ele, duas execuções podem mostrar linhas diferentes, e a pessoa acha que o problema mudou.

E se uma regra quebrar, por citar uma coluna que não existe? Em uma consulta só, **ela derruba todas as outras**. Você tem dois caminhos: conferir as colunas antes, com `DESCRIBE`, ou, se a consulta conjunta falhar, rodar uma por uma para descobrir a culpada. Pense em qual mensagem cada caminho permite dar.

## Uma tomada para vários motores

- 🎬 [Protocol e ABC: entenda e aprenda, aula 12](https://www.youtube.com/watch?v=0-kT4rKE914) (revisão da semana 13)
- 🎬 [Protocols vs ABCs in Python](https://www.youtube.com/watch?v=dryNwWvSd4M) (para aprofundar)
- 📄 [Protocols and structural subtyping](https://typing.python.org/en/latest/reference/protocols.html) (documentação de tipos do Python, em inglês)

O plano pede dois motores, DuckDB e Polars. O resto do programa não deveria saber qual está em uso. Para isso existe o **`Protocol`**, da semana 13: a descrição do que um objeto precisa saber fazer.

Com uma cafeteira:

```python
from typing import Protocol


class Cafeteira(Protocol):
    nome: str

    def preparar(self, xicaras: int) -> str: ...


class Italiana:
    nome = "italiana"

    def preparar(self, xicaras: int) -> str:
        return f"{xicaras} xícaras no fogão"


class Capsula:
    nome = "cápsula"

    def preparar(self, xicaras: int) -> str:
        return f"{xicaras} cápsulas, uma por vez"


def servir(cafeteira: Cafeteira, pessoas: int) -> str:
    return f"{cafeteira.nome}: {cafeteira.preparar(pessoas)}"


print(servir(Italiana(), 3))
# → italiana: 3 xícaras no fogão
print(servir(Capsula(), 2))
# → cápsula: 2 cápsulas, uma por vez
```

Nem `Italiana` nem `Capsula` citam `Cafeteira`. Basta ter o formato certo, e o pyright confere antes de rodar.

A escolha difícil é **o tamanho da tomada**. Se o `Protocol` tiver um método `executar(sql)`, o Polars fica de fora, porque não é um banco SQL. Se tiver `contar_vazios(coluna)`, `contar_fora_da_faixa(…)` e mais um por regra, cada regra nova mexe em todos os motores. O meio do caminho é passar **a regra**, e cada motor traduz do seu jeito.

Na mesma medição, o Polars respondeu às 8 regras em 272 ms (contra 355 do DuckDB) e à unicidade exata em 274 ms (contra 165). Nenhum ganhou nas duas. É o tipo de tabela que o plano pede, por regra e não "no geral".

## Leitura paralela G8: privacidade e LGPD

- 🎬 [LGPD: resumo da lei em 4 minutos](https://www.youtube.com/watch?v=n3e0HVcNml0)
- 📄 [Lei nº 13.709](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) (texto da lei; leia os artigos 5º, 6º e 7º) e [Glossário da ANPD](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/glossario-anpd) (governo federal)

**Dado pessoal** é qualquer informação ligada a uma pessoa identificada **ou identificável**. O CEP sozinho não aponta ninguém; CEP, data de nascimento e gênero juntos podem apontar. **Dado sensível** é um grupo com mais proteção: saúde, religião, origem racial, biometria e outros da lista do artigo 5º.

| Ideia | Na prática |
|---|---|
| Base legal | O motivo que a lei aceita. São 10 no artigo 7º, e consentimento é só um deles |
| Necessidade (minimização) | Guardar só o que o objetivo pede |
| Retenção | Ter data para apagar |
| Mascaramento | Mostrar `***.982.247-**` |
| Pseudonimização | Trocar por um código, com a tabela de volta guardada em separado |
| Anonimização | Não dá para voltar, com esforço razoável. Só aí deixa de ser dado pessoal |

Trocar o CPF por um hash **não** é anonimizar. Os CPFs possíveis são poucos para um computador: ele calcula o hash de todos e descobre qual é qual.

**Ligue com o Atalaia:** a amostra de linhas com falha, que você acabou de criar, **copia dados reais para um relatório** que as pessoas mandam por e-mail. O que sai por padrão: a linha inteira, ou só a chave e a coluna testada? Dá para desligar? Escreva a decisão em um ADR e na nota `G8`.

Esta parte é para estudar o assunto, e não um parecer jurídico.

## 🧪 Laboratório: `atalaia-one-pass-checks`

Tempo estimado: 3 horas. O produto é o **experimento**, e não uma biblioteca.

1. Crie com `uv init`, `uv add duckdb polars` e um script que gera 10 e 50 milhões de linhas, com sementes fixas.
2. Meça quatro coisas: regras juntas e separadas; unicidade exata e aproximada; DuckDB e Polars; e memória, com um processo novo por medida, como na semana 30.
3. Antes de medir, escreva a sua previsão no README. Depois, o resultado. **Deixe as previsões erradas lá.** É a parte mais interessante de ler.
4. Confira que todos os jeitos dão **a mesma contagem**. Um motor rápido que conta diferente não ganhou nada.

    ??? tip "Pista: as contagens não bateram?"
        Olhe os vazios. No DuckDB, `NULL NOT IN (…)` dá `NULL` e a linha não conta. No Polars, o valor nulo também se espalha pela expressão, mas uma negação ou um `fill_null` a mais muda a conta.

5. Dois comandos têm de bastar para repetir: um gera, outro mede. Publique a `v0.1.0` com a tabela, o gráfico e a máquina usada.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-34`: `runner.py` e `results.py`.

1. Comece pelo resultado. Escreva a classe e um exemplo de cada situação, inclusive "não consegui rodar".
2. Faça o executor agrupar as regras da mesma tabela. A unicidade vai à parte.
3. Testes mínimos:
    - uma tabela pequena, com contagens feitas de cabeça;
    - o plano mostra **uma** leitura para as regras simples;
    - uma tabela **sem nenhuma linha**;
    - uma regra com coluna que não existe não impede as outras;
    - a amostra vem igual em duas execuções.
4. Crie a tomada (`Engine`) só depois que o DuckDB estiver funcionando. Com um exemplo só, é fácil errar o formato; o Polars mostra o que era do DuckDB e o que era geral.

**Cuidado com a tabela vazia.** Zero linhas têm zero falhas, então tudo passa. Está certo ou é um alarme que não tocou? A semana 35 volta a isso.
