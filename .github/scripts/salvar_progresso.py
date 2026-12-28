"""Aplica as marcações de uma issue ao arquivo progresso.json.

O texto da issue é tratado como dado não confiável: só contam as linhas que têm
exatamente o formato esperado, e nada dele é executado nem repetido na resposta.

  + semana-001 2026-12-28            marca a semana inteira
  + semana-002:1a2b3c4d 2026-12-28   marca um tópico ou exercício
  - semana-002:1a2b3c4d              desmarca
  + revisao:semana-002:1a2b3c4d 2026-12-30:2    revisão, com o dia e a etapa

Uso: MARCACOES="..." python salvar_progresso.py progresso.json
"""

import json
import os
import re
import sys
from datetime import date
from pathlib import Path

ITEM = r"semanas?-\d{3}(?:-\d{3})?(?::[0-9a-f]{8})?"
REVISAO = r"revisao:semanas?-\d{3}(?:-\d{3})?:[0-9a-f]{8}"
DIA = r"\d{4}-\d{2}-\d{2}"
MARCAR = re.compile(rf"\+ (?:({ITEM}) ({DIA})|({REVISAO}) ({DIA}:[0-4]))", re.ASCII)
DESMARCAR = re.compile(rf"- ({ITEM}|{REVISAO})", re.ASCII)
LIMITE = 3000


def data_valida(texto):
    try:
        date.fromisoformat(texto)
        return True
    except ValueError:
        return False


def aplicar(progresso, texto):
    """Devolve o progresso atualizado e quantas linhas foram aceitas."""
    novo, aceitas = dict(progresso), 0
    for linha in texto.splitlines()[:LIMITE]:
        linha = linha.strip()
        if (m := MARCAR.fullmatch(linha)) and data_valida((m[2] or m[4])[:10]):
            novo[m[1] or m[3]] = m[2] or m[4]
            aceitas += 1
        elif m := DESMARCAR.fullmatch(linha):
            novo.pop(m[1], None)
            aceitas += 1
    return novo, aceitas


def main():
    arquivo = Path(sys.argv[1])
    progresso = json.loads(arquivo.read_text(encoding="utf-8")) if arquivo.exists() else {}
    novo, aceitas = aplicar(progresso, os.environ.get("MARCACOES", ""))
    if not aceitas:
        sys.exit("Nenhuma marcação no formato esperado.")
    arquivo.write_text(json.dumps(novo, indent=0, sort_keys=True) + "\n", encoding="utf-8")
    print(f"{aceitas} marcação(ões) aplicada(s).")


if __name__ == "__main__":
    main()
