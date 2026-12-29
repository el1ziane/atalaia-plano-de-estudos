Quem baixa o Atalaia não tem Python, nem `uv`, nem paciência. Esta semana o motor vira uma pasta que simplesmente roda. E você vai descobrir que ela é bem mais pesada do que parecia.

## Uma pasta com tudo dentro

- 🎬 [Convert Python Script to Executable using PyInstaller](https://www.youtube.com/watch?v=YXpa-2gDJI0)
- 📄 [What PyInstaller Does and How It Does It](https://pyinstaller.org/en/stable/operating-mode.html) (PyInstaller, em inglês)

O **PyInstaller** lê o seu programa, segue os `import` e copia o que encontra: o Python, as bibliotecas e o seu código. Não compila nem acelera nada. Ele **empacota**.

```bash
uv add --dev pyinstaller
uv run pyinstaller --onedir --name atalaia-motor motor.py
```

Três coisas que surpreendem:

- **Ele não atravessa sistemas.** Para um pacote de Windows, rode no Windows. A semana 83 faz isso com robôs.
- **Ele só vê os `import` escritos.** Um plugin achado pelo nome, como os da semana 37, passa despercebido. Diga a ele, com `--hidden-import` ou `--collect-entry-point`.
- **Arquivos que não são código** também ficam de fora: modelos de relatório, SQL, ícones. Use `--add-data`, e leia com `importlib.resources`.

## Uma pasta ou um arquivo só

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Using PyInstaller](https://pyinstaller.org/en/stable/usage.html) (PyInstaller, em inglês)

O `--onefile` parece melhor: um executável só, bonito. Medi os dois aqui, no Linux, com DuckDB, Polars e FastAPI:

| | Tamanho | Abrir e responder |
|---|---|---|
| Direto no Python | | 0,5 s |
| **`--onedir`** | 460 MB | **0,6 s** |
| `--onefile` | 154 MB | 2,5 s |

O arquivo único é um zip. A **cada** abertura, ele se desfaz em uma pasta temporária, roda e apaga. São 2 segundos, sempre. O tamanho menor é uma ilusão para nós: o instalador vai comprimir a pasta também.

E há um motivo mais sério. No Linux, o arquivo único são **dois** processos: um que abre o zip, e o filho, que é o seu programa. Matei o primeiro com `kill -9`, e o segundo **continuou vivo**. É o órfão da semana 80, de graça. (O truque da entrada fechada o pega, mas só se você o escreveu.)

Fique com o `onedir`. A pasta viaja no instalador do Tauri, em `bundle.resources`.

**Experimente:** o antivírus de um amigo acusou o seu executável. Você fez algo errado?

??? tip "Resposta"
    Provavelmente, não. Muita coisa ruim é feita com o PyInstaller, e o antivírus desconfia da "casca". O `onefile`, que se desfaz em uma pasta temporária e roda de lá, piora a suspeita. Ajudam: `onedir`, não usar o compressor UPX, assinar e mandar o arquivo para a empresa do antivírus conferir.

## Quem pesa, e por quê

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [When Things Go Wrong](https://pyinstaller.org/en/stable/when-things-go-wrong.html) (PyInstaller, em inglês)

Fiz um programa que só tem `import duckdb`. A pasta deu **458 MB**, quase igual ao outro. Os maiores:

| Item | MB |
|---|---|
| `pyarrow` | 187 |
| `polars` | 167 |
| `duckdb` | 67 |
| O próprio Python | 31 |

O meu programa não usa Polars nem PyArrow. Mas o DuckDB **sabe conversar** com os dois, tem um `import` deles guardado lá dentro, e o PyInstaller segue. Bastou excluir:

```bash
uv run pyinstaller --onedir motor.py \
  --exclude-module pyarrow --exclude-module polars --exclude-module pandas
```

De 458 para **104 MB**.

Cuidado: excluir algo **necessário** não dá erro ao empacotar. Dá erro ao rodar, talvez só naquele botão que ninguém testou. Por isso, os testes têm de rodar **no pacote pronto**, e não só no código.

A lista também faz perguntas boas. O Atalaia precisa mesmo do Polars **e** do PyArrow? O ML, com o scikit-learn, pode ser um complemento que a pessoa baixa se quiser?

## Abrir mais rápido

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [`-X importtime`](https://docs.python.org/pt-br/3/using/cmdline.html#cmdoption-X) (Python, em português)

O tempo de abrir é quase todo de `import`. O Python mostra a conta:

```bash
python -X importtime motor.py 2> tempos.txt
```

Aqui: FastAPI, 140 ms; Polars, 84 ms; DuckDB, 70 ms. Só com o DuckDB, o pacote respondeu em 0,2 s, contra 0,6 s com tudo.

O remédio é **deixar para depois**: ponha o `import` dentro da função que usa. O scikit-learn só carrega quando alguém pedir uma anomalia.

```python
import sys


def media(valores: list[float]) -> float:
    import statistics  # só paga quem chamar

    return statistics.mean(valores)


antes = "statistics" in sys.modules
print(antes, media([1, 2, 6]), "statistics" in sys.modules)
# → False 3 True
```

Isso tem um preço: um pacote que falta só aparece naquela hora. Faça com os pesados, e não com todos.

E o tempo **percebido**? A janela abre em um instante e mostra "Preparando o motor…", enquanto ele acorda. Seis décimos assim ninguém nota. Uma janela que não abre por seis décimos parece travada.

**Experimente:** a primeira abertura depois de ligar o computador é muito mais lenta do que as minhas medidas. Por quê?

??? tip "Resposta"
    O sistema ainda não tem os arquivos na memória, e lê 460 MB do disco. É a medida **fria**, da semana 74. No Windows, o antivírus ainda confere cada arquivo novo. Meça assim também, porque é o que a pessoa sente de manhã.

## 🧪 Laboratório: `lab-pyinstaller-startup`

Tempo estimado: 3 horas.

1. Empacote um programa com DuckDB e Polars. Um script mede o tamanho e o tempo de abrir, dez vezes, e escreve a tabela.
2. Liste os 10 maiores itens. Para cada um: quem o trouxe? Dá para tirar?

    ??? tip "Pista: quem trouxe?"
        O PyInstaller gera um `xref-….html` na pasta `build/`. Procure o módulo ali, em "imported by".

3. Faça **uma** mudança por vez e anote. A tabela de antes e depois é o produto.
4. Escreva um teste de fumaça: abre o pacote, espera a resposta e confere o código de saída. Ele roda depois de cada exclusão.
5. Rode em uma máquina **sem Python**. Um contêiner serve, com uma imagem de Linux pelada. Falhou por causa de uma biblioteca do sistema? Construa em uma versão mais **antiga** do Linux: o que foi feito lá roda nas mais novas, e o contrário não.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-82`, em `engine/packaging/`.

1. Use um arquivo `.spec`, no Git, em vez de uma linha de comando comprida. Comente cada exclusão com o motivo.
2. Os testes prontos e os conectores se registram pelo nome. Prove que **todos** estão no pacote: um teste compara a lista do código com a do executável.
3. Um limite na CI: se a pasta crescer mais de 10%, falha, e alguém decide se vale.
4. O Atalaia vai distribuir código dos outros. Junte as **licenças**: há ferramentas que listam as de todos os pacotes. Alguma pede algo de você?
5. Registre em `docs/empacotamento.md` as medidas, a frio e a quente, com a máquina e as versões.
