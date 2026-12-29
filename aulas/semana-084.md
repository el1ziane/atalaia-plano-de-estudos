O Atalaia vira um programa que se baixa e se abre. Antes de chamar gente, um robô confere se ele **abre mesmo**. E então vem a parte que nenhum robô faz: ver outra pessoa usar.

## O que testar no aplicativo pronto

- 🎬 [Smoke test: testes iniciais para garantir a estabilidade](https://www.youtube.com/watch?v=Mpa30aWK5YE)
- 📄 [WebDriver](https://v2.tauri.app/develop/tests/webdriver/) (Tauri, em inglês)

Você já tem testes no motor, na tela e no Rust. Não repita tudo no aplicativo instalado: é lento e frágil. Teste só o que **só quebra ali**:

- a pasta do motor foi junto, e no lugar certo;
- as permissões e a CSP deixam a tela falar com ele;
- a janela fecha, e ninguém fica para trás.

| Teste | Onde | Quantos |
|---|---|---|
| Regras do motor | `pytest` | Centenas |
| Telas, com dados simulados | Vitest | Dezenas |
| Tela e motor de verdade, no navegador | Playwright | Uns dez |
| **Aplicativo instalado** | Fumaça | **Um ou dois** |

O **teste de fumaça** tem esse nome por causa da eletrônica: ligue na tomada e veja se sai fumaça. Se sair, nem adianta testar o resto.

Para ir além da fumaça, e clicar em botões dentro da janela, a documentação do Tauri recomenda o WebdriverIO, que hoje funciona nos três sistemas. Deixe para quando a fumaça não bastar.

**Experimente:** todos os testes passam, e o aplicativo instalado não abre no computador da sua prima. O que há de diferente lá?

??? tip "Resposta"
    Quase tudo o que você não vê: não tem Python, nem Rust, nem as bibliotecas que você instalou; o nome de usuário tem espaço ou acento; a pasta não aceita escrita; o antivírus é outro. Por isso o teste roda em uma máquina **limpa**, a partir do instalador, e não da pasta do projeto.

## Uma janela sem tela

- 🎬 [Smoke tests: aumentando as chances dos fluxos principais](https://www.youtube.com/watch?v=mHjrqMDjx4Q)
- 📄 [Continuous Integration](https://v2.tauri.app/develop/tests/webdriver/ci/) (Tauri, em inglês)

O robô do GitHub não tem monitor. No Linux, o **Xvfb** finge um: desenha na memória. O teste de fumaça roda lá dentro:

```bash
sudo apt-get install -y xvfb openbox xdotool wmctrl imagemagick
xvfb-run -a bash -c 'openbox & sleep 1; python3 fumaca.py ./meu-app "Meu App" meu-motor'
```

O **openbox** é um gerenciador de janelas mínimo. Sem um, ninguém atende ao pedido educado de "fechar", e o teste falha por um motivo que não é seu.

**Nunca use uma espera fixa.** Você viu isso com o Playwright, na semana 62. Pergunte várias vezes, com um limite.

E, quando falhar, você não estará lá para ver. Tire uma **foto da tela** e guarde os registros como artefatos, mesmo no erro, com `if: always()`.

## Beta: pronta para gente curiosa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Semantic Versioning](https://semver.org/lang/pt-BR/) (documentação oficial, em português)

**Beta** quer dizer: funciona, tem defeitos, e conto com você para achá-los. Não quer dizer: não testei.

A lista antes de publicar:

- [ ] Instala em uma máquina limpa, nos três sistemas (ou diga quais você testou)
- [ ] Abre, roda um exemplo que vem junto e fecha
- [ ] Desinstala, e os fluxos da pessoa **não** somem sem ela pedir
- [ ] Um arquivo da versão anterior abre
- [ ] O `CHANGELOG.md` conta o que mudou, para quem usa, e o que ainda não funciona
- [ ] As licenças vão junto
- [ ] Há um jeito fácil de reclamar

O último item merece um botão: "Relatar um problema" abre uma issue já preenchida com a versão e o sistema. Mostre à pessoa **o que** vai junto, antes de enviar. E nunca os dados dela.

O número: `v0.5.0`. O zero na frente já avisa que as coisas mudam. Marque também a caixa *pre-release* no GitHub.

## Ver alguém usar

- 🎬 [Testes de usabilidade](https://www.youtube.com/watch?v=vk2hvacAdFk)
- 📄 [Usability Testing 101](https://www.nngroup.com/articles/usability-testing-101/) (Nielsen Norman Group, em inglês)

Você praticou com as telas, na semana 62. Agora é com o programa inteiro, **desde o download**. É na instalação que se perde mais gente, e quem fez nunca vê.

Um roteiro de 10 minutos:

1. "Aqui está o link. Instale e me diga o que está pensando."
2. "Este arquivo tem um problema. Descubra qual, com o programa."
3. "Mude uma coisa e rode de novo."
4. "O que você achou que ia acontecer, e não aconteceu?"

Use um arquivo **sintético**, preparado com um problema conhecido. Nunca o de verdade, seu ou dela.

**Do relato à issue.** A pessoa diz "ficou estranho". Você escreve:

- o que ela tentou fazer;
- o que aconteceu, e o que ela esperava;
- quantas pessoas, de quantas, tropeçaram ali.

Depois, a prioridade. Uma régua simples: **impede** de continuar, **atrasa** ou **incomoda**. Dentro de cada uma, primeiro o que aconteceu com mais gente. E separe o **problema** da **solução** que a pessoa sugeriu: "põe um botão vermelho" quer dizer "não achei onde clicar".

**Experimente:** duas das três pessoas pediram o mesmo recurso novo. Ele entra na `v0.5.0`?

??? tip "Resposta"
    Agradeça, anote e espere. A pergunta da beta é "o que existe funciona?". Se as duas pediram porque não acharam o que **já** existe, aí é um problema de agora. Cada recurso novo antes da versão empurra a data e traz defeitos.

## 🧪 Laboratório: `lab-desktop-e2e`

Tempo estimado: 3 horas.

1. Use o aplicativo da semana 80. Escreva o `fumaca.py`: abre, espera a janela, confere o motor, fecha e confere que **não sobrou ninguém**.

    ??? tip "Pista: as ferramentas do Linux"
        `xdotool search --onlyvisible --name …` acha a janela. `wmctrl -c …` pede para fechar, como o clique no X. `pgrep -f …` procura o motor.

    ??? success "Uma solução possível"
        ```python title="fumaca.py"
        """Teste de fumaça: o aplicativo abre, mostra a janela, fecha e não deixa ninguém para trás."""

        import subprocess
        import sys
        import time


        def esperar(pergunta, segundos: float = 20):
            limite = time.monotonic() + segundos
            while time.monotonic() < limite:
                if resposta := pergunta():
                    return resposta
                time.sleep(0.2)
            return None


        def saida(*comando: str) -> str:
            return subprocess.run(comando, capture_output=True, text=True).stdout.strip()


        def main(executavel: str, titulo: str, motor: str) -> int:
            app = subprocess.Popen([executavel])
            try:
                janela = esperar(lambda: saida("xdotool", "search", "--onlyvisible", "--name", f"^{titulo}$"))
                if not janela:
                    print("FALHOU: a janela não apareceu", file=sys.stderr)
                    return 1
                if not esperar(lambda: saida("pgrep", "-f", motor)):
                    print("FALHOU: o motor não abriu", file=sys.stderr)
                    return 1
                subprocess.run(["import", "-window", "root", "tela.png"], check=True)
                subprocess.run(["wmctrl", "-c", titulo], check=True)
                if esperar(lambda: app.poll() is not None) is None:
                    print("FALHOU: a janela não fechou", file=sys.stderr)
                    return 1
                if orfao := saida("pgrep", "-f", motor):
                    print(f"FALHOU: sobrou o motor, processo {orfao}", file=sys.stderr)
                    return 1
            finally:
                app.kill()
            print("passou: abriu, fechou e não sobrou ninguém")
            return 0


        if __name__ == "__main__":
            sys.exit(main(*sys.argv[1:]))
        ```

        Rodei com o aplicativo da semana 80: `passou: abriu, fechou e não sobrou ninguém`.

2. **Teste o teste.** Tire o `Drop` do motor e a leitura da entrada. O teste tem de ficar vermelho. Se continuou verde, ele não serve.
3. Rode na CI, com a foto da tela como artefato.
4. O relatório é o resumo do próprio GitHub: escreva em `$GITHUB_STEP_SUMMARY` o tempo até a janela aparecer.
5. No README, diga o que o teste **não** cobre. Windows e macOS, por exemplo.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-84`.

1. O teste de fumaça roda sobre o **instalador** da semana 83, e não sobre a pasta do projeto. No Linux, instale o `.deb` em um contêiner limpo.
2. Acrescente um passo ao teste: abrir o exemplo e obter um resultado. Como, sem clicar?

    ??? tip "Pista"
        O programa pode aceitar um arquivo como argumento, que é o que acontece no duplo clique. E o motor tem uma API, com um registro do que rodou.

3. Escreva o `docs/beta.md`: o que testar, o que já se sabe que falha e como reclamar.
4. Aplique o roteiro com 3 pessoas. Conte antes que você está testando o **programa**, e não a pessoa.
5. Transforme os relatos em issues, com prioridade. Conserte **só** os que impedem. Publique a **v0.5.0**.

**Checkpoint:** a beta está no ar. Volte às três perguntas da semana 78 e responda de novo, agora com a experiência.

E escreva o post do blog da trilha: **"Rust, Tauri e um instalador para 3 sistemas"**.
