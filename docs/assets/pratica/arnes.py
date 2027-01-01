"""Roda e corrige o código Python escrito na aula.

O site usa este arquivo dentro do navegador (python-worker.js), e a
conferência do repositório usa o mesmo arquivo para provar que as soluções
passam (.github/scripts/conferir_pratica.py).
"""

import builtins
import contextlib
import io
import linecache
import logging
import os
import tempfile
import traceback

ARQUIVO = "programa.py"
LIMITE_SAIDA = 20_000

DICAS = {
    "NameError": "O Python não conhece esse nome. Confira se você o escreveu igual e se ele foi criado antes desta linha.",
    "SyntaxError": "O Python não conseguiu ler esta linha. Procure parênteses, aspas ou dois-pontos que faltam, nela ou na linha de cima.",
    "IndentationError": "Os espaços do começo da linha não combinam. Depois de uma linha que termina com dois-pontos, recue 4 espaços.",
    "TypeError": "Os tipos não combinam com a operação. Um caso comum é somar texto com número: converta antes com int() ou float().",
    "ValueError": "O tipo está certo, mas o valor não serve. Um caso comum é int() recebendo um texto que não é número inteiro.",
    "IndexError": "Essa posição não existe. Lembre que a contagem começa em 0.",
    "KeyError": "O dicionário não tem essa chave. Confira o nome ou use .get().",
    "ZeroDivisionError": "Não dá para dividir por zero. Confira o divisor antes da conta.",
    "AttributeError": "Esse valor não tem o que vem depois do ponto. Confira o nome e o tipo do valor.",
    "RecursionError": "A função chamou a si mesma sem parar. Falta uma condição que encerre.",
    "ModuleNotFoundError": "Este espaço só tem a biblioteca padrão do Python. Para outras, use o VS Code.",
    "EOFError": "O programa pediu mais entradas do que as escritas no campo Entradas.",
}


class SaidaLimitada(io.StringIO):
    """Guarda o começo da saída; um laço que imprime demais não trava a página."""

    cortada = False

    def write(self, texto):
        if self.tell() < LIMITE_SAIDA:
            super().write(texto)
        elif not self.cortada:
            self.cortada = True
            super().write("\n… a saída é longa demais e foi cortada aqui.\n")
        return len(texto)


def explicar(erro):
    """Mostra o erro como o Python mostra, só com as linhas de quem escreveu."""
    nome = type(erro).__name__
    limpo = traceback.TracebackException.from_exception(erro)
    limpo.stack = traceback.StackSummary.from_list(
        [q for q in limpo.stack if q.filename == ARQUIVO]
    )
    texto = "".join(limpo.format(chain=False))
    return {"texto": texto.rstrip(), "dica": DICAS.get(nome, "")}


def executar(codigo, entradas=()):
    """Roda o código do zero, em uma pasta vazia. Devolve (variáveis, saída, erro)."""
    saida, fila = SaidaLimitada(), list(entradas)

    def ler_entrada(pergunta=""):
        if not fila:
            print(pergunta)
            raise EOFError("faltou uma entrada")
        valor = fila.pop(0)
        print(f"{pergunta}{valor}")
        return valor

    linecache.cache[ARQUIVO] = (len(codigo), None, codigo.splitlines(keepends=True), ARQUIVO)
    variaveis = {"__name__": "__main__", "__file__": ARQUIVO}
    original, pasta, erro = builtins.input, os.getcwd(), None
    logging.getLogger().handlers.clear()
    with tempfile.TemporaryDirectory() as vazia:
        os.chdir(vazia)
        builtins.input = ler_entrada
        try:
            with contextlib.redirect_stdout(saida), contextlib.redirect_stderr(saida):
                exec(compile(codigo, ARQUIVO, "exec"), variaveis)
        except SystemExit as fim:
            if fim.code not in (None, 0):
                saida.write(f"{fim.code}\n")
        except BaseException as problema:
            erro = problema
        finally:
            builtins.input = original
            os.chdir(pasta)
    return variaveis, saida.getvalue(), erro


def rodar(codigo, entradas=()):
    _, saida, erro = executar(codigo, entradas)
    return {"saida": saida, "erro": explicar(erro) if erro else None}


def corrigir(codigo, testes):
    """Roda os testes de um exercício e diz, em cada um, o que era esperado."""
    resultados, saida = [], ""

    def anotar(nome, obter, bate, esperava):
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                veio = obter()
            certo = bate(veio)
            detalhe = "" if certo else f"Esperava {esperava}, veio {veio!r}."
        except Exception as erro:
            certo, detalhe = False, f"Deu erro: {type(erro).__name__}: {erro}"
        resultados.append({"nome": nome, "certo": bool(certo), "detalhe": detalhe[:400]})

    def confere(nome, obter, esperado):
        def igual(veio):
            if isinstance(esperado, float) and isinstance(veio, (int, float)):
                return abs(veio - esperado) < 1e-6
            return type(veio) is type(esperado) and veio == esperado
        anotar(nome, obter, igual, repr(esperado))

    def mostra(nome, entradas, *trechos):
        """O programa, com essas entradas, precisa mostrar todos os trechos."""
        def obter():
            _, texto, erro = executar(codigo, [str(e) for e in entradas])
            if erro:
                raise erro
            return texto.strip()
        anotar(nome, obter, lambda t: all(x in t for x in trechos), "a saída com " + " e ".join(map(repr, trechos)))

    variaveis, erro = {}, None
    if "mostra(" not in testes:
        variaveis, saida, erro = executar(codigo)
    else:
        try:
            compile(codigo, ARQUIVO, "exec")
        except SyntaxError as problema:
            erro = problema
    if erro:
        return {"saida": saida, "erro": explicar(erro), "testes": []}
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(testes, {**variaveis, "confere": confere, "mostra": mostra, "codigo": codigo})
    except Exception as problema:  # falta algo que os testes usam para se preparar
        resultados.append({"nome": "O código tem tudo o que o enunciado pede", "certo": False,
                           "detalhe": f"Deu erro: {type(problema).__name__}: {problema}"})
    return {"saida": saida, "erro": None, "testes": resultados}
