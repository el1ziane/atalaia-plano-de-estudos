"É rápido" não quer dizer nada. Rápido comparado a quê, com quantos dados, em qual máquina? Esta semana fecha a trilha com números que outra pessoa consegue repetir.

## Medir direito

- 🎬 [Spark, Dask, DuckDB, Polars: TPC-H Benchmarks at Scale](https://www.youtube.com/watch?v=wKH0-zs2g_U)
- 📄 [Fair Benchmarking Considered Difficult](https://pdet.github.io/assets/papers/benchmarking.pdf) (artigo de criadores do DuckDB, em inglês)

Medir uma vez é jogar uma moeda. Entre uma execução e outra, mudam a temperatura, o que mais está aberto e o que já está na memória do disco.

```python
import statistics as st

tempos_ms = [412, 105, 101, 103, 99, 102, 240, 100]
quentes = tempos_ms[1:]
print("média de tudo:", st.mean(tempos_ms))
print("mediana, sem a primeira:", st.median(quentes))
print("de", min(quentes), "a", max(quentes))
# → média de tudo: 157.75
# → mediana, sem a primeira: 102
# → de 99 a 240
```

- **Aquecimento.** A primeira vez lê do disco e carrega bibliotecas. É outra medida, a "fria", e também interessa: é a que a pessoa sente ao abrir o programa. Só não misture.
- **Repita** e use a **mediana**, que ignora o soluço de 240.
- **Mostre a variação.** Uma mediana sem o mínimo e o máximo esconde metade da história.
- **Embaralhe a ordem.** Se A roda sempre antes de B, o B ganha o disco já quente.
- **Confira a resposta.** Um programa que responde errado pode ser muito rápido.

**Os erros mais comuns das comparações** estão no artigo acima, e o maior é este: afinar o seu, e usar os outros com a configuração de fábrica. Peça a alguém que gosta do pandas para revisar o seu código em pandas.

**Experimente:** o DuckDB usa todos os processadores, e o pandas usa quase sempre um. A comparação é justa?

??? tip "Resposta"
    Depende da pergunta. "Quanto tempo a pessoa espera, nesta máquina?" É justa: usar os processadores é mérito. "Qual algoritmo é melhor?" Aí não: limite o DuckDB com `SET threads = 1`. Publique as duas, e diga qual é qual.

## Medir a memória

- 🎬 [Memory profiling in Python with one line of code](https://www.youtube.com/watch?v=rHWH5JvMryo)
- 🎬 [Python: Memray](https://www.youtube.com/watch?v=PR1L9sszeZE)
- 📄 [Memray](https://bloomberg.github.io/memray/getting_started.html) (documentação oficial, em inglês)

O Python traz o `tracemalloc`. Olhe o que ele vê, quando o DuckDB cria 160 MB:

```python
import tracemalloc

import duckdb

duckdb.sql("SELECT 1 AS i").to_arrow_table()  # carrega as bibliotecas antes de medir
tracemalloc.start()
tabela = duckdb.sql("SELECT range AS i FROM range(20000000)").to_arrow_table()
print("a tabela tem", tabela.nbytes // 10**6, "MB")
print("o tracemalloc viu", tracemalloc.get_traced_memory()[1] // 1000, "KB")
# → a tabela tem 162 MB
# → o tracemalloc viu 18 KB
```

Ele só enxerga o que o **Python** pede. O DuckDB, o Arrow e o Polars pedem direto ao sistema. Uma comparação feita só com ele chega à conclusão errada.

Pergunte ao sistema operacional, em um processo **novo** para cada medida, como você fez na semana 30:

```python
import subprocess
import sys

MEDIR = """
import resource, duckdb
duckdb.sql("SELECT range AS i FROM range(20000000)").to_arrow_table()
print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)
"""
pico = int(subprocess.run([sys.executable, "-c", MEDIR], capture_output=True, text=True, check=True).stdout)
print("pico maior que 150 MB:", pico > 150)
# → pico maior que 150 MB: True
```

No macOS, esse número vem em bytes, e não em KB. No Windows, o módulo `resource` não existe: use o `psutil`. Para saber **quem** gastou, linha por linha, o Memray enxerga também as bibliotecas em C.

## Contar com honestidade

- 🎬 [Matthew Rocklin: Spark, Dask, DuckDB, and Polars Benchmarks](https://www.youtube.com/watch?v=DwtbPhbDecQ)
- 📄 [Database-like ops benchmark](https://duckdblabs.github.io/db-benchmark/) (DuckDB Labs, em inglês)

O que não pode faltar:

- processador, memória, disco e sistema;
- a versão de **cada** ferramenta;
- como os dados foram gerados, com a semente;
- o comando que repete tudo;
- a data.

E a parte que quase ninguém escreve: **onde você perde**. Com 1.000 linhas, o pandas deve ganhar do Atalaia, porque montar um plano tem um custo fixo. Escreva. Quem lê acredita mais no resto.

Cuidado com o gráfico. O eixo começa em zero. Se os valores vão de 20 ms a 20 s, use a escala logarítmica **e diga**. E "10 vezes mais rápido" não é o mesmo que "10% mais rápido".

**Na CI.** As máquinas do GitHub são divididas com outras pessoas, e o tempo varia muito. Não quebre a CI por 5%. Compare **proporções**, como "a consulta única tem de ganhar da versão em etapas por pelo menos 5 vezes", ou conte coisas que não variam: quantas leituras há no plano.

## Consertar o que importa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [EXPLAIN ANALYZE](https://duckdb.org/docs/2.0/guides/meta/explain_analyze) (DuckDB, em inglês)

Com a medida na mão, siga sempre a mesma roda:

1. **Meça** o fluxo inteiro.
2. **Ache** o pedaço mais demorado. O `EXPLAIN ANALYZE` dá o tempo de cada etapa.
3. **Suponha** uma causa, por escrito.
4. **Mude uma coisa.**
5. **Meça de novo.** Não melhorou? Desfaça, mesmo que o código novo seja bonito.

Uma conta para não perder tempo: se um pedaço leva 10% do total, deixá-lo **infinitamente** rápido só ganha esses 10%. Comece pelo maior. É a **lei de Amdahl**:

```python
def ganho(parte: float, vezes: float) -> float:
    return 1 / ((1 - parte) + parte / vezes)


print(round(ganho(0.10, 1000), 2), round(ganho(0.80, 4), 2))
# → 1.11 2.5
```

Mil vezes mais rápido em 10% do trabalho dá 1,11. Quatro vezes em 80% dá 2,5.

**Experimente:** depois de consertar o maior pedaço, o segundo da lista continua sendo o próximo?

??? tip "Resposta"
    Não necessariamente. Sem a sobrecarga do primeiro, o plano muda, a memória sobra e a ordem se mexe. Meça de novo antes de escolher.

## 🧪 Laboratório: `atalaia-bench-suite`

Tempo estimado: 3 horas.

1. Três cenários: uma bateria de testes de qualidade, um fluxo de 6 nós e uma junção grande.
2. Três ferramentas: pandas, Polars e DuckDB. Cada uma do jeito **recomendado** por ela.
3. Um arquivo `cenarios/juncao.py` por cenário, com uma função por ferramenta. O medidor não sabe nada de cenários.
4. Testes mínimos: as três dão a mesma resposta; o medidor descarta o aquecimento; e o relatório recusa ser gerado sem os dados da máquina.

    ??? tip "Pista: testar um medidor"
        Entregue a ele um relógio falso, que devolve os números que você escolheu. É o "costurar o relógio" da semana 27.

5. Dois comandos: `uv run bench gerar --linhas 10_000_000` e `uv run bench medir`.
6. Peça a outra pessoa para rodar, ou use o GitHub Actions. Comente o que mudou e o que **não** mudou. Em geral, os tempos mudam, e quem ganha não.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-74`.

1. Traga a suíte para `benchmarks/`, com o Atalaia como mais um concorrente, ao lado do SQL escrito à mão.
2. **A meta que importa:** o Atalaia não pode ser muito mais lento do que o SQL à mão, porque no fundo é o mesmo SQL. A diferença é o custo do seu motor. Quanto é, e em quê?
3. Escolha os 3 maiores gargalos. Os 2 da semana 72 devem estar na lista. Um pull request para cada, com o antes e o depois.
4. Proteja o ganho com um teste que não dependa do relógio: o número de consultas geradas, ou de travessias.
5. Publique a **v0.4.0**, com o `docs/performance.md`: a tabela, a máquina, as versões e onde você perde.

**Checkpoint:** os fluxos estão rápidos, e você prova. Confira o aprendizado:

- Por que uma consulta única costuma ganhar de várias tabelas intermediárias?
- O que entra na chave do cache de um nó?
- O que torna um benchmark honesto?

E escreva o post do blog da trilha: **"Como compilar um workflow visual em uma consulta só"**.
