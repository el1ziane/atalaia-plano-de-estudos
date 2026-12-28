<!--
Perguntas da revisão espaçada. Cada "###" é o começo do texto de um tópico da
semana no plano (o build confere). P é a pergunta, R é a resposta.
Tópicos sem pergunta aqui usam uma pergunta geral.
-->

## Semana 1

### O que é um programa
P: O que o computador faz com o arquivo de texto que você escreveu em Python?
R: O interpretador do Python lê o arquivo de cima para baixo e executa uma instrução por vez. Sem ele, o arquivo é só texto.

### Terminal
P: Qual comando mostra o que há na pasta atual? E por que `rm` pede atenção?
R: `ls` lista o conteúdo. O `rm` apaga de vez: o arquivo não vai para a lixeira.

### Editor VS Code
P: Por que é melhor abrir a pasta do projeto no VS Code, e não um arquivo solto?
R: Assim o terminal já começa no lugar certo, e o editor enxerga os outros arquivos e o ambiente do projeto.

### Instalar Git e Python
P: Qual comando roda um programa com o Python do projeto, usando o `uv`?
R: `uv run arquivo.py`. Ele usa o ambiente do projeto e cria um, se ainda não existir.

### Conta no GitHub e chave SSH
P: A chave SSH tem duas partes. Qual delas você cadastra no GitHub?
R: A pública, do arquivo que termina em `.pub`. A privada nunca sai do seu computador.

### Caminhos
P: Você está em `/home/ana/projetos/atalaia`. Para onde `cd ../..` leva?
R: Para `/home/ana`. Cada `..` sobe uma pasta.

### Juntar comandos
P: Qual é a diferença entre `>` e `>>`? E o que faz `|`?
R: `>` cria o arquivo ou apaga o que havia nele; `>>` acrescenta no fim. O `|` entrega a saída de um comando para o próximo.

## Semana 2

### Git (
P: O que cada um faz: `git add`, `git commit` e `git push`?
R: `add` escolhe o que entra no próximo registro, `commit` grava o registro no seu computador e `push` envia os registros ao GitHub.

### Markdown
P: Como se escreve um título, um link e um bloco de código em Markdown?
R: Título com `#`, link com `[texto](endereço)` e bloco de código entre duas linhas com três crases.

### Resolução de conflitos
P: O Git parou no meio de um merge com `<<<<<<<` no arquivo. O que você faz?
R: Abre o arquivo, decide o texto final, apaga as três marcas, roda `git add` no arquivo e termina com `git commit`.

### Desfazer com segurança
P: Um commit errado já foi para o GitHub. `git revert` ou `git reset --hard`?
R: `git revert`: ele cria um commit novo que desfaz o anterior. O `reset --hard` apaga trabalho e reescreve um histórico que outras pessoas podem ter.

### Guardar trabalho pela metade
P: Para que servem `git stash` e `git tag`?
R: `stash` guarda mudanças inacabadas para você trocar de branch e voltar depois. `tag` dá um nome fixo a um commit, como `v0.1.0`.

## Semana 3

### Variáveis
P: Depois de `a = 5`, `b = a` e `a = 7`, quanto vale `b`?
R: `5`. A atribuição seguinte fez `a` apontar para outro valor; `b` continuou no antigo.

### Tipos
P: O que acontece em `"2" + 3`? E em `int("2") + 3`?
R: A primeira dá `TypeError`, porque mistura texto e número. A segunda dá `5`.

### `print`
P: `print` mostra um valor na tela. O que ele devolve para o programa?
R: `None`. Mostrar na tela não é o mesmo que entregar o valor para outra conta.

### `input`
P: A pessoa digita 30 em `idade = input()`. Qual é o tipo de `idade`?
R: Texto (`str`). Para fazer conta, converta com `int(idade)`.

### Operadores
P: Quanto é `17 // 5` e `17 % 5`?
R: `3` e `2`: a parte inteira da divisão e o resto.

### `f-strings`
P: Como mostrar `preco = 3.5` com duas casas decimais em uma f-string?
R: `f"{preco:.2f}"`, que dá `3.50`.

### Por que
P: Por que `0.1 + 0.2` não dá exatamente `0.3`? O que usar para dinheiro?
R: O computador guarda decimais em base 2, e `0.1` não cabe exato. Para dinheiro, use `Decimal("0.1")`, com o número entre aspas.

### Lógica de programação
P: Quais são as três partes para pensar antes de escrever o código?
R: Entrada (o que chega), processamento (o que fazer) e saída (o que entregar).

## Semana 4

### `if/elif/else`
P: Em uma cadeia de `if` e `elif`, quantos blocos podem rodar?
R: No máximo um: o primeiro cuja condição for verdadeira. Por isso, a ordem importa.

### `while`
P: O que costuma causar um laço `while` infinito?
R: Nada dentro do laço muda a condição. `Ctrl+C` interrompe o programa.

### `for`
P: Quando usar `for` em vez de `while`?
R: Quando você vai percorrer uma sequência ou já sabe quantas vezes repetir. O `while` serve para repetir até algo acontecer.

### `range`
P: Quais números saem de `range(2, 10, 3)`?
R: `2`, `5` e `8`. O fim não entra.

### `break` e `continue`
P: Qual é a diferença entre `break` e `continue`?
R: `break` sai do laço. `continue` pula para a próxima volta.

### Operadores lógicos
P: Quando `a and b` é verdadeiro? E `a or b`?
R: O `and` exige os dois verdadeiros. O `or` aceita pelo menos um.

### Sortear números
P: `random.randint(1, 6)` pode devolver 6? E como repetir o mesmo sorteio?
R: Pode, porque os dois extremos entram. `random.seed(42)` antes do sorteio faz a sequência se repetir.

## Semana 5

### Funções
P: Cite dois motivos para transformar um trecho em função.
R: Não repetir código e poder testar o pedaço sozinho. Um bom nome também explica o que ele faz.

### Parâmetros
P: Em `def f(preco, desconto=0)`, o que muda por causa do `=0`?
R: O desconto vira opcional: `f(100)` funciona e usa `0`.

### Retorno
P: O que devolve uma função sem `return`?
R: `None`.

### Escopo
P: Uma variável criada dentro da função existe fora dela?
R: Não. Ela é local e some quando a função termina. Devolva o valor com `return`.

### Docstrings
P: Onde fica a docstring e como lê-la pelo Python?
R: É o texto entre três aspas logo abaixo do `def`. `help(funcao)` mostra.

### Métodos de texto
P: `nome.strip()` sozinho em uma linha muda a variável `nome`?
R: Não. Texto nunca muda: o método devolve um novo. Escreva `nome = nome.strip()`.

### Conferir uma função
P: O que `assert soma(2, 2) == 4` faz quando a conta está certa? E errada?
R: Certa, nada acontece. Errada, o programa para com `AssertionError`.

## Semana 6

### Listas
P: Qual é a diferença entre `lista.append(3)` e `lista[3]`?
R: `append(3)` põe o valor 3 no fim. `lista[3]` lê o quarto item, porque a contagem começa em zero.

### Tuplas
P: O que uma tupla tem de diferente de uma lista?
R: Ela não muda depois de criada. Se os itens também forem imutáveis, pode ser chave de dicionário.

### Dicionários
P: Como ler uma chave que talvez não exista, sem erro?
R: `d.get("chave")` devolve `None`; `d.get("chave", 0)` devolve `0`. Já `d["chave"]` dá `KeyError`.

### Conjuntos
P: Duas utilidades de um conjunto (`set`)?
R: Tirar repetidos e responder rápido se um valor está lá, com `in`.

### Compreensões
P: Escreva os quadrados dos números pares de `numeros` em uma linha.
R: `[n ** 2 for n in numeros if n % 2 == 0]`.

### Quando a cópia não é cópia
P: Depois de `b = a` com listas, o que `b.append(1)` faz com `a`?
R: Muda também, porque é a mesma lista com dois nomes. `a.copy()` cria outra.

### Ordenar com `sorted`
P: Como achar os 3 itens mais comuns de uma lista?
R: `Counter(lista).most_common(3)`, importando `Counter` de `collections`.

## Semana 7

### Arquivos
P: Por que abrir arquivos com `with`?
R: Ele fecha o arquivo no fim do bloco, mesmo se der erro no meio.

### `pathlib`
P: Como juntar a pasta `dados` com `vendas.csv` usando `pathlib`?
R: `Path("dados") / "vendas.csv"`. Funciona no Windows, no Linux e no macOS.

### JSON
P: Qual é a diferença entre `json.load` e `json.loads`?
R: `load` lê de um arquivo aberto; `loads` lê de um texto (o `s` vem de *string*).

### Módulo `csv`
P: Por que usar `csv.reader` em vez de `linha.split(",")`?
R: Um valor pode ter vírgula ou quebra de linha entre aspas. O módulo entende isso; o `split` quebra errado.

### Codificação de texto
P: Apareceu `JoÃ£o` no lugar de `João`. O que aconteceu?
R: O arquivo está em UTF-8, mas foi lido como Latin-1. Abra com `encoding="utf-8"`.

### CSV à brasileira
P: O que muda na leitura de um CSV exportado em padrão brasileiro?
R: O separador costuma ser `;` (`delimiter=";"`) e o decimal usa vírgula, que precisa virar ponto antes do `float`.

### Datas com `datetime`
P: Por que o formato ISO `2026-12-22` é bom para nomes de arquivo?
R: Em ordem alfabética, ele já fica em ordem de data. E não há dúvida entre dia e mês.

### Receber o nome do arquivo
P: Em `python ler.py vendas.csv`, o que há em `sys.argv`?
R: `["ler.py", "vendas.csv"]`. O primeiro item é o nome do programa.

## Semana 8

### Exceções
P: Por que evitar `except:` sem dizer o tipo do erro?
R: Ele esconde qualquer problema, até um nome digitado errado. Capture só o erro que você sabe tratar.

### Depuração
P: O que é um ponto de parada (*breakpoint*)?
R: Uma linha em que o programa pausa, para você ver o valor das variáveis e seguir passo a passo.

### `logging`
P: Dois motivos para usar `logging` em vez de `print`?
R: Dá para escolher o nível (`INFO`, `ERROR`) sem apagar linhas, e para mandar a saída a um arquivo com data e hora.

### Expressões regulares
P: O que `\d{4}-\d{2}-\d{2}` encontra?
R: Quatro dígitos, hífen, dois dígitos, hífen e dois dígitos, como `2026-12-22`. Não confere se a data existe.

### Ler um *traceback*
P: Por onde começar a ler um traceback?
R: Pela última linha, que diz o tipo do erro e a mensagem. Depois suba até a primeira linha que é do seu código.

## Semana 9

### Módulos
P: Para que serve `if __name__ == "__main__":`?
R: Para rodar aquele trecho só quando o arquivo é executado direto, e não quando é importado.

### Pacotes
P: Qual é a diferença entre módulo e pacote?
R: Módulo é um arquivo `.py`. Pacote é uma pasta com módulos.

### Ambientes virtuais
P: Que problema o ambiente virtual resolve?
R: Cada projeto tem suas próprias versões de bibliotecas, sem um atrapalhar o outro.

### `uv`/`pip`
P: Qual é o papel de `pyproject.toml` e de `uv.lock`?
R: O primeiro diz o que o projeto pede. O segundo guarda as versões exatas instaladas, para repetir em outro computador.

### Consumir API
P: Quais dois cuidados não podem faltar em `requests.get(url)`?
R: `timeout=10`, para não esperar para sempre, e `raise_for_status()`, para não tratar uma página de erro como dado.

### HTTP básico
P: O que dizem os códigos 404, 429 e 500?
R: 404: não encontrado. 429: pedidos demais, espere. 500: o problema está no servidor.

### Guardar chaves
P: Uma chave de API foi parar em um commit público. O que fazer primeiro?
R: Cancelar a chave no serviço e gerar outra. Apagar o arquivo não basta, porque ela continua no histórico.

## Semana 10

### Revisão geral da trilha
P: Sem olhar, descreva o caminho de um CSV até virar uma lista de dicionários.
R: Abrir com `with` e a codificação certa, ler com `csv.DictReader`, converter os tipos e tratar as linhas com problema.

### Como estruturar um projeto pequeno
P: O que não pode faltar em um projeto pequeno publicado?
R: README com exemplo de uso, código em `src/`, testes em `tests/`, licença e `.gitignore`.

### Mensagens de erro úteis
P: O que uma boa mensagem de erro diz?
R: O que aconteceu, onde (arquivo, linha ou coluna) e o que a pessoa pode fazer.

### Interface de linha de comando
P: O que o `argparse` faz que `sys.argv` não faz?
R: Confere os argumentos, converte os tipos e gera a ajuda do `--help`.
