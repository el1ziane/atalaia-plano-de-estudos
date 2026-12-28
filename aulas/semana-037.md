Você nunca vai prever todas as regras que as pessoas querem. Um hospital quer validar número de prontuário; uma loja, código de barras. Em vez de colocar tudo no Atalaia, você deixa uma tomada na parede. Quem quiser traz o aparelho.

## Como um pacote acha o outro

- 🎬 [A Python plugin system via entrypoints](https://www.youtube.com/watch?v=fY3Y_xPKWNA)
- 📄 [Creating and discovering plugins](https://packaging.python.org/guides/creating-and-discovering-plugins/) (Python Packaging Guide, em inglês)

Quando você instala um pacote Python, ele pode deixar um **bilhete** no ambiente: "tenho uma coisa do tipo X, está neste endereço". O bilhete chama **entry point**. Você já usa um sem saber: é assim que o `uv` descobre qual função rodar quando você digita o nome da sua CLI.

Um tradutor de cumprimentos aceita plugins de idioma. O plugin declara, no `pyproject.toml` **dele**:

```toml title="pyproject.toml do plugin"
[project.entry-points."cumprimentos.idiomas"]
guarani = "cumprimentos_guarani:cumprimentar"
```

À esquerda, o nome. À direita, `módulo:função`. O programa principal lê todos os bilhetes daquele grupo:

```python title="principal.py"
from importlib.metadata import entry_points

for ponto in entry_points(group="cumprimentos.idiomas"):
    funcao = ponto.load()
    print(ponto.name, "→", funcao("Rita"))
```

O programa principal não cita o guarani em lugar nenhum. Instalou o plugin, ele aparece; desinstalou, some.

**Pegadinha:** o bilhete é gravado **na instalação**. Mudou o entry point no `pyproject.toml`? O pacote precisa ser instalado de novo. O `uv` percebe e faz isso sozinho no próximo `uv run`; o `pip` não. Se o plugin não aparecer, comece por aqui: `uv sync --reinstall-package nome-do-plugin`.

## Pluggy: combinar o formato da tomada

- 🎬 [Sistema de plugins com Pluggy, Live de Python](https://www.youtube.com/watch?v=JGl_hKBBZCs)
- 📄 [pluggy](https://pluggy.readthedocs.io/en/stable/) (documentação oficial, em inglês; é a biblioteca de plugins do pytest)

O entry point só encontra. Quem garante que o plugin tem o formato certo? O **pluggy** separa duas coisas:

- **hookspec**: o que o programa principal vai chamar (o formato da tomada);
- **hookimpl**: o que o plugin faz quando é chamado (o plugue).

```python
import pluggy

espec = pluggy.HookspecMarker("cumprimentos")
plugin = pluggy.HookimplMarker("cumprimentos")


class Tomada:
    @espec
    def cumprimentos(self) -> dict[str, str]:
        """Devolve um dicionário de idioma para cumprimento."""


class Guarani:
    @plugin
    def cumprimentos(self):
        return {"guarani": "Mba'éichapa"}


class Portugues:
    @plugin
    def cumprimentos(self):
        return {"português": "Oi"}


gerente = pluggy.PluginManager("cumprimentos")
gerente.add_hookspecs(Tomada)
gerente.register(Guarani())
gerente.register(Portugues())
print(gerente.hook.cumprimentos())
# → [{'português': 'Oi'}, {'guarani': "Mba'éichapa"}]
```

Uma chamada, uma resposta por plugin, em uma lista. O último registrado responde primeiro.

Ele também confere o formato. Um plugin que pede um argumento inexistente é recusado na hora do registro:

```python
class Quebrado:
    @plugin
    def cumprimentos(self, volume):
        return {}


try:
    gerente.register(Quebrado())
except pluggy.PluginValidationError as erro:
    print("recusado:", "volume" in str(erro))
# → recusado: True
```

**Você precisa do pluggy?** Para um gancho só, um entry point e uma função bastam. Ele compensa quando há vários ganchos. Essa é uma boa decisão para um ADR.

## Um plugin ruim não derruba a torre

- 🎬 [How to design and implement extensible software with plugins](https://www.youtube.com/watch?v=IdTHaCo8gKY)
- 📄 [Usando exceções: warnings](https://docs.python.org/pt-br/3/library/warnings.html) (documentação do Python)

O plugin é código de outra pessoa. Ele pode falhar em três momentos:

| Momento | Exemplo | O que o Atalaia faz |
|---|---|---|
| Ao carregar | Falta uma dependência | Avisa e segue sem ele |
| Ao registrar | Nome igual ao de uma regra embutida | Avisa e **mantém a embutida** |
| Ao rodar | Divisão por zero | Marca **aquele** teste como erro e roda os outros |

O segundo caso é o mais perigoso: um plugin que troca o `not_null` em silêncio faria testes antigos mudarem de resultado. Uma saída é obrigar um prefixo, como `exemplo.cpf_valido`.

Um aviso útil diz o nome do plugin, a versão e o erro. E se a pessoa **usou** no YAML uma regra do plugin que falhou? Aí não basta avisar: aquele teste tem de aparecer como erro. Um teste que não rodou nunca pode parecer que passou.

**Segurança:** instalar um plugin é executar o código de quem o escreveu, com todas as suas permissões. Não existe proteção dentro do mesmo processo. A documentação precisa dizer isso com clareza.

**Experimente:** onde fica o `try`? Em volta do laço que carrega todos os plugins, ou dentro dele?

??? tip "Resposta"
    Dentro, um por plugin. Com o `try` por fora, o primeiro que falhar impede todos os seguintes de carregar.

## 🧪 Laboratório: `atalaia-plugin-exemplo`

Tempo estimado: 6 horas. É o projeto principal da semana, em um repositório separado, porque a ideia é provar que um pacote **de fora** funciona.

1. Crie com `uv init --package --name atalaia-plugin-exemplo` e registre o entry point no grupo `atalaia.checks`.
2. Escreva a regra `cpf_valido`. O CPF tem 9 números e 2 **dígitos verificadores**, calculados a partir dos outros:
    - multiplique os 9 primeiros por 10, 9, 8… até 2 e some;
    - calcule `soma * 10 % 11`. Se der 10, use 0. É o primeiro dígito;
    - repita com os 10 primeiros, multiplicando por 11 até 2. É o segundo.
3. Os testes, com números de exemplo gerados por essa conta:

    ```python title="tests/test_cpf.py"
    import pytest

    from atalaia_plugin_exemplo.cpf import cpf_valido


    @pytest.mark.parametrize("cpf", ["529.982.247-25", "52998224725", "111.444.777-35"])
    def test_validos(cpf):
        assert cpf_valido(cpf)


    @pytest.mark.parametrize("cpf", ["529.982.247-24", "111.111.111-11", "123", "", "abc.def.ghi-jk"])
    def test_invalidos(cpf):
        assert not cpf_valido(cpf)
    ```

    O `111.111.111-11` passa na conta, mas nunca foi emitido. Precisa de uma regra só para ele.

4. **Dados pessoais:** use só números gerados pela conta, nunca o CPF de alguém. E lembre da semana 34: a amostra desta regra mostra CPFs no relatório. Que tal sair mascarada?
5. Em um ambiente **novo**, instale o `atalaia` e o plugin e confirme que a regra aparece. No seu ambiente de sempre, algo esquecido pode fazer funcionar por acaso.
6. Escreva o passo a passo "como criar o seu plugin". Publique a `v0.1.0`.

**Desafio de velocidade:** uma função Python por linha é lenta. Meça com 1 milhão de CPFs e tente escrever a mesma conta em SQL. Na semana 26, a diferença foi de 11 vezes.

## 🗼 No `atalaia`: sua vez

1. Uma função que carrega os plugins, com o `try` no lugar certo.
2. Testes mínimos: nenhum plugin instalado; um bom; um que falha ao carregar; dois com o mesmo nome; um que falha ao rodar. Para simular sem instalar nada, faça a função **receber** a lista de entry points.
3. `atalaia plugins` lista o que foi encontrado, a versão e os que falharam.
4. "Meus testes": regras em SQL com parâmetros, em uma pasta do projeto da pessoa. Use a mesma prateleira da semana 35. A mesma proteção de nomes e valores da semana 33 vale aqui.
5. Escreva `docs/plugins.md`, com o aviso de segurança.
