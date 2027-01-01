<!--
Cartões curtos, além das perguntas de aulas/revisao.md. Os dois viram o baralho
da semana na página de Flashcards. Um cartão por linha: "- pergunta :: resposta".
-->

## Semana 1
- Qual comando mostra em que pasta você está? :: `pwd`
- Qual comando entra na pasta `projetos`? :: `cd projetos`
- Qual comando sobe uma pasta? :: `cd ..`
- Qual comando cria uma pasta chamada `dados`? :: `mkdir dados`
- Qual comando mostra o texto de um arquivo na tela? :: `cat arquivo.txt`
- Qual comando procura a palavra `erro` dentro de `log.txt`? :: `grep erro log.txt`
- O que `.` e `..` querem dizer em um caminho? :: `.` é a pasta atual. `..` é a pasta de cima.
- Qual é a diferença entre caminho absoluto e relativo? :: O absoluto começa na raiz do computador, como `/home/ana`. O relativo começa na pasta em que você está.

## Semana 2
- Qual comando transforma a pasta atual em um repositório? :: `git init`
- Qual comando mostra o que mudou e o que vai entrar no commit? :: `git status`
- Qual comando cria um branch `teste` e já entra nele? :: `git switch -c teste`
- Para que serve o `.gitignore`? :: Lista os arquivos que o Git deve ignorar, como senhas e pastas geradas.
- O que é um branch? :: Uma linha separada de trabalho. Você experimenta nela sem mexer na principal.
- O que é um pull request? :: Um pedido para juntar o seu branch a outro, com espaço para revisão e testes.
- Qual comando descarta a mudança não salva em `app.py`? :: `git restore app.py`. Cuidado: a mudança se perde.
- Qual é a diferença entre `git fetch` e `git pull`? :: `fetch` só baixa as novidades. `pull` baixa e junta ao seu branch.

## Semana 3
- Qual é o tipo de `3.0`? :: `float`
- Qual é o tipo de `"10"`? :: `str`, porque está entre aspas.
- Qual é a diferença entre `=` e `==`? :: `=` guarda um valor. `==` pergunta se dois valores são iguais.
- Quanto é `2 ** 3`? :: `8`. Dois asteriscos fazem potência.
- Quanto é `7 / 2` em Python? :: `3.5`. A barra simples sempre dá `float`.
- Quanto é `"ab" * 3`? :: `"ababab"`
- O que `round(3.14159, 2)` devolve? :: `3.14`
- Como ver o tipo de uma variável `x`? :: `type(x)`

## Semana 4
- O que marca o bloco de dentro de um `if` em Python? :: Os dois-pontos no fim da linha e o recuo, de 4 espaços.
- Quantas vezes roda `for i in range(5)`? :: 5 vezes, com `i` de 0 a 4.
- Quanto é `not True`? :: `False`
- Um texto vazio (`""`) conta como verdadeiro ou falso em um `if`? :: Falso. O zero, a lista vazia e `None` também.
- Como escrever "x entre 1 e 10" em uma condição? :: `1 <= x <= 10`
- Como percorrer uma lista com a posição e o valor? :: `for i, valor in enumerate(lista):`
- Qual é a diferença entre `elif` e um segundo `if`? :: O `elif` só é testado se os de cima falharam. Um segundo `if` é testado sempre.

## Semana 5
- Qual é a diferença entre parâmetro e argumento? :: Parâmetro é o nome na definição da função. Argumento é o valor que você passa ao chamar.
- Qual é a diferença entre `return` e `print`? :: `return` entrega o valor ao programa. `print` só mostra na tela.
- Quanto é `"atalaia"[0]`? :: `"a"`
- Quanto é `"atalaia"[:3]`? :: `"ata"`. O fim da fatia não entra.
- Quanto é `"atalaia"[-1]`? :: `"a"`. O índice `-1` pega o último.
- O que `"a;b;c".split(";")` devolve? :: `["a", "b", "c"]`
- O que `"-".join(["a", "b"])` devolve? :: `"a-b"`
- Como devolver dois valores de uma função? :: `return a, b`. Quem chama recebe uma tupla.

## Semana 6
- Como escolher entre lista, tupla, dicionário e conjunto? :: Lista: sequência que muda. Tupla: sequência fixa. Dicionário: busca por chave. Conjunto: sem repetição.
- Quanto é `len({1, 1, 2})`? :: `2`. O conjunto guarda cada valor uma vez.
- Como percorrer chave e valor de um dicionário `d`? :: `for chave, valor in d.items():`
- Como saber se a chave `"nome"` existe no dicionário `d`? :: `"nome" in d`
- Qual é a diferença entre `sorted(lista)` e `lista.sort()`? :: `sorted` devolve uma lista nova. `sort` muda a própria lista e devolve `None`.
- Como ordenar do maior para o menor? :: `sorted(lista, reverse=True)`
- Quanto é `{1, 2} & {2, 3}`? :: `{2}`, o que existe nos dois.
- Como tirar e receber o último item de uma lista? :: `lista.pop()`

## Semana 7
- O que o modo `"w"` faz com um arquivo que já existe? :: Apaga o conteúdo antes de escrever. Para acrescentar, use `"a"`.
- Como ler um arquivo de texto inteiro com `pathlib`? :: `Path("a.txt").read_text(encoding="utf-8")`
- O que `csv.DictReader` entrega em cada linha? :: Um dicionário, com os nomes das colunas como chaves.
- De que tipo são os valores lidos pelo módulo `csv`? :: Texto. Converta os números e as datas.
- Qual função transforma um dicionário em texto JSON? :: `json.dumps(dados)`
- Como escrever acentos legíveis no JSON? :: `json.dumps(dados, ensure_ascii=False)`
- Como transformar `"2026-12-22"` em data? :: `date.fromisoformat("2026-12-22")`, com `date` importado de `datetime`.

## Semana 8
- Para que serve o `finally`? :: Para rodar um trecho com ou sem erro, como fechar uma conexão.
- Qual erro aparece ao fazer `int("abc")`? :: `ValueError`
- Qual erro aparece ao ler uma chave que não existe no dicionário? :: `KeyError`
- Qual erro aparece ao ler a posição 10 de uma lista com 3 itens? :: `IndexError`
- Como avisar de um erro na sua própria função? :: `raise ValueError("idade não pode ser negativa")`
- Coloque em ordem de gravidade: ERROR, DEBUG, WARNING, INFO. :: `DEBUG`, `INFO`, `WARNING`, `ERROR`.
- Em uma expressão regular, o que fazem `+` e `*`? :: `+` pede uma ou mais repetições. `*` aceita zero ou mais.

## Semana 9
- Qual comando do `uv` instala a biblioteca `requests` no projeto? :: `uv add requests`
- Qual é a diferença entre `GET` e `POST`? :: `GET` pede dados. `POST` envia dados.
- O que quer dizer o código HTTP 200? :: Deu certo.
- Como ler a resposta JSON de uma API com `requests`? :: `resposta.json()`
- Como ler a variável de ambiente `API_KEY` em Python? :: `os.environ["API_KEY"]`
- Por que o arquivo `.env` vai no `.gitignore`? :: Porque ele guarda senhas e chaves, que não podem ir para o repositório.
- A pasta `.venv` vai para o Git? :: Não. Ela é grande e pode ser recriada com `uv sync`.

## Semana 10
- Para que serve o README? :: Diz o que o projeto faz, como instalar e como usar.
- O que é um *checkpoint* neste plano? :: O fim de uma trilha: um projeto que junta o que você estudou.
- Que código de saída um programa devolve quando dá tudo certo? :: `0`. Qualquer outro número indica problema.
- Em versões como `v1.4.2`, o que cada número diz? :: 1: mudança que quebra o uso antigo. 4: novidade compatível. 2: correção.
- Para que serve uma licença no repositório? :: Diz o que outras pessoas podem fazer com o seu código.

## Semana 191
- O que é um workspace do Databricks? :: O site onde ficam os notebooks, as tabelas e os jobs.
- O que é um volume no Unity Catalog? :: Uma pasta com dono e permissão, para arquivos soltos como CSV.
- Qual é o caminho do volume `entrada`, no esquema `feira` do catálogo `workspace`? :: `/Volumes/workspace/feira/entrada/`
- O que `try_cast('abc' AS INT)` devolve? :: `NULL`, sem derrubar a consulta.
- Qual comando mostra as versões de uma tabela Delta? :: `DESCRIBE HISTORY tabela`
- Qual comando volta a tabela `vendas` para a versão 2? :: `RESTORE TABLE vendas TO VERSION AS OF 2`
- O que `CLUSTER BY (dia)` faz em uma tabela Delta? :: Guarda perto as linhas do mesmo dia, para a consulta ler menos.
- Que dados podem ir para a Free Edition? :: Só dados inventados. Nunca os da empresa.

## Semana 192
- Qual é o nome antigo dos pipelines do Lakeflow? :: Delta Live Tables, ou DLT.
- O que é uma materialized view? :: O resultado de uma consulta, guardado pronto.
- O que `@dp.expect_or_drop` faz? :: Descarta a linha que falha na regra e conta quantas foram.
- O que `@dp.expect_or_fail` faz? :: Para a atualização e desfaz a gravação.
- Em SQL, quanto é `NULL > 0`? :: `NULL`. Não é verdadeiro nem falso.
- Qual comando confere o bundle antes de publicar? :: `databricks bundle validate`
- Qual comando publica o bundle em produção? :: `databricks bundle deploy -t prod`
- O que quer dizer a sigla DAB? :: Databricks Asset Bundle: o projeto descrito em YAML. O nome novo é Declarative Automation Bundle.

## Semana 193
- O que é um agente de IA? :: Um modelo que escolhe qual ferramenta usar, passo a passo, até ter a resposta.
- O que a sigla MCP quer dizer? :: *Model Context Protocol*: o padrão que liga programas de IA a ferramentas e dados.
- Quais são as três coisas que um servidor MCP pode oferecer? :: Ferramentas, recursos e prompts.
- Qual é a diferença entre stdio e HTTP no MCP? :: No stdio, o servidor roda no mesmo computador, aberto pelo host. No HTTP, ele fica na rede.
- Por que não usar `print` em um servidor MCP por stdio? :: A saída do programa é o canal da conversa, e o texto quebra o protocolo.
- Para que serve o limite de passos de um agente? :: Para ele não ficar pedindo ferramentas para sempre.
- Qual decorador transforma uma função em ferramenta no SDK de Python? :: `@mcp.tool()`
- Quais três coisas, juntas, tornam um agente perigoso? :: Ler dados privados, ler texto de estranhos e poder mandar algo para fora.
- O aviso `read_only_hint` do servidor garante que a ferramenta só lê? :: Não. É uma declaração do servidor, e pode ser falsa.
