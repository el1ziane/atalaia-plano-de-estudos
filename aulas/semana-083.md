Você tem um computador, e o Atalaia precisa rodar em três sistemas. Um robô no GitHub constrói os três ao mesmo tempo, a cada versão. E a pessoa que baixa precisa ter motivo para **confiar** no arquivo.

## Uma matriz de robôs

- 🎬 [GitHub Actions workflows on Mac, Windows and Linux](https://www.youtube.com/watch?v=oW5MOjv6kBo)
- 🎬 [GitHub Actions: Matrix Strategies](https://www.youtube.com/watch?v=MBpyouQtY_M)
- 📄 [GitHub](https://v2.tauri.app/distribute/pipelines/github/) (Tauri, em inglês)

Você já usou a matriz na semana 17, para testar várias versões do Python. Agora, a lista é de **sistemas**:

```yaml title=".github/workflows/release.yml"
name: release
on:
  push:
    tags: ["v*"]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  construir:
    strategy:
      fail-fast: false
      matrix:
        sistema: [windows-latest, macos-latest, ubuntu-22.04]
    runs-on: ${{ matrix.sistema }}
    steps:
      - uses: actions/checkout@v7
      - name: Bibliotecas do Linux
        if: runner.os == 'Linux'
        run: |
          sudo apt-get update
          sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf xdg-utils
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: pnpm
      - uses: dtolnay/rust-toolchain@stable
      - uses: swatinem/rust-cache@v2
        with:
          workspaces: ./src-tauri -> target
      - run: pnpm install --frozen-lockfile
      - uses: tauri-apps/tauri-action@v1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tagName: ${{ github.ref_name }}
          releaseName: Versão ${{ github.ref_name }}
          releaseDraft: true
```

O que merece atenção:

- **`fail-fast: false`**: se o Windows falhar, os outros continuam. Você vê todos os problemas de uma vez.
- **`ubuntu-22.04`**, e não o mais novo: um programa feito em um Linux antigo roda nos novos, e o contrário não.
- **`macos-latest`** é o processador novo, da Apple. Para os Macs com Intel, há mais uma linha, com `--target x86_64-apple-darwin`. O seu motor em Python também precisa ser construído para ele.
- **`releaseDraft: true`**: nasce como rascunho. Você baixa, testa e **só então** publica.
- **O cache do Rust**: sem ele, cada construção demora muitos minutos.

As actions de terceiros veem os seus segredos. Prenda-as pelo código do commit, e não pelo nome da versão, como na semana 17.

**Experimente:** a versão está no `tauri.conf.json`, no `Cargo.toml`, no `package.json` e na tag. Como não esquecer uma?

??? tip "Resposta"
    Tenha menos lugares: o `tauri.conf.json` pode apontar para o `package.json`, com `"version": "../package.json"`. E um passo no começo do workflow compara com a tag e falha se for diferente. Um erro em 5 segundos é melhor do que em 20 minutos.

## A impressão digital do arquivo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Artifact attestations](https://docs.github.com/pt/actions/concepts/security/artifact-attestations) (GitHub, em português)

O hash da semana 71 serve aqui também. Você publica o SHA-256, e quem baixa confere:

```bash
sha256sum --check SHA256SUMS      # Linux
shasum -a 256 Atalaia.dmg         # macOS
```

No Windows, `Get-FileHash Atalaia.exe`.

O que isso prova? Que o arquivo chegou **inteiro**. E o que não prova? Se alguém invadir a página da release, troca o arquivo **e** o hash. Para isso, há as *attestations*: o GitHub assina a frase "este arquivo saiu deste workflow, deste commit". A pessoa confere com `gh attestation verify`.

## Assinatura de código

- 🎬 [Certificados de Assinatura de Código](https://www.youtube.com/watch?v=bwjBqrO4sZs)
- 🎬 [What's new in notarization for Mac apps](https://www.youtube.com/watch?v=_iCVWEeF90I)
- 📄 [Code signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options) (Microsoft, em inglês)
- 📄 [macOS Code Signing](https://v2.tauri.app/distribute/sign/macos/) (Tauri, em inglês)

Sem assinatura, o Windows mostra "o Windows protegeu o computador", e o macOS diz que o aplicativo não pode ser aberto. A pessoa desiste, e com razão.

**Assinar** é pôr o seu nome, conferido por uma empresa, de um jeito que quebra se o arquivo mudar. Não diz que o programa é bom. Diz **de quem** é.

O cenário em dezembro de 2026:

| Caminho | Custo | Para nós |
|---|---|---|
| Loja da Microsoft, em MSIX | Grátis | Sem avisos. Exige outro empacotamento |
| Azure Artifact Signing | ~US$ 10/mês | Pessoas: só EUA e Canadá |
| Certificado OV | US$ 150 a 300/ano | Aceita o mundo todo |
| **SignPath Foundation** | **Grátis** | Só para código aberto, com regras |
| Apple Developer | US$ 99/ano | O único caminho completo no macOS |

O SignPath é o mais promissor para o Atalaia. [Leia as condições](https://signpath.org/terms): a licença precisa ser aberta, o projeto precisa ser mantido e já ter versões, e o próprio robô precisa construir.

**Mesmo assinado, o aviso pode aparecer** no começo. O Windows soma **reputação**, e ela cresce com os downloads, sempre com a mesma assinatura. Os certificados mais caros, os EV, já não pulam essa fila.

No macOS, há mais um passo, a **notarização**: a Apple recebe o arquivo, procura problemas e devolve um selo. Sem a conta paga, use ao menos a assinatura *ad hoc* que o Tauri explica. Sem ela, os Macs novos dizem que o arquivo está "danificado".

Para a beta, é honesto **não** assinar e explicar no README o que a pessoa vai ver. Mostre a tela, diga por que aparece, e ensine a conferir o hash. E não ensine ninguém a **desligar** a proteção do computador.

**Experimente:** a chave que assina vazou. O que muda, se comparar com uma senha que vazou?

??? tip "Resposta"
    Quem a tem publica um vírus **com o seu nome**, e ele parece legítimo. Trocar não basta: é preciso **revogar** o certificado, e as versões antigas podem passar a dar erro. Por isso, a chave não fica no seu computador nem no Git, e os serviços novos nem a mostram para você.

## Atualização automática

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Updater](https://v2.tauri.app/plugin/updater/) (Tauri, em inglês)

Ninguém volta ao site para ver se há versão nova. O plugin de atualização pergunta em um endereço, compara as versões e baixa.

```bash
pnpm tauri add updater
pnpm tauri signer generate -w ~/.tauri/atalaia.key
```

O segundo comando cria **outro** par de chaves, só para as atualizações. A pública vai no `tauri.conf.json`, e a privada, nos segredos do GitHub. Aqui não há escolha: o Tauri **recusa** uma atualização sem assinatura.

**Guarde a chave privada em dois lugares seguros.** Se perder, quem já instalou **nunca mais** recebe uma atualização sua. Terá de baixar tudo de novo.

O endereço pode ser um arquivo na própria release: `https://github.com/voce/repo/releases/latest/download/latest.json`. O `tauri-action` gera esse arquivo.

**Boas maneiras:**

- pergunte antes, mostre o que mudou e aceite um "depois";
- nunca reinicie no meio de uma execução;
- diga no README que o programa consulta esse endereço. É uma conexão que a pessoa tem o direito de conhecer, e de desligar.

**E os dados da pessoa?** A versão nova abre arquivos da velha. Antes de mudar o formato, **copie**. Você tem as migrações da semana 60: teste com um arquivo de **cada** versão já publicada, guardado no Git.

## 🧪 Laboratório: `lab-release-matriz`

Tempo estimado: 3 horas.

1. Um programa mínimo, que só diz a versão e o sistema. O produto é o workflow.
2. Uma tag dispara os três, e a release nasce como **rascunho**, com os artefatos e o `SHA256SUMS`.

    ??? tip "Pista: três robôs, um arquivo de hashes"
        Cada um só vê o próprio arquivo. Junte com `upload-artifact` e um quarto trabalho, com `needs: construir`, que baixa tudo, calcula e cria a release. Só ele precisa de permissão de escrita.

3. Quebre um dos sistemas de propósito. A release foi criada pela metade? Deveria?
4. Baixe pelo **navegador** e abra. O aviso do sistema só aparece assim: ele marca o que veio da internet. Fotografe para o README.
5. Meça o tempo com e sem o cache.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-83`.

1. A ordem importa: primeiro o motor, com o PyInstaller; depois a tela; e só então o Tauri. Cada sistema constrói o **seu** motor. O teste de fumaça da semana 82 roda no meio.
2. Escreva o `docs/assinatura.md`: o que escolheu para a beta, quanto custa, o que muda para a 1.0 e quem guarda cada chave.
3. O exercício da atualização: instale a versão anterior, salve três fluxos, atualize e abra os três.

    ??? tip "Pista: testar sem publicar"
        O `endpoints` pode apontar para um servidor seu, na própria máquina. Ele exige HTTPS, a não ser que você ligue a opção `dangerousInsecureTransportProtocol`. O nome é um aviso: só em uma configuração de teste, que nunca chega à release.

4. Se o motor está rodando, o instalador consegue trocar os arquivos dele? No Windows, um arquivo em uso não pode ser trocado. A semana 80 ajuda.
5. Na seção "Instalação" do README: um link por sistema, o tamanho, o aviso que vai aparecer e como conferir o hash.
