São 7h40. A diretora abre o painel, e as vendas de ontem estão em dobro. Quem percebeu primeiro foi ela, e não você. O defeito leva cinco minutos para consertar. A confiança leva meses.

Esta semana é sobre perceber antes, consertar com calma, e não repetir. Você vai causar o acidente de propósito.

## O que foi combinado

- 🎬 [SLA, SLO, SLI e error budget](https://www.youtube.com/watch?v=DchunaXjxfA)
- 📄 [Google SRE Workbook: Implementing SLOs](https://sre.google/workbook/implementing-slos/) (livro gratuito, em inglês)

Na semana 140, você mediu um serviço. Agora, uma **tabela**:

- **SLI** (medida): a fração de dias em que a tabela ficou pronta até as 7h **e** passou nos testes.
- **SLO** (alvo): 95% dos dias.
- **Margem de erro**: 5% de 30 dias, ou **1,5 dia ruim por mês**.

```python title="slos/margem.py"
"""Quanto ainda pode dar errado neste mês, para uma tabela."""

from dataclasses import dataclass
from datetime import datetime, time, timedelta


@dataclass(frozen=True)
class Carga:
    dia: datetime
    pronta_em: datetime | None  # None: não terminou
    testes_ok: bool


@dataclass(frozen=True)
class Margem:
    dias: int
    ruins: int
    permitidos: float

    @property
    def gasto(self) -> float:
        if self.permitidos:
            return self.ruins / self.permitidos
        return float("inf") if self.ruins else 0


def dia_bom(c: Carga, prazo: time) -> bool:
    """Pronta até o prazo do dia SEGUINTE ao dos dados, e com os testes passando."""
    limite = datetime.combine(c.dia.date() + timedelta(days=1), prazo)
    return c.pronta_em is not None and c.pronta_em <= limite and c.testes_ok


def calcular(cargas: list[Carga], *, alvo: float, prazo: time) -> Margem:
    ruins = sum(not dia_bom(c, prazo) for c in cargas)
    return Margem(len(cargas), ruins, round(len(cargas) * (1 - alvo), 6))
```

A margem serve para **decidir**. Sobrou margem? Dá para arriscar uma mudança. Acabou? O time para com as novidades e cuida da confiança.

**Experimente:** pediram 100%. Qual é o problema?

??? tip "Resposta"
    A margem é zero: um atraso de um minuto, em um dia, estoura o ano. Ninguém mais pode mudar nada. E cada nove a mais costuma custar muito mais que o anterior. Pergunte o que acontece de ruim se a tabela atrasar uma vez no mês. Quase sempre a resposta cabe em 95%.

## Alerta que pede ação

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Google SRE Book: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) (livro gratuito, em inglês)

Um alerta bom tem três partes: o que está errado **para quem usa**, quão urgente é, e o link do **roteiro**. "CPU em 90%" não é um alerta: ninguém sabe o que fazer com ele.

O roteiro é escrito em um dia calmo, para uma pessoa com sono:

```markdown title="roteiros/carga-duplicada.md"
# Uma carga entrou duas vezes

**Sintoma:** o teste "id único" falhou, ou o total do dia dobrou.

1. **Avise** no canal: "Vendas de DD/MM estão erradas. Estou vendo. Volto em 30 min."
2. **Confirme** (30 s):
   `SELECT dia, count(*), count(DISTINCT id) FROM pedidos GROUP BY 1 HAVING count(*) <> count(DISTINCT id);`
3. **Pare** a próxima carga, para não piorar.
4. **Guarde** uma cópia do dia, antes de mexer.
5. **Conserte:** refaça só o dia, com `reprocessar.py --dia DD/MM`.
6. **Confira:** a consulta do passo 2 vem vazia, e o total bate com a origem.
7. **Avise** que voltou, com o número certo.

**Se o passo 5 falhar:** chame quem cuida da ingestão. Não apague linhas à mão.
```

**Experimente:** o alerta tocou 40 vezes neste mês, e em 38 não havia nada a fazer. E agora?

??? tip "Resposta"
    Ele está ensinando as pessoas a ignorar alertas, inclusive os outros. Aumente o limite, exija que o problema dure uns minutos, ou apague-o. Apagar um alerta inútil deixa o sistema **mais** seguro.

## Durante o incêndio

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [PagerDuty: Incident Response](https://response.pagerduty.com/) (guia gratuito, em inglês)

Três papéis, mesmo que sejam duas pessoas:

- Quem **coordena**: decide, distribui, e **não** mexe no teclado.
- Quem **conserta**.
- Quem **comunica**: avisa a cada 30 minutos, mesmo que seja "ainda não sabemos".

A regra mais importante: **primeiro estancar, depois entender**. Voltar à versão anterior vem antes de descobrir a causa.

Simulamos o caso com 300 mil pedidos inventados. A carga de um dia entrou duas vezes:

```text
dia         linhas   ids diferentes   soma
2026-03-30  20000    10000            1.000.000 (o certo: 500.000)
```

O conserto, em uma transação, levou 5 milésimos de segundo. Em um caso real, quase todo o tempo vai em **perceber**. É ali que vale investir.

**Experimente:** usamos `SELECT DISTINCT *` para tirar a repetição. Quando isso apaga dados bons?

??? tip "Resposta"
    Quando duas linhas iguais são **duas coisas** reais, como dois cafés iguais no mesmo pedido, em uma tabela sem o número do item. E ele não ajuda se a segunda carga trouxe uma hora de carregamento diferente. Refazer o dia a partir da origem é sempre mais seguro.

## Escrever sem culpar

- 🎬 [Postmortem sem culpa e resposta a incidentes](https://www.youtube.com/watch?v=__bLbdFIJD0)
- 📄 [Google SRE Book: Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) (livro gratuito, em inglês)

"A Joana rodou o comando errado" não previne nada: amanhã outra pessoa roda. "O sistema permitiu carregar o mesmo dia duas vezes, sem avisar" previne.

```markdown title="incidentes/2026-exemplo.md"
**Resumo:** as vendas de 30/03 ficaram em dobro das 5h10 às 8h05. (simulado)
**Impacto:** 1 painel, 12 pessoas. Nenhum pagamento foi feito com o número.

| Hora | O que houve |
|---|---|
| 05:10 | a carga falha no fim, e o agendador repete |
| 05:14 | a segunda tentativa grava tudo de novo |
| 07:40 | uma pessoa percebe no painel |
| 07:52 | causa confirmada, pelo roteiro |
| 08:05 | dia refeito e conferido |

**Tempo até perceber:** 2 h 26. **Até consertar:** 25 min.
**Por que aconteceu:** a carga acrescentava linhas, em vez de trocar o dia.
**Por que demorou a ser visto:** não havia teste de repetição.

| Ação | Quem | Até |
|---|---|---|
| trocar o dia, em uma transação | … | 05/04 |
| teste "id único" antes de liberar o painel | … | 03/04 |
```

**Experimente:** qual das duas ações você faria primeiro?

??? tip "Resposta"
    O teste. Ele é mais rápido de fazer e pega **toda** repetição, por qualquer causa. A outra corrige uma causa só. As duas são necessárias, mas perceber cedo protege também do que ninguém imaginou.

## Desastre e dinheiro

- 🎬 [RPO e RTO explicados na prática](https://www.youtube.com/watch?v=It_e4kASZ0U)
- 📄 [FinOps Framework](https://www.finops.org/framework/) (guia da FinOps Foundation, em inglês)

Duas perguntas para cada sistema:

- **RPO**: quanto dado pode se perder? Com um backup por noite, até 24 horas.
- **RTO**: em quanto tempo precisa voltar?

A segunda só se responde **medindo**. Restauramos uma tabela de 2 milhões de linhas em um banco vazio: 3,5 segundos para copiar, 0,9 para restaurar. Com 2 bilhões, faça a prova, e não a regra de três.

Quanto ao custo, some por pipeline e coloque **ao lado quantas vezes alguém usou** o resultado:

| Pipeline | Execuções | Custo | Vezes que alguém leu |
|---|---|---|---|
| `painel_diretoria` | 744 | 532 | **31** |
| `estoque` | 744 | 222 | 496 |
| `vendas_dia` | 31 | 152 | 31 |
| `catalogo` | 744 | 89 | **0** |

O painel roda de hora em hora, e é aberto uma vez por dia. Rodando uma vez, o custo cai de 532 para cerca de 22. E o `catalogo` talvez não precise existir.

**Experimente:** você desliga o `catalogo` hoje?

??? tip "Resposta"
    Antes, procure quem o usa sem passar pelo registro: um arquivo exportado, um relatório trimestral. Avise com data, **pause** por um mês, e só então apague. Pausar tem volta.

## 🧪 Laboratório: `operacao-de-dados`

Tempo estimado: 8 horas.

1. Três SLOs para uma tabela importante, com a margem calculada.
2. Uma carga duplicada, causada de propósito. Marque o tempo até **perceber**.
3. O roteiro, seguido por **outra pessoa**, sem a sua ajuda.
4. A análise, sem culpar ninguém, com ações, responsáveis e prazos.
5. Um backup restaurado em um lugar vazio, com o tempo.
6. O pipeline mais caro de um mês inventado, e a sua proposta.

??? success "Uma solução possível"
    ```python title="tests/test_slos.py"
    from datetime import datetime, time, timedelta

    import pytest

    from slos.margem import Carga, calcular

    PRAZO = time(7)


    def mes(atrasadas=(), com_falha=(), sem_terminar=()):
        cargas = []
        for d in range(30):
            dia = datetime(2026, 4, 1) + timedelta(days=d)
            fim = dia + timedelta(days=1, hours=8 if d in atrasadas else 5)
            cargas.append(Carga(dia, None if d in sem_terminar else fim, d not in com_falha))
        return cargas


    @pytest.mark.parametrize(
        ("cargas", "ruins", "gasto"),
        [
            (mes(), 0, 0),
            (mes(atrasadas=[3]), 1, 2 / 3),
            (mes(atrasadas=[3], com_falha=[3]), 1, 2 / 3),  # o mesmo dia conta uma vez
            (mes(atrasadas=[3], com_falha=[9], sem_terminar=[20]), 3, 2),
        ],
    )
    def test_margem_do_mes(cargas, ruins, gasto):
        m = calcular(cargas, alvo=0.95, prazo=PRAZO)
        assert m.permitidos == 1.5
        assert m.ruins == ruins
        assert m.gasto == pytest.approx(gasto)


    def test_alvo_de_cem_por_cento_nao_perdoa():
        assert calcular(mes(atrasadas=[1]), alvo=1, prazo=PRAZO).gasto == float("inf")
        assert calcular(mes(), alvo=1, prazo=PRAZO).gasto == 0
    ```

    ```python title="custo/pipelines.py"
    """Registro inventado de um mês de execuções, e a pergunta: onde vai o dinheiro?"""

    import duckdb

    con = duckdb.connect()
    con.execute("""
    CREATE TABLE execucao AS
    SELECT p.nome AS pipeline, p.equipe, DATE '2026-03-01' + d::INT AS dia, h AS hora, p.tb * (0.9 + (hash(d * 100 + h, p.nome) % 20) / 100) AS tb_lidos
    FROM (VALUES ('vendas_dia', 'comercial', 0.80, 24), ('estoque', 'logística', 0.05, 1),
                 ('painel_diretoria', 'comercial', 0.12, 1), ('catalogo', 'dados', 0.02, 1)) p(nome, equipe, tb, cada_horas),
         range(31) t(d), range(24) u(h)
    WHERE h % p.cada_horas = 0;
    CREATE TABLE leitura AS  -- quem abriu a tabela que o pipeline produz
    SELECT 'painel_diretoria' AS pipeline, DATE '2026-03-01' + d::INT AS dia, 9 AS hora FROM range(31) t(d)
    UNION ALL SELECT 'estoque', DATE '2026-03-01' + d::INT, h FROM range(31) t(d), range(6, 22) u(h)
    UNION ALL SELECT 'vendas_dia', DATE '2026-03-01' + d::INT, 8 FROM range(31) t(d);
    """)
    PRECO_TB = 6  # inventado

    if __name__ == "__main__":
        consulta = f"""
            SELECT e.pipeline, e.equipe, count(*) AS execucoes, round(sum(tb_lidos) * {PRECO_TB}, 2) AS custo,
                   (SELECT count(*) FROM leitura l WHERE l.pipeline = e.pipeline) AS leituras
            FROM execucao e GROUP BY ALL ORDER BY custo DESC"""
        for linha in con.execute(consulta).fetchall():
            print(linha)
    ```

    São 5 testes. O preço por TB é inventado. Repare no caso "atrasado e com falha no mesmo dia": ele conta uma vez, porque a pessoa teve **um** dia ruim.

    Para a restauração:

    ```bash
    pg_dump -Fc -f copia.dump minha_base
    createdb base_vazia && time pg_restore -d base_vazia copia.dump
    ```

    Um backup que nunca foi restaurado é uma esperança. Agende o teste, uma vez por mês.

**Pronto quando:** outra pessoa resolve a falha simulada usando só o roteiro.
