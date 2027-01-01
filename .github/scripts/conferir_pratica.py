"""Prova que os exercícios da prática funcionam antes de publicar o site.

Para cada exercício de aulas/pratica.md: a solução passa na correção e o
código inicial não passa. Também roda os exemplos marcados com
"<!-- rodar -->" nas aulas, que ganham o botão "Editar e rodar".

Uso: python .github/scripts/conferir_pratica.py
"""

import re
import sys
from pathlib import Path

import duckdb

RAIZ = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(RAIZ / "ganchos"), str(RAIZ / "docs" / "assets" / "pratica")]

import arnes  # noqa: E402
import plano  # noqa: E402

DADOS = (RAIZ / "docs/assets/pratica/dados.sql").read_text(encoding="utf-8")


def observar(codigo, conferir):
    """Última consulta do código ou, nos que mudam tabelas, o que 'conferir' mostra."""
    banco = duckdb.connect()
    banco.execute(DADOS)
    visto = []
    for comando in banco.extract_statements(codigo):
        banco.execute(comando)
        if comando.type == duckdb.StatementType.SELECT:
            visto = [banco.fetchall()]
    if conferir:
        visto = []
        for comando in banco.extract_statements(conferir):
            try:
                banco.execute(comando)
                visto.append(banco.fetchall() if comando.type == duckdb.StatementType.SELECT else "aceito")
            except duckdb.Error:
                visto.append("recusado")
    return visto


def sql_passa(e, codigo):
    try:
        meu = observar(codigo, e.get("conferir"))
    except duckdb.Error:
        return False
    certo = observar(e["solucao"], e.get("conferir"))
    if not e["ordem"] and not e.get("conferir"):
        meu, certo = ([sorted(t, key=repr) for t in x] for x in (meu, certo))
    return meu == certo and certo != [[]]


def python_passa(e, codigo):
    testes = arnes.corrigir(codigo, e["testes"])["testes"]
    return bool(testes) and all(t["certo"] for t in testes)


def main():
    problemas, total, exemplos = [], 0, 0
    for semana, exercicios in plano.ler_pratica().items():
        for e in exercicios:
            total += 1
            passa = python_passa if e["linguagem"] == "python" else sql_passa
            if not passa(e, e["solucao"]):
                problemas.append(f"semana {semana}, '{e['titulo']}': a solução não passa")
            if passa(e, e["inicio"]):
                problemas.append(f"semana {semana}, '{e['titulo']}': já vem resolvido")
    for aula in sorted((RAIZ / "aulas").glob("semana-*.md")):
        for recuo, linguagem, codigo in plano.EXEMPLO.findall(aula.read_text(encoding="utf-8")):
            exemplos += 1
            codigo = re.sub(rf"(?m)^{recuo}", "", codigo)
            try:
                if linguagem == "sql":
                    observar(codigo, None)
                elif "input(" not in codigo and "# demonstra erro" not in codigo and (erro := arnes.rodar(codigo)["erro"]):
                    raise RuntimeError(erro["texto"])
            except Exception as erro:
                problemas.append(f"{aula.name}: exemplo não roda: {erro}")
    print("\n".join(problemas) or f"{total} exercícios e {exemplos} exemplos conferidos.")
    sys.exit(bool(problemas))


if __name__ == "__main__":
    main()
