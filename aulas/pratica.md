Exercícios que a própria página corrige. Formato de cada um:

- `### Título` e o enunciado;
- um bloco `python` ou `sql` com o começo do código;
- Python: um bloco `python testes`, com `confere(nome, lambda: valor, esperado)` ou `mostra(nome, [entradas], "trecho da saída")`;
- SQL: um bloco `sql solucao` (ou `sql solucao ordem`, quando a ordem das linhas conta). Se o exercício muda tabelas, um bloco `sql conferir`, com um comentário antes de cada comando;
- um bloco `python solucao`, no caso do Python.

Mudar o título de um exercício apaga a marca de resolvido. Confira tudo com `python .github/scripts/conferir_pratica.py`.

## Semana 3

### Quanto sobra do dinheiro

Ana tem R$ 50,00 e comprou 3 cadernos de R$ 12,50. Guarde na variável `troco` quanto sobrou. Faça a conta com as variáveis, sem escrever o resultado direto.

```python
dinheiro = 50
preco = 12.5
quantidade = 3

troco = 0
print(troco)
```

```python testes
confere("troco é o que sobrou da compra", lambda: float(troco), 12.5)
confere("a conta usa as variáveis", lambda: "preco" in codigo.split("troco =")[1] and "quantidade" in codigo.split("troco =")[1], True)
```

```python solucao
dinheiro = 50
preco = 12.5
quantidade = 3

troco = dinheiro - preco * quantidade
print(troco)
```

### Conversor de quilômetros para milhas

Pergunte a distância em quilômetros com `input` e mostre o valor em milhas, com **duas casas decimais**. Uma milha tem 1,609 km. Para 10 km, o programa mostra `6.22`.

Para testar com **Rodar**, escreva um número no campo de entradas.

```python
texto = input("Quilômetros: ")
# converta o texto em número, faça a conta e mostre com print
```

```python testes
mostra("10 km viram 6.22", [10], "6.22")
mostra("42.2 km viram 26.23", ["42.2"], "26.23")
```

```python solucao
texto = input("Quilômetros: ")
km = float(texto)
print(f"{km / 1.609:.2f} milhas")
```

### Média de três notas

Leia três notas, uma por `input`, e mostre a média com **uma casa decimal**. Para 7, 8 e 10, aparece `8.3`.

```python
nota1 = float(input("Nota 1: "))
```

```python testes
mostra("7, 8 e 10 dão 8.3", [7, 8, 10], "8.3")
mostra("5.5, 6 e 9 dão 6.8", ["5.5", 6, 9], "6.8")
```

```python solucao
nota1 = float(input("Nota 1: "))
nota2 = float(input("Nota 2: "))
nota3 = float(input("Nota 3: "))
media = (nota1 + nota2 + nota3) / 3
print(f"Média: {media:.1f}")
```

### Conserte o erro de tipo

Este programa quebra. Rode, leia a mensagem de erro e conserte para mostrar `Ana faz 31 anos no ano que vem`.

```python
nome = "Ana"
idade = input("Idade: ")
print(nome + " faz " + idade + 1 + " anos no ano que vem")
```

```python testes
mostra("com 30, mostra 31", [30], "Ana faz 31 anos no ano que vem")
mostra("com 9, mostra 10", [9], "Ana faz 10 anos no ano que vem")
```

```python solucao
nome = "Ana"
idade = int(input("Idade: "))
print(f"{nome} faz {idade + 1} anos no ano que vem")
```

## Semana 4

### Classificar a temperatura

Leia uma temperatura e mostre `frio` abaixo de 18, `agradável` de 18 até 27 e `quente` acima de 27. Cuidado com os números das pontas.

```python
temperatura = float(input("Temperatura: "))
```

```python testes
mostra("10 é frio", [10], "frio")
mostra("18 é agradável", [18], "agradável")
mostra("27 é agradável", [27], "agradável")
mostra("35 é quente", [35], "quente")
```

```python solucao
temperatura = float(input("Temperatura: "))
if temperatura < 18:
    print("frio")
elif temperatura <= 27:
    print("agradável")
else:
    print("quente")
```

### Tabuada de qualquer número

Leia um número inteiro e mostre a tabuada dele de 1 a 10, uma linha por conta, neste formato: `7 x 3 = 21`.

```python
numero = int(input("Número: "))
```

```python testes
mostra("a do 7 começa em 7 x 1 = 7", [7], "7 x 1 = 7")
mostra("a do 7 termina em 7 x 10 = 70", [7], "7 x 10 = 70")
mostra("a do 9 passa por 9 x 6 = 54", [9], "9 x 6 = 54")
```

```python solucao
numero = int(input("Número: "))
for n in range(1, 11):
    print(f"{numero} x {n} = {numero * n}")
```

### Contar os pares

Guarde em `pares` quantos números pares existem de 1 a 100, contando com um `for`.

```python
pares = 0
# percorra os números de 1 a 100
print(pares)
```

```python testes
confere("são 50 pares", lambda: pares, 50)
confere("usa um for", lambda: "for " in codigo, True)
```

```python solucao
pares = 0
for n in range(1, 101):
    if n % 2 == 0:
        pares += 1
print(pares)
```

### Insistir até vir um número

Pergunte um número inteiro até a pessoa digitar um válido. Para cada tentativa errada, mostre `Tente de novo`. No fim, mostre o **dobro** do número.

```python
texto = input("Número inteiro: ")
```

```python testes
mostra("aceita 21 de primeira", [21], "42")
mostra("insiste depois de abc", ["abc", 5], "Tente de novo", "10")
mostra("insiste duas vezes", ["oi", "", 8], "Tente de novo", "16")
```

```python solucao
texto = input("Número inteiro: ")
while not texto.isdigit():
    print("Tente de novo")
    texto = input("Número inteiro: ")
print(int(texto) * 2)
```

## Semana 5

### Uma função que devolve

Escreva `area(largura, altura)`, que **devolve** a área de um retângulo. Mostrar com `print` não é devolver: use `return`.

```python
def area(largura, altura):
    print(largura * altura)
```

```python testes
confere("area(3, 4) devolve 12", lambda: area(3, 4), 12)
confere("area(10, 10) devolve 100", lambda: area(10, 10), 100)
```

```python solucao
def area(largura, altura):
    return largura * altura
```

### Remover espaços extras

Escreva `remover_espacos_extras(texto)`: sem espaços nas pontas e com um só entre as palavras.

```python
def remover_espacos_extras(texto):
    return texto
```

```python testes
confere("limpa pontas e meio", lambda: remover_espacos_extras("  Ana   Paula "), "Ana Paula")
confere("não mexe no que está certo", lambda: remover_espacos_extras("oi"), "oi")
confere("aguenta um texto vazio", lambda: remover_espacos_extras(""), "")
```

```python solucao
def remover_espacos_extras(texto):
    return " ".join(texto.split())
```

### Formatar telefone

Escreva `formatar_telefone(numeros)`. Ela recebe só algarismos: 11 (celular) ou 10 (fixo). Devolve `(11) 98765-4321` ou `(11) 3265-4321`.

O começo e o fim têm sempre o mesmo tamanho; é o meio que muda. Pense em fatias que contam a partir do fim.

```python
def formatar_telefone(numeros):
    return numeros
```

```python testes
confere("celular", lambda: formatar_telefone("11987654321"), "(11) 98765-4321")
confere("fixo", lambda: formatar_telefone("1132654321"), "(11) 3265-4321")
confere("outro DDD", lambda: formatar_telefone("81912345678"), "(81) 91234-5678")
```

```python solucao
def formatar_telefone(numeros):
    return f"({numeros[:2]}) {numeros[2:-4]}-{numeros[-4:]}"
```

### O primeiro dígito do CPF

Os dois últimos números do CPF são calculados a partir dos outros. Escreva `primeiro_digito(base)`, que recebe os 9 primeiros algarismos como texto:

1. Multiplique o primeiro por 10, o segundo por 9, e assim até o nono, por 2. Some tudo.
2. Pegue o resto da divisão da soma por 11.
3. Se o resto for menor que 2, o dígito é `0`. Senão, é 11 menos o resto.

```python
def primeiro_digito(base):
    return 0
```

```python testes
confere("111444777 dá 3", lambda: primeiro_digito("111444777"), 3)
confere("123456789 dá 0", lambda: primeiro_digito("123456789"), 0)
confere("987654321 dá 0", lambda: primeiro_digito("987654321"), 0)
confere("529982247 dá 2", lambda: primeiro_digito("529982247"), 2)
```

```python solucao
def primeiro_digito(base):
    soma = 0
    peso = 10
    for algarismo in base:
        soma += int(algarismo) * peso
        peso -= 1
    resto = soma % 11
    return 0 if resto < 2 else 11 - resto
```

## Semana 6

### Somar só os preços altos

Com uma compreensão de lista, guarde em `altos` os preços maiores ou iguais a 50, na mesma ordem. Depois guarde a soma deles em `total`.

```python
precos = [12, 80, 50, 49, 120]
altos = []
total = 0
print(altos, total)
```

```python testes
confere("altos", lambda: altos, [80, 50, 120])
confere("total", lambda: total, 250)
```

```python solucao
precos = [12, 80, 50, 49, 120]
altos = [p for p in precos if p >= 50]
total = sum(altos)
print(altos, total)
```

### Tirar repetidos sem perder a ordem

Escreva `sem_repetidos(itens)`, que devolve uma **lista nova** com cada item uma vez só, na ordem em que apareceu. Um `set` sozinho perde a ordem: use-o para lembrar o que já passou.

```python
def sem_repetidos(itens):
    return list(set(itens))
```

```python testes
confere("mantém a ordem", lambda: sem_repetidos(["sp", "rj", "sp", "pe", "rj"]), ["sp", "rj", "pe"])
confere("funciona com números", lambda: sem_repetidos([30, 1, 30, 2, 1]), [30, 1, 2])
confere("lista vazia", lambda: sem_repetidos([]), [])
```

```python solucao
def sem_repetidos(itens):
    vistos = set()
    saida = []
    for item in itens:
        if item not in vistos:
            vistos.add(item)
            saida.append(item)
    return saida
```

### Adicionar contato sem duplicar

Escreva `adicionar(agenda, nome, telefone)`. A chave é o nome em minúsculas, sem espaços nas pontas. Se o contato for novo, guarde e devolva `True`. Se já existir, **não mude nada** e devolva `False`.

```python
def adicionar(agenda, nome, telefone):
    agenda[nome] = telefone
    return True
```

```python testes
agenda = {}
confere("o primeiro entra", lambda: adicionar(agenda, "Ana", "1111"), True)
confere("o repetido é recusado", lambda: adicionar(agenda, "  ANA ", "2222"), False)
confere("o telefone antigo continua", lambda: agenda, {"ana": "1111"})
confere("outro nome entra", lambda: adicionar(agenda, "Bia", "3333"), True)
```

```python solucao
def adicionar(agenda, nome, telefone):
    chave = nome.strip().lower()
    if chave in agenda:
        return False
    agenda[chave] = telefone
    return True
```

### Total de vendas por cidade

Cada venda é uma tupla `(cidade, valor)`. Escreva `total_por_cidade(vendas)`, que devolve um dicionário com a soma de cada cidade. Na semana 20, você fará isso em SQL com `GROUP BY`.

```python
def total_por_cidade(vendas):
    totais = {}
    return totais
```

```python testes
confere("soma por cidade", lambda: dict(total_por_cidade([("Recife", 10), ("Natal", 5), ("Recife", 7)])), {"Recife": 17, "Natal": 5})
confere("sem vendas", lambda: dict(total_por_cidade([])), {})
```

```python solucao
def total_por_cidade(vendas):
    totais = {}
    for cidade, valor in vendas:
        totais[cidade] = totais.get(cidade, 0) + valor
    return totais
```

## Semana 7

### Dinheiro à brasileira

Escreva `para_numero(texto)`, que transforma `"1.234,50"` em `1234.5`.

```python
def para_numero(texto):
    return float(texto)
```

```python testes
confere("com milhar e centavos", lambda: para_numero("1.234,50"), 1234.5)
confere("sem milhar", lambda: para_numero("7,25"), 7.25)
confere("milhões", lambda: para_numero("2.000.000,00"), 2000000.0)
```

```python solucao
def para_numero(texto):
    return float(texto.replace(".", "").replace(",", "."))
```

### Vazios por coluna

Escreva `nulos_por_coluna(texto)`, que recebe o conteúdo de um CSV e devolve um dicionário com a quantidade de vazios em cada coluna. Um valor só com espaços também conta como vazio.

```python
import csv
import io


def nulos_por_coluna(texto):
    leitor = csv.DictReader(io.StringIO(texto))
    nulos = {coluna: 0 for coluna in leitor.fieldnames}
    # percorra as linhas do leitor
    return nulos
```

```python testes
confere("conta em cada coluna", lambda: nulos_por_coluna("id,cidade,valor\n1,Recife,\n2,,\n3,Natal,10\n"), {"id": 0, "cidade": 1, "valor": 2})
confere("só espaços também é vazio", lambda: nulos_por_coluna("id,nome\n1,  \n"), {"id": 0, "nome": 1})
confere("arquivo sem linhas", lambda: nulos_por_coluna("id,nome\n"), {"id": 0, "nome": 0})
```

```python solucao
import csv
import io


def nulos_por_coluna(texto):
    leitor = csv.DictReader(io.StringIO(texto))
    nulos = {coluna: 0 for coluna in leitor.fieldnames}
    for linha in leitor:
        for coluna in nulos:
            if linha[coluna].strip() == "":
                nulos[coluna] += 1
    return nulos
```

### Data brasileira para ISO

Escreva `para_iso(data)`, que transforma `"03/04/2026"` em `"2026-04-03"`. Use `datetime.strptime`, para que uma data impossível dê erro em vez de passar.

```python
from datetime import datetime


def para_iso(data):
    return data
```

```python testes
confere("3 de abril", lambda: para_iso("03/04/2026"), "2026-04-03")
confere("31 de dezembro", lambda: para_iso("31/12/2025"), "2025-12-31")

def recusa():
    try:
        para_iso("30/02/2026")
    except ValueError:
        return True
    return False

confere("30 de fevereiro dá ValueError", recusa, True)
```

```python solucao
from datetime import datetime


def para_iso(data):
    return datetime.strptime(data, "%d/%m/%Y").date().isoformat()
```

### Gravar e ler um JSON

Grave o dicionário `relatorio` no arquivo `relatorio.json`, em UTF-8 e com os acentos legíveis. Depois leia o arquivo de volta para a variável `lido`.

```python
import json
from pathlib import Path

relatorio = {"arquivo": "pedidos.csv", "linhas": 3, "situação": "aprovado"}
lido = None
print(lido)
```

```python testes
confere("o que foi lido é igual ao que foi gravado", lambda: lido, {"arquivo": "pedidos.csv", "linhas": 3, "situação": "aprovado"})
confere("lido veio do arquivo, não é o mesmo objeto", lambda: lido is not relatorio, True)
confere("os acentos ficam legíveis", lambda: "ensure_ascii=False" in codigo.replace(" ", ""), True)
```

```python solucao
import json
from pathlib import Path

relatorio = {"arquivo": "pedidos.csv", "linhas": 3, "situação": "aprovado"}
arquivo = Path("relatorio.json")
arquivo.write_text(json.dumps(relatorio, ensure_ascii=False), encoding="utf-8")
lido = json.loads(arquivo.read_text(encoding="utf-8"))
print(lido)
```

## Semana 8

### Converter sem quebrar

Escreva `para_inteiro(texto)`, que devolve o número inteiro ou `None` se o texto não servir. Trate só o erro esperado, `ValueError`.

```python
def para_inteiro(texto):
    return int(texto)
```

```python testes
confere("42", lambda: para_inteiro("42"), 42)
confere("-5", lambda: para_inteiro("-5"), -5)
confere("abc vira None", lambda: para_inteiro("abc"), None)
confere("vazio vira None", lambda: para_inteiro(""), None)
```

```python solucao
def para_inteiro(texto):
    try:
        return int(texto)
    except ValueError:
        return None
```

### Ler o erro e consertar

A função deveria devolver a média, mas quebra com uma lista vazia. Faça com que ela levante `ValueError` com a mensagem `lista vazia`, em vez de deixar escapar um `ZeroDivisionError`.

```python
def media(valores):
    return sum(valores) / len(valores)
```

```python testes
confere("média de 10 e 20", lambda: media([10, 20]), 15.0)

def mensagem():
    try:
        media([])
    except ValueError as erro:
        return str(erro)
    return "não deu erro"

confere("lista vazia avisa", mensagem, "lista vazia")
```

```python solucao
def media(valores):
    if not valores:
        raise ValueError("lista vazia")
    return sum(valores) / len(valores)
```

### Separar uma linha de log

Escreva `separar(linha)`, que recebe `"2026-12-22 ERROR arquivo não encontrado"` e devolve a tupla `("2026-12-22", "ERROR", "arquivo não encontrado")`. Se a linha estiver fora do formato, devolva `None`. Use `re.fullmatch`.

```python
import re


def separar(linha):
    return None
```

```python testes
confere("linha boa", lambda: separar("2026-12-22 ERROR arquivo não encontrado"), ("2026-12-22", "ERROR", "arquivo não encontrado"))
confere("outro nível", lambda: separar("2026-01-02 INFO fim"), ("2026-01-02", "INFO", "fim"))
confere("linha estranha", lambda: separar("linha estranha"), None)
confere("data incompleta", lambda: separar("2026-12 ERROR x"), None)
```

```python solucao
import re


def separar(linha):
    achou = re.fullmatch(r"(\d{4}-\d{2}-\d{2}) ([A-Z]+) (.+)", linha)
    return achou.groups() if achou else None
```

### Contar sem parar na linha ruim

Escreva `resumir(linhas)`. Ela soma os números e conta as linhas inválidas, sem parar no meio. Devolve a tupla `(soma, invalidas)`.

```python
def resumir(linhas):
    soma = 0
    invalidas = 0
    for linha in linhas:
        soma += float(linha)
    return soma, invalidas
```

```python testes
confere("pula a linha ruim", lambda: resumir(["10", "abc", "2.5"]), (12.5, 1))
confere("tudo ruim", lambda: resumir(["", "x"]), (0, 2))
confere("tudo bom", lambda: resumir(["1", "2"]), (3.0, 0))
```

```python solucao
def resumir(linhas):
    soma = 0
    invalidas = 0
    for linha in linhas:
        try:
            soma += float(linha)
        except ValueError:
            invalidas += 1
    return soma, invalidas
```

## Semana 10

### Linhas com colunas a mais ou a menos

Escreva `malformadas(cabecalho, linhas)`, que devolve os **números das linhas do arquivo** com quantidade errada de colunas. O cabeçalho é a linha 1, então os dados começam na 2.

```python
def malformadas(cabecalho, linhas):
    return []
```

```python testes
confere("aponta a linha 3", lambda: malformadas(["id", "nome"], [["1", "ana"], ["2"], ["3", "bia"]]), [3])
confere("colunas a mais também", lambda: malformadas(["id"], [["1", "x"], ["2"]]), [2])
confere("arquivo bom", lambda: malformadas(["id"], [["1"]]), [])
```

```python solucao
def malformadas(cabecalho, linhas):
    return [
        numero
        for numero, linha in enumerate(linhas, start=2)
        if len(linha) != len(cabecalho)
    ]
```

### Colunas com tipos misturados

Escreva `tem_mistura(valores)`, que devolve `True` quando a coluna mistura números e textos. Ignore os vazios.

```python
def tem_mistura(valores):
    return False
```

```python testes
confere("números e texto", lambda: tem_mistura(["10", "20", "vinte"]), True)
confere("só números", lambda: tem_mistura(["10", "2.5"]), False)
confere("só textos", lambda: tem_mistura(["ana", "bia"]), False)
confere("vazio não conta", lambda: tem_mistura(["10", "", "20"]), False)
```

```python solucao
def eh_numero(valor):
    try:
        float(valor)
        return True
    except ValueError:
        return False


def tem_mistura(valores):
    tipos = {eh_numero(v) for v in valores if v.strip()}
    return len(tipos) > 1
```

## Semana 12

### Uma conta bancária

Complete a classe `Conta`. Ela começa com saldo 0. `depositar(valor)` soma. `sacar(valor)` tira e devolve `True`; se não houver saldo, não muda nada e devolve `False`.

```python
class Conta:
    def __init__(self):
        pass
```

```python testes
c = Conta()
confere("começa em zero", lambda: c.saldo, 0)
c2 = Conta()
c2.depositar(100)
confere("depositar soma", lambda: c2.saldo, 100)
confere("sacar 30 dá certo", lambda: c2.sacar(30), True)
confere("sacar 500 é recusado", lambda: c2.sacar(500), False)
confere("o saldo termina em 70", lambda: c2.saldo, 70)
```

```python solucao
class Conta:
    def __init__(self):
        self.saldo = 0

    def depositar(self, valor):
        self.saldo += valor

    def sacar(self, valor):
        if valor > self.saldo:
            return False
        self.saldo -= valor
        return True
```

### Mesmo método, regras diferentes

Crie `Minimo` e `Tamanho`, as duas com o método `aceita(valor)`. `Minimo(10)` aceita números a partir de 10. `Tamanho(3)` aceita textos com exatamente 3 letras. O laço do fim não precisa saber qual é qual.

```python
class Minimo:
    pass


class Tamanho:
    pass


# for regra, valor in [(Minimo(10), 12), (Tamanho(3), "abcd")]:
#     print(regra.aceita(valor))
```

```python testes
confere("Minimo(10) aceita 10", lambda: Minimo(10).aceita(10), True)
confere("Minimo(10) recusa 9", lambda: Minimo(10).aceita(9), False)
confere("Tamanho(3) aceita abc", lambda: Tamanho(3).aceita("abc"), True)
confere("Tamanho(3) recusa abcd", lambda: Tamanho(3).aceita("abcd"), False)
```

```python solucao
class Minimo:
    def __init__(self, limite):
        self.limite = limite

    def aceita(self, valor):
        return valor >= self.limite


class Tamanho:
    def __init__(self, letras):
        self.letras = letras

    def aceita(self, valor):
        return len(valor) == self.letras


for regra, valor in [(Minimo(10), 12), (Tamanho(3), "abcd")]:
    print(regra.aceita(valor))
```

## Semana 15

### Um gerador de lotes

Escreva o gerador `em_lotes(itens, tamanho)`, que entrega listas de até `tamanho` itens, uma por vez, com `yield`. É assim que se processa um arquivo que não cabe na memória.

```python
def em_lotes(itens, tamanho):
    yield itens
```

```python testes
confere("divide em lotes", lambda: list(em_lotes([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]])
confere("sem sobra", lambda: list(em_lotes([1, 2], 2)), [[1, 2]])
confere("sem itens", lambda: list(em_lotes([], 3)), [])
confere("funciona com outro gerador", lambda: list(em_lotes((n for n in range(3)), 2)), [[0, 1], [2]])
```

```python solucao
def em_lotes(itens, tamanho):
    lote = []
    for item in itens:
        lote.append(item)
        if len(lote) == tamanho:
            yield lote
            lote = []
    if lote:
        yield lote
```

### Um decorador que conta chamadas

Escreva o decorador `contar`. A função decorada funciona como antes e ganha o atributo `chamadas`, com quantas vezes foi usada.

```python
def contar(funcao):
    return funcao


@contar
def somar(a, b):
    return a + b
```

```python testes
confere("a função continua funcionando", lambda: somar(2, b=3), 5)
confere("contou a primeira chamada", lambda: somar.chamadas, 1)
confere("conta as próximas", lambda: (somar(1, 1), somar(1, 1), somar.chamadas)[2], 3)
confere("mantém o nome (functools.wraps)", lambda: somar.__name__, "somar")
```

```python solucao
from functools import wraps


def contar(funcao):
    @wraps(funcao)
    def embrulho(*args, **kwargs):
        embrulho.chamadas += 1
        return funcao(*args, **kwargs)

    embrulho.chamadas = 0
    return embrulho


@contar
def somar(a, b):
    return a + b
```

## Semana 19

### Pedidos de fevereiro

Traga o `id` e o `valor` dos pedidos feitos em fevereiro de 2026.

```sql
SELECT id, valor
FROM pedidos;
```

```sql solucao
SELECT id, valor
FROM pedidos
WHERE dia >= '2026-02-01' AND dia < '2026-03-01';
```

### As três vendas mais caras de Belém

Da tabela `vendas`, traga `id` e `preco` das 3 vendas de Belém com maior preço. Deixe os vazios no fim e use o `id`, do menor para o maior, como desempate.

```sql
SELECT id, preco
FROM vendas;
```

```sql solucao ordem
SELECT id, preco
FROM vendas
WHERE cidade = 'Belém'
ORDER BY preco DESC NULLS LAST, id
LIMIT 3;
```

### Quem não tem cidade

Traga o `nome` dos clientes sem cidade cadastrada. Se a sua consulta não trouxer ninguém, releia a parte sobre `NULL`.

```sql
SELECT nome
FROM clientes
WHERE cidade = NULL;
```

```sql solucao
SELECT nome
FROM clientes
WHERE cidade IS NULL;
```

### Todos menos os de Recife

Traga o `nome` dos clientes que **não** são de Recife. Quem está sem cidade também deve aparecer.

```sql
SELECT nome
FROM clientes
WHERE cidade <> 'Recife';
```

```sql solucao
SELECT nome
FROM clientes
WHERE cidade IS DISTINCT FROM 'Recife';
```

## Semana 20

### Vendas por cidade

Da tabela `vendas`, traga cada `cidade`, quantas vendas ela tem e a soma de `quantidade * preco`, nessa ordem de colunas.

```sql
SELECT cidade
FROM vendas;
```

```sql solucao
SELECT cidade, COUNT(*) AS vendas, SUM(quantidade * preco) AS total
FROM vendas
GROUP BY cidade;
```

### Clientes com mais de um pedido

Da tabela `pedidos`, traga o `cliente_id` e a quantidade de pedidos de quem tem mais de um.

```sql
SELECT cliente_id, COUNT(*) AS pedidos
FROM pedidos
GROUP BY cliente_id;
```

```sql solucao
SELECT cliente_id, COUNT(*) AS pedidos
FROM pedidos
GROUP BY cliente_id
HAVING COUNT(*) > 1;
```

### Porcentagem de vazios

Em **uma linha**, traga três colunas da tabela `pedidos`: o total de linhas, quantas estão sem `cupom` e a porcentagem de linhas sem cupom, de 0 a 100.

```sql
SELECT COUNT(*) AS linhas
FROM pedidos;
```

```sql solucao
SELECT
    COUNT(*) AS linhas,
    COUNT(*) FILTER (WHERE cupom IS NULL) AS sem_cupom,
    100.0 * COUNT(*) FILTER (WHERE cupom IS NULL) / COUNT(*) AS porcentagem
FROM pedidos;
```

### Resumo por mês

Da tabela `pedidos`, traga o primeiro dia de cada mês como `DATE`, a quantidade de pedidos e a soma dos valores, do mês mais antigo ao mais novo.

```sql
SELECT date_trunc('month', dia)::DATE AS mes
FROM pedidos;
```

```sql solucao ordem
SELECT date_trunc('month', dia)::DATE AS mes, COUNT(*) AS pedidos, SUM(valor) AS total
FROM pedidos
GROUP BY mes
ORDER BY mes;
```

## Semana 21

### Pedido com o nome do cliente

Traga o `id` do pedido e o `nome` do cliente. Mostre **todos** os pedidos, mesmo os que não têm cliente cadastrado.

```sql
SELECT p.id, c.nome
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id;
```

```sql solucao
SELECT p.id, c.nome
FROM pedidos AS p
LEFT JOIN clientes AS c ON c.id = p.cliente_id;
```

### Quem nunca comprou

Traga o `nome` dos clientes que não têm nenhum pedido.

```sql
SELECT nome
FROM clientes;
```

```sql solucao
SELECT nome
FROM clientes
ANTI JOIN pedidos ON pedidos.cliente_id = clientes.id;
```

### Conserte a soma multiplicada

Esta consulta deveria somar o valor dos pedidos que têm pagamento. O pedido 101 foi pago em duas vezes e entra dobrado. Conserte para o total ser 200.

```sql
SELECT SUM(p.valor) AS vendido
FROM pedidos AS p
JOIN pagamentos AS g ON g.pedido_id = p.id;
```

```sql solucao
SELECT SUM(valor) AS vendido
FROM pedidos
SEMI JOIN pagamentos ON pagamentos.pedido_id = pedidos.id;
```

### Total por cidade do cliente

Traga cada `cidade` e a soma dos pedidos dos clientes dela. Junte só pedidos com cliente cadastrado, e mostre `sem cidade` para quem não tem uma.

```sql
SELECT c.cidade, p.valor
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id;
```

```sql solucao
SELECT COALESCE(c.cidade, 'sem cidade') AS cidade, SUM(p.valor) AS total
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id
GROUP BY 1;
```

## Semana 22

### Acima da média

Traga o `id` e o `valor` dos pedidos com valor acima da média de todos.

```sql
SELECT id, valor
FROM pedidos;
```

```sql solucao
WITH geral AS (
    SELECT AVG(valor) AS media FROM pedidos
)
SELECT p.id, p.valor
FROM pedidos AS p, geral
WHERE p.valor > geral.media;
```

### O pedido mais recente de cada cliente

Traga `cliente_id` e `id` do pedido mais recente de cada cliente. Numere com `ROW_NUMBER`.

```sql
SELECT cliente_id, id
FROM pedidos;
```

```sql solucao
SELECT cliente_id, id
FROM pedidos
QUALIFY ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY dia DESC) = 1;
```

### Total acumulado

Traga `id`, `valor` e o total acumulado até aquele pedido, na ordem do `dia`. Deixe de fora os pedidos sem valor.

```sql
SELECT id, valor
FROM pedidos;
```

```sql solucao ordem
SELECT id, valor, SUM(valor) OVER (ORDER BY dia, id) AS acumulado
FROM pedidos
WHERE valor IS NOT NULL
ORDER BY dia, id;
```

### Quanto mudou desde o anterior

Traga o `id`, o `valor` e a diferença para o pedido anterior, na ordem do `dia`, sem os pedidos de valor vazio. O primeiro fica com `NULL`.

```sql
SELECT id, valor
FROM pedidos
WHERE valor IS NOT NULL
ORDER BY dia;
```

```sql solucao ordem
SELECT id, valor, valor - LAG(valor) OVER (ORDER BY dia, id) AS diferenca
FROM pedidos
WHERE valor IS NOT NULL
ORDER BY dia, id;
```

## Semana 23

### Uma tabela que se defende

Crie a tabela `produtos` com `id`, `nome` e `preco`. O `id` é a chave primária, o `nome` é obrigatório e o `preco` é obrigatório e maior que zero.

```sql
CREATE TABLE produtos (
    id INTEGER,
    nome TEXT,
    preco DECIMAL(10, 2)
);
```

```sql conferir
-- aceita um produto bom
INSERT INTO produtos (id, nome, preco) VALUES (1, 'livro', 40);
-- recusa id repetido
INSERT INTO produtos (id, nome, preco) VALUES (1, 'caneca', 25);
-- recusa produto sem nome
INSERT INTO produtos (id, nome, preco) VALUES (2, NULL, 25);
-- recusa preço zero
INSERT INTO produtos (id, nome, preco) VALUES (3, 'brinde', 0);
-- recusa preço vazio
INSERT INTO produtos (id, nome, preco) VALUES (4, 'caneta', NULL);
```

```sql solucao
CREATE TABLE produtos (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    preco DECIMAL(10, 2) NOT NULL CHECK (preco > 0)
);
```

### Mudar só uma linha

Davi se mudou para `Olinda`. Atualize a cidade dele, e só dele, na tabela `clientes`.

```sql
UPDATE clientes SET cidade = 'Olinda';
```

```sql conferir
-- só o Davi mudou de cidade
SELECT id, nome, cidade FROM clientes ORDER BY id;
```

```sql solucao
UPDATE clientes SET cidade = 'Olinda' WHERE nome = 'Davi';
```

### Onde a Ana morava

A tabela guarda o histórico de endereços (SCD tipo 2). Traga a `cidade` da Ana em 10 de março de 2026, o dia da mudança. O período inclui o começo e não inclui o fim.

```sql
CREATE TABLE endereco (cidade TEXT, valido_de DATE, valido_ate DATE);
INSERT INTO endereco VALUES
    ('Recife', '2025-01-01', '2026-03-10'),
    ('Olinda', '2026-03-10', NULL);

SELECT cidade FROM endereco;
```

```sql solucao
CREATE TABLE endereco (cidade TEXT, valido_de DATE, valido_ate DATE);
INSERT INTO endereco VALUES
    ('Recife', '2025-01-01', '2026-03-10'),
    ('Olinda', '2026-03-10', NULL);

SELECT cidade FROM endereco
WHERE valido_de <= DATE '2026-03-10'
  AND (valido_ate > DATE '2026-03-10' OR valido_ate IS NULL);
```

## Semana 24

### Receita de duplicados

Na tabela `vendas_ruins`, traga cada `id` repetido e quantas vezes ele aparece. A receita só devolve o que tem defeito.

```sql
SELECT id
FROM vendas_ruins;
```

```sql solucao
SELECT id, COUNT(*) AS vezes
FROM vendas_ruins
GROUP BY id
HAVING COUNT(*) > 1;
```

### Receita de órfãos

Traga o `id` e o `cliente_id` das linhas de `vendas_ruins` que apontam para um cliente que não existe em `clientes`.

```sql
SELECT id, cliente_id
FROM vendas_ruins;
```

```sql solucao
SELECT id, cliente_id
FROM vendas_ruins
ANTI JOIN clientes ON clientes.id = vendas_ruins.cliente_id;
```

### E-mail vazio ou sem arroba

Traga o `id` e o `email` das linhas de `vendas_ruins` em que o e-mail está vazio **ou** não tem `@`. São dois defeitos em uma receita só: cuidado com o `NULL`.

```sql
SELECT id, email
FROM vendas_ruins
WHERE email NOT LIKE '%@%';
```

```sql solucao
SELECT id, email
FROM vendas_ruins
WHERE email IS NULL OR email NOT LIKE '%@%';
```

### Carga que roda duas vezes

A tabela `destino` já tem o produto 1. Carregue o `lote` de um jeito que possa ser repetido sem erro nem linha duplicada: o que já existe é atualizado, o que é novo entra. Para provar, escreva o seu `INSERT` duas vezes seguidas: o resultado não pode mudar.

```sql
CREATE TABLE destino (id INTEGER PRIMARY KEY, valor INTEGER);
INSERT INTO destino VALUES (1, 10);
CREATE TABLE lote (id INTEGER, valor INTEGER);
INSERT INTO lote VALUES (1, 15), (2, 20);

INSERT INTO destino SELECT * FROM lote;
```

```sql conferir
-- o produto 1 foi atualizado e o 2 entrou
SELECT id, valor FROM destino ORDER BY id;
```

```sql solucao
CREATE TABLE destino (id INTEGER PRIMARY KEY, valor INTEGER);
INSERT INTO destino VALUES (1, 10);
CREATE TABLE lote (id INTEGER, valor INTEGER);
INSERT INTO lote VALUES (1, 15), (2, 20);

INSERT INTO destino SELECT * FROM lote
ON CONFLICT (id) DO UPDATE SET valor = excluded.valor;
INSERT INTO destino SELECT * FROM lote
ON CONFLICT (id) DO UPDATE SET valor = excluded.valor;
```
