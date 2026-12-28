Um exame mostra como você está hoje. Um exame por mês mostra para onde você vai. Esta semana o Atalaia passa a guardar as medidas de cada execução e a avisar quando o hoje não combina com o histórico. No fim, sai a `v0.2.0`.

O exemplo da aula é a conta de água de uma casa, com um vazamento.

## O que medir todo dia

- 🎬 [Data Observability: Build confidence in the data life cycle](https://www.youtube.com/watch?v=QuwB_u2gOWg) (revisão da semana 25)
- 📄 [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) (livro de SRE do Google, em inglês, gratuito)

Um teste responde "passou ou não". Uma **métrica** é um número com data. Guarde poucas, baratas e que explicam muita coisa:

| Métrica | Pega |
|---|---|
| Quantidade de linhas | Carga pela metade ou em dobro |
| Porcentagem de vazios por coluna | Campo que parou de ser preenchido |
| Quantidade de valores diferentes | Categoria nova ou sumida |
| Mediana e quantis | Mudança de unidade |
| Hora do dado mais novo | Atraso |

Todas saem **da mesma leitura** dos testes da semana 34. Medir a mais custa quase nada, e o histórico não pode ser criado depois. Comece a guardar antes de saber como vai usar.

## Guardar milhares de séries

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hive Partitioning](https://duckdb.org/docs/2.0/data/partitioning/hive_partitioning) (DuckDB, em inglês)

São 100 tabelas, 30 colunas e 5 métricas: 15 mil números por dia, 5 milhões por ano. Pouco para o DuckDB, desde que o formato ajude.

Use uma tabela **comprida**, com uma linha por medida, em vez de uma coluna por métrica. Métrica nova não muda o formato:

```python
import duckdb

con = duckdb.connect()
con.execute("""
    CREATE TABLE medidas (casa TEXT, medida TEXT, dia DATE, valor DOUBLE, PRIMARY KEY (casa, medida, dia))
""")
leitura = ("azul", "litros", "2026-03-01", 410.0)
gravar = "INSERT INTO medidas VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET valor = excluded.valor"
con.execute(gravar, leitura)
con.execute(gravar, ("azul", "litros", "2026-03-01", 415.0))
print(con.execute("SELECT * FROM medidas").fetchall())
# → [('azul', 'litros', datetime.date(2026, 3, 1), 415.0)]
```

A chave e o `ON CONFLICT` cuidam da **idempotência**, da semana 24: rodar duas vezes no mesmo dia corrige a medida, e não duplica.

**Dois arquivos?** Na semana 38 o histórico foi para o SQLite, e agora as métricas vão para o DuckDB. Um guarda poucas linhas por vez; o outro responde perguntas sobre milhões. Lembre que o DuckDB aceita **um processo escrevendo por vez** no mesmo arquivo. Com várias execuções ao mesmo tempo, um Parquet por execução evita a fila.

## Limite fixo ou que se adapta?

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) (livro de SRE do Google, em inglês)

A família gasta mais água no fim de semana. No dia 45, um cano começa a vazar 150 litros por dia:

```python title="casa.py"
import numpy as np


def consumo(vazamento: float = 150) -> np.ndarray:
    g = np.random.default_rng(4)
    litros = np.array([400, 400, 400, 400, 420, 650, 700] * 12) + g.normal(0, 25, 84)
    litros[45:] += vazamento
    return litros
```

```python
import numpy as np
from casa import consumo

litros = consumo()
fixo = [dia for dia in range(28, 84) if litros[dia] > 760]
print("fixo:", fixo)
# → fixo: [47, 48, 54, 55, 61, 62, 68, 69, 75, 76, 82, 83]


def adaptativo(serie, folga):
    alarmes = []
    for dia in range(28, len(serie)):
        mesmos_dias = serie[[dia - 7, dia - 14, dia - 21, dia - 28]]
        if serie[dia] > np.median(mesmos_dias) * folga:
            alarmes.append(dia)
    return alarmes


print("adaptativo:", adaptativo(litros, 1.2))
# → adaptativo: [45, 46, 47, 48, 49, 50, 51, 52, 53, 55, 56, 57, 58, 60, 65]
```

O vazamento começou no dia 45. O limite **fixo** precisa deixar passar o domingo, então só percebeu no sábado e no domingo, e nunca em um dia de semana. O **adaptativo** percebeu no mesmo dia.

Mas veja o fim da lista: em três semanas, ele **parou de avisar**. O vazamento virou o novo normal. O cano continua aberto, e o alarme se acostumou.

| | Fixo | Adaptativo |
|---|---|---|
| Explicar | Fácil | Mais difícil |
| Respeita a semana | Não | Sim |
| Problema que fica | Avisa para sempre | **Se acostuma** |
| Bom para | "Nunca pode ser zero" | Volume, vazios, medianas |

Use os dois juntos. E um dia com alarme não deveria entrar na conta do "normal", até alguém dizer que era esperado.

**Experimente:** troque a folga de 1,2 para 1,05, com `consumo(vazamento=0)`. O que acontece?

??? tip "Resposta"
    Sem nenhum vazamento, aparecem alarmes falsos. Rode e conte. O barulho normal já passa de 5%.

## Alarme demais é alarme nenhum

- 🎬 [Why Alert Fatigue is a Major Challenge in Observability](https://www.youtube.com/watch?v=be2OeAE4uI4)
- 📄 [Being On-Call](https://sre.google/workbook/on-call/) (livro de SRE do Google, em inglês)

Quem recebe 30 avisos por dia não lê nenhum. É a **fadiga de alertas**, e ela mata mais projetos de monitoramento do que qualquer bug.

Faça a conta antes de ligar: 15 mil séries, com um alarme falso a cada mil dias em cada uma, dão **15 por dia**. Parecia um detector excelente.

O que ajuda:

- **agrupar**: a carga falhou e 30 colunas ficaram vazias. É **um** aviso, com 30 detalhes;
- **avisar na mudança**: "começou" e "voltou ao normal", e não a mesma coisa todo dia;
- **exigir ação**: se ninguém faria nada diferente, é um gráfico, e não um alerta;
- **permitir o "era esperado"**, e lembrar disso.

## Guardar um modelo

- 🎬 [Gerenciamento de modelos com MLflow](https://www.youtube.com/watch?v=S-jfHOIkltI)
- 📄 [Model persistence](https://scikit-learn.org/stable/model_persistence.html) (scikit-learn, em inglês)

Se o detector aprendeu algo com os dados, daqui a seis meses alguém vai perguntar: "por que ele alarmou naquele dia?". Para responder, guarde junto do modelo:

- versão do código e das bibliotecas;
- de que período eram os dados de treino, e quantas linhas;
- as métricas no dia em que foi criado;
- os parâmetros e a semente.

No caso simples, um JSON com a mediana e a faixa **é** o modelo. Prefira isso sempre que der: dá para ler, comparar e não quebra quando a biblioteca muda.

Para modelos do scikit-learn, o jeito comum é o `joblib`. Cuidado: ele usa o `pickle`, e **abrir um arquivo desses executa código**. Nunca carregue um modelo que veio de quem você não conhece.

É a semente do **MLOps**, que volta com força na semana 169.

## 🧪 Laboratório: `atalaia-metrics-monitor`

Tempo estimado: 3 horas.

1. Gere 60 dias de métricas de uma tabela inventada, com ritmo de semana e 3 defeitos em dias conhecidos.
2. Guarde em DuckDB no formato comprido.
3. Escreva o detector fixo e o adaptativo. Eles recebem a série e devolvem os dias:

    ```python title="tests/test_monitor.py"
    import numpy as np
    import pytest

    from atalaia_metrics_monitor import detectar

    SEMANA = [400, 400, 400, 400, 420, 650, 700]


    @pytest.fixture
    def normal():
        return np.array(SEMANA * 9, dtype=float)[:60] + np.random.default_rng(0).normal(0, 15, 60)


    def test_silencio_quando_esta_tudo_bem(normal):
        assert len(detectar(normal)) <= 2


    def test_acha_queda_e_pico(normal):
        normal[40] *= 0.3
        normal[50] *= 2
        assert {40, 50} <= set(detectar(normal))


    def test_nao_se_acostuma_com_o_problema(normal):
        normal[40:] *= 1.6
        assert 59 in detectar(normal)
    ```

    ??? tip "Pista: o último teste"
        Os dias 45, 52 e 59 são o mesmo dia da semana, todos com problema. A mediana das últimas semanas se acostuma. Guarde quais dias alarmaram e deixe-os fora da próxima referência.

    ??? tip "Pista: e se todos os dias ficarem de fora?"
        Então a mudança era de verdade, e ele alarma para sempre. É de propósito: só uma pessoa pode aceitar o novo normal. Como ela diz isso ao programa?

4. Desenhe a série com os alarmes certos e os falsos em cores **e formas** diferentes.
5. Publique a `v0.1.0`, com o número de alarmes falsos no README.

## 🗼 No `atalaia`: sua vez, até a `v0.2.0`

Trabalhe em `feat/semana-46`.

1. `atalaia monitor` mede, compara e avisa. Dá para reaproveitar a leitura do `run`? Os dois separados leem a tabela duas vezes.
2. O histórico tem versão de formato, como na semana 38.
3. Testes mínimos: primeira execução, sem histórico; duas execuções no mesmo dia; dias faltando; tabela que sumiu; e a medida normal, sem alarme.
4. Simule 60 dias e ajuste até no máximo 2 alarmes falsos. Escreva o resultado em `docs/monitoramento.md`, com o que ele **não** pega.
5. O aviso diz o que mudou, quanto e desde quando, na língua de quem lê.
6. Opcional: explicar a falha com um modelo de linguagem rodando na sua máquina. Mande só as métricas e o nome do teste, **nunca as linhas**. E trate a resposta como um palpite, que pode estar errado.
7. Changelog, release e o GIF do fluxo `profile`, `suggest` e `monitor`.

**Antes de seguir**, responda sem olhar: quando a mediana é melhor do que a média? Como avaliar um detector sem exemplos marcados? Por que alarme falso demais é pior do que parece?
