Hoje nasce o Atalaia. E muda o jeito do curso: até aqui, os laboratórios traziam uma solução para você conferir. A partir de agora, no repositório `atalaia`, **o projeto é seu**. As aulas ensinam a ideia com um exemplo de outro assunto, dão os testes que o seu código precisa passar e pistas para quando travar. O motor quem escreve é você.

Os mini-projetos, que são menores, continuam com mais ajuda.

## ADR: guardar o porquê

- 🎬 [O que são ADRs (Architecture Decision Records)?](https://www.youtube.com/watch?v=5AjYSJrCnS0)
- 🎬 [Documentando decisões técnicas com ADRs](https://www.youtube.com/watch?v=8XO_6R9o5jo)
- 📄 [Architecture Decision Record](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html) (Martin Fowler, em inglês) e [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) (Michael Nygard, em inglês, o texto que criou o formato)

O código mostra **o que** foi feito. Ele não conta o que você descartou, nem por quê. Daqui a dois anos alguém pergunta "por que não usaram pandas?", e a resposta honesta seria "não lembro".

Um **ADR** (registro de decisão de arquitetura) é uma página curta que responde isso. As partes:

| Parte | Pergunta que responde |
|---|---|
| Status | Está em discussão, aceita ou foi substituída? |
| Contexto | Qual era o problema? O que limitava a escolha? |
| Decisão | O que escolhemos? |
| Alternativas | O que ficou de fora, e por quê? |
| Consequências | O que ganhamos **e o que ficou pior**? |

Duas regras fazem o ADR funcionar:

1. **Um ADR aceito não se reescreve.** Mudou de ideia? Crie um novo, que substitui o antigo, e ligue um ao outro. Assim a história continua lá.
2. **Toda decisão tem um lado ruim.** Se você não achou nenhum, ainda não pensou o bastante.

Compare estes dois contextos para a mesma decisão:

> ❌ "Vamos usar DuckDB porque é moderno e rápido."

> ✅ "Os dados têm dezenas de milhões de linhas e precisam ser lidos em um computador comum, sem instalar um servidor."

O segundo ainda vale se o DuckDB deixar de existir. O primeiro já nasceu como opinião.

**Experimente:** escreva, em cinco linhas, o ADR de uma decisão sua fora da programação: o celular que você comprou, a rota que faz todo dia.

??? tip "Como saber se ficou bom"
    Mostre para alguém e pergunte: "o que me faria mudar de ideia?". Se a pessoa souber responder só com o texto, o contexto está claro.

## Monorepo: tudo no mesmo repositório

- 🎬 [Monorepo: por que essa estratégia funciona em grandes empresas?](https://www.youtube.com/watch?v=BbNIuUy_F0w)
- 🎬 [Monorepo vs Multirepo](https://www.youtube.com/watch?v=nAcFjYXnJVE)
- 📄 [Monorepo explained](https://monorepo.tools/) e [Workspaces no uv](https://docs.astral.sh/uv/concepts/projects/workspaces) (em inglês)

Um **monorepo** guarda vários projetos em um repositório só, **com fronteiras claras entre eles**. No Atalaia: o motor em Python (`engine/`), a tela em TypeScript (`app/`) e a documentação (`docs/`).

Não confunda com *monólito*. Monólito é um programa só, com tudo misturado. No monorepo, cada pasta tem as suas dependências e os seus testes, e poderia sair dali para um repositório próprio.

| | Um repositório | Vários repositórios |
|---|---|---|
| Mudar motor e tela juntos | Um pull request | Dois, na ordem certa |
| Achar as coisas | Um lugar | Depende de saber onde procurar |
| Testes automáticos | Precisam olhar **só a pasta que mudou** | Separados desde o começo |
| Histórico | Misturado | Separado |

Para uma pessoa só, começando, o monorepo ganha. O preço aparece na integração contínua: sem cuidado, mudar uma vírgula na documentação roda todos os testes do motor. O GitHub Actions resolve com um filtro por pasta:

```yaml title=".github/workflows/engine.yml"
on:
  pull_request:
    paths:
      - "engine/**"
      - ".github/workflows/engine.yml"
```

**Pegadinha:** o Git não guarda pasta vazia. Por isso o Apêndice A cria um arquivo `.gitkeep` em cada uma. O nome é só um costume; o Git não o trata de modo especial.

## Modelo de domínio: combinar as palavras

- 🎬 [DDD: o que é e como utilizar o Domain-Driven Design](https://www.youtube.com/watch?v=Lw3bDBVjZMo)
- 📄 [Apêndice A do plano](https://el1ziane.github.io/atalaia-plano-de-estudos/apoio/semana-31/), seção A.4 (o modelo completo do Atalaia)

**Domínio** é o assunto do programa. O **modelo de domínio** é a lista das coisas que existem nesse assunto, o que cada palavra quer dizer e como elas se ligam. Ele é feito antes do código, e o código depois usa **as mesmas palavras**.

Veja com uma oficina mecânica:

- **Cliente** tem um ou mais **carros**.
- **Revisão-padrão** é o modelo: "troca de óleo a cada 10 mil km".
- **Revisão** é a revisão-padrão aplicada a **um** carro.
- **Visita** é o carro na oficina em um dia. Ela gera um **laudo** por revisão feita.

A parte fácil de errar é misturar o modelo com o uso. "Troca de óleo" (a regra) é diferente de "troca de óleo do carro da Rita" (a regra aplicada), que é diferente de "o que aconteceu na terça" (o resultado). São três coisas, com três vidas diferentes. A regra muda pouco; o resultado nasce todo dia e nunca muda.

Agora olhe para o Atalaia e encontre os três pares: **modelo de teste**, **teste** e **resultado**.

```python
from dataclasses import dataclass
from enum import StrEnum


class Situacao(StrEnum):
    OK = "ok"
    ATENCAO = "atenção"


@dataclass(frozen=True)
class Laudo:
    revisao: str
    situacao: Situacao


laudo = Laudo("troca de óleo", Situacao.OK)
print(laudo.situacao)
# → ok

try:
    laudo.situacao = Situacao.ATENCAO
except AttributeError as erro:
    print(type(erro).__name__)
# → FrozenInstanceError
```

O `frozen=True` impede mudar o laudo depois de pronto. É o modelo de domínio virando código: "um resultado não se edita". O `StrEnum` faz o mesmo pelas palavras: só existem as situações que você combinou.

**Experimente:** uma revisão pode estar "ok", "atenção" ou "reprovada". E se a oficina **não conseguiu olhar**, porque o capô não abriu?

??? tip "Resposta"
    É uma quarta situação. "Não consegui conferir" não é o mesmo que "conferi e está ruim". No Atalaia também: um teste que achou erro nos dados (**falhou**) é diferente de um teste que nem rodou, porque a tabela não existe (**erro**). Juntar os dois faz a pessoa procurar o problema no lugar errado. O modelo do Apêndice A não tem essa quarta situação. Vale um ADR seu.

## 🧪 Laboratório: `atalaia-adr-cli`

Tempo estimado: 3 horas. É a ferramenta que você vai usar no `atalaia`.

1. Crie com `uv init --package --name atalaia-adr-cli`, `uv add typer` e `uv add --dev pytest`.
2. Copie os testes. Eles são o contrato:

    ```python title="tests/test_adr.py"
    from atalaia_adr_cli.adr import criar, listar


    def test_primeiro_adr_recebe_o_numero_1(tmp_path):
        arquivo = criar(tmp_path, "Motor de dados: DuckDB")
        assert arquivo.name == "0001-motor-de-dados-duckdb.md"
        assert "Contexto" in arquivo.read_text(encoding="utf-8")


    def test_numero_segue_o_maior_e_nao_a_contagem(tmp_path):
        (tmp_path / "0007-antigo.md").write_text("# 0007: Antigo\n", encoding="utf-8")
        assert criar(tmp_path, "Órgão e função").name == "0008-orgao-e-funcao.md"


    def test_listar_em_ordem_e_ignorar_outros_arquivos(tmp_path):
        criar(tmp_path, "Primeiro")
        criar(tmp_path, "Segundo")
        (tmp_path / "README.md").write_text("oi", encoding="utf-8")
        assert [a.name for a in listar(tmp_path)] == ["0001-primeiro.md", "0002-segundo.md"]
    ```

3. Escreva `criar` e `listar`. Depois a CLI, com `adr new "título"` e `adr list`.

    ??? tip "Pista: tirar os acentos"
        O módulo `unicodedata` separa a letra do acento. Depois é só jogar fora o que não é ASCII:

        ```python
        import re
        import unicodedata


        def apelido(titulo: str) -> str:
            sem_acento = unicodedata.normalize("NFKD", titulo).encode("ascii", "ignore").decode()
            return re.sub(r"[^a-z0-9]+", "-", sem_acento.lower()).strip("-")


        print(apelido("Órgão e função: v2!"))
        # → orgao-e-funcao-v2
        ```

    ??? tip "Pista: por que não contar os arquivos?"
        Se alguém apagar o 0003 e você contar, dois ADRs acabam com o mesmo número. Procure o maior número e some 1.

4. O que acontece com o título `"!!!"`? Decida, escreva o teste e só depois o código.
5. Crie 3 ADRs de exemplo e publique a `v0.1.0`.

## 🗼 No `atalaia`: sua vez

O roteiro completo, com comandos, está no [Apêndice A](../apoio/semana-31.md). Faça nesta ordem:

1. **Confira o nome** no GitHub, no PyPI, no npm, em domínios e no INPI. Antes de publicar, porque depois custa caro mudar.
2. Crie a estrutura de pastas.
3. Escreva os 6 ADRs **com as suas palavras**. O apêndice traz um modelo de cada um. Leia, feche e escreva. Se copiar, você não vai conseguir defender a decisão em uma entrevista.
4. Desenhe o modelo de domínio e responda: qual a diferença entre teste, modelo de teste e resultado?
5. README, licença, CONTRIBUTING e código de conduta. Abra as primeiras issues.

**Você sabe que terminou quando** uma pessoa de fora da área lê as 3 frases da visão e explica de volta, com as palavras dela, para que serve o Atalaia.

**Regra que vale para sempre:** nada de código nem de dados do trabalho. Os exemplos do Atalaia usam dados inventados por um script.
