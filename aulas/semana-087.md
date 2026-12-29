O Atalaia guarda conexões com bancos e roda código escrito por outras pessoas. Isso pede cuidado. A boa notícia: segurança começa com perguntas simples, e boa parte das respostas é um robô que confere.

## Quatro perguntas em uma página

- 🎬 [STRIDE threat modeling of a simple web application](https://www.youtube.com/watch?v=lnvYlg4HOX4)
- 🎬 [Understanding STRIDE](https://www.youtube.com/watch?v=J3V4x5QtFus)
- 📄 [Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) (OWASP, em inglês)

Um **modelo de ameaças** é a resposta por escrito a quatro perguntas:

1. O que estamos construindo?
2. O que pode dar errado?
3. O que vamos fazer sobre isso?
4. Fizemos um bom trabalho?

Para a segunda, ajuda desenhar por onde os dados passam e marcar as **fronteiras**: os pontos em que algo vem de fora e você passa a confiar. Um arquivo aberto, uma resposta da rede, um pacote instalado. Exemplo para o viveiro:

| O que pode dar errado | Chance | Estrago | Defesa | Situação |
|---|---|---|---|---|
| A senha do banco vai parar no Git | Alta | Alto | Cofre do sistema e gitleaks | Feito |
| Um pacote instalado tem uma falha conhecida | Alta | Médio | pip-audit e Dependabot | Feito |
| Um arquivo `.viveiro` recebido por e-mail roda código | Média | Alto | Avisar e pedir confirmação | Em andamento |
| Alguém com acesso à conta do computador lê os arquivos | Baixa | Alto | Fora do alcance do programa | **Aceito** |

A última linha é tão importante quanto as outras. Risco aceito **por escrito** é decisão. Risco que ninguém escreveu é surpresa.

**Experimente:** "a pessoa pode ser hackeada" cabe na tabela?

??? tip "Resposta"
    Não: é vago demais para ter defesa. Troque por quem faz o quê, e com qual resultado: "quem abre um fluxo de um desconhecido executa um nó Python sem perceber". Agora dá para decidir o que fazer.

## A senha mora no cofre

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [keyring](https://keyring.readthedocs.io/en/latest/) (documentação oficial, em inglês)

Seu sistema já tem um cofre: o Gerenciador de Credenciais no Windows, as Chaves no macOS e o Secret Service no Linux. A biblioteca `keyring` conversa com os três:

```python title="cofre.py"
import keyring
from keyring.errors import NoKeyringError

SERVICO = "viveiro"


def guardar(conexao: str, senha: str) -> None:
    keyring.set_password(SERVICO, conexao, senha)


def buscar(conexao: str) -> str:
    try:
        senha = keyring.get_password(SERVICO, conexao)
    except NoKeyringError:
        raise RuntimeError("Este sistema não tem cofre de senhas. Veja docs/senhas.md.") from None
    if senha is None:
        raise KeyError(f"Não há senha guardada para {conexao!r}.")
    return senha
```

No arquivo do projeto fica só o **nome** da conexão. Quem recebe o arquivo vê que existe uma conexão "estufa", e não a senha dela.

E em um servidor, sem ninguém para destrancar o cofre? Lá não há cofre, e o `buscar` diz isso. Nesse caso, a senha vem de uma variável de ambiente, preenchida pelo sistema que roda o programa. O que nunca vale é gravar em texto puro "só para funcionar".

!!! warning "O que o cofre não resolve"
    Ele protege o arquivo que você manda para alguém, e a cópia de segurança. Um programa malicioso rodando **com a sua conta** muitas vezes consegue pedir a senha ao cofre também. Escreva isso no modelo de ameaças.

**Experimente:** no teste automático, dá para usar o cofre de verdade?

??? tip "Resposta"
    Melhor não: a CI não tem um, e no seu computador o teste mexeria nas suas senhas. O `keyring` aceita um cofre de mentira, que guarda em um dicionário. O laboratório mostra como.

## Robôs que procuram problemas

- 🎬 [How to Use Gitleaks to Secure Your Git Repos](https://www.youtube.com/watch?v=FJRUXEP0fFw)
- 🎬 [Auto-Fix Vulnerabilities with Dependabot](https://www.youtube.com/watch?v=TQeKvw2FBqU)
- 📄 [Gitleaks](https://github.com/gitleaks/gitleaks) (projeto open source, em inglês)

**Segredos no histórico.** Fiz um repositório com um token falso e, no commit seguinte, tirei o token. O arquivo de hoje está limpo. O gitleaks olha **todos** os commits:

```bash
gitleaks git . --redact -v
```

```text
Finding:     TOKEN = "REDACTED
RuleID:      github-pat
File:        config.py
Line:        1
...
2 commits scanned.
leaks found: 1
```

Por isso, segredo que entrou no Git **vazou**, mesmo apagado depois. A primeira providência não é limpar o histórico: é **trocar o segredo**, no serviço que o emitiu.

**Falhas conhecidas em pacotes.** O `pip-audit` compara as suas versões com uma lista pública:

```text
Name   Version ID              Fix Versions
------ ------- --------------- ------------
jinja2 3.1.2   PYSEC-2026-1473 3.1.3
jinja2 3.1.2   PYSEC-2026-1475 3.1.5
jinja2 3.1.2   PYSEC-2026-1471 3.1.6
```

Leia antes de correr. A falha atinge o jeito como **você** usa o pacote? Às vezes não. Mas, quando atualizar é fácil, atualizar custa menos do que discutir.

**Atualizações sozinhas.** O Dependabot abre o pull request, e os seus testes dizem se quebrou:

```yaml title=".github/dependabot.yml"
version: 2
updates:
  - package-ecosystem: uv
    directory: /
    schedule:
      interval: weekly
    groups:
      menores:
        update-types: [minor, patch]
    cooldown:
      default-days: 7
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
```

O `cooldown` espera 7 dias antes de propor uma versão nova (sem ele, o padrão são 3). Pacotes adulterados costumam ser descobertos em horas ou dias, e quem espera um pouco escapa. Correções de segurança não entram na espera.

**Experimente:** o gitleaks achou uma "senha" que é só um exemplo da documentação. O que fazer?

??? tip "Resposta"
    Um arquivo `.gitleaksignore`, com a linha do *fingerprint* que ele mostrou. Some só aquele achado. Desligar a regra inteira esconderia o próximo, que pode ser verdadeiro.

## Quem vigia o vigia

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [O ataque ao trivy-action, em março de 2026](https://snyk.io/articles/trivy-github-actions-supply-chain-compromise) (Snyk, em inglês)

O **Trivy** é um verificador de segurança muito usado. Em 19 de março de 2026, alguém conseguiu trocar o conteúdo de 75 das 76 versões da action dele. Durante umas 12 horas, quem usava `trivy-action@algum-numero` rodou um programa que copiava os segredos da CI. A verificação seguia funcionando, e tudo parecia normal.

A lição não é "não use o Trivy". É que uma **etiqueta** como `@v1` pode passar a apontar para outro código. Um commit, não:

```yaml
# a etiqueta pode mudar de lugar
- uses: exemplo/acao@v3
# o commit é sempre o mesmo código
- uses: exemplo/acao@0123456789abcdef0123456789abcdef01234567 # v3.2.0
```

- **Prenda ao commit** as actions que não são do próprio GitHub. O Dependabot sabe atualizar o commit e o comentário juntos.
- **`permissions: contents: read`** no topo de todo workflow. Só libere mais no trabalho que precisa.
- **Verificadores não precisam de segredos.** Rode-os em um trabalho separado, sem nenhum.
- **Cuidado com `pull_request_target`**: ele dá acesso aos segredos em pull requests de estranhos. Foi por aí que o ataque começou.

**Experimente:** quantas actions de terceiros os seus workflows usam hoje?

??? tip "Como contar"
    `grep -rh "uses:" .github/workflows | sort | uniq -c`. Cada linha é alguém em quem você confia. Às vezes, um `run:` com duas linhas substitui uma delas.

## Código de outra pessoa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Sandboxed Python](https://wiki.python.org/moin/SandboxedPython) (wiki do Python, em inglês)

Seu programa roda um nó com código Python. Dá para prender esse código em um processo separado, sem as suas variáveis de ambiente e com limite de tempo:

```python
import os
import subprocess
import sys
from pathlib import Path

os.environ["SEGREDO"] = "abc"
Path("config.txt").write_text("segredo no disco")

CODIGO = """
import os
print(os.environ.get('SEGREDO'))
print(open('config.txt').read())
"""

resultado = subprocess.run(
    [sys.executable, "-I", "-c", CODIGO],
    env={}, timeout=5, capture_output=True, text=True,
)
print(resultado.stdout)
# → None
# → segredo no disco
```

A variável não passou. O arquivo, sim. **Processo separado protege contra acidente** (travar, vazar memória, derrubar o programa), e não contra maldade: ele ainda lê os seus arquivos e usa a rede. Bloquear palavras como `import os` também não adianta: há dezenas de caminhos para chegar ao mesmo lugar.

Isolamento de verdade vem do sistema operacional: contêiner, máquina virtual ou WebAssembly. Para um programa de computador de uma pessoa só, a defesa realista é outra: **não rodar sem avisar**.

**Experimente:** como o seu editor de planilhas trata uma macro em um arquivo baixado da internet?

??? tip "Por que copiar a ideia"
    Ele abre, mostra tudo e **não executa** até você confirmar. A pessoa vê antes de confiar. Um fluxo recebido de outra pessoa merece o mesmo tratamento.

## 🧪 Laboratório: `lab-seguranca-ci`

Tempo estimado: 3 horas.

1. Um projeto pequeno em Python, com o `cofre.py` e um `Dockerfile`.
2. Teste o cofre sem tocar no de verdade:

    ```python title="tests/test_cofre.py"
    import keyring
    import pytest
    from keyring.backend import KeyringBackend

    import cofre


    class CofreDeTeste(KeyringBackend):
        priority = 1

        def __init__(self):
            super().__init__()
            self.itens = {}

        def set_password(self, servico, usuario, senha):
            self.itens[servico, usuario] = senha

        def get_password(self, servico, usuario):
            return self.itens.get((servico, usuario))

        def delete_password(self, servico, usuario):
            del self.itens[servico, usuario]


    @pytest.fixture(autouse=True)
    def cofre_de_teste():
        original = keyring.get_keyring()
        keyring.set_keyring(CofreDeTeste())
        yield
        keyring.set_keyring(original)


    def test_guarda_e_busca():
        cofre.guardar("estufa", "s3nha-falsa")
        assert cofre.buscar("estufa") == "s3nha-falsa"


    def test_senha_que_falta_diz_qual():
        with pytest.raises(KeyError, match="estufa"):
            cofre.buscar("estufa")
    ```

3. Um workflow com três trabalhos, todos sem segredos: gitleaks (com `fetch-depth: 0`, para ver o histórico inteiro), pip-audit e Trivy na imagem. Actions de terceiros presas ao commit.
4. Em um pull request, ponha um segredo **inventado** com o formato de um real. A CI deve bloquear.

    ??? tip "Pista: inventar sem usar um de verdade"
        `ghp_` seguido de 36 letras e números sorteados. O próprio GitHub pode barrar o seu push antes da CI: é a proteção dele, e ela conta como ponto para o relatório. Nunca teste com um segredo real.

5. Em `docs/alertas.md`, explique cada alerta: o que é, se atinge o projeto e o que você fez.

**Pronto quando:** a CI bloqueia o segredo falso.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-87`.

1. Rode o gitleaks no histórico inteiro do repositório. Anote o resultado, mesmo que seja zero.
2. Escreva o `docs/ameacas.md` em uma página, com 5 riscos. Você já fez metade na semana 66, quando fechou a porta do motor. Quais riscos você **aceita**?
3. Onde estão as senhas de conexão hoje? Leve todas para o cofre. O que acontece com os projetos antigos, que ainda têm a senha no arquivo? E com quem usa o Atalaia em um servidor?
4. O que a pessoa vê ao abrir um `.qflow` de outra pessoa que tem um nó Python?
5. O `SECURITY.md` diz como avisar você **em particular**. Ligue os [relatos privados do GitHub](https://docs.github.com/pt/code-security/security-advisories/guidance-on-reporting-and-writing/privately-reporting-a-security-vulnerability) e diga em quantos dias responde. Prometa só o que cumpre.

Testes mínimos: salvar um projeto e procurar a senha nos bytes do arquivo; a senha também não aparece no registro nem na mensagem de erro; abrir um projeto antigo leva a senha ao cofre e a tira do arquivo.

??? tip "Pista: a senha que escapa pelo erro"
    Muitos programas de banco repetem a conexão inteira na mensagem de erro. O `SecretStr` do Pydantic, que se mostra como `**********`, ajuda. O teste é o que garante.
