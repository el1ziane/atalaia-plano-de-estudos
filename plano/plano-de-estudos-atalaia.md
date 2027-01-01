# Atalaia: plano completo de estudos e construção

> **A torre de vigia dos seus dados** · *The watchtower for your data*

Plataforma **open source, local-first e muito rápida** de qualidade de dados, com testes plug and play e reutilizáveis, ML gratuito para sugerir testes e detectar anomalias, e editor visual de workflows (estilo Alteryx/KNIME), em **aplicativo desktop** e em **modo servidor self-hosted** (Docker, Kubernetes e Airflow), com catálogo, linhagem, governança, conectores e integração com dbt.

Este plano parte do **zero em programação** e termina no projeto completo. Duração: **193 semanas de conteúdo, com ~10 h por semana, mais ~20% de semanas de folga (cerca de 232 semanas de calendário, ~4,4 anos)**, em quatro fases: **Fase 1 (semanas 1–90)**, motor e aplicativo desktop; **Fase 2 (91–144)**, plataforma servidor com Docker, Kubernetes, Airflow, dbt, catálogo, governança e conectores; **Fase 3 (145–162)**, trilhas avançadas opcionais; **Fase 4 (163–193)**, IA aplicada aos dados, agentes com MCP, engenharia de dados sênior, nuvem na prática com AWS e Databricks. A Fase 4 pode vir logo depois da semana 144, antes da Fase 3. Se tiver menos tempo, mantenha a ordem e estique o calendário.

**Objetivo de carreira:** este plano foi pensado como portfólio de longo prazo. Cada semana termina em um **mini-projeto público no GitHub**, cada trilha em um **post no blog** (seção 3.2), e a plataforma em si é o projeto principal. O ritmo é lento de propósito: o que conta é a evolução visível e o que você consegue explicar e reproduzir.

---

## Como ler este plano

- O plano tem **28 trilhas** (T0 a T27), cada uma com semanas numeradas, mais cinco **trilhas paralelas** de +2 h por semana: **G** (qualidade e governança de dados), **D** (Docker), **C** (computação e algoritmos), **F** (linguagem de fórmulas) e **P** (produto e UX), na seção 3.1.
- **Toda semana tem um mini-projeto em repositório próprio.** A partir da T5, o mini-projeto é pequeno (até ~3 h) e o resto do tempo vai para o repositório principal (`atalaia`).
- **Blog e carreira:** a seção 3.2 explica como transformar cada trilha em um post e cada marco em oportunidade.
- Toda semana abre com **Em palavras simples** (a ideia principal, sem termos difíceis) e segue com três blocos: **Tópicos de estudo**, **Exercícios** (pelo menos três) e **Projeto no Git**. No fim de cada trilha há um **Checkpoint** e as **Perguntas para se testar**: se você consegue responder em voz alta, sem consultar, pode seguir.
- Tempo por semana (~10 h): 2 h de estudo, 5 h de exercícios, 2 h de projeto Git (README, testes, publicação) e 1 h de revisão.
- Cada trilha traz uma tabela-resumo e **recursos sugeridos**, marcados com 🎓 quando oferecem **certificado**.
- Seções de apoio: **2** traz o modo servidor, o OpenMetadata × dbt e a comparação com Java; o **Apêndice A** detalha a semana 31, o **Apêndice B** lista os conectores, o **Apêndice C** é o glossário e o **Apêndice D** reúne as colas rápidas.
- **Curso opcional:** as semanas 1 a 193 têm uma aula com explicação, vídeos, leituras e laboratório no [site do plano](https://el1ziane.github.io/atalaia-plano-de-estudos/curso/).
- **Estuda em uma instituição de ensino?** A seção 1.3 diz o que ativar do pacote de estudante do GitHub, e em qual semana.
- **Flashcards:** cada semana concluída no site libera um [baralho de perguntas e respostas](https://el1ziane.github.io/atalaia-plano-de-estudos/flashcards/).
- **Começando do zero?** Prepare o computador com a seção 1.2 antes da semana 1.
- Em **Projeto no Git** cada semana indica repositório, commits esperados, conteúdo mínimo e versão. Nomes, estruturas, modelo de README, comandos e boas práticas estão na **seção 1.1**.

---

## 1. Regras do jogo

1. **Toda semana termina com algo publicado no GitHub.** Os exercícios são a prática (ficam na sua pasta de trabalho e viram os arquivos do projeto); o que se publica é o bloco **Projeto no Git** da semana. Veja "Onde cada coisa vai" na seção 1.1. Sem publicar, a semana não está concluída.
2. **Estudo curto, prática longa.** Por semana: ~2 h de estudo, ~5 h de prática, ~1 h de testes, ~1 h para README e publicação, ~1 h de revisão.
3. **Construa em fatias verticais.** Sempre algo que roda de ponta a ponta, mesmo que simples.
4. **Meça antes de otimizar.** Performance é requisito do projeto, mas só otimizamos com benchmark.
5. **Não pule checkpoints.** Cada trilha termina com um mini-projeto que prova que você domina o assunto.
6. **Nada da empresa nos repositórios públicos.** Código, dados, nomes de tabelas, configurações e segredos do seu trabalho não vão para o GitHub. Use dados sintéticos e exemplos próprios, e confirme a política da empresa sobre contribuir com open source.

### Definição de pronto de um exercício (checklist de publicação; detalhes na seção 1.1)

- [ ] Repositório público com nome claro (ex.: `py-02-adivinha-numero`)
- [ ] `README.md`: o que faz, como instalar, como rodar, o que aprendi
- [ ] `LICENSE` (MIT nos exercícios; Apache-2.0 no Atalaia)
- [ ] `.gitignore` correto, sem arquivos grandes ou senhas
- [ ] Pelo menos 1 teste automatizado (a partir da trilha 2)
- [ ] Commits pequenos, com mensagens claras (`feat:`, `fix:`, `docs:`)
- [ ] Tag de versão (`v0.1.0`) quando o exercício estiver concluído
- [ ] Uma linha no repositório `estudo-diario` com o que foi feito na semana

**Dica de portfólio:** fixe (pin) no perfil do GitHub os 6 melhores repositórios e mantenha o `estudo-diario` como histórico público da sua evolução.

## 1.1 Guia de publicação no Git (vale para todos os repositórios)

### Onde cada coisa vai (exercícios, projetos e diário)

Os **exercícios** não são repositórios. Eles são a prática da semana: você os faz em uma pasta de trabalho no seu computador. O que vai para o GitHub é o que o bloco **Projeto no Git** da semana pede, e os exercícios viram partes dele (arquivos, pastas, funções, testes).

| O quê | Onde fica | Quando |
|---|---|---|
| Exercícios da semana (prática) | Pasta de trabalho local. Eles viram arquivos do projeto da semana | Toda semana |
| Projeto da semana (Python, web, React, Rust) | **Um repositório por tema**, com o nome do bloco (`py-04-agenda-contatos`, `web-02-css-layout`). Todos os exercícios daquele tema entram nele, em pastas ou arquivos separados (`exercicios/01-...`) | Semanas de T1 a T4 e semanas de web, React e Rust |
| Projeto que cresce por várias semanas | **O mesmo repositório**, com uma branch e um pull request por semana (`feat/semana-NN`). Exemplos: `csv-doctor`, `sql-lab` | Quando o bloco diz "já existe" |
| Mini-projeto da semana | **Repositório próprio**, pequeno (até ~3 h), com README e tag `v0.1.0` | Toda semana a partir da T5 |
| Contribuição ao projeto principal | **`atalaia`** (branch + pull request) | A partir da semana 31 |
| Registro do que estudou | **`estudo-diario`**: um arquivo `semanas/semana-NN.md` por semana, com links para o que publicou | Toda semana |

**Regras práticas**
- Se um tema tem 3 exercícios, é **1 repositório com 3 pastas**, não 3 repositórios.
- Dois exercícios sem relação não precisam de repositório novo: coloque em um repositório de laboratório (`sql-lab`, `algo-lab`, `lab-...`) em pastas separadas.
- Cada semana deve ter ao menos **um commit publicado** e **uma linha no `estudo-diario`**. Isso mantém o perfil do GitHub ativo sem inflar o número de repositórios.
- Não deixe para publicar no fim do mês: publique no fim de cada semana.

**Nome do projeto: Atalaia.** *Atalaia* é a torre de vigia e também a pessoa que vigia do alto: o projeto vigia a qualidade dos dados. A identidade é brasileira de propósito, sem preocupação em soar bem em inglês. O nome vale para a plataforma, o pacote Python (`atalaia`), a CLI (`atalaia run`) e o repositório principal (`atalaia`). Antes da primeira publicação pública, confirme que o nome está livre no GitHub, no PyPI, no npm e como domínio, e busque "Atalaia" no INPI (classes 9 e 42) e no Google com "software" e "dados". Na checagem de 15/12/2026, `atalaia` estava livre no PyPI, no npm e no crates.io (GitHub, domínio e marca não foram verificados). **Slogan:** "A torre de vigia dos seus dados" (em inglês: "The watchtower for your data"). Use o slogan sob o título do README, no campo About do GitHub, na página do blog e nos perfis. Explique a origem no README: "*Atalaia*: torre de vigia; quem vigia do alto." Não use `atalaya` (grafia espanhola), que já existe no PyPI e no npm.

**O significado bíblico de "atalaia".** Nas Bíblias em português (Almeida), *atalaia* é o **vigia**, a sentinela posta no alto de um muro ou de uma torre para ver o perigo chegar e **avisar o povo**. A imagem aparece em vários textos:
- **Ezequiel 33:2-7:** quando um inimigo se aproxima, o atalaia **toca a trombeta** e avisa o povo; se ele vê o perigo e não avisa, é responsável por isso. Em 33:7 (NAA): "Quanto a você, filho do homem, eu o constituí por atalaia sobre a casa de Israel. Portanto, você ouvirá a palavra da minha boca e lhes dará aviso da minha parte."
- **Isaías 21:11-12:** o vigia é perguntado sobre a noite e responde que vem a manhã (a imagem do vigia que espera o amanhecer, também em Salmos 130:6).
- No hebraico, o vigia de Ezequiel é o *tsofeh* (o que observa à distância), e o de Isaías 21:11 é o *shomer* (o que guarda). Confirme no texto hebraico antes de citar em público.

**O que isso inspira no produto** (use como narrativa, não como regra):
- **Vigiar** os dados o tempo todo: monitoramento e testes agendados.
- **Ver de longe:** o perfil dos dados e a detecção de anomalias.
- **Tocar a trombeta:** os alertas (e-mail, Slack, webhook) quando um teste falha.
- **Ser responsável pelo aviso:** quem vigia precisa avisar a tempo, com a informação certa.

Se usar essa história no README ou no blog, deixe-a curta e opcional, em uma seção "Sobre o nome". O projeto é aberto ao público de qualquer crença, então a explicação do sentido pode valer sem exigir adesão a nenhuma. Sugestão de texto: *"Atalaia é a torre de vigia, e quem vigia do alto para avisar o perigo a tempo. Em português bíblico, é também o vigia que toca a trombeta (Ezequiel 33). O projeto vigia seus dados e avisa quando algo sai do esperado."*

**Mascote: Quero, o quero-quero.** O mascote é um **quero-quero**, ave brasileira dos campos conhecida como "sentinela do pampa": fica de olho no território e **dá o alarme em voz alta** quando algo se aproxima, como o atalaia que toca a trombeta. É um desenho original, em estilo plano, nas cores da marca, com o sinal de alerta saindo do bico. O nome "Quero" vem do apelido da ave.
- **Arquivos** (pasta `docs/assets/`): `atalaia-mascote-quero.svg` (corpo inteiro), `atalaia-mascote-na-torre.svg` (vigiando do alto da torre) e `atalaia-mascote-avatar.svg` (foto de perfil do GitHub e das redes) e as **poses** `atalaia-quero-inspecionando.svg` (perfil dos dados), `atalaia-quero-passou.svg` (teste passou) e `atalaia-quero-falhou.svg` (teste falhou, com alerta).
- **Onde usar:** topo do README (junto do logo), página 404 ("Quero não achou essa página"), estados vazios da interface ("Nenhum teste ainda: o Quero está de olho"), alertas de teste que falhou, adesivos e a capa dos posts do blog.
- **Regra de uso:** o logo é a marca oficial; o mascote é apoio e personalidade, nunca substitui o logo em lugares formais (documentação, PyPI, pacote).
- **Licença dos desenhos:** como são originais, você escolhe. Uma opção comum é CC BY 4.0 para o mascote (quem usar precisa dar crédito) e manter o logo com uso restrito ao projeto. Escreva a escolha em `docs/assets/LICENSE.md`.

### Nome do repositório
- Letras minúsculas, palavras separadas por hífen, sem acento nem espaço, curto e descritivo.
- Prefixos: `py-NN-tema` (exercícios de Python), `web-NN-tema`, `react-NN-tema`, `rust-tema`, `atalaia-tema` (experimentos e mini-projetos ligados ao Atalaia), `lab-tema` (laboratórios de tecnologia, como Helm ou Tauri), `algo-lab` (algoritmos), `atalaia` (projeto principal) e `atalaia-plugin-*` ou `atalaia-connector-*` (extensões).
- Se o nome já existir, acrescente o tema, nunca números aleatórios.

### Configuração no GitHub ao criar o repositório
1. **Visibilidade:** público.
2. Marque **Add a README file**, escolha **.gitignore** da linguagem e **licença** (MIT nos exercícios, Apache-2.0 no `atalaia`).
3. Preencha **About**: descrição de uma linha (o campo "Descrição" de cada semana), **topics** (os tópicos indicados) e, se houver, o link da página publicada.
4. Em **Settings > Pages**, ative o GitHub Pages quando o exercício for uma página web.

### Estrutura padrão de arquivos
```
nome-do-repo/
├── README.md            # obrigatório
├── LICENSE              # obrigatório
├── .gitignore           # obrigatório
├── pyproject.toml       # Python (a partir da semana 9)
├── src/nome_do_pacote/  # código (exercícios simples podem ter só um .py na raiz)
├── tests/               # testes (a partir da semana 11)
├── exemplos/            # arquivos de entrada e saída de exemplo
├── docs/                # documentação e imagens (opcional)
└── .github/workflows/   # CI (a partir da semana 17)
```

### Modelo de README (padrão da comunidade, com emojis)

Segue o padrão usado nos projetos open source mais populares: cabeçalho centralizado, *badges* do [shields.io](https://shields.io), sumário e **um emoji por título de seção**. Referências para se inspirar: o repositório **Best-README-Template** (othneildrew), a lista **awesome-readme** (matiassingers) e o editor online **readme.so**.

Regras do padrão:
- Um emoji por seção, sempre o mesmo para a mesma seção (tabela abaixo).
- Só coloque *badges* do que existe de verdade (CI só depois de criar o workflow).
- Um GIF ou captura de tela logo no topo vale mais que parágrafos.
- Exercícios: português. `atalaia` e plugins: **inglês** em `README.md` e português em `README.pt-BR.md`, com link entre os dois.
- Nos exercícios, "O que aprendi" é obrigatório; "Roadmap" e "Contribuindo" são opcionais.

| Emoji | Seção | Emoji | Seção |
|---|---|---|---|
| 📖 | Sobre | 🧪 | Testes |
| ✨ | Funcionalidades | 🗂️ | Estrutura do projeto |
| 🎬 | Demonstração | 🗺️ | Roadmap |
| 🛠️ | Tecnologias | 🤝 | Contribuindo |
| 📋 | Requisitos | 📚 | O que aprendi |
| 📦 | Instalação | 🙏 | Agradecimentos |
| 🚀 | Como usar | 📄 | Licença |
| 👩‍💻 | Autora | | |

````markdown
<div align="center">

# 🧪 nome-do-repo

**Uma frase de impacto dizendo o que o projeto faz e para quem.**

![Licença](https://img.shields.io/github/license/SEU-USUARIO/nome-do-repo?style=flat-square)
![CI](https://img.shields.io/github/actions/workflow/status/SEU-USUARIO/nome-do-repo/ci.yml?branch=main&style=flat-square&label=CI)
![Python](https://img.shields.io/badge/python-3.12%2B-blue?style=flat-square&logo=python&logoColor=white)
![Último commit](https://img.shields.io/github/last-commit/SEU-USUARIO/nome-do-repo?style=flat-square)
![Stars](https://img.shields.io/github/stars/SEU-USUARIO/nome-do-repo?style=flat-square)

[Demonstração](#-demonstração) · [Instalação](#-instalação) · [Como usar](#-como-usar) · [Contribuindo](#-contribuindo)

</div>

---

## 📑 Sumário
- [Sobre](#-sobre)
- [Funcionalidades](#-funcionalidades)
- [Demonstração](#-demonstração)
- [Tecnologias](#️-tecnologias)
- [Requisitos](#-requisitos)
- [Instalação](#-instalação)
- [Como usar](#-como-usar)
- [Testes](#-testes)
- [Estrutura do projeto](#️-estrutura-do-projeto)
- [O que aprendi](#-o-que-aprendi)
- [Roadmap](#️-roadmap)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

## 📖 Sobre
Dois ou três parágrafos: que problema resolve, para quem e por que existe.
> Exercício da semana N do plano de estudos.

## ✨ Funcionalidades
- ✅ Funcionalidade pronta
- ✅ Outra funcionalidade pronta
- 🚧 Em desenvolvimento
- 📌 Planejada

## 🎬 Demonstração
![Demonstração](docs/demo.gif)

## 🛠️ Tecnologias
![Python](https://img.shields.io/badge/-Python-3776AB?style=flat-square&logo=python&logoColor=white)
![DuckDB](https://img.shields.io/badge/-DuckDB-FFF000?style=flat-square&logo=duckdb&logoColor=black)

## 📋 Requisitos
- Python 3.12+
- [uv](https://docs.astral.sh/uv/)

## 📦 Instalação
```bash
git clone https://github.com/SEU-USUARIO/nome-do-repo.git
cd nome-do-repo
uv sync
```

## 🚀 Como usar
```bash
uv run python src/programa.py --help
```
Mostre 2 ou 3 exemplos reais com a saída esperada.

## 🧪 Testes
```bash
uv run pytest
```

## 🗂️ Estrutura do projeto
```text
nome-do-repo/
├── src/        # código
├── tests/      # testes
└── docs/       # imagens e documentação
```

## 📚 O que aprendi
- 3 a 5 pontos com suas palavras.
- Um erro que cometi e como resolvi.

## 🗺️ Roadmap
- [x] Versão inicial
- [ ] Próxima melhoria

## 🤝 Contribuindo
Contribuições são bem-vindas! Leia o [CONTRIBUTING.md](CONTRIBUTING.md) e procure as issues com o rótulo `good first issue`.

## 🙏 Agradecimentos
- Materiais e projetos que ajudaram (links).

## 📄 Licença
Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).

## 👩‍💻 Autora
**Seu Nome**: [GitHub](https://github.com/SEU-USUARIO) · [LinkedIn](https://www.linkedin.com/in/SEU-PERFIL)
````

### .gitignore e o que nunca versionar
- Python: `__pycache__/`, `.venv/`, `.pytest_cache/`, `.ruff_cache/`, `*.pyc`, `dist/`, `*.egg-info/`.
- Node: `node_modules/`, `dist/`. Rust: `target/`.
- **Nunca** envie: código, dados ou configurações da empresa onde você trabalha, senhas, tokens, chaves, arquivo `.env`, dados pessoais ou de empresas, e arquivos grandes (acima de ~50 MB). Para dados grandes, publique um **script que gera dados sintéticos** ou o link do dataset. Se enviar um segredo por engano, troque a senha imediatamente (apagar o commit não basta).

### Commits (Conventional Commits)
- Formato: `tipo(escopo opcional): descrição no imperativo`, até ~72 caracteres. Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore`, `style`.
- Um commit = uma mudança lógica. Meta: 4 a 10 commits por exercício, commitando a cada passo que funciona.
- Exemplos: `feat: adiciona busca por nome`, `fix: trata arquivo inexistente`, `docs: explica como rodar os testes`.

### Branches e pull requests
- Semanas 1 a 2: trabalhe direto na `main`. A partir da semana 3 em repositórios novos, ainda pode usar a `main`.
- No `atalaia` (e em qualquer repositório que já tenha versão publicada) use **uma branch por semana**: `feat/semana-NN`, `fix/nome` ou `docs/nome`.
- Abra o **pull request** mesmo trabalhando sozinha: descreva o que mudou, como testar e anexe print/GIF. Revise o próprio PR antes de fazer o merge (prefira *squash and merge*).

### Tags, releases e changelog
- Versão semântica: `v0.1.0` (primeira versão funcional), `v0.2.0` (novas funções), `v0.2.1` (correções).
- Para publicar: `git tag v0.1.0 && git push --tags`, depois crie a **Release** no GitHub com notas (o que há de novo, como instalar, limitações).
- Mantenha o `CHANGELOG.md` com uma seção por versão (formato "Keep a Changelog").

### Integração contínua (CI)
A partir da semana 17, todo repositório com testes ganha `.github/workflows/ci.yml`. Modelo mínimo para Python (confira as versões atuais das actions):
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@v7
      - run: uv sync
      - run: uv run ruff check .
      - run: uv run pytest
```

### Passo a passo do primeiro envio
```
mkdir py-01-calculadora && cd py-01-calculadora
git init -b main
# crie os arquivos, rode o programa e teste
git add .
git commit -m "feat: adiciona calculadora com quatro operações"
git remote add origin git@github.com:SEU-USUARIO/py-01-calculadora.git
git push -u origin main
git tag v0.1.0 && git push --tags
```
Se criou o repositório no GitHub com README e licença, faça antes `git pull origin main --allow-unrelated-histories` ou clone o repositório e trabalhe dentro dele (mais simples).

### Checklist antes de dizer que está pronto
- [ ] Clonei o repositório em uma pasta nova e segui o README do zero: funcionou
- [ ] Testes passam e (quando houver) a CI está verde
- [ ] Nenhum segredo, dado pessoal ou arquivo grande no histórico
- [ ] Prints/GIFs e links funcionando; About e topics preenchidos
- [ ] Commits legíveis e uma linha nova no `estudo-diario`
- [ ] Tag criada quando a semana pede

### Organização do portfólio
- Crie o repositório com o **mesmo nome do seu usuário** e escreva nele um README de apresentação (aparece no seu perfil).
- **Fixe (pin) 6 repositórios**: `atalaia`, `csv-doctor`, `sql-data-quality-cookbook`, `mini-profiler`, `react-04-editor-de-nos` e `estudo-diario`.
- Use **Issues** como lista de próximos passos de cada repositório e um **GitHub Project** (quadro) com uma coluna por trilha.
- Modelo de entrada do `estudo-diario` (`semanas/semana-NN.md`): data, o que estudei, o que construí (com links), dificuldades e como resolvi, próximos passos.

---

## 1.2 Preparando o computador (passo a passo)

Faça isto uma vez, na semana 1. Leva cerca de 1 hora. Use o seu computador pessoal e a sua conta pessoal do GitHub, nunca os da empresa.

### O que você vai instalar

| Programa | Para que serve | Analogia |
|---|---|---|
| **Git** | Guardar o histórico do projeto | O "salvar versão" de tudo o que você faz |
| **VS Code** | Escrever código | O caderno |
| **uv** | Instalar o Python e as bibliotecas, muito rápido | A central de peças |
| **Python** | Rodar os seus programas | O motor |

**Por que uv?** Ele substitui vários programas (`pip`, `venv`, `pyenv`) por um só, e instala bibliotecas bem mais rápido. Menos coisas para decorar no começo.

### Instalar no Windows

Abra o **PowerShell** (menu Iniciar, digite "PowerShell") e cole uma linha por vez:

```powershell
winget install --id Git.Git -e
winget install --id Microsoft.VisualStudioCode -e
winget install --id astral-sh.uv -e
```

Feche o PowerShell e abra de novo, para ele reconhecer os programas novos.

### Instalar no macOS

Com o [Homebrew](https://brew.sh) instalado, abra o **Terminal** e rode:

```bash
brew install git uv
brew install --cask visual-studio-code
```

### Instalar no Linux (Ubuntu ou Debian)

```bash
sudo apt update && sudo apt install -y git curl
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Baixe o VS Code em [code.visualstudio.com](https://code.visualstudio.com).

### Instalar o Python e conferir

```bash
uv python install 3.13
git --version
uv --version
uv run --python 3.13 python --version
```

Se os três últimos comandos mostrarem um número de versão, está tudo pronto. Se aparecer "comando não encontrado", feche e abra o terminal e tente de novo.

### Apresentar-se ao Git

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
git config --global init.defaultBranch main
```

**Dica de privacidade:** esse e-mail aparece em todos os seus commits públicos. Em **Settings > Emails**, o GitHub oferece um endereço `noreply` para usar no lugar do seu.

### Ligar o computador ao GitHub (chave SSH)

A chave SSH funciona como um crachá: o GitHub reconhece o seu computador e não pede senha a cada envio.

```bash
ssh-keygen -t ed25519 -C "meu computador"
```

Aperte Enter para aceitar o local sugerido e crie uma senha curta. Depois mostre a parte **pública** da chave (a que termina em `.pub`):

```bash
cat ~/.ssh/id_ed25519.pub
```

Copie a linha inteira, abra **GitHub > Settings > SSH and GPG keys > New SSH key**, cole e salve. Teste com:

```bash
ssh -T git@github.com
```

A resposta deve trazer o seu nome de usuário. **Nunca compartilhe o arquivo sem `.pub`:** ele é a sua chave secreta.

### O primeiro programa

```bash
mkdir ola-atalaia
cd ola-atalaia
uv init --no-package
uv run main.py
```

O `uv init` cria um projeto com um programa de exemplo (`--no-package` pede a versão simples, com o arquivo `main.py`), e o `uv run` executa. Abra a pasta no VS Code com `code .`, troque a mensagem, salve e rode de novo. Você acabou de programar.

### Extensões úteis do VS Code

- **Python** e **Pylance** (Microsoft): completam o código e mostram erros
- **Ruff**: organiza o código ao salvar
- **Portuguese (Brazil) Language Pack**: menus em português
- **Markdown All in One**: ajuda a escrever READMEs

### Problemas comuns

| O que aparece | O que costuma ser | O que fazer |
|---|---|---|
| "comando não encontrado" ou "não é reconhecido" | O terminal foi aberto antes da instalação | Fechar e abrir de novo |
| `Permission denied (publickey)` | O GitHub não conhece a sua chave | Conferir se você colou o arquivo `.pub` |
| `ModuleNotFoundError` | A biblioteca não está neste projeto | `uv add nome-da-biblioteca` e rodar com `uv run` |
| `IndentationError` | Espaços fora do lugar | Usar sempre 4 espaços por nível |
| `fatal: not a git repository` | Você está na pasta errada | Conferir com `pwd` e entrar na pasta certa com `cd` |

---

## 1.3 Pacote de estudante do GitHub (o que ativar e quando)

O **GitHub Student Developer Pack** é um conjunto de benefícios gratuitos para quem estuda. Nada aqui é obrigatório: o plano inteiro funciona sem o pacote.

### Como pedir

1. Você precisa ter 13 anos ou mais, uma conta pessoal no GitHub e matrícula em um curso que dê diploma, como o ensino médio ou a faculdade.
2. Abra as [configurações de benefícios](https://github.com/settings/education/benefits) e clique em **Start an application**.
3. Envie a prova de matrícula. Depois da aprovação, alguns benefícios ainda levam dias para aparecer.
4. Veja as ofertas em [education.github.com/pack/offers](https://education.github.com/pack/offers).

A validação vale por 2 anos. Depois, é preciso provar de novo que você estuda.

**A regra mais importante:** peça o pacote cedo, mas **não ative tudo de uma vez**. Em várias ofertas o prazo começa a contar quando você ativa. Se a sua matrícula estiver perto do fim, adiante o que mais interessa.

### DataCamp: 3 meses

O DataCamp tem cursos curtos em que você escreve o código no navegador. O pacote dá [3 meses de acesso](https://www.datacamp.com/pt/github-students):

- Vale **uma vez por pessoa**, só para quem ainda não assina, e não pede cartão.
- Quando os 3 meses acabam, o acesso aos cursos termina.
- Cada curso concluído dá um certificado de conclusão. **Baixe o PDF de cada um antes do fim do prazo.**

**Quando ativar: na semana 19.** As semanas 19 a 30 (SQL, DuckDB, Polars e desempenho) duram 12 semanas, quase os mesmos 3 meses, e são a parte do plano que mais combina com o DataCamp. Até lá, os cursos gratuitos de Python dão conta.

**O que fazer primeiro.** São 35 horas, cerca de 3 por semana. Elas entram no lugar de parte do estudo da semana, e não como tempo extra:

| Semana | Curso | Horas |
|---|---|---|
| 19 | [Introduction to SQL](https://www.datacamp.com/courses/introduction-to-sql) | 2 h |
| 20 | [Intermediate SQL](https://www.datacamp.com/courses/intermediate-sql) | 4 h |
| 21 | [Joining Data in SQL](https://www.datacamp.com/courses/joining-data-in-sql) | 4 h |
| 22 | [PostgreSQL Summary Stats and Window Functions](https://www.datacamp.com/courses/postgresql-summary-stats-and-window-functions) | 4 h |
| 23 | [Database Design](https://www.datacamp.com/courses/database-design) | 4 h |
| 24 | [Introduction to Data Quality](https://www.datacamp.com/courses/introduction-to-data-quality) | 2 h |
| 27 | [Introduction to Polars](https://www.datacamp.com/courses/introduction-to-polars) | 3 h |
| 29 | [Improving Query Performance in PostgreSQL](https://www.datacamp.com/courses/improving-query-performance-in-postgresql) | 4 h |
| 29 | [Scaling and Optimizing Data Pipelines with Polars](https://www.datacamp.com/courses/scaling-and-optimizing-data-pipelines-with-polars) | 4 h |
| 30 | [Introduction to Data Quality with Great Expectations](https://www.datacamp.com/courses/introduction-to-data-quality-with-great-expectations) | 4 h |

**Se sobrar tempo**, nesta ordem: Data Warehousing Concepts (semana 171), Introduction to dbt (semana 113), Introduction to Apache Airflow in Python (semana 101) e Introduction to PySpark (semana 172). Eles adiantam assuntos de trilhas que só chegam depois do fim do acesso.

**E a certificação com prova?** A [Data Engineer Associate](https://www.datacamp.com/certification/data-engineer) tem uma prova de 2 horas e outra prática, de SQL, de 4 horas. As duas precisam ser feitas em até 30 dias depois da inscrição. Ela faz parte do plano Premium, mas a página do pacote de estudante não diz se está incluída. Confira na sua conta logo depois de ativar. Se estiver, comece no segundo mês.

**Se já passou da semana 30**, ative quando for ter 3 meses com tempo livre e escolha até 10 cursos marcados com 🎟️ nas trilhas que faltam. Sem o acesso, o plano gratuito do DataCamp abre só o começo de cada curso.

### O que ativar em cada semana

| Semana | Benefício | O que é | Prazo |
|---|---|---|---|
| 2 | O próprio pacote, com GitHub Pro e Codespaces | Conta Pro e computador na nuvem para programar pelo navegador | Enquanto estudar |
| 2 | 1Password | Cofre de senhas e chaves | 2 anos |
| 17 | Codecov | Mostra quanto do código os testes cobrem | Não informado |
| 19 | DataCamp | Cursos de dados com certificado | 3 meses |
| 19 | JetBrains (DataGrip e PyCharm) | Editores para SQL e Python. O VS Code já basta | Renova todo ano |
| 31 | Copilot Student | IA que sugere código | Enquanto estudar, com verificação mensal |
| 47 | Frontend Masters | Cursos de front-end em vídeo, em inglês | 6 meses |
| 86 | Domínio: .me (Namecheap), .tech ou Name.com | Endereço próprio para o site | 1 ano no .me e no .tech, depois é pago |
| 93 | Heroku | US$ 13 por mês para pôr uma demonstração no ar. **Pede cartão** e 18 anos | 24 meses |
| 99 | Doppler | Guarda senhas de projetos | Enquanto estudar |
| 135 | MongoDB | US$ 50 de crédito no Atlas e cursos | Não informado |
| 139 | Datadog e Sentry | Observam servidores e avisam de erros | 2 anos e 1 ano |
| 178 | Azure for Students | US$ 100 de crédito, sem cartão. Pede 18 anos e universidade em tempo integral | 12 meses |
| 178 | LocalStack | Simula a AWS no seu computador | Enquanto estudar |

Por que o Copilot só na semana 31? Nas primeiras trilhas, escrever cada linha é o próprio exercício. Com a base pronta, fica mais fácil perceber quando a sugestão está errada.

**Só se precisar:** Boot.dev (3 meses de cursos de Python e back-end), Educative (6 meses e mais de 70 cursos) e BrowserStack (1 ano de testes em celulares de verdade). Veja a lista de cursos antes de ativar, porque o prazo é curto.

### Cuidados

- **Só para estudo:** cada empresa tem regras próprias, e algumas licenças de estudante proíbem uso comercial. Não use esses benefícios no trabalho.
- **Heroku:** o que passar do crédito do mês é cobrado no cartão. Só ative se aceitar esse risco.
- **Nuvem:** apague o que criou ao terminar o exercício e acompanhe o saldo.
- **As ofertas mudam:** as regras acima foram conferidas em 30 de dezembro de 2026, na página do pacote, nos sites das empresas ou em cópias recentes deles. Confira antes de ativar.

---

## 2. Decisões de tecnologia (e por quê)

Critérios: velocidade real, boa experiência para quem contribui, instaladores leves, ecossistema maduro e manutenção por uma pessoa só. Confirme as versões estáveis mais recentes quando chegar em cada trilha.

| Módulo | Escolha | Por quê | Alternativas descartadas |
|---|---|---|---|
| Casca do aplicativo desktop | **Tauri 2** (Rust) | Instalador pequeno (~10 MB), pouco uso de memória, modelo de permissões seguro | Electron (pesado), Qt (UI de grafos mais trabalhosa) |
| Interface | **React + TypeScript + Vite** | Maior ecossistema, bibliotecas prontas para grafos e tabelas, fácil de contribuir | Svelte/Vue (bons, mas menos bibliotecas de grafos) |
| Editor de workflow | **React Flow (xyflow)** | Nós, arestas, mini-mapa e validação prontos; renderiza só o que está visível | Construir do zero (meses de trabalho) |
| Ícones das ferramentas | **Conjunto próprio em SVG** (inspirado em bibliotecas de licença permissiva, como Lucide e Tabler) | Visual consistente, sem depender de marcas de terceiros, leve e recolorível por categoria | Copiar ícones de outros produtos |
| Tabelas grandes | **Glide Data Grid** (canvas) + TanStack Table para tabelas pequenas | Mostra milhões de linhas sem travar, pois só desenha a janela visível | Tabelas HTML comuns (lentas) |
| Gráficos | **uPlot** (séries temporais) e **Apache ECharts** (demais) | uPlot é extremamente rápido; ECharts cobre o resto | Bibliotecas SVG pesadas |
| Editor de código | **CodeMirror 6** | Leve, modular, bom para SQL/Python | Monaco (mais pesado) |
| Estado e dados no front | **Zustand** + **TanStack Query** | Simples e rápido | Redux (mais cerimônia) |
| Estilo | **Tailwind CSS** + **Radix UI/shadcn** | Acessível e consistente | CSS escrito à mão em tudo |
| Motor de dados | **DuckDB** (motor padrão, SQL) + **Polars** (alternativa escolhida por tipo de teste, depois de medir) + **Apache Arrow** + **Parquet** | Colunar, vetorizado, multi-thread, processa maiores que a memória, sem servidor | pandas (lento e usa muita memória), Spark/Deequ (pesado para desktop) |
| Geração de consultas | **SQLGlot** | Cria e otimiza SQL por árvore sintática, traduz dialetos, extrai linhagem | Concatenar strings (frágil) |
| Conectores | Scanners do DuckDB, **ADBC** e **ConnectorX** | Trazem dados de bancos direto para Arrow, sem passar por pandas | `pandas.read_sql` |
| Orquestração e API | **Python 3.12+**, **FastAPI**, **Pydantic v2**, **uvicorn** | Python domina dados/ML; a computação pesada roda em motores nativos (DuckDB/Polars), então o Python não é o gargalo | Reescrever tudo em Rust agora (atrasaria anos) |
| Troca de dados com a UI | HTTP/WebSocket para controle + **Arrow IPC** para dados | Sem converter para JSON; só trafega a janela visível | JSON com milhões de linhas |
| Testes de qualidade | Especificação **YAML** validada por Pydantic, compilada para SQL | Declarativo, versionável no Git, executa onde os dados estão | Executar linha a linha em Python |
| ML | **scikit-learn**, **PyOD**, **statsmodels**, **ruptures** | Isolation Forest, LOF, séries temporais, pontos de mudança; tudo gratuito e local | Serviços pagos na nuvem |
| LLM opcional | **Ollama / llama.cpp** | Explicar falhas, sugerir regras e responder perguntas 100% local | APIs pagas |
| Protótipos de telas de dados | **Streamlit** | Uma tela em poucas linhas de Python para testar ideias (semanas 30, 39, 45 e trilha T23) | Usar na interface final: ele roda o script de novo a cada interação, o que não combina com um editor visual e tabelas enormes |
| Metadados do app | **SQLite** (modo WAL) | Zero configuração | Servidor de banco no desktop |
| Histórico de métricas | **DuckDB + Parquet** | Consultas analíticas rápidas sobre séries | SQLite para séries longas |
| Arquivos de workflow | **`.qflow` (JSON/YAML)** | Legível, diff no Git | Formato binário |
| Plugins | **pluggy** + entry points (depois: WASM) | Extensível e simples | Importar código arbitrário sem controle |
| Empacotamento | **uv**, **PyInstaller (modo onedir)**, **Tauri bundler**, **GitHub Actions** | Instaladores para Windows, macOS e Linux | Scripts manuais |
| Qualidade de código | **pytest, Hypothesis, pytest-benchmark, ruff, pyright, pre-commit, Vitest, Playwright, clippy** | Testes de propriedade e benchmarks protegem a performance | Só testes manuais |
| Documentação | **MkDocs Material** agora, **Zensical** depois | Rápido de escrever. O Material recebe correções até 05/05/2027; o Zensical é o sucessor, feito pela mesma equipe | Wikis soltas |
| Metadados no servidor | **PostgreSQL 16+** + **SQLAlchemy 2** + **Alembic** | Transações, JSONB, busca full-text e CTE recursivas; o SQLite continua no desktop | MySQL (menos recursos para busca e grafos), banco de grafos dedicado (mais complexidade) |
| Autenticação | **OIDC/OAuth 2.0** (Keycloak ou qualquer provedor) + RBAC | Padrão de mercado; integra com o SSO da empresa | Sistema de login próprio |
| Fila e agendamento | Agendador interno + fila (avaliar Dramatiq, arq, Celery ou fila em PostgreSQL) e **Airflow** como orquestrador externo | Quem já usa Airflow não precisa trocar | Obrigar o uso do Airflow |
| Busca | **PostgreSQL full-text** (início) e **OpenSearch** opcional | Sem dependência extra no começo | Elasticsearch obrigatório |
| Objetos e artefatos | **Armazenamento compatível com S3** (SeaweedFS em desenvolvimento) | Cache, artefatos do dbt e relatórios. O SeaweedFS tem licença Apache 2.0 | Somente disco local; MinIO (o repositório aberto foi arquivado em 2026) |
| Contêineres | **Docker + Docker Compose** | Instalação com um comando | Instalação manual |
| Kubernetes | **Helm chart** próprio | Produção e escala | YAML solto |
| Integração com Airflow | **Provider** `airflow-provider-atalaia` + imagem para `KubernetesPodOperator` | Encaixa em DAGs existentes | Scripts soltos |
| Linhagem | **OpenLineage** + **SQLGlot** (coluna a coluna) | Padrão aberto e análise de SQL | Linhagem manual |
| dbt | Leitura dos **artefatos** (`manifest.json`, `catalog.json`, `run_results.json`) + nó opcional que executa o dbt | Mesmo modelo do OpenMetadata; independe da versão do dbt instalada | Reimplementar o dbt |
| Observabilidade | **OpenTelemetry**, **Prometheus**, **Grafana** | Padrões abertos | Logs soltos |
| Segurança da cadeia de suprimentos | **Trivy**, **Syft** (SBOM), **cosign** | Imagens verificáveis | Sem varredura |

**Onde entra Rust?** Na casca do aplicativo (Tauri) desde o início. Na trilha avançada, em trechos de código que o profiling provar serem gargalo (via PyO3/maturin). Regra: **só reescrevemos em Rust o que um benchmark provar lento.**

### React é a escolha certa para uma réplica do Alteryx?

**Sim, com ressalvas conhecidas.** Motivos:

- Um editor desse tipo é, em volume de trabalho, **muitos formulários de configuração, tabelas e painéis**, em torno de um canvas de grafo. É exatamente onde o ecossistema React é mais forte (React Flow, Glide Data Grid, editores de código, MapLibre para mapas, bibliotecas de gráficos).
- Para um projeto open source, React facilita **atrair contribuidores**.
- **A interface não é o gargalo de velocidade; o motor é.** O desempenho percebido vem de virtualização, de não re-renderizar tudo e de receber só as linhas visíveis.
- Workflows costumam ter de dezenas a poucas centenas de ferramentas, o que o React Flow aguenta bem.

**Onde exige cuidado:** grafos com milhares de nós (avaliar camada em canvas/WebGL, como PixiJS), tabelas (usar canvas, não HTML), mapas (MapLibre GL) e re-renderizações (memoização e seletores do Zustand).

**Alternativas avaliadas:**

| Opção | Ponto forte | Por que não como primeira escolha |
|---|---|---|
| Svelte/Solid (+ Svelte Flow) | Mais leve | Ecossistema e número de contribuidores menores |
| Qt/QML | Nativo, rápido | Menos contribuidores, mais difícil de reaproveitar com versão web |
| Flutter | Canvas próprio, bom desempenho | Menos bibliotecas de grafos, tabelas e editor de código |
| Rust nativo (egui, Slint, iced) | Máxima velocidade | Formulários ricos, editor de código e mapas custam muito mais |

**Opções para o canvas do grafo:**

| Opção | Como desenha | Ponto forte | Limite |
|---|---|---|---|
| React Flow | Componentes React (DOM/SVG) | Rápido de construir, nós ricos, acessível, mini-mapa e controles prontos | Milhares de nós exigem otimização |
| LiteGraph.js (usado em editores como o ComfyUI) | Canvas 2D | Muito leve com grafos grandes | Formulários dentro do nó são trabalhosos; menos acessível |
| Rete.js | Independente de framework | Flexível, com plugins | Comunidade menor |
| Canvas/WebGL próprio (PixiJS, Konva) | Você desenha tudo | Desempenho máximo e controle total | Meses de trabalho (seleção, arrastar, conectar, zoom, mini-mapa, desfazer) |

Como os nós de uma réplica do Alteryx são simples (ícone e rótulo) e a configuração fica em um painel lateral, um canvas próprio seria viável no futuro. Mas começar com React Flow entrega o editor em semanas, não em meses. Esconda o canvas atrás de uma interface (`WorkflowCanvas`) para poder trocar a implementação sem reescrever o resto.

**A decisão é reversível:** o motor fica separado da interface por uma API. Na trilha T8 (semanas 59–61) faça um teste de desempenho com 500 e 2.000 nós. Se o React Flow não der conta, troque só a camada do canvas e mantenha o resto.

### Cobertura de ferramentas (a "réplica")

A paleta de um produto como o Alteryx tem centenas de ferramentas e conectores, então replicar tudo é uma meta de anos. A estratégia é por fases: **P1** (MVP, até o v0.5) cobre as ~30 ferramentas de uso diário; **P2** vem depois do v1.0-beta; **P3** é a trilha avançada.

| Categoria | Exemplos de ferramentas | Como implementar | Fase |
|---|---|---|---|
| Entrada e saída | Ler/gravar CSV, Excel, Parquet, bancos; texto digitado; navegar nos dados | DuckDB (leitores), ADBC, writers | P1 |
| Preparação | Filtrar, selecionar, fórmula, ordenar, únicos, amostra, limpeza, imputação, fórmula multilinha, ID de registro | SQL gerado com SQLGlot; funções de janela | P1 |
| Junção | Juntar, união, anexar campos, buscar e substituir | Joins SQL | P1 |
| Junção (avançado) | Correspondência aproximada (fuzzy) | rapidfuzz ou funções de similaridade | P2 |
| Transformação | Resumir, tabela cruzada, transpor, total acumulado, contagem | `GROUP BY`, `PIVOT`, funções de janela | P1 |
| Documentação | Comentários, contêineres, explorador de fluxo | Nós de anotação no `.qflow` | P1 |
| Qualidade (nosso diferencial) | Testes, perfil, sugestões, anomalias | Motor do Atalaia | P1 |
| Análise de texto | Regex, texto para colunas, datas, JSON/XML | Funções do DuckDB | P2 |
| Machine learning | Clusterização, regressão, classificação, previsão | scikit-learn, statsmodels | P2 |
| Relatórios | Tabelas, gráficos, HTML/PDF | Jinja, ECharts, geração de PDF | P2 |
| Bancos de dados (processar no banco) | Ferramentas que executam no servidor sem baixar dados | *Pushdown* com SQLGlot | P2 |
| Macros e apps | Macros padrão, em lote e iterativas; apps com formulário | Sub-workflows `.qflow` parametrizados e formulário gerado | P2 |
| Desenvolvedor | Python, executar comando, download, teste | Processo isolado e sandbox | P2/P3 |
| Execução agendada | Rodar sem interface, agendar | CLI + APScheduler | P2 |
| Espacial | Pontos, polígonos, distâncias, mapas | Extensão espacial do DuckDB + MapLibre | P3 |
| Conectores de nuvem | S3, data warehouses, APIs | Plugins ADBC | P3 |

**Linguagem de fórmulas:** crie uma linguagem de expressões própria (campos entre colchetes, funções de texto/data/número) que é compilada para SQL. Ela entra na trilha T10 junto com o compilador.

**Identidade própria:** não use o nome, os logotipos, os ícones nem o código de outros produtos. Crie sua identidade visual e seu conjunto de ícones. Se um dia quiser importar arquivos de workflows de outras ferramentas, avalie os aspectos legais com cuidado (consulte um advogado).

### Backend e fluxo de execução

```text
[Interface React]  <-- HTTP e WebSocket (controle) + Arrow IPC (dados) -->  [Motor Python]
       |                                                                        |
 Casca Tauri (Rust):                                         API (FastAPI)
 janela, arquivos, menus,                                    -> Compilador: workflow -> plano (SQL / Polars)
 inicia e encerra o motor                                    -> Executor: grafo, cache, paralelismo
                                                             -> DuckDB e Polars (cálculo em código nativo)
                                                             -> Testes de qualidade, profiling, ML
                                                             -> SQLite (metadados) e Parquet/DuckDB (cache e métricas)
```

**O que acontece ao clicar em "Executar":**
1. A interface envia o workflow (`.qflow`) para a API local.
2. O compilador valida o grafo, infere as colunas de cada nó e monta o plano. Nós SQL (filtrar, juntar, fórmula, resumir) viram **uma única consulta**.
3. O executor consulta o cache (hash do nó + hash das entradas) e roda só o que mudou.
4. O DuckDB executa a consulta com paralelismo e leitura só das colunas e linhas necessárias.
5. Os resultados ficam em Parquet (cache); a interface recebe **apenas a janela de linhas visível**, em Arrow.
6. O progresso de cada nó chega por WebSocket (verde, amarelo, vermelho, tempo, linhas).

**É rápido mesmo?** O ganho vem do motor, não do Python:
- DuckDB e Polars são colunares, vetorizados, multi-thread e escritos em código nativo; o Python só **orquestra** (milissegundos por chamada).
- Compilar o workflow em uma consulta evita gravar dados intermediários entre ferramentas.
- Os testes de qualidade baseados em agregações simples (nulos, faixa, valores aceitos, formato) rodam em uma única leitura dos dados. **A unicidade exata é cara e roda em separado**, com modo aproximado (veja o benchmark preliminar abaixo).

**Onde pode ficar lento (e como evitar):**

| Risco | Como evitar |
|---|---|
| Funções Python linha a linha (UDF) | Proibir no caminho principal; usar SQL/expressões vetorizadas; Python só em nós específicos |
| Enviar milhões de linhas para a interface | Enviar só a janela visível, em Arrow, nunca JSON |
| Início do aplicativo (motor empacotado) | Empacotar em modo `onedir`, abrir a janela antes e conectar ao motor em segundo plano |
| Bancos remotos lentos | *Pushdown* de filtros e colunas; amostragem no desenho do workflow |
| Memória em tabelas muito grandes | Execução em *streaming*/fora da memória do DuckDB e Polars |
| Nós de ML sobre tabelas inteiras | Treinar em amostra e aplicar em lotes |

**Como vamos provar a velocidade (e não apenas afirmar):** na trilha T10, uma suíte pública de benchmarks com 10 a 50 milhões de linhas (filtrar, juntar, agrupar, testes de qualidade), comparando pandas, Polars, DuckDB puro e o Atalaia. **Meta verificável:** o overhead do Atalaia ser de no máximo ~10% sobre a mesma consulta rodando no DuckDB puro, e o uso de memória ficar abaixo do equivalente em pandas. Se algum número não bater, o plano prevê corrigir ou trocar a peça.

**Quando reavaliar o Python:** se os benchmarks mostrarem que a orquestração é o gargalo, ou se o tamanho do instalador e o tempo de abertura incomodarem, o caminho é mover a orquestração para Rust (Tauri chamando DuckDB e Polars diretamente) e deixar o Python apenas para ML e plugins. Para a versão 1, o Python é a escolha porque oferece ML maduro, plugins simples e mais pessoas capazes de contribuir. Essa decisão será revista na trilha T10, com dados medidos.

### Modo servidor (self-hosted): Docker, Kubernetes e Airflow

A plataforma passa a ter **dois modos de uso com o mesmo motor e a mesma API**:

| Modo | Para quem | Como instala | Metadados |
|---|---|---|---|
| **Desktop** | Uma pessoa, uso local, sem infraestrutura | Instalador (Tauri) | SQLite + DuckDB |
| **Servidor (Docker Compose)** | Equipe pequena, uma máquina | `docker compose up` | PostgreSQL |
| **Servidor (Kubernetes + Helm)** | Empresa, produção, escala | `helm install` | PostgreSQL (embutido ou externo) |

```text
Navegador ──HTTPS──► Proxy/Ingress ──► UI (React, arquivos estáticos)
                          └──────────► API (FastAPI) ──► PostgreSQL (metadados, histórico, catálogo)
                                          │ ├──► Busca (PostgreSQL full-text; OpenSearch opcional)
                                          │ ├──► Armazenamento de objetos (S3/SeaweedFS: cache, artefatos, relatórios)
                                          │ └──► Agendador + fila ──► Workers (motor DuckDB/Polars)
Airflow (o seu) ── provider/operators ──► API do Atalaia
dbt (o seu) ── artefatos (S3/GCS/HTTP) ──► Ingestão de dbt
Fontes de dados ◄── conectores (metadados, profiling, testes) ◄── Workers
```

**Três formas de integrar com o Airflow** (da mais simples à mais completa):
1. **`KubernetesPodOperator`/`DockerOperator`** com a imagem do Atalaia rodando `atalaia run` (não precisa de servidor).
2. **`BashOperator`/`PythonOperator`** chamando a CLI.
3. **Provider `airflow-provider-atalaia`** com `AtalaiaHook`, operators e sensors que chamam a API do servidor (histórico central, alertas e catálogo).

**Um cenário comum (dbt orquestrado por Airflow em Kubernetes) com o Atalaia ao lado:**

```text
DAG do Airflow (KubernetesPodOperator)
  1. dbt build                      → gera models, testes e artefatos em target/
  2. dbt docs generate              → gera o catalog.json
  3. upload dos artefatos           → S3/GCS (manifest.json, catalog.json, run_results.json)
  4. AtalaiaDbtIngestOperator     → catálogo, linhagem, descrições e resultados dos testes dbt
  5. AtalaiaRunChecksOperator     → testes de qualidade adicionais (falha a task conforme a severidade)
  6. alertas                        → Slack/e-mail/webhook
```

O Atalaia **não substitui** o dbt nem o Airflow: ele fica ao lado, lendo o que o dbt produziu e adicionando qualidade, catálogo e governança.

### OpenMetadata e dbt: o que ele realmente faz

Segundo a [documentação da v2.1.x](https://docs.open-metadata.org/v2.1.x/connectors/database/dbt), consultada em 14/12/2026. Resposta curta: **o OpenMetadata não executa os modelos do dbt**. Ele **lê os artefatos que o dbt já gerou**:

| Artefato | Papel | O que o OpenMetadata extrai |
|---|---|---|
| `manifest.json` (obrigatório) | Modelos, dependências, testes, colunas | Linhagem (exige `compiled_code`), descrições, tags, donos, termos de glossário, domínios, exposures, consultas |
| `catalog.json` (recomendado) | Tipos reais das colunas | Tipos de dados e detalhes do banco |
| `run_results.json` (recomendado) | Resultado da última execução | **Testes e resultados dos testes** (só são importados se este arquivo existir) |

- **dbt Core:** continua rodando na sua infraestrutura (Airflow, Kubernetes, GitHub Actions ou local). Você publica os artefatos em S3, GCS, Azure, HTTP ou disco compartilhado e configura a ingestão para lê-los.
- **dbt Cloud:** o OpenMetadata lê pela API, sem armazenamento externo.
- O OpenMetadata também tem **seus próprios testes de qualidade** (executados por workflows de ingestão), além de importar os resultados dos testes do dbt (confirme os detalhes na seção Data Quality da documentação).

**Consequência na prática:** em uma equipe que já roda o dbt pelo Airflow no Kubernetes, o que existe hoje **não muda**. Ferramentas de catálogo entram depois do dbt, como uma etapa extra da DAG. O Atalaia seguirá o mesmo modelo, com um nó opcional que também consegue disparar o `dbt` (trilha T17).

### Por que não Java? (Alteryx e OpenMetadata)

- **Alteryx não é Java.** Segundo o livro *Learning Alteryx* (Packt, edição antiga: a tecnologia pode ter mudado desde então), o Designer é escrito principalmente em **C#**, o **motor (Engine) em C++** e o Alteryx Service em C++ com wrappers C#. A velocidade do Alteryx vem do motor em código nativo.
- **O OpenMetadata usa Java** (Dropwizard/Jetty) no servidor de API, com MySQL e Elasticsearch (informações da [página de arquitetura da v2.1.x](https://docs.open-metadata.org/v2.1.x/developers/architecture)), mas ali Java só cuida de **metadados e REST**, não de processar dados. A ingestão, ao que tudo indica, é em Python (confirme no repositório).
- **O que dá velocidade a um produto de dados é o motor de execução**, e o nosso (DuckDB em C++, Polars em Rust, Arrow) é da mesma classe do motor do Alteryx. A linguagem da camada de API/orquestração influencia pouco o tempo de processamento.
- **Por que Python na orquestração:** ecossistema de ML, Airflow, dbt e conectores é todo Python; DuckDB e Polars têm ótimas interfaces; é a linguagem em que mais gente de dados consegue contribuir. Java/Kotlin seriam boas escolhas para uma API de alta concorrência, mas você teria que reescrever (ou integrar via JDBC) tudo o que hoje já existe pronto em Python.
- **A decisão é reversível:** UI e motor conversam por API. Na trilha T10, com benchmarks, reavaliamos; se a camada de orquestração for o gargalo, ela pode virar Rust, Go ou Kotlin sem refazer o resto.


### Benchmark preliminar (executado em 15/12/2026)

Três ferramentas foram medidas em duas tarefas, com ajuda de uma IA, antes de escolher a stack. **Tarefa 1:** 11 testes de qualidade (nulos, duplicados, faixa, valores aceitos, e-mail com expressão regular, atualidade, mínimo, máximo e média). **Tarefa 2:** pipeline com filtro, junção com tabela de clientes (10% do tamanho), fórmula e resumo por duas colunas. Dados **sintéticos** em Parquet local, melhor de 2 execuções, em um ambiente com **2 núcleos e 7 GB de RAM**.

| Linhas | Tarefa | DuckDB | Polars | pandas |
|---|---|---|---|---|
| 10 mi | Testes de qualidade | 2,0 s · 1,3 GB | 1,3 s · 0,6 GB | 2,7 s · 2,3 GB |
| 10 mi | Pipeline | 0,4 s · 0,2 GB | 0,6 s · 0,4 GB | 3,3 s · 2,9 GB |
| 50 mi | Testes de qualidade | 13,2 s · 5,0 GB | 5,8 s · 2,1 GB | não testado |
| 50 mi | Pipeline | 3,4 s · 0,5 GB | 3,0 s · 0,8 GB | não testado |

Medição extra, só DuckDB, 50 mi de linhas: os 11 testes **sem** a unicidade levaram 4,5 s com 144 MB; a unicidade exata (`COUNT DISTINCT`) levou 4,2 s e cerca de 2,3 GB; a aproximada (`approx_count_distinct`) levou 0,3 s.

**O que isso mostra**
- Dezenas de milhões de linhas cabem em uma máquina comum com esta stack. A diferença para o pandas aparece sobretudo na **memória** (até ~10 vezes mais no pipeline).
- A **unicidade exata** é o teste caro. Misturá-la com os outros testes na mesma consulta piorou o resultado (13,2 s e 5 GB). Por isso ela roda separada, com opção aproximada.
- O **DuckDB não venceu tudo**: nos testes de qualidade o Polars foi mais rápido e usou menos memória. Por isso o motor é escolhido por tipo de teste, depois de medir.

**O que isso não mostra:** dados reais, bancos remotos (onde rede e banco de origem costumam ser o gargalo), máquinas diferentes, nem comparação com o Alteryx ou com outras ferramentas de qualidade de dados. Os números valem como ordem de grandeza. As semanas 34 (`atalaia-one-pass-checks`) e 74 (`atalaia-bench-suite`) pedem que você **reproduza e refaça** estas medições na sua máquina.

### Arquitetura de performance (como evitar a lentidão das ferramentas visuais tradicionais)

Ferramentas visuais costumam materializar o resultado de cada ferramenta (cada passo gera dados intermediários). Nossa estratégia é outra:

1. **Compilar o workflow inteiro em um plano.** Nós de filtro, junção, fórmula e agrupamento viram uma única consulta SQL que o DuckDB otimiza (pushdown de filtros e colunas, reordenação de joins, paralelismo). Sem arquivos temporários entre ferramentas.
2. **Testes simples = 1 leitura dos dados.** Nulos, faixa, valores aceitos e formato viram agregações condicionais na mesma consulta. **Unicidade é uma consulta à parte**, com modo exato (`COUNT DISTINCT`, usa muita memória) e modo aproximado (`approx_count_distinct`, HyperLogLog). Para cada tipo de teste, mede-se qual engine (DuckDB ou Polars) é melhor, e a interface `Engine` permite trocar.
3. **Cache incremental por nó.** Chave = hash da configuração + hash das entradas + fingerprint da fonte. Mudou uma ferramenta? Só ela e as seguintes rodam de novo.
4. **Preview barato.** Durante o desenho, o workflow roda em amostra; "rodar até este nó" executa só o necessário.
5. **Dados em Arrow, de ponta a ponta.** Cópias mínimas entre DuckDB, Polars e a interface.
6. **Interface que só desenha o visível.** Grafo, tabelas e gráficos virtualizados; a UI recebe só a janela de linhas na tela.
7. **Metas de benchmark** (a validar na trilha 10, em notebook comum): ler 10 milhões de linhas em Parquet, filtrar, juntar e agregar em poucos segundos; rodar 50 testes de qualidade sobre 10 milhões de linhas em uma só passada (testes simples; unicidade à parte). Resultados preliminares na seção abaixo.

---

## 3. Mapa das trilhas e cronograma geral

| Trilha | Tema | Semanas | Marco |
|---|---|---|---|
| T0 | Ambiente, terminal, Git e GitHub | 1–2 | Primeiros repositórios |
| T1 | Python do zero | 3–10 | `csv-doctor` |
| T2 | Python profissional | 11–18 | Pacote com CLI, testes e CI |
| T3 | SQL e bancos de dados | 19–24 | Livro de receitas SQL de qualidade |
| T4 | Motores analíticos: Parquet, Arrow, DuckDB, Polars | 25–30 | `mini-profiler` |
| T5 | Motor de qualidade de dados (Atalaia) | 31–38 | **v0.1.0** CLI |
| T6 | Estatística e ML para qualidade de dados | 39–46 | **v0.2.0** sugestões e anomalias |
| T7 | Web: HTML, CSS, JavaScript, TypeScript | 47–54 | Telas estáticas |
| T8 | React, React Flow e tabelas virtualizadas | 55–62 | **v0.3.0** UI web |
| T9 | API, IPC e streaming de dados | 63–66 | UI conectada ao motor |
| T10 | Compilador de workflows e performance | 67–74 | **v0.4.0** workflows rápidos |
| T11 | Rust essencial, Tauri e empacotamento | 75–84 | **v0.5.0** desktop beta |
| T12 | Engenharia de produto e comunidade | 85–90 | **v0.5.5** |
| T13 | Containers e Docker | 91–94 | **v0.6.0** servidor com Docker Compose |
| T14 | Metadados em PostgreSQL, autenticação e multiusuário | 95–100 | Servidor multiusuário seguro |
| T15 | Airflow e orquestração | 101–106 | **v0.7.0** provider do Airflow |
| T16 | Kubernetes e Helm | 107–112 | Chart Helm publicado |
| T17 | dbt e integração com o Atalaia | 113–118 | **v0.8.0** Kubernetes + dbt |
| T18 | Catálogo, linhagem e governança | 119–126 | **v0.9.0** |
| T19 | Conectores | 127–138 | **v0.10.0** |
| T20 | Operação em produção | 139–144 | **v1.0.0** |
| T21 | Trilha avançada (opcional) | 145–154 | **v1.1.0** |
| T22 | Ferramentas avançadas: espacial, relatórios, ML visual e macros (opcional) | 155–162 | **v1.2.0** |
| T23 | IA aplicada aos dados: perguntas em português, RAG, sugestão de testes e MLOps | 163–170 | **v1.3.0** |
| T24 | Engenharia de dados sênior: Spark, Kafka, Iceberg, nuvem e desenho de sistemas | 171–182 | `plataforma-de-dados-completa` |
| T25 | Nuvem na prática com AWS: S3, Athena, Lambda, Glue, Step Functions e Redshift | 183–190 | `feira-na-aws` v1.0 |
| T26 | Databricks na prática: Unity Catalog, Delta, pipelines com qualidade e jobs (fazer depois da semana 174) | 191–192 | `feira-no-databricks` v1.0 |
| T27 | Agentes de IA e MCP (fazer depois da semana 170) | 193 | `agente-vigia` |

**Fases:** Fase 1 (T0–T12) entrega o motor e o aplicativo desktop; Fase 2 (T13–T20) transforma tudo em plataforma servidor; Fase 3 (T21 e T22) é opcional; Fase 4 (T23 a T27) completa a formação sênior e pode ser feita antes da Fase 3.

#### Mapa até o nível sênior

Onde cada competência aparece no plano. A coluna da direita é a prova que você poderá mostrar.

| Competência | Semanas | O que você terá para mostrar |
|---|---|---|
| Programação, testes e CI | 3–18 | Pacote Python testado e publicado |
| SQL e desempenho | 19–24, 29 | Livro de receitas SQL com planos de execução explicados |
| Modelagem de dados | 23, 171 | Modelo dimensional com histórico |
| Processamento em uma máquina e distribuído | 25–30, 172–173 | Benchmarks de DuckDB, Polars e Spark |
| Orquestração e transformação | 101–106, 113–118 | Provider do Airflow e projeto dbt |
| Tempo real e CDC | 175–177 | Fluxo que sobrevive a quedas sem duplicar |
| Lakehouse | 131–132, 174, 191–192 | Tabelas Iceberg com manutenção e um pipeline no Databricks |
| Qualidade, catálogo e governança | 31–38, 119–126 | O próprio Atalaia |
| Estatística, ML e IA | 39–46, 163–170, 193 | Anomalias, sugestões, perguntas com avaliação e um agente com MCP |
| Contêineres, nuvem e infraestrutura | 91–94, 107–112, 178–179, 183–190 | Ambientes criados por código e uma plataforma completa na AWS |
| Segurança e privacidade | 34, 97–100, 141–142, 167 | Controle de acesso, auditoria e testes de ataque |
| Operação e custo | 139–144, 181 | SLOs, roteiros e análise de incidente |
| Desenho e liderança técnica | 31, 180, 182 | ADRs, propostas revisadas e apresentação |

O estudo não substitui a experiência: títulos de senioridade dependem também de tempo com sistemas reais e equipe. O que este mapa garante é que você terá praticado cada assunto e saberá explicar suas escolhas.

### 3.1 Trilhas paralelas: qualidade e governança (G), Docker (D), computação (C), fórmulas (F) e produto (P)

Para entender **o que** você está construindo (e não só **como**), cinco tipos de estudo correm em paralelo às semanas normais. Cada módulo G, D, C, F ou P é **+2 h na semana indicada** (use parte do tempo de revisão se precisar) e vira uma nota no repositório público **`dados-governanca-notas`** (uma nota por módulo: resumo de 1 página, glossário e 3 exemplos práticos, no padrão da seção 1.1).

| Módulo | Semana | Tema | O que entender ao final |
|---|---|---|---|
| G1 | 19 | O que é qualidade de dados | Dimensões (completude, unicidade, validade, consistência, atualidade, acurácia, integridade); custo de dados ruins |
| G2 | 21 | Regras, SLAs e contratos | Regras de negócio, severidade, SLI/SLO/SLA, data contracts |
| G3 | 23 | Arquitetura de dados | Warehouse, lake, lakehouse, ELT, camadas bronze/silver/gold, onde os testes entram |
| G4 | 25 | Observabilidade de dados | Frescor, volume, esquema, distribuição e linhagem; incidentes e alertas |
| G5 | 27 | Ferramentas existentes | Great Expectations, Soda, testes do dbt, Deequ e OpenMetadata: o que cada uma faz e onde falha |
| G6 | 29 | Metadados e catálogo | Metadados técnicos, de negócio e operacionais; catálogo; glossário |
| G7 | 32 | Governança de dados | DAMA-DMBOK, papéis (dono, *steward*), políticas, maturidade |
| G8 | 34 | Privacidade e LGPD | Dado pessoal, classificação, minimização, mascaramento, retenção, bases legais |
| G9 | 36 | Linhagem e análise de impacto | Linhagem de tabela e coluna, OpenLineage, mudança de esquema |
| G10 | 38 | Malha de dados (*data mesh*) e produtos de dados | Domínios, produtos de dados, contratos, governança federada |

| Módulo | Semana | Prática de Docker (+2 h) |
|---|---|---|
| D1 | 20 | Instalar o Docker; imagens e contêineres (`run`, `ps`, `logs`, `exec`), portas e volumes; subir um PostgreSQL e consultá-lo com DuckDB |
| D2 | 22 | Escrever um `Dockerfile` para o `csv-doctor`; `.dockerignore`; `compose.yaml` com PostgreSQL e pgAdmin (entrega: pasta `docker/` no `sql-lab`) |

O aprofundamento de Docker (multi-stage, Compose de produção, GHCR) está na trilha **T13**.

**C: computação e algoritmos** (entregas na pasta correspondente do repositório `algo-lab`)

| Módulo | Semana | Tema |
|---|---|---|
| C1 | 12 | Complexidade (Big-O) e estruturas de dados: lista, dicionário, conjunto, hashing |
| C2 | 14 | Busca, ordenação e tabela hash feita à mão |
| C3 | 16 | Árvores e grafos: BFS, DFS e ordenação topológica |
| C4 | 26 | Algoritmos aproximados: HyperLogLog, filtro de Bloom, amostragem de reservatório |

**F: linguagem de fórmulas** (um repositório, `atalaia-formula-lang`, que cresce a cada módulo)

| Módulo | Semana | Tema |
|---|---|---|
| F1 | 63 | Gramática (EBNF) e 30 exemplos de fórmulas |
| F2 | 64 | Parser com Lark |
| F3 | 65 | Árvore sintática e interpretador |
| F4 | 67 | Tipos e funções embutidas |
| F5 | 69 | Compilar fórmulas para SQL com SQLGlot |
| F6 | 71 | Mensagens de erro e autocompletar |

**P: produto e UX** (repositório `atalaia-ux-research`; nada de dados da empresa nem de pessoas identificáveis)

| Módulo | Semana | Tema |
|---|---|---|
| P1 | 40 | Pesquisa com 5 usuários e síntese |
| P2 | 48 | Fluxos e wireframes |
| P3 | 56 | Acessibilidade e design tokens |
| P4 | 62 | Teste de usabilidade da v0.3.0 com 3 a 5 pessoas |


### 3.2 Blog e carreira (portfólio de longo prazo)

O repositório mostra **o que você fez**; o blog mostra **como você pensa**. Juntos formam o portfólio. Reative o blog quando quiser: o primeiro post pode ser o de abertura da trilha T0.

**Série sugerida:** "Construindo uma plataforma open source de qualidade de dados do zero" (ou um título seu).

| Tipo de post | Quando | Tamanho | Para quê |
|---|---|---|---|
| Nota curta | Opcional, semanal | 5 a 10 linhas, tirada do `estudo-diario` | Manter o hábito de escrever |
| Post de trilha | No fim de cada trilha (28 posts; o título sugerido está no fim de cada trilha) | 800 a 1.500 palavras | Mostrar resultado e domínio |
| Post técnico profundo | Um por fase ou por release, a cada 6 meses, aproximadamente | 1.500 palavras ou mais | Artigo de referência (ex.: o benchmark, o compilador de workflows) |

**Estrutura de um post de trilha:** 1) o problema e o contexto; 2) o que você construiu (link do repositório e um GIF); 3) as decisões e as alternativas descartadas (ligue ao ADR); 4) números (benchmarks, antes e depois, **com a máquina e a metodologia**); 5) o que deu errado e o que aprendeu; 6) próximos passos; 7) créditos e recursos usados.

**Regras do blog**
- Nada da empresa: sem código, dados, nomes de tabelas, configurações nem histórias identificáveis. Confira também o que seu contrato diz sobre publicações.
- Números honestos: publique a metodologia e os limites (como na seção "Benchmark preliminar").
- Link para o repositório e para a tag exata que o post descreve.
- A partir da T5, considere uma versão em inglês (ajuda quem contribui de fora). Se republicar em outras plataformas, mantenha a URL canônica no seu blog e confira as regras de cada plataforma.
- Termine cada post convidando para contribuir (issues `good first issue`).

**Marcos de carreira (guia, não garantia: o mercado varia)**

| Quando | O que você já tem para mostrar | O que fazer |
|---|---|---|
| Semana 10 | `csv-doctor` e 6 exercícios de Python publicados | Arrumar o perfil do GitHub, fixar repositórios, primeiro post |
| Semanas 24 a 30 | Livro de receitas SQL de qualidade, `mini-profiler` com benchmark | Já dá para mostrar SQL, Parquet, DuckDB e medição em vagas júnior de dados |
| Semana 38 | `atalaia` v0.1.0: CLI, testes, CI e documentação | Projeto "de verdade" com release; usar em entrevistas técnicas; apresentar em um meetup (palestra curta) |
| Semana 46 | v0.2.0 com sugestão de testes e detecção de anomalias | Mostra engenharia e ML aplicados |
| Semanas 62 a 74 | Interface, editor de workflows e compilador para SQL | Perfil que une dados e engenharia de software |
| Semanas 84 a 90 | Aplicativo desktop lançado, com instaladores e documentação | Caso completo de produto, do código à divulgação |
| Semana 118 em diante | Docker, Kubernetes, Airflow e dbt integrados | Perfil de engenharia de dados e plataforma |
| Semanas 170 a 182 | Perguntas sobre dados com avaliação, Spark, Kafka, nuvem e uma plataforma completa | Preparar entrevistas de nível sênior com o projeto final e as análises de incidente |
| Semana 190 | Plataforma de dados sem servidor na AWS, com 5 falhas testadas e custo conhecido | Vagas que pedem nuvem: mostrar o desenho, uma falha ao vivo e a conta |
| Semana 192 (feita depois da 174) | Pipeline no Databricks com regras de qualidade, quarentena e publicação por código | Vagas que pedem Databricks: mostrar o pipeline e explicar quando **não** usaria |
| Semana 193 (feita depois da 170) | Agente de IA com ferramentas MCP, comparado com um fluxo fixo | Vagas que pedem IA aplicada: mostrar a prova com defeitos plantados e o que o código impede |

**Como apresentar no currículo:** uma linha por marco, com resultado verificável, por exemplo: "Criei o projeto X, plataforma open source de qualidade de dados (Python, DuckDB, React); 11 testes sobre 50 milhões de linhas em segundos em um notebook de 2 núcleos (benchmark público e reproduzível)". Só use números que você mediu e consegue reproduzir.

**Outras alavancas**
- **Contribuições a outros projetos:** uma por fase (documentação, teste ou correção) em ferramentas que você usa, como pacotes do dbt, Soda, Great Expectations, Polars ou DuckDB. Leia o `CONTRIBUTING` de cada um.
- **Certificados:** os cursos marcados com 🎓 entram no LinkedIn; priorize os que têm verificação pública.
- **Palestras curtas** em comunidades de dados (presenciais ou on-line) nas versões v0.1.0, v0.3.0 e v1.0.0.
- **Página "Projetos"** no blog, listando os mini-projetos por tema, cada um com link e uma frase do que ele prova.

---

## 4. Trilhas semana a semana

Cada semana tem sempre os mesmos blocos: **Tópicos de estudo** (o que aprender), **Exercícios** (o que fazer com as mãos) e **Projeto no Git** (o que publicar). Semanas de fechamento de trilha têm também o **Checkpoint**. Cada trilha começa com uma tabela-resumo e com os recursos sugeridos.

**Legenda dos recursos sugeridos:** 🎓 certificado de conclusão gratuito · 💳 certificado ou exame pago · 🎟️ incluído nos 3 meses de DataCamp do pacote de estudante (seção 1.3; ⭐ marca os que mais valem) · 📘 sem certificado (documentação, livro, tutorial) · ❓ confirme as condições no site antes de começar, pois mudam com frequência. Os cursos com link foram conferidos em 29 e 30 de dezembro de 2026, no site de cada um ou em páginas que os descrevem. Os itens marcados com ❓ ainda não foram conferidos.

### T0: Ambiente, terminal, Git e GitHub (semanas 1–2)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Linux Fundamental 1](https://aprendamais.mec.gov.br/course/search.php?search=Linux+Fundamental+1) (Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 💳 [Git e GitHub do básico ao avançado](https://www.udemy.com/course/git-e-github-do-basico-ao-avancado-c-gist-e-github-pages/) (Matheus Battisti, Udemy, em português, 9 h, pago, R$ 20 a R$ 30 em promoção): certificado
- 🎓 [Introduction to Linux (LFS101)](https://training.linuxfoundation.org/training/introduction-to-linux/) (Linux Foundation, em inglês, 60 h, gratuito): selo digital
- 🎟️ [Introduction to Shell](https://www.datacamp.com/courses/introduction-to-shell) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to Git](https://www.datacamp.com/courses/introduction-to-git) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Intermediate Git](https://www.datacamp.com/courses/intermediate-git) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 *Pro Git* (livro gratuito) e Git Docs
- 📘 GitHub Skills (cursos interativos gratuitos, dentro do próprio GitHub)
- 🎓 *Introduction to Git and GitHub* (Google, Coursera): auditoria grátis, certificado pago, com auxílio financeiro ❓
- 💳 GitHub Foundations (GH-900): exame pago, opcional ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 1 | Terminal e primeiros passos | `estudo-diario` (um arquivo por semana) e `terminal-cheatsheet` |
| 2 | Git na prática | `git-pratica` com histórico organizado |

#### Semana 1: Terminal e primeiros passos

**Em palavras simples:** O terminal é uma forma de conversar com o computador escrevendo comandos em vez de clicar. Parece estranho nos primeiros dias, mas quase toda ferramenta de dados é usada por ele.

**Tópicos de estudo**
- O que é um programa
- Terminal (`cd`, `ls`, `mkdir`, `cat`, `rm`)
- Editor VS Code
- Instalar Git e Python (via `uv`)
- Conta no GitHub e chave SSH
- Caminhos: pasta atual (`.`), pasta de cima (`..`), caminho relativo e caminho absoluto
- Juntar comandos: guardar a saída em arquivo (`>`), acrescentar (`>>`), encadear (`|`) e procurar texto (`grep`)

**Exercícios**
1. 20 comandos de terminal; primeiro commit e push
2. Criar uma pasta de estudos com subpastas usando só o terminal
3. Copiar, mover e apagar arquivos de teste apenas com comandos
4. Contar quantas linhas de um arquivo têm uma palavra usando `grep` e `wc -l` em um só comando

**Projeto no Git**
- **Repositório:** `estudo-diario` e `terminal-cheatsheet` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Diário público dos meus estudos; cola de comandos do terminal
- **Tópicos (topics):** `estudos`, `diario`, `terminal`, `cheatsheet`
- **Arquivos principais:**
  - `estudo-diario/semanas/semana-01.md`: registro da semana
  - `estudo-diario/README.md`: índice das semanas
  - `terminal-cheatsheet/README.md`: 20 comandos com exemplo e explicação
- **O README deve destacar:**
  - Diário: objetivo e link para este plano
  - Cheatsheet: tabela comando, o que faz, exemplo
- **Commits sugeridos:** `docs: cria diário de estudos`, `docs: adiciona comandos de navegação`, `docs: registra semana 1`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Os dois repositórios estão públicos e o diário tem a semana 1.

#### Semana 2: Git na prática

**Em palavras simples:** O Git guarda o histórico de um projeto, como um "salvar versão" que nunca se perde. O GitHub é o lugar na internet onde esse histórico fica visível para outras pessoas.

**Pacote de estudante:** agora que você tem conta no GitHub, peça o pacote de estudante. A seção 1.3 mostra como. Ative só o GitHub Pro, o Codespaces e, se quiser, o 1Password.

**Tópicos de estudo**
- Git (`init`, `add`, `commit`, `branch`, `merge`, `pull request`, `.gitignore`)
- Markdown
- Resolução de conflitos
- Desfazer com segurança: `git restore`, `git revert` e por que evitar `git reset --hard`
- Guardar trabalho pela metade com `git stash`, marcar versões com `git tag` e entender o que é `rebase`

**Exercícios**
1. Criar 3 branches e um conflito proposital para resolver
2. Fazer fork de um repositório de treino e abrir um pull request de teste
3. Escrever um README com títulos, listas e links

**Projeto no Git**
- **Repositório:** `git-pratica` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Exercícios de Git: branches, merge, conflitos e pull requests
- **Tópicos (topics):** `git`, `github`, `aprendizado`
- **Arquivos principais:**
  - `notas/comandos.md`: resumo dos comandos usados
  - `notas/conflito.md`: relato do conflito e como foi resolvido
  - `.github/pull_request_template.md`: modelo de pull request
- **O README deve destacar:**
  - Mapa do que foi praticado (branch, merge, rebase, conflito)
  - Saída de `git log --graph --oneline` colada como exemplo
- **Commits sugeridos:** `docs: adiciona resumo dos comandos`, `feat: cria branch de teste`, `fix: resolve conflito em notas/conflito.md`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Histórico com 3 branches e 1 conflito resolvido, visível no `git log --graph`.

**Perguntas para se testar**
- Qual é a diferença entre Git e GitHub?
- O que acontece entre o `git add` e o `git commit`?
- Como você desfaz um commit que já foi publicado sem apagar o histórico?

**Post no blog:** "Por que estou construindo uma plataforma de qualidade de dados e como vou documentar a jornada" (seção 3.2).

---

### T1: Python do zero (semanas 3–10)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Python Fundamental 1](https://aprendamais.mec.gov.br/course/search.php?search=Python+Fundamental+1) (IFSC, no Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎓 [Python Fundamental 2](https://aprendamais.mec.gov.br/course/search.php?search=Python+Fundamental+2) (IFSC, no Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎓 [CS50P: Introduction to Programming with Python](https://cs50.harvard.edu/python/) (Harvard, em inglês, gratuito): certificado
- 🎓 [Certificação em Python](https://www.freecodecamp.org/learn/python-v9) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [Python](https://www.kaggle.com/learn/python) (Kaggle, em inglês, 5 h, gratuito): certificado
- 🎟️ [Introduction to Python for Developers](https://www.datacamp.com/courses/introduction-to-python-for-developers) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Intermediate Python for Developers](https://www.datacamp.com/courses/intermediate-python-for-developers) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to APIs in Python](https://www.datacamp.com/courses/introduction-to-apis-in-python) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎓 *Python for Everybody* (Coursera): auditoria grátis, certificado pago ❓
- 📘 Curso em Vídeo (Python, em português; confirme se emite certificado) ❓
- 📘 *Automate the Boring Stuff with Python* (gratuito online) e o tutorial oficial do Python

| Semana | Tema | Projeto no Git |
|---|---|---|
| 3 | Variáveis, tipos e operadores | `py-01-calculadora` |
| 4 | Condicionais e laços | `py-02-adivinha-numero` |
| 5 | Funções | `py-03-utilidades-texto` |
| 6 | Listas, dicionários e conjuntos | `py-04-agenda-contatos` |
| 7 | Arquivos, JSON e CSV | `py-05-leitor-csv` (semente do projeto) |
| 8 | Erros, depuração e logs | `py-06-analisador-de-logs` |
| 9 | Módulos, ambientes e APIs | `py-07-cotacoes-api` |
| 10 (checkpoint) | Projeto csv-doctor | `csv-doctor` com README, licença, exemplos e testes |

#### Semana 3: Variáveis, tipos e operadores

**Em palavras simples:** Variável é uma etiqueta que você cola em um valor para usar depois. O tipo diz o que dá para fazer com ele: números somam, textos se juntam.

**Tópicos de estudo**
- Variáveis
- Tipos (`int`, `float`, `str`, `bool`)
- `print`
- `input`
- Operadores
- `f-strings` para montar textos com valores
- Por que `0.1 + 0.2` não dá exatamente `0.3` (e quando usar `Decimal`)
- Lógica de programação: entrada, processamento e saída; escrever o passo a passo em português antes do código

**Exercícios**
1. Conversor de unidades
2. Calculadora de operações básicas com entrada do usuário
3. Programa que calcula a média de 3 notas e imprime formatado
4. Misturar `int` e `str` de propósito e anotar os erros no `estudo-diario`
5. Escrever em português o passo a passo da calculadora e só depois programar

**Projeto no Git**
- **Repositório:** `py-01-calculadora` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Calculadora e conversor de unidades em Python (variáveis e operadores)
- **Tópicos (topics):** `python`, `iniciante`, `exercicio`
- **Arquivos principais:**
  - `calculadora.py`: operações básicas com entrada do usuário
  - `conversor.py`: km/milhas e Celsius/Fahrenheit
  - `media_notas.py`: média de 3 notas
- **O README deve destacar:**
  - Como rodar (`python calculadora.py`)
  - Exemplo de entrada e saída copiado do terminal
  - O que aprendi sobre tipos e erros
- **Commits sugeridos:** `feat: adiciona calculadora com quatro operações`, `feat: adiciona conversor de unidades`, `docs: escreve README com exemplos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os 3 programas rodam sem erro em uma pasta nova.

#### Semana 4: Condicionais e laços

**Em palavras simples:** Condicionais fazem o programa escolher um caminho; laços fazem o programa repetir. Com essas duas peças já dá para escrever quase qualquer lógica.

**Tópicos de estudo**
- `if/elif/else`
- `while`
- `for`
- `range`
- `break` e `continue`
- Operadores lógicos: `and`, `or` e `not`
- Sortear números com o módulo `random`

**Exercícios**
1. Jogo de adivinhar número com tentativas
2. Tabuada de qualquer número
3. Repetir a pergunta até o usuário digitar um número válido
4. Contar os números pares de 1 a 100 com `for`

**Projeto no Git**
- **Repositório:** `py-02-adivinha-numero` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Jogo de adivinhar número no terminal
- **Tópicos (topics):** `python`, `iniciante`, `jogo`
- **Arquivos principais:**
  - `adivinha.py`: jogo com número sorteado e contador de tentativas
  - `tabuada.py`: tabuada com validação de entrada
  - `pares.py`: conta números pares de 1 a 100
- **O README deve destacar:**
  - Regras do jogo
  - Texto de uma partida de exemplo
  - Dificuldades que encontrou nos laços
- **Commits sugeridos:** `feat: sorteia número e lê palpites`, `feat: valida entrada inválida`, `docs: documenta como jogar`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** O jogo termina ao acertar e não quebra com texto no lugar de número.

#### Semana 5: Funções

**Em palavras simples:** Uma função é uma receita com nome: você escreve os passos uma vez e usa quantas vezes quiser. Ela recebe ingredientes (parâmetros) e devolve um prato (retorno).

**Tópicos de estudo**
- Funções
- Parâmetros
- Retorno
- Escopo
- Docstrings
- Métodos de texto (`strip`, `split`, `replace`, `lower`) e fatiamento
- Conferir uma função com `assert`: o primeiro teste automático

**Exercícios**
1. Biblioteca de utilidades de texto (limpar espaços, validar CPF, formatar telefone)
2. Função que remove espaços extras de um texto
3. Função que valida um CPF
4. Função que formata telefones brasileiros
5. Docstring e 3 chamadas de exemplo para cada função

**Projeto no Git**
- **Repositório:** `py-03-utilidades-texto` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Funções utilitárias de texto: limpar, validar CPF e formatar telefone
- **Tópicos (topics):** `python`, `funcoes`, `texto`
- **Arquivos principais:**
  - `utilidades/texto.py`: funções com docstring
  - `exemplos.py`: chamadas de exemplo
  - `tests/test_texto.py`: testes simples com assert
- **O README deve destacar:**
  - Tabela de funções (nome, o que faz, exemplo)
  - Como importar e usar
  - Limitações conhecidas
- **Commits sugeridos:** `feat: adiciona remover_espacos_extras`, `feat: adiciona validar_cpf`, `docs: documenta funções no README`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada função tem docstring e 3 exemplos de uso.

#### Semana 6: Listas, dicionários e conjuntos

**Em palavras simples:** São as "caixas organizadoras" do Python. A lista guarda em ordem, o dicionário encontra pelo nome e o conjunto não aceita repetidos.

**Tópicos de estudo**
- Listas
- Tuplas
- Dicionários
- Conjuntos
- Compreensões
- Quando a cópia não é cópia: duas variáveis apontando para a mesma lista
- Ordenar com `sorted` e contar com `collections.Counter`

**Exercícios**
1. Agenda de contatos em memória
2. Cadastro, busca e remoção de contatos com dicionários
3. Remover duplicados de uma lista usando conjunto
4. Compreensão de lista para filtrar e transformar números

**Projeto no Git**
- **Repositório:** `py-04-agenda-contatos` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Agenda de contatos em memória com dicionários
- **Tópicos (topics):** `python`, `dicionarios`, `cli`
- **Arquivos principais:**
  - `agenda.py`: menu e operações (adicionar, buscar, remover)
  - `exemplos/sessao.md`: sessão de exemplo
- **O README deve destacar:**
  - Menu e comandos
  - Por que escolheu dicionário
  - O que faria diferente
- **Commits sugeridos:** `feat: adiciona cadastro de contatos`, `feat: adiciona busca por nome`, `refactor: separa funções do menu`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cadastro, busca e remoção funcionam e não há contatos duplicados.

#### Semana 7: Arquivos, JSON e CSV

**Em palavras simples:** Até aqui os dados sumiam quando o programa fechava. Agora você lê e grava arquivos, que é o começo de todo trabalho com dados.

**Tópicos de estudo**
- Arquivos
- `pathlib`
- JSON
- Módulo `csv`
- Codificação de texto: UTF-8 e Latin-1 (por que aparecem caracteres como `Ã§`)
- CSV à brasileira: separador `;` e vírgula decimal
- Datas com `datetime` e o formato ISO (`2026-12-22`)
- Receber o nome do arquivo pelo terminal com `sys.argv`

**Exercícios**
1. Ler um CSV e imprimir linhas, colunas e nulos por coluna
2. Contar linhas e colunas de um CSV
3. Listar nulos por coluna e salvar o relatório em JSON
4. Ler arquivos com `pathlib`, sem caminhos fixos no código

**Projeto no Git**
- **Repositório:** `py-05-leitor-csv` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Lê um CSV e mostra linhas, colunas e nulos por coluna
- **Tópicos (topics):** `python`, `csv`, `dados`
- **Arquivos principais:**
  - `leitor_csv.py`: lê o arquivo e calcula nulos por coluna
  - `exemplos/pedidos.csv`: arquivo pequeno de exemplo
  - `exemplos/relatorio.json`: saída de exemplo
- **O README deve destacar:**
  - Uso: `python leitor_csv.py arquivo.csv`
  - Exemplo de saída
  - Formato do relatório JSON
- **Commits sugeridos:** `feat: lê CSV com o módulo csv`, `feat: conta nulos por coluna`, `feat: salva relatório em JSON`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Em um CSV novo gera o relatório sem editar o código.

#### Semana 8: Erros, depuração e logs

**Em palavras simples:** Erro não é fracasso, é informação. Você vai aprender a ler a mensagem, tratar o que pode dar errado e deixar registros (logs) para entender o que aconteceu.

**Tópicos de estudo**
- Exceções (`try/except`)
- Depuração
- `logging`
- Expressões regulares básicas com `re` (encontrar data, nível e mensagem em uma linha)
- Ler um *traceback*: onde o erro aconteceu e qual foi o caminho até lá

**Exercícios**
1. Analisador de arquivos de log
2. Tratar arquivo inexistente e linha malformada com `try/except`
3. Usar `logging` no lugar de `print`
4. Depurar um erro proposital com o depurador do VS Code

**Projeto no Git**
- **Repositório:** `py-06-analisador-de-logs` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Analisa arquivos de log e resume erros por nível e hora
- **Tópicos (topics):** `python`, `logging`, `excecoes`
- **Arquivos principais:**
  - `analisador.py`: leitura e resumo
  - `exemplos/app.log`: log fictício com erros
  - `tests/test_analisador.py`
- **O README deve destacar:**
  - Formato de log esperado
  - Tratamento de erros (arquivo inexistente, linha inválida)
  - Exemplo de relatório
- **Commits sugeridos:** `feat: lê log e conta níveis`, `fix: ignora linhas malformadas com aviso`, `refactor: troca print por logging`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Linhas inválidas não derrubam o programa e geram um aviso.

#### Semana 9: Módulos, ambientes e APIs

**Em palavras simples:** API é um balcão de atendimento entre programas: você faz um pedido em um formato combinado e recebe uma resposta. Ambiente virtual é uma caixa separada para as bibliotecas de cada projeto.

**Tópicos de estudo**
- Módulos
- Pacotes
- Ambientes virtuais
- `uv`/`pip`
- Consumir API com `requests`
- HTTP básico: `GET`, `POST` e os códigos 200, 404, 429 e 500
- Guardar chaves em variáveis de ambiente, nunca no código

**Exercícios**
1. Painel de cotações via API pública
2. Instalar uma biblioteca com `uv` em um ambiente virtual
3. Ler a documentação de uma API pública e fazer 3 requisições diferentes
4. Tratar falhas de rede e respostas inválidas

**Projeto no Git**
- **Repositório:** `py-07-cotacoes-api` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Consulta cotações em uma API pública com tratamento de falhas
- **Tópicos (topics):** `python`, `api`, `requests`
- **Arquivos principais:**
  - `cotacoes.py`: cliente da API
  - `pyproject.toml`: dependências gerenciadas com uv
  - `.env.example`: variáveis necessárias, sem segredos
- **O README deve destacar:**
  - Qual API e limites de uso
  - Como instalar (`uv sync`) e rodar
  - Comportamento sem internet
- **Commits sugeridos:** `feat: consulta cotação do dólar`, `fix: trata timeout e resposta inválida`, `chore: adiciona pyproject e uv.lock`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Funciona após `uv sync` em pasta nova e falha de rede gera mensagem clara.

#### Semana 10: Projeto csv-doctor (checkpoint)

**Em palavras simples:** Hora de juntar tudo em uma ferramenta de verdade. O `csv-doctor` é a primeira versão, em miniatura, do que o Atalaia será.

**Tópicos de estudo**
- Revisão geral da trilha: funções, listas, dicionários, arquivos, exceções e módulos
- Como estruturar um projeto pequeno (pastas, README, exemplos)
- Mensagens de erro úteis para quem usa a ferramenta
- Interface de linha de comando com `argparse`

**Exercícios**
1. Construir o `csv-doctor`: CLI que aponta problemas em um CSV (nulos, duplicados, tipos misturados, linhas malformadas)
2. Criar a pasta `exemplos/` com CSVs problemáticos
3. Escrever testes simples com `assert`

**Projeto no Git**
- **Repositório:** `csv-doctor` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** CLI que diagnostica problemas em CSV (nulos, duplicados, tipos misturados)
- **Tópicos (topics):** `python`, `csv`, `qualidade-de-dados`, `cli`
- **Arquivos principais:**
  - `src/csv_doctor/`: código da CLI
  - `exemplos/`: CSVs com problemas propositais
  - `tests/`: testes com assert
  - `CHANGELOG.md`: histórico de versões
- **O README deve destacar:**
  - Problema que resolve
  - Instalação e uso
  - Exemplo de relatório real
  - Roadmap com próximos checks
- **Commits sugeridos:** `feat: detecta colunas com nulos`, `feat: detecta linhas duplicadas`, `feat: detecta tipos misturados`, `test: adiciona testes dos checks`, `docs: README com exemplos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Detecta problemas em 5 CSVs de exemplo e o README mostra um relatório real.

**Perguntas para se testar**
- Quando você usaria um dicionário no lugar de uma lista?
- Por que abrir um CSV em Latin-1 como se fosse UTF-8 dá problema?
- O que muda no programa quando você troca `print` por `logging`?

**Checkpoint:** `csv-doctor`

**Post no blog:** "Meu primeiro projeto em Python: o csv-doctor" (seção 3.2).

---

### T2: Python profissional (semanas 11–18)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Certificação em Python](https://www.freecodecamp.org/learn/python-v9) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [Introduction to pytest](https://testautomationu.applitools.com/pytest-tutorial/) (Test Automation University, em inglês, gratuito): certificado
- 🎓 [Programação com Python: do Objeto ao Banco de Dados](https://aprendamais.mec.gov.br/course/search.php?search=Python+do+Objeto+ao+Banco+de+Dados) (Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎟️ [Introduction to Testing in Python](https://www.datacamp.com/courses/introduction-to-testing-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to Object-Oriented Programming in Python](https://www.datacamp.com/courses/introduction-to-object-oriented-programming-in-python) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Software Engineering Principles in Python](https://www.datacamp.com/courses/software-engineering-principles-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Writing Efficient Python Code](https://www.datacamp.com/courses/writing-efficient-python-code) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação do pytest, do Pydantic, do Typer e do Ruff
- 📘 Real Python (parte gratuita) e o livro *Fluent Python* (consulta)
- 💳 Python Institute: PCEP e PCAP (cursos gratuitos, exames pagos), opcionais ❓
- 🎓 DIO (bootcamps gratuitos de Python e Git, com certificado) ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 11 | Testes com pytest | `csv-doctor` v0.2 com testes |
| 12 | Orientação a objetos | `atalaia-oop-checks` |
| 13 | Tipagem e dataclasses | atualização do mesmo repo |
| 14 | Validação com Pydantic | `config-validator` |
| 15 | Geradores e decoradores | `decorators-lab` |
| 16 | CLI profissional | `atalaia-cli-skeleton` |
| 17 | Empacotamento e CI | `atalaia-cli-skeleton` v0.1.0 |
| 18 (checkpoint) | Concorrência e profiling | `concurrency-bench` com gráficos e conclusões |

#### Semana 11: Testes com pytest

**Em palavras simples:** Teste automatizado é um código que confere outro código. Ele avisa na hora quando uma mudança quebra algo que já funcionava.

**Tópicos de estudo**
- Pytest
- Fixtures
- TDD
- `parametrize`: o mesmo teste com várias entradas
- Dados sintéticos com a biblioteca Faker e uma semente fixa (`seed`)
- Substituir partes externas nos testes (*mocks*) e medir a cobertura sem transformá-la em meta

**Exercícios**
1. Reescrever o `csv-doctor` com testes primeiro
2. Usar `pytest.mark.parametrize` para testar um mesmo check com 5 CSVs diferentes
3. Quebrar uma função de propósito, ver o teste falhar e anotar o que a mensagem do pytest mostra

**Projeto no Git**
- **Repositório:** `csv-doctor` (já existe: trabalhe em uma branch `feat/semana-11` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `tests/test_checks.py`: um teste por tipo de problema
  - `tests/conftest.py`: CSVs de exemplo como fixtures
  - `pyproject.toml`: pytest configurado
- **O README deve destacar:**
  - Seção 'Como rodar os testes'
- **Commits sugeridos:** `test: adiciona testes para nulos`, `test: adiciona testes para duplicados`, `refactor: separa leitura de verificação`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** `pytest` passa e cada check tem ao menos 1 teste.

#### Semana 12: Orientação a objetos

**Em palavras simples:** Uma classe é o molde e o objeto é a peça feita com ele. Isso ajuda a juntar, no mesmo lugar, os dados e o que se faz com eles.

**Tópicos de estudo**
- Classes
- Objetos
- Herança vs composição
- **Leitura paralela C1 (+2 h): Complexidade e estruturas de dados.** Entender: Big-O, listas, dicionários, conjuntos e como o hashing funciona; medir com `timeit` por que uma busca em lista é lenta e em dicionário é rápida. Entregável: pasta `c1-...` no repositório `algo-lab` (seção 3.1).
- Refatorar em passos pequenos: nomes claros, funções curtas e uma responsabilidade por vez

**Exercícios**
1. Modelar `Check`, `Result`, `Severity`
2. Criar as classes `NotNullCheck` e `UniqueCheck` com o mesmo método `run()` e executar as duas em um único laço
3. Refazer uma das classes com composição no lugar de herança e escrever 5 linhas sobre qual ficou mais simples

**Projeto no Git**
- **Repositório:** `atalaia-oop-checks` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Modelagem orientada a objetos de testes de qualidade (Check, Result, Severity)
- **Tópicos (topics):** `python`, `oop`, `qualidade-de-dados`
- **Arquivos principais:**
  - `src/atalaia_oop_checks/models.py`: Check, Result e Severity
  - `src/atalaia_oop_checks/checks.py`: NotNull, Unique e Range
  - `tests/`: testes dos checks
- **O README deve destacar:**
  - Diagrama simples das classes
  - Como criar um novo Check
  - Herança vs composição: o que escolheu e por quê
- **Commits sugeridos:** `feat: adiciona classe base Check`, `feat: implementa NotNull e Unique`, `test: cobre Result e Severity`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Um novo Check pode ser criado herdando da base em menos de 15 linhas.

#### Semana 13: Tipagem e dataclasses

**Em palavras simples:** Dizer o tipo de cada coisa (`idade: int`) ajuda o editor a achar erros antes de você rodar o programa. A `dataclass` evita escrever código repetitivo.

**Tópicos de estudo**
- Type hints
- `dataclass`
- `Enum`
- `Protocol`
- Pyright

**Exercícios**
1. Tipar o `atalaia-oop-checks` sem erros no pyright
2. Transformar `Result` em uma `dataclass` imutável (`frozen=True`) e `Severity` em um `Enum`
3. Causar 3 erros de tipo de propósito, ler o que o pyright diz e corrigir cada um

**Projeto no Git**
- **Repositório:** `atalaia-oop-checks` (já existe: trabalhe em uma branch `feat/semana-13` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `py.typed`: marca o pacote como tipado
  - `pyproject.toml`: configuração do pyright
  - `src/atalaia_oop_checks/models.py`: dataclasses e Enum
- **O README deve destacar:**
  - Seção 'Tipagem' com a saída do pyright sem erros
- **Commits sugeridos:** `refactor: converte Result em dataclass`, `refactor: transforma Severity em Enum`, `chore: configura pyright`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** `pyright` sem erros.

#### Semana 14: Validação com Pydantic

**Em palavras simples:** O Pydantic é o porteiro dos dados: confere se tudo chegou no formato certo e explica com clareza o que está errado.

**Tópicos de estudo**
- Pydantic v2
- Validação
- YAML
- **Leitura paralela C2 (+2 h): Busca, ordenação e tabelas hash.** Entender: busca binária, ordenação, tabela hash feita à mão e custo de colisões. Entregável: pasta `c2-...` no repositório `algo-lab` (seção 3.1).

**Exercícios**
1. Validar arquivo de configuração com mensagens de erro claras
2. Escrever 5 arquivos YAML inválidos e conferir se cada mensagem de erro diz o campo e o motivo
3. Criar um validador próprio (por exemplo, `min` precisa ser menor que `max`) e testá-lo

**Projeto no Git**
- **Repositório:** `config-validator` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Valida arquivos YAML de configuração com Pydantic e erros claros
- **Tópicos (topics):** `python`, `pydantic`, `yaml`
- **Arquivos principais:**
  - `src/config_validator/models.py`: modelos Pydantic
  - `exemplos/valido.yml e exemplos/invalido.yml`
  - `tests/test_models.py`
- **O README deve destacar:**
  - Exemplo de arquivo válido
  - Exemplo de erro mostrado ao usuário
  - Tabela de campos suportados
- **Commits sugeridos:** `feat: define modelo de configuração`, `feat: mostra erros legíveis`, `test: cobre casos válidos e inválidos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Um YAML inválido retorna mensagem com o campo e o motivo.

#### Semana 15: Geradores e decoradores

**Em palavras simples:** Um gerador entrega um item por vez, em vez de carregar tudo na memória. Um decorador embrulha uma função para dar a ela um poder extra, como medir o tempo.

**Tópicos de estudo**
- Iteradores
- Geradores
- Gerenciadores de contexto
- Decoradores

**Exercícios**
1. Decoradores `@timer`, `@retry`, `@cache`
2. Ler um arquivo grande linha a linha com um gerador e comparar a memória com a leitura completa (`tracemalloc`)
3. Escrever um gerenciador de contexto que mede o tempo de um bloco `with`

**Projeto no Git**
- **Repositório:** `decorators-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de decoradores: timer, retry e cache
- **Tópicos (topics):** `python`, `decoradores`, `iniciante`
- **Arquivos principais:**
  - `src/decorators_lab/timer.py`
  - `src/decorators_lab/retry.py`
  - `src/decorators_lab/cache.py`
  - `tests/`
- **O README deve destacar:**
  - Para cada decorador: problema, uso, exemplo e limitações
  - Resultado de um pequeno benchmark do cache
- **Commits sugeridos:** `feat: adiciona decorador timer`, `feat: adiciona retry com espera`, `test: testa retry com falha simulada`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada decorador tem teste e exemplo no README.

#### Semana 16: CLI profissional

**Em palavras simples:** CLI é um programa usado pelo terminal, como o próprio `git`. Um bom CLI explica como usá-lo e dá mensagens claras.

**Tópicos de estudo**
- Typer
- Rich
- Logging estruturado
- **Leitura paralela C3 (+2 h): Árvores e grafos.** Entender: árvores, grafos, BFS e DFS, ordenação topológica (base do executor de workflows). Entregável: pasta `c3-...` no repositório `algo-lab` (seção 3.1).
- Códigos de saída (0 é sucesso, outro número é falha): é assim que a CI sabe se deu certo
- Recursão: uma função que chama a si mesma, usada em árvores e pastas

**Exercícios**
1. CLI com subcomandos, cores e barras de progresso
2. Fazer o comando terminar com código 1 quando um check falha e conferir com `echo $?` (no PowerShell, `$LASTEXITCODE`)
3. Adicionar a opção `--formato json` e testar a CLI com o `CliRunner` do Typer

**Projeto no Git**
- **Repositório:** `atalaia-cli-skeleton` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Esqueleto de CLI profissional com Typer, Rich e logging
- **Tópicos (topics):** `python`, `typer`, `cli`
- **Arquivos principais:**
  - `src/atalaia_cli/main.py`: comandos version, run e init
  - `src/atalaia_cli/log.py`: logging estruturado
  - `tests/test_cli.py`: testes com CliRunner
- **O README deve destacar:**
  - Lista de comandos (saída de `--help`)
  - Print ou GIF da CLI
  - Como contribuir (instalar e rodar testes)
- **Commits sugeridos:** `feat: cria CLI com Typer`, `feat: adiciona saída colorida com Rich`, `feat: adiciona logging configurável`, `test: testa comandos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** `--help` documenta todos os comandos.

#### Semana 17: Empacotamento e CI

**Em palavras simples:** Empacotar é deixar o projeto instalável com um comando. CI é um robô que roda seus testes a cada envio ao GitHub.

**Pacote de estudante:** dá para ligar o Codecov na sua CI (seção 1.3).

**Tópicos de estudo**
- `pyproject.toml`
- Build
- `ruff`
- `pre-commit`
- GitHub Actions
- Revisão de código: ler um diff, comentar com clareza e responder a comentários

**Exercícios**
1. CI com lint, tipos e testes; publicar no TestPyPI
2. Instalar o próprio pacote em um ambiente virtual novo e rodar a CLI a partir dele
3. Abrir um pull request com um erro proposital, ver a CI falhar, corrigir e ver ficar verde

**Projeto no Git**
- **Repositório:** `atalaia-cli-skeleton` (já existe: trabalhe em uma branch `feat/semana-17` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `pyproject.toml`: metadados e build
  - `.pre-commit-config.yaml`: ruff e pyright
  - `.github/workflows/ci.yml`: lint e testes
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Badge de CI
  - Instalação via pip/uv
  - Link do TestPyPI
- **Commits sugeridos:** `ci: adiciona workflow de lint e testes`, `chore: configura pre-commit`, `chore: prepara build e publica no TestPyPI`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** CI verde e pacote instalável a partir do TestPyPI.

#### Semana 18: Concorrência e profiling (checkpoint)

**Em palavras simples:** Concorrência é cuidar de várias tarefas no mesmo período, como quem cozinha arroz e feijão juntos. Profiling é medir onde o tempo está indo, antes de tentar acelerar.

**Tópicos de estudo**
- Threads
- Processos
- `asyncio`
- GIL
- `cProfile`
- `timeit`

**Exercícios**
1. Comparar abordagens para processar muitos arquivos
2. Baixar 20 páginas de um servidor local com código sequencial, com threads e com `asyncio`, e montar uma tabela de tempos
3. Rodar o `cProfile` no `csv-doctor` e listar as 5 funções que mais gastam tempo

**Projeto no Git**
- **Repositório:** `concurrency-bench` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Comparação de threads, processos e asyncio em tarefas de I/O e CPU
- **Tópicos (topics):** `python`, `concorrencia`, `benchmark`
- **Arquivos principais:**
  - `bench/io_bound.py e bench/cpu_bound.py`
  - `results/resultados.md`: tabelas e gráficos
  - `pyproject.toml`
- **O README deve destacar:**
  - Metodologia (máquina e repetições)
  - Tabela de resultados
  - Conclusão: quando usar cada abordagem
- **Commits sugeridos:** `feat: benchmark de I/O com threads e asyncio`, `feat: benchmark de CPU com processos`, `docs: publica resultados e conclusões`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os resultados se reproduzem com um comando documentado.

**Perguntas para se testar**
- O que um bom teste verifica, além do caso em que tudo dá certo?
- Quando threads ajudam em Python e quando não ajudam?
- O que a CI faz por você a cada pull request?

**Checkpoint:** Pacote com CLI, testes e CI

**Post no blog:** "Do script ao pacote: testes, CLI e CI em Python" (seção 3.2).

---

### T3: SQL e bancos de dados (semanas 19–24)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Banco de Dados 1: fundamentos](https://aprendamais.mec.gov.br/course/search.php?search=Banco+de+Dados+1) (Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎓 [CS50: Introduction to Databases with SQL](https://cs50.harvard.edu/sql/) (Harvard, em inglês, gratuito): certificado
- 🎓 [Certificação em Relational Databases](https://www.freecodecamp.org/learn/relational-databases-v9/) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [Intro to SQL](https://www.kaggle.com/learn/intro-to-sql) (Kaggle, em inglês, 3 h, gratuito): certificado
- 🎓 [Advanced SQL](https://www.kaggle.com/learn/advanced-sql) (Kaggle, em inglês, 4 h, gratuito): certificado
- 🎓 [Data Cleaning](https://www.kaggle.com/learn/data-cleaning) (Kaggle, em inglês, 4 h, gratuito): certificado
- 🎟️ [Introduction to SQL](https://www.datacamp.com/courses/introduction-to-sql) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Intermediate SQL](https://www.datacamp.com/courses/intermediate-sql) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Joining Data in SQL](https://www.datacamp.com/courses/joining-data-in-sql) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [PostgreSQL Summary Stats and Window Functions](https://www.datacamp.com/courses/postgresql-summary-stats-and-window-functions) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Database Design](https://www.datacamp.com/courses/database-design) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Introduction to Data Quality](https://www.datacamp.com/courses/introduction-to-data-quality) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Cleaning Data in PostgreSQL Databases](https://www.datacamp.com/courses/cleaning-data-in-postgresql-databases) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎓 HackerRank: certificação de habilidades em SQL (gratuita) ❓
- 📘 SQLBolt, Mode SQL Tutorial, *Use The Index, Luke* e a documentação do DuckDB
- 💳 Microsoft DP-900 (Azure Data Fundamentals): trilha de estudo gratuita no Microsoft Learn, exame pago ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 19 | SQL básico | `sql-lab` (pasta `01-basico`) |
| 20 | Agregações | `sql-lab` (pasta `02-agregacoes`) |
| 21 | Joins | `sql-lab` (pasta `03-joins`) |
| 22 | CTEs e funções de janela | `sql-lab` (pasta `04-avancado`) |
| 23 | Modelagem de dados | `modelagem-pedidos` |
| 24 (checkpoint) | SQL para qualidade de dados | `sql-data-quality-cookbook` |

#### Semana 19: SQL básico

**Em palavras simples:** SQL é a língua para fazer perguntas a tabelas. Você descreve o que quer e o banco decide como buscar.

**Pacote de estudante:** semana de ativar os 3 meses de DataCamp. A seção 1.3 lista os 10 cursos para fazer até a semana 30. Se quiser, ative também a licença da JetBrains.

**Tópicos de estudo**
- `SELECT`
- `WHERE`
- `ORDER BY`
- `LIMIT`; instalar o DuckDB CLI
- **Leitura paralela G1 (+2 h): O que é qualidade de dados.** Entender: dimensões (completude, unicidade, validade, consistência, atualidade, acurácia, integridade) e custo de dados ruins. Entregável: nota `G1` em `dados-governanca-notas` (seção 3.1).
- `NULL` não é zero nem texto vazio: `IS NULL` e a lógica de três valores

**Exercícios**
1. 30 consultas simples em um dataset público
2. Escrever 5 consultas em que `NULL` muda o resultado e explicar o motivo em um comentário
3. Escrever 10 perguntas em português sobre o dataset e só depois traduzi-las para SQL

**Projeto no Git**
- **Repositório:** `sql-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Exercícios de SQL com DuckDB, do básico ao avançado
- **Tópicos (topics):** `sql`, `duckdb`, `aprendizado`
- **Arquivos principais:**
  - `01-basico/consultas.sql`: 30 consultas comentadas
  - `data/`: dataset pequeno ou script que baixa os dados
  - `README.md`: índice dos exercícios
- **O README deve destacar:**
  - Como instalar o DuckDB CLI e rodar
  - Dataset usado, origem e licença
  - Índice por pasta
- **Commits sugeridos:** `feat: adiciona consultas de SELECT e WHERE`, `feat: adiciona ORDER BY e LIMIT`, `docs: documenta o dataset`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada consulta tem um comentário com a pergunta que responde.

#### Semana 20: Agregações

**Em palavras simples:** Agregar é resumir: transformar mil linhas em um total, uma média ou uma contagem por grupo.

**Tópicos de estudo**
- `GROUP BY`
- `HAVING`
- `CASE`
- Datas e textos
- **Prática paralela D1 (+2 h):** instalar o Docker; imagens e contêineres (`run`, `ps`, `logs`, `exec`), portas e volumes; subir um PostgreSQL e consultá-lo com DuckDB (seção 3.1).
- Datas com fuso horário: guardar em UTC e mostrar no horário de Brasília

**Exercícios**
1. 30 consultas de agregação
2. Escrever a mesma pergunta com `WHERE` e com `HAVING` e explicar a diferença
3. Montar um resumo mensal de vendas com total, média e participação percentual de cada mês

**Projeto no Git**
- **Repositório:** `sql-lab` (já existe: trabalhe em uma branch `feat/semana-20` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `02-agregacoes/consultas.sql`: 30 consultas
  - `02-agregacoes/notas.md`: dúvidas e erros comuns
- **O README deve destacar:**
  - Índice atualizado
- **Commits sugeridos:** `feat: adiciona agregações com GROUP BY`, `feat: adiciona HAVING e CASE`, `docs: atualiza índice`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** 30 consultas de agregação comentadas.

#### Semana 21: Joins

**Em palavras simples:** Join é juntar duas tabelas por uma coluna em comum, como ligar o pedido ao cliente. O erro mais comum é multiplicar linhas sem perceber.

**Tópicos de estudo**
- `JOIN` (inner, left, full, semi, anti)
- Cardinalidade e duplicação indesejada
- **Leitura paralela G2 (+2 h): Regras, SLAs e contratos.** Entender: regras de negócio, severidade, SLI/SLO/SLA e data contracts. Entregável: nota `G2` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Provocar e corrigir um join que multiplica linhas
2. Encontrar pedidos sem cliente (órfãos) com `LEFT JOIN` e com `ANTI JOIN`, e comparar os resultados
3. Contar as linhas antes e depois de 5 joins, anotando o que você esperava e o que aconteceu

**Projeto no Git**
- **Repositório:** `sql-lab` (já existe: trabalhe em uma branch `feat/semana-21` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `03-joins/consultas.sql`
  - `03-joins/join-duplicando.md`: exemplo de join que multiplica linhas e a correção
- **O README deve destacar:**
  - Seção 'Armadilhas de JOIN'
- **Commits sugeridos:** `feat: adiciona consultas de joins`, `docs: explica duplicação por cardinalidade`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Erro de duplicação reproduzido e corrigido.

#### Semana 22: CTEs e funções de janela

**Em palavras simples:** CTE é dar nome a uma etapa da consulta para ela ficar legível. Função de janela calcula olhando as linhas vizinhas, sem juntar tudo em uma só.

**Tópicos de estudo**
- CTEs
- Subconsultas
- Funções de janela
- **Prática paralela D2 (+2 h):** `Dockerfile` do `csv-doctor`, `.dockerignore` e `compose.yaml` com PostgreSQL e pgAdmin (entrega: pasta `docker/` no `sql-lab`) (seção 3.1).
- Comparar conjuntos: `UNION ALL`, `INTERSECT` e `EXCEPT`

**Exercícios**
1. Ranking, acumulados, comparação com dia anterior
2. Remover duplicados mantendo só o registro mais recente com `ROW_NUMBER`
3. Reescrever uma subconsulta difícil de ler como 3 CTEs com nomes claros
4. Usar `EXCEPT` nos dois sentidos para achar as diferenças entre duas versões de uma tabela

**Projeto no Git**
- **Repositório:** `sql-lab` (já existe: trabalhe em uma branch `feat/semana-22` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `04-avancado/ctes.sql`
  - `04-avancado/janelas.sql`: ranking, acumulado e comparação com o dia anterior
- **O README deve destacar:**
  - Quando usar CTE e quando usar janela
- **Commits sugeridos:** `feat: adiciona CTEs`, `feat: adiciona funções de janela`, `docs: fecha o índice`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Pastas 01 a 04 completas.

#### Semana 23: Modelagem de dados

**Em palavras simples:** Modelar é decidir quais tabelas existem e como se ligam. Um bom modelo evita dado repetido e contraditório.

**Tópicos de estudo**
- Normalização
- Chaves primárias e estrangeiras
- Modelo estrela
- Tipos de dados
- **Leitura paralela G3 (+2 h): Arquitetura de dados.** Entender: warehouse, lake, lakehouse, ELT, camadas bronze/silver/gold e onde os testes entram. Entregável: nota `G3` em `dados-governanca-notas` (seção 3.1).
- Tabela fato, tabela dimensão e histórico de mudanças (SCD tipo 2)
- Criar e alterar dados: `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE` e restrições (`NOT NULL`, `UNIQUE`, `CHECK`)

**Exercícios**
1. Modelar um banco de pedidos no SQLite e no Postgres (Docker)
2. Desenhar o diagrama do banco de pedidos em Mermaid e publicá-lo no README
3. Guardar o histórico de endereço de um cliente (SCD tipo 2) e consultar qual era o endereço em uma data passada
4. Criar as tabelas com restrições e tentar inserir 5 linhas inválidas, anotando qual regra barrou cada uma

**Projeto no Git**
- **Repositório:** `modelagem-pedidos` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Modelagem de banco de pedidos (SQLite e Postgres) com chaves e restrições
- **Tópicos (topics):** `sql`, `modelagem`, `postgres`, `sqlite`
- **Arquivos principais:**
  - `sql/schema.sql`: tabelas, chaves e constraints
  - `sql/seed.sql`: dados de exemplo
  - `docker-compose.yml`: Postgres local
  - `docs/diagrama.md`: diagrama ER em Mermaid
- **O README deve destacar:**
  - Diagrama ER
  - Como subir o banco (`docker compose up`)
  - Decisões de modelagem
- **Commits sugeridos:** `feat: cria schema de pedidos`, `feat: adiciona constraints e índices`, `docs: adiciona diagrama ER`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** O banco sobe do zero com 2 comandos.

#### Semana 24: SQL para qualidade de dados (checkpoint)

**Em palavras simples:** Aqui o SQL vira ferramenta de inspeção: cada consulta procura um tipo de defeito. Muitas delas vão virar testes do Atalaia.

**Tópicos de estudo**
- `EXPLAIN`
- Índices e planos de consulta
- Carga incremental e idempotência: rodar duas vezes sem duplicar dados
- Transações: tudo ou nada (`BEGIN`, `COMMIT`, `ROLLBACK`), ACID e noções de isolamento

**Exercícios**
1. Escrever 30 consultas de verificação de qualidade (nulos, duplicados, órfãos, formatos, outliers)
2. Comparar o `EXPLAIN` de uma consulta no Postgres antes e depois de criar um índice
3. Escrever uma carga que pode rodar duas vezes sem duplicar linhas e provar isso com uma consulta
4. Interromper uma transferência entre duas contas no meio e provar que o `ROLLBACK` protegeu os dados

**Projeto no Git**
- **Repositório:** `sql-data-quality-cookbook` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** 30 consultas SQL para verificar qualidade de dados
- **Tópicos (topics):** `sql`, `qualidade-de-dados`, `duckdb`
- **Arquivos principais:**
  - `receitas/01-nulos.sql até receitas/06-outliers.sql`
  - `receitas/README.md`: índice por problema
  - `data/`: dataset sintético com defeitos
- **O README deve destacar:**
  - Índice: problema e consulta correspondente
  - Como adaptar para a sua tabela
  - Como interpretar o resultado
- **Commits sugeridos:** `feat: adiciona receitas de nulos e duplicados`, `feat: adiciona receitas de integridade`, `docs: cria índice por problema`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** 30 receitas, cada uma com exemplo do defeito.

**Perguntas para se testar**
- Por que um join pode aumentar o número de linhas?
- Qual é a diferença entre `WHERE` e `HAVING`?
- Como você acharia registros duplicados mantendo só o mais recente?

**Checkpoint:** Livro de receitas SQL de qualidade

**Post no blog:** "30 consultas SQL para checar a qualidade dos dados" (seção 3.2).

---

### T4: Motores analíticos (semanas 25–30)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Pandas](https://www.kaggle.com/learn/pandas) (Kaggle, em inglês, 4 h, gratuito): certificado
- 🎓 [Data Cleaning](https://www.kaggle.com/learn/data-cleaning) (Kaggle, em inglês, 4 h, gratuito): certificado
- 🎟️ [Introduction to Polars](https://www.datacamp.com/courses/introduction-to-polars) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Improving Query Performance in PostgreSQL](https://www.datacamp.com/courses/improving-query-performance-in-postgresql) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Scaling and Optimizing Data Pipelines with Polars](https://www.datacamp.com/courses/scaling-and-optimizing-data-pipelines-with-polars) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Introduction to Data Quality with Great Expectations](https://www.datacamp.com/courses/introduction-to-data-quality-with-great-expectations) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 📘 Documentação do DuckDB, do Polars e do Apache Arrow
- 📘 *Designing Data-Intensive Applications* (livro, capítulos de armazenamento)
- 🎓 *Data Engineering* (DeepLearning.AI, Coursera): auditoria grátis, certificado pago ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 25 | Formatos de dados | `formatos-benchmark` |
| 26 | DuckDB em Python | `duckdb-lab` |
| 27 | Polars | `polars-vs-pandas` |
| 28 | Apache Arrow | `arrow-interop` |
| 29 | Desempenho e planos de consulta | `perf-lab` com resultados em tabela |
| 30 (checkpoint) | Projeto mini-profiler | `mini-profiler` com benchmarks no README |

#### Semana 25: Formatos de dados

**Em palavras simples:** Um CSV guarda os dados linha por linha; o Parquet guarda coluna por coluna. Para perguntas que usam poucas colunas, isso muda muito a velocidade.

**Tópicos de estudo**
- Linha vs coluna
- CSV vs Parquet vs Arrow
- Compressão
- **Leitura paralela G4 (+2 h): Observabilidade de dados.** Entender: frescor, volume, esquema, distribuição e linhagem; incidentes e alertas. Entregável: nota `G4` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Converter o mesmo dataset em vários formatos e medir tamanho e tempo
2. Ler só 2 colunas de um arquivo com 30 colunas, em CSV e em Parquet, e comparar os tempos
3. Comparar as compressões Snappy e ZSTD em tamanho e em tempo de leitura

**Projeto no Git**
- **Repositório:** `formatos-benchmark` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Benchmark de CSV, Parquet e Arrow (tamanho e tempo de leitura)
- **Tópicos (topics):** `parquet`, `arrow`, `benchmark`, `dados`
- **Arquivos principais:**
  - `bench/converter.py`: gera os formatos
  - `bench/medir.py`: mede tamanho e tempo
  - `results/tabela.md e results/grafico.png`
- **O README deve destacar:**
  - Máquina e versões usadas
  - Tabela de resultados
  - Conclusões
- **Commits sugeridos:** `feat: converte dataset para Parquet e Arrow`, `feat: mede tempo de leitura`, `docs: publica resultados`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Qualquer pessoa reproduz os números com `python bench/medir.py`.

#### Semana 26: DuckDB em Python

**Em palavras simples:** O DuckDB é um banco de dados que roda dentro do seu programa, sem servidor para instalar. É ele que fará o trabalho pesado do Atalaia.

**Tópicos de estudo**
- DuckDB em Python (conexões, relações, UDFs, extensões Postgres/SQLite)
- **Leitura paralela C4 (+2 h): Algoritmos aproximados e de fluxo.** Entender: HyperLogLog, filtro de Bloom, amostragem de reservatório e t-digest (noções); por que `approx_count_distinct` é tão mais barato que `COUNT DISTINCT`. Entregável: pasta `c4-...` no repositório `algo-lab` (seção 3.1).

**Exercícios**
1. Consultar Parquet e Postgres na mesma query
2. Consultar uma pasta com 12 arquivos Parquet (um por mês) usando um único `SELECT` com `*.parquet`
3. Passar valores para a consulta com parâmetros (`?`) e explicar por que não montar SQL juntando textos

**Projeto no Git**
- **Repositório:** `duckdb-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Experimentos com DuckDB em Python: arquivos, Postgres e UDFs
- **Tópicos (topics):** `duckdb`, `python`, `sql`
- **Arquivos principais:**
  - `scripts/01_arquivos.py`
  - `scripts/02_postgres.py`
  - `scripts/03_udf.py`
- **O README deve destacar:**
  - Pré-requisitos (Docker/Postgres)
  - Índice dos scripts
  - Aprendizados
- **Commits sugeridos:** `feat: consulta Parquet direto no DuckDB`, `feat: anexa Postgres e cruza com Parquet`, `feat: cria UDF simples`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Consulta que cruza arquivo e Postgres funcionando.

#### Semana 27: Polars

**Em palavras simples:** Polars é uma biblioteca de tabelas em Python que usa todos os núcleos do processador. No modo "preguiçoso", ela planeja antes de executar.

**Tópicos de estudo**
- Polars (expressões, `LazyFrame`, streaming, `group_by`, joins)
- **Leitura paralela G5 (+2 h): Ferramentas existentes.** Entender: Great Expectations, Soda, testes do dbt, Deequ e OpenMetadata: o que cada uma faz e onde falha. Entregável: nota `G5` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Refazer 10 consultas do `sql-lab` em Polars
2. Mostrar o plano de um `LazyFrame` com `explain()` e identificar onde o filtro foi aplicado
3. Reescrever em expressões do Polars um código feito com `map_elements` e medir a diferença

**Projeto no Git**
- **Repositório:** `polars-vs-pandas` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** 10 consultas em SQL, Polars e pandas com tempo e memória
- **Tópicos (topics):** `polars`, `pandas`, `benchmark`
- **Arquivos principais:**
  - `consultas/q01.py até q10.py`
  - `results/tabela.md`
- **O README deve destacar:**
  - Metodologia
  - Tabela por consulta
  - Quando cada ferramenta vence
- **Commits sugeridos:** `feat: adiciona consultas q01 a q05`, `feat: adiciona consultas q06 a q10`, `docs: publica comparação`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** 10 consultas equivalentes nas 3 ferramentas.

#### Semana 28: Apache Arrow

**Em palavras simples:** Arrow é um formato combinado de tabela na memória. Com ele, programas diferentes trocam dados sem precisar traduzir tudo.

**Tópicos de estudo**
- Arrow (tabelas, zero-copy, IPC)
- NumPy e pandas: o essencial para conversar com o ecossistema, e por que o motor do Atalaia usa DuckDB e Polars

**Exercícios**
1. Mover dados entre DuckDB, Polars e Arrow sem copiar
2. Gravar uma tabela em Arrow IPC, abri-la com `memory_map` e medir a memória usada
3. Montar uma tabela mostrando em quais conversões houve cópia e como você descobriu
4. Converter a mesma tabela entre pandas, Polars, Arrow e DuckDB e medir tempo e memória

**Projeto no Git**
- **Repositório:** `arrow-interop` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Troca de dados entre DuckDB, Polars e Arrow sem cópia
- **Tópicos (topics):** `arrow`, `duckdb`, `polars`
- **Arquivos principais:**
  - `exemplos/01_duckdb_para_arrow.py`
  - `exemplos/02_polars_para_arrow.py`
  - `exemplos/03_zero_copy.py`
- **O README deve destacar:**
  - Diagrama do fluxo de dados
  - O que é zero-copy e como verificou
  - Limitações
- **Commits sugeridos:** `feat: converte DuckDB para Arrow`, `feat: converte Polars para Arrow`, `docs: explica zero-copy`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** 3 exemplos comentados com medição de memória.

#### Semana 29: Desempenho e planos de consulta

**Em palavras simples:** Para acelerar é preciso ver o caminho que o banco escolheu. O plano de consulta é esse mapa, com o tempo gasto em cada parte.

**Tópicos de estudo**
- `EXPLAIN ANALYZE`
- Pushdown
- Particionamento Parquet
- Memória
- Amostragem
- **Leitura paralela G6 (+2 h): Metadados e catálogo.** Entender: metadados técnicos, de negócio e operacionais; catálogo e glossário. Entregável: nota `G6` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Benchmark reprodutível com 10 milhões de linhas
2. Particionar um Parquet por mês e provar, com o `EXPLAIN ANALYZE`, que só um mês foi lido
3. Limitar a memória do DuckDB (`SET memory_limit`) e descrever o que muda em uma consulta grande

**Projeto no Git**
- **Repositório:** `perf-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de desempenho: planos de consulta, pushdown e particionamento
- **Tópicos (topics):** `performance`, `duckdb`, `parquet`
- **Arquivos principais:**
  - `bench/gerar_dados.py`: 10 M de linhas sintéticas
  - `bench/consultas.sql`
  - `results/explain/`: planos EXPLAIN ANALYZE salvos
- **O README deve destacar:**
  - Como gerar os dados (não versione o dataset)
  - Resultados antes e depois de cada otimização
  - Lições
- **Commits sugeridos:** `feat: gera 10 M de linhas`, `feat: mede consulta sem otimização`, `perf: aplica particionamento e mede`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Tabela antes/depois com a otimização que mais ajudou.

#### Semana 30: Projeto mini-profiler (checkpoint)

**Em palavras simples:** Um perfil é o exame de rotina de uma tabela: quantos vazios, quantos valores diferentes, qual o menor e o maior. É a base para sugerir testes depois.

**Tópicos de estudo**
- Revisão de DuckDB, Arrow e Parquet
- Quantis aproximados e `approx_count_distinct`
- Como medir e registrar benchmarks
- Streamlit: transformar um script Python em uma tela simples, e como funciona a reexecução do script a cada clique

**Exercícios**
1. Construir o `mini-profiler`: perfil completo de qualquer Parquet/CSV em uma única consulta (nulos, únicos, mínimo/máximo, quantis aproximados)
2. Meta: 10 milhões de linhas em segundos
3. Registrar os benchmarks no README
4. Comparar `COUNT DISTINCT` exato e `approx_count_distinct` em 10 milhões de linhas (tempo e memória) e registrar a conclusão no README
5. Criar uma tela em Streamlit que recebe um CSV ou Parquet e mostra o resultado do `mini-profiler`

**Projeto no Git**
- **Repositório:** `mini-profiler` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Perfil de qualquer Parquet/CSV em uma única consulta DuckDB
- **Tópicos (topics):** `profiling`, `duckdb`, `qualidade-de-dados`
- **Arquivos principais:**
  - `src/mini_profiler/profile.py`: monta a consulta
  - `src/mini_profiler/cli.py`
  - `tests/`
  - `bench/`: resultados com 10 M de linhas
- **O README deve destacar:**
  - Exemplo de saída
  - Benchmarks em tabela
  - Como funciona (1 consulta, 1 leitura)
- **Commits sugeridos:** `feat: calcula nulos e únicos`, `feat: adiciona mínimo, máximo e quantis aproximados`, `perf: reduz a consulta para uma única leitura`, `docs: publica benchmarks`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** 10 M de linhas perfiladas em segundos, com o resultado no README.

**Perguntas para se testar**
- Por que o Parquet é mais rápido que o CSV quando a consulta usa poucas colunas?
- O que é *pushdown* e como você o enxerga no plano?
- Por que contar valores únicos de forma exata gasta tanta memória?

**Checkpoint:** `mini-profiler`

**Post no blog:** "Parquet, Arrow, DuckDB e Polars: o que medi com 10 milhões de linhas" (seção 3.2).

---

### T5: Motor de qualidade de dados (semanas 31–38)

Aqui nasce o repositório principal, **`atalaia`** (Apache-2.0), organizado como monorepo (`engine/`, `app/`, `docs/`).

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to Data Quality](https://www.datacamp.com/courses/introduction-to-data-quality) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 🎟️ [Introduction to Data Quality with Great Expectations](https://www.datacamp.com/courses/introduction-to-data-quality-with-great-expectations) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 📘 Documentação e código dos testes do dbt, do Soda Core e do Great Expectations; documentação do SQLGlot e do pluggy
- 📘 *Fundamentals of Data Engineering* (Reis e Housley, livro)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 31 | Arquitetura do Atalaia | `atalaia` com README, roadmap e CONTRIBUTING |
| 32 | Especificação YAML dos testes | `atalaia` (spec v0) |
| 33 | Compilador de testes para SQL | `atalaia` (compilador) |
| 34 | Execução em uma só passada | `atalaia` (executor) |
| 35 | Biblioteca de testes embutidos | `atalaia` (biblioteca embutida) |
| 36 | Conectores de dados | `atalaia` (conectores) |
| 37 | Testes customizados e plugins | `atalaia-plugin-exemplo` |
| 38 (checkpoint) | Relatórios e v0.1.0 | **release v0.1.0** com documentação de início rápido |

#### Semana 31: Arquitetura do Atalaia

**Em palavras simples:** Antes de levantar a torre, a planta. Você vai registrar as decisões e o porquê de cada uma, para o seu "eu" de daqui a dois anos entender.

**Pacote de estudante:** boa hora para ligar o Copilot Student, agora que você já escreve código sem ajuda (seção 1.3).

**Tópicos de estudo**
- Documentos de decisão de arquitetura (ADRs)
- Organização de monorepo
- Modelo de domínio

**Exercícios**
1. Escrever os 6 ADRs das escolhas da seção 2 e o modelo de domínio (modelo completo no Apêndice A)
2. Confirmar a disponibilidade do nome Atalaia (GitHub, PyPI, npm, domínio e INPI) antes da primeira publicação
3. Escrever a visão do projeto em 3 frases e pedir para alguém de fora da área dizer o que entendeu

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-adr-cli` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** CLI que cria e numera registros de decisão de arquitetura (ADRs) a partir de um modelo
  - **Tópicos (topics):** `python`, `adr`, `cli`
  - **Entregas:** comando `adr new "título"` que cria `0001-titulo.md`; comando `adr list`; modelo em português; 3 testes
  - **Pronto quando:** Você cria 3 ADRs de exemplo com a ferramenta.
- **Repositório principal:** `atalaia` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** The watchtower for your data: open source, local-first data quality platform with visual workflows (no GitHub, em inglês; em `README.pt-BR.md`: "A torre de vigia dos seus dados")
- **Tópicos (topics):** `data-quality`, `duckdb`, `polars`, `open-source`, `etl`
- **Arquivos principais:**
  - `README.md`: visão, status e roadmap resumido
  - `LICENSE`: Apache-2.0
  - `CONTRIBUTING.md e CODE_OF_CONDUCT.md`
  - `docs/adr/0001-stack.md`: decisão de tecnologia (um ADR por decisão)
  - `engine/, app/ e docs/`: pastas do monorepo
- **O README deve destacar:**
  - O que é e para quem
  - Status (pré-alfa) e roadmap
  - Como contribuir
  - Mapa do repositório
- **Commits sugeridos:** `docs: cria README e roadmap`, `docs: adiciona ADR 0001 com a stack`, `chore: cria estrutura do monorepo`, `docs: adiciona CONTRIBUTING e código de conduta`
- **Tag/Release:** sem tag nesta semana
- **Roteiro detalhado, ADRs, comandos e issues iniciais:** Apêndice A
- **Pronto quando:** README, licença, ADRs e estrutura publicados, com as primeiras issues abertas.

#### Semana 32: Especificação YAML dos testes

**Em palavras simples:** Uma especificação declarativa diz o que precisa ser verdade ("esta coluna não pode ter vazio"), sem dizer como conferir. Assim qualquer pessoa da equipe consegue ler.

**Tópicos de estudo**
- Desenho de uma DSL declarativa
- **Leitura paralela G7 (+2 h): Governança de dados.** Entender: DAMA-DMBOK, papéis (dono e *steward*), políticas e maturidade. Entregável: nota `G7` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Formato YAML dos testes e validação com Pydantic
2. Escrever o mesmo conjunto de 5 regras em dois formatos de YAML e justificar a escolha em um ADR curto
3. Gerar o JSON Schema a partir do Pydantic e ligá-lo ao VS Code para ter autocompletar no YAML

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-schema-playground` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Playground que gera JSON Schema a partir de modelos Pydantic e valida arquivos YAML com mensagens de erro em português
  - **Tópicos (topics):** `pydantic`, `yaml`, `json-schema`
  - **Entregas:** modelo Pydantic de um teste de qualidade; 5 YAMLs válidos e 5 inválidos em `exemplos/`; mensagens de erro legíveis
  - **Pronto quando:** Cada YAML inválido mostra a linha e o motivo do erro.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-32` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/spec/models.py`: modelos Pydantic da especificação
  - `docs/spec/testes.md`: documentação do formato YAML
  - `examples/checks.yml`
  - `engine/tests/test_spec.py`
- **O README deve destacar:**
  - Exemplo mínimo de `checks.yml`
- **Commits sugeridos:** `feat(spec): define modelo de teste e dataset`, `feat(spec): valida YAML com mensagens claras`, `docs(spec): documenta o formato`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** YAML válido e inválido cobertos por testes.

#### Semana 33: Compilador de testes para SQL

**Em palavras simples:** Compilar, aqui, é traduzir: entra uma regra escrita em YAML e sai uma consulta SQL pronta para rodar.

**Tópicos de estudo**
- Jinja e SQLGlot

**Exercícios**
1. Compilar 5 testes (`not_null`, `unique`, `accepted_values`, `range`, `regex`) em SQL
2. Traduzir as consultas do dialeto DuckDB para o PostgreSQL com o SQLGlot e anotar as diferenças
3. Testar nomes de colunas com espaço, acento e aspas e garantir que o SQL gerado continue seguro

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-sql-templates` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Compila 5 regras de qualidade em SQL com Jinja e SQLGlot e compara a saída em DuckDB e PostgreSQL
  - **Tópicos (topics):** `sql`, `jinja`, `sqlglot`
  - **Entregas:** 5 modelos Jinja (`not_null`, `unique`, `range`, `regex`, `accepted_values`); tradução entre dialetos com SQLGlot; testes comparando resultados
  - **Pronto quando:** As 5 regras dão o mesmo resultado nos dois bancos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-33` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/compiler/`: de testes para SQL
  - `engine/src/atalaia/compiler/templates/*.sql.j2`: templates Jinja
  - `engine/tests/test_compiler.py`: compara o SQL gerado
- **O README deve destacar:**
  - Exemplo: YAML e o SQL gerado
- **Commits sugeridos:** `feat(compiler): compila not_null e unique`, `feat(compiler): compila accepted_values, range e regex`, `test(compiler): snapshot do SQL gerado`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** 5 testes compilados com snapshots.

#### Semana 34: Execução em uma só passada

**Em palavras simples:** Em vez de percorrer a tabela uma vez para cada teste, o motor confere vários de uma vez só, como quem revisa a casa inteira em uma única volta.

**Tópicos de estudo**
- Agregações condicionais
- Custo do `COUNT DISTINCT` e algoritmos aproximados (HyperLogLog)
- **Leitura paralela G8 (+2 h): Privacidade e LGPD.** Entender: dado pessoal, classificação, minimização, mascaramento, retenção e bases legais. Entregável: nota `G8` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Executar os testes baseados em agregações simples (nulos, faixa, valores aceitos, formato) em uma única leitura; resultado estruturado (passou, falhou, contagem, amostra de linhas)
2. Tratar a unicidade como consulta separada, com modo exato (`COUNT DISTINCT`) e modo aproximado (`approx_count_distinct`), registrando tempo e memória de cada um
3. Criar a interface `Engine` com duas implementações (DuckDB e Polars) e registrar, por tipo de teste, qual é mais rápida em 10 mi e 50 mi de linhas

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-one-pass-checks` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Benchmark reproduzível: testes de qualidade em uma passada vs. um por um, unicidade exata vs. aproximada, DuckDB vs. Polars
  - **Tópicos (topics):** `duckdb`, `polars`, `benchmark`
  - **Entregas:** script que gera 10 mi e 50 mi de linhas; medição de tempo e memória por engine e por tipo de teste; tabela de resultados e gráfico no README
  - **Pronto quando:** Qualquer pessoa reproduz os números com 2 comandos, e o README diz a máquina usada.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-34` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/runner.py`: executa vários testes em uma consulta
  - `engine/src/atalaia/results.py`: modelo de resultado
  - `engine/tests/test_runner.py`
- **O README deve destacar:**
  - Seção 'Como funciona': testes simples em 1 leitura, unicidade à parte
  - Tabela de benchmark por engine, com a máquina usada
- **Commits sugeridos:** `feat(runner): executa testes agrupados`, `feat(results): retorna contagem e amostra de falhas`, `test(runner): valida resultado em Parquet pequeno`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** os testes simples rodam em uma única passada (comprovado com EXPLAIN), a unicidade tem modo exato e aproximado, e a tabela de benchmark por engine está no README.

#### Semana 35: Biblioteca de testes embutidos

**Em palavras simples:** É a caixa de ferramentas pronta: testes comuns que qualquer pessoa usa sem escrever código.

**Tópicos de estudo**
- Agregações condicionais para vários testes por coluna
- Severidade (aviso/erro) e limites de tolerância
- Integridade referencial (chaves estrangeiras)

**Exercícios**
1. Mais 10 testes embutidos (`freshness`, `referential_integrity`, `row_count`, `column_type`, `custom_sql` etc.), severidades e limites de tolerância
2. Criar, para cada teste novo, um caso que passa, um que falha e um com a tabela vazia
3. Implementar a tolerância em número e em porcentagem (ex.: até 1% de nulos) e testar o valor exato do limite

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-checks-catalog` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Catálogo ilustrado dos testes embutidos, com um exemplo que passa e um que falha para cada teste
  - **Tópicos (topics):** `data-quality`, `docs`, `python`
  - **Entregas:** uma página por teste gerada a partir do código; dados de exemplo mínimos; índice no README
  - **Pronto quando:** Cada um dos 10 testes tem exemplo bom, exemplo ruim e explicação.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-35` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/checks/`: um arquivo por teste
  - `docs/checks/`: uma página por teste, com exemplos
  - `engine/tests/checks/`
- **O README deve destacar:**
  - Tabela de testes disponíveis
- **Commits sugeridos:** `feat(checks): adiciona freshness`, `feat(checks): adiciona referential_integrity`, `docs(checks): documenta todos os testes`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** 15 testes embutidos documentados e testados.

#### Semana 36: Conectores de dados

**Em palavras simples:** Conector é o adaptador de tomada: cada banco fala de um jeito, e ele faz todos encaixarem no mesmo motor.

**Tópicos de estudo**
- ADBC
- Conectores do DuckDB
- Docker
- **Leitura paralela G9 (+2 h): Linhagem e análise de impacto.** Entender: linhagem de tabela e coluna, OpenLineage e mudanças de esquema. Entregável: nota `G9` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Conectores para arquivos, SQLite e Postgres com *pushdown*
2. Mostrar, pelo plano de consulta, que um filtro foi executado no Postgres e não na sua máquina
3. Simular senha errada, banco desligado e tabela inexistente, com uma mensagem clara para cada caso

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-connect-lab` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Lê a mesma tabela em Parquet, SQLite e PostgreSQL e compara tipos, nulos e metadados extraídos
  - **Tópicos (topics):** `duckdb`, `postgresql`, `sqlite`
  - **Entregas:** função `inspect(conexão)` para cada fonte; tabela comparando tipos entre bancos; PostgreSQL em Docker
  - **Pronto quando:** A saída do `inspect` é parecida nas 3 fontes, e as diferenças estão documentadas.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-36` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/`: arquivos, SQLite e Postgres
  - `docker-compose.yml`: Postgres para testes
  - `engine/tests/connectors/`
- **O README deve destacar:**
  - Fontes suportadas e como configurar
- **Commits sugeridos:** `feat(connectors): lê arquivos`, `feat(connectors): conecta SQLite`, `feat(connectors): conecta Postgres com pushdown`, `ci: sobe Postgres nos testes`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** O mesmo `checks.yml` roda em Parquet, SQLite e Postgres.

#### Semana 37: Testes customizados e plugins

**Em palavras simples:** Plugin é uma peça que outra pessoa cria e encaixa no seu projeto sem mexer no código principal.

**Tópicos de estudo**
- Pluggy e entry points

**Exercícios**
1. Testes customizados (SQL e expressão) com parâmetros reutilizáveis, biblioteca "Meus testes" e um plugin de exemplo em pacote separado
2. Instalar o plugin de exemplo em um ambiente novo e confirmar que o Atalaia o encontra sozinho
3. Fazer um plugin com defeito e garantir que ele gere um aviso, sem derrubar os outros testes

**Projeto no Git**
- **Repositório:** `atalaia-plugin-exemplo` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Plugin de exemplo para o Atalaia: adiciona um teste de CPF
- **Tópicos (topics):** `atalaia`, `plugin`, `python`
- **Arquivos principais:**
  - `src/atalaia_plugin_exemplo/`: teste cpf_valido
  - `pyproject.toml`: entry point `atalaia.checks`
  - `tests/`
- **O README deve destacar:**
  - Como instalar e ativar
  - Como escrever o seu plugin (passo a passo)
  - Link para docs/plugins.md do atalaia
- **Commits sugeridos:** `feat: cria teste cpf_valido`, `feat: registra entry point`, `docs: tutorial de criação de plugin`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Instalar o plugin faz o teste aparecer no Atalaia sem alterar o núcleo (documente também em `atalaia/docs/plugins.md`).

#### Semana 38: Relatórios e v0.1.0 (checkpoint)

**Em palavras simples:** Primeira versão pública! O relatório é a parte que as outras pessoas veem, então precisa ser claro até para quem não programa.

**Tópicos de estudo**
- Formatos de relatório: HTML (Jinja), JSON e JUnit XML
- Modelagem do histórico de execuções no SQLite
- Versionamento semântico e changelog
- **Leitura paralela G10 (+2 h): Data mesh e produtos de dados.** Entender: domínios, produtos de dados, contratos e governança federada. Entregável: nota `G10` em `dados-governanca-notas` (seção 3.1).

**Exercícios**
1. Relatórios HTML/JSON/JUnit, histórico no SQLite, `atalaia run`
2. Publicar o relatório JUnit em uma execução do GitHub Actions e ver os testes listados
3. Pedir para uma pessoa instalar a v0.1.0 seguindo só o README e anotar onde ela travou

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-report-html` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Gera um relatório HTML de qualidade a partir de um JSON de resultados, com tema claro e escuro
  - **Tópicos (topics):** `jinja`, `html`, `data-quality`
  - **Entregas:** modelo Jinja; JSON de exemplo; relatório com resumo, falhas e amostras; captura de tela no README
  - **Pronto quando:** O relatório abre sem internet e funciona em celular.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-38` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/reports/`: HTML, JSON e JUnit
  - `engine/src/atalaia/store.py`: histórico no SQLite
  - `docs/quickstart.md`
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Quickstart em 5 minutos
  - Print de um relatório HTML
- **Commits sugeridos:** `feat(reports): relatório HTML`, `feat(reports): JSON e JUnit`, `feat(store): histórico de execuções`, `docs: quickstart e changelog`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Instalação limpa roda o quickstart e a release está publicada.

**Perguntas para se testar**
- Por que os testes são escritos em YAML e não em Python?
- O que o Atalaia ganha ao rodar vários testes em uma só leitura?
- Como um plugin é encontrado sem alterar o código principal?

**Checkpoint:** v0.1.0 CLI

**Post no blog:** "v0.1.0: testes de qualidade declarativos em YAML" (seção 3.2).

---

### T6: Estatística e ML para qualidade de dados (semanas 39–46)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Estatística: conceitos e representações](https://aprendamais.mec.gov.br/course/search.php?search=Estat%C3%ADstica) (Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎓 [Estatística: medidas de posição e dispersão](https://aprendamais.mec.gov.br/course/index.php?categoryid=3) (Aprenda Mais, MEC, em português, 20 h, gratuito): certificado
- 🎓 [Intro to Machine Learning](https://www.kaggle.com/learn/intro-to-machine-learning) (Kaggle, em inglês, 3 h, gratuito): certificado
- 🎓 [Intermediate Machine Learning](https://www.kaggle.com/learn/intermediate-machine-learning) (Kaggle, em inglês, 4 h, gratuito): certificado
- 🎓 [Time Series](https://www.kaggle.com/learn/time-series) (Kaggle, em inglês, 5 h, gratuito): certificado
- 🎟️ [Introduction to Statistics in Python](https://www.datacamp.com/courses/introduction-to-statistics-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Anomaly Detection in Python](https://www.datacamp.com/courses/anomaly-detection-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Supervised Learning with scikit-learn](https://www.datacamp.com/courses/supervised-learning-with-scikit-learn) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Monitoring Machine Learning Concepts](https://www.datacamp.com/courses/monitoring-machine-learning-concepts) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎓 *Machine Learning Specialization* (Andrew Ng, Coursera): auditoria grátis, certificado pago ❓
- 📘 User Guide do scikit-learn e *Hands-On Machine Learning* (Géron)
- 📘 *Forecasting: Principles and Practice* (Hyndman, gratuito online) e a documentação do PyOD e do ruptures

| Semana | Tema | Projeto no Git |
|---|---|---|
| 39 | Estatística descritiva | `estatistica-para-dados` |
| 40 | Outliers | `outliers-sql` |
| 41 | scikit-learn básico | `sklearn-basico` |
| 42 | Anomalias em dados tabulares | `anomalias-tabulares` |
| 43 | Séries temporais | `series-temporais-qualidade` |
| 44 | Mudança de padrão e drift | `drift-detector` |
| 45 | Sugestão automática de testes | `atalaia` (módulo `suggest`) |
| 46 (checkpoint) | Monitoramento e v0.2.0 | **release v0.2.0** |

#### Semana 39: Estatística descritiva

**Em palavras simples:** Estatística descritiva resume muitos números em poucos. A média conta uma história, e a mediana às vezes conta outra.

**Tópicos de estudo**
- Média
- Mediana
- Desvio-padrão
- Quantis
- Distribuições
- Notebooks Jupyter: quando ajudam e por que rodar tudo do zero antes de publicar
- Gráficos para entender dados: histograma, caixa e dispersão
- Probabilidade, amostra e população; correlação não é causa

**Exercícios**
1. Explorar 3 datasets com SQL e gráficos
2. Criar uma coluna em que média e mediana sejam bem diferentes e explicar o motivo
3. Calcular média, mediana e desvio-padrão em SQL e em Polars e conferir se batem
4. Montar um painel em Streamlit para comparar histograma, média e mediana de qualquer coluna numérica

**Projeto no Git**
- **Repositório:** `estatistica-para-dados` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Estatística descritiva aplicada a datasets reais, com SQL e Python
- **Tópicos (topics):** `estatistica`, `dados`, `sql`
- **Arquivos principais:**
  - `notebooks/01-descritiva.ipynb`: média, mediana, quantis e distribuições
  - `sql/quantis.sql`: as mesmas medidas em SQL
  - `data/README.md`: origem e licença dos dados
- **O README deve destacar:**
  - Resumo de cada conceito com um exemplo visual
  - Como rodar os notebooks
- **Commits sugeridos:** `docs: resumo de média e mediana`, `feat: gráficos de distribuição`, `feat: quantis em SQL`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada medida aparece em Python e em SQL com o mesmo resultado.

#### Semana 40: Outliers

**Em palavras simples:** Outlier é o valor que destoa dos demais. Pode ser um erro de digitação ou a informação mais importante da tabela.

**Tópicos de estudo**
- Outliers (z-score, MAD, IQR)
- **Prática paralela P1 (+2 h): Pesquisa com usuários.** Entender: conversar com 5 pessoas que trabalham com dados sobre como lidam com qualidade de dados hoje; roteiro de entrevista, consentimento, anonimização e síntese (personas e "trabalhos a fazer"). Entregável: relatório em `docs/` do repositório `atalaia-ux-research` (seção 3.1). Sem dados da empresa e sem informações pessoais.

**Exercícios**
1. Detectores simples em SQL
2. Rodar z-score, MAD e IQR na mesma coluna e comparar quais linhas cada um aponta
3. Repetir a comparação em uma coluna assimétrica, como valor de venda, e explicar qual método errou mais

**Projeto no Git**
- **Repositório:** `outliers-sql` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Detecção de outliers com z-score, MAD e IQR em SQL
- **Tópicos (topics):** `estatistica`, `outliers`, `sql`
- **Arquivos principais:**
  - `sql/zscore.sql`
  - `sql/mad.sql`
  - `sql/iqr.sql`
  - `data/sintetico.py`: gera dados com outliers injetados
- **O README deve destacar:**
  - Quando cada método falha
  - Tabela: método e precisão no dataset sintético
- **Commits sugeridos:** `feat: detector por z-score`, `feat: detector por IQR`, `feat: detector por MAD`, `docs: compara métodos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os 3 métodos comparados contra outliers conhecidos.

#### Semana 41: scikit-learn básico

**Em palavras simples:** Aprendizado de máquina é ensinar por exemplos em vez de escrever regras. O cuidado principal é testar com dados que o modelo nunca viu.

**Tópicos de estudo**
- Scikit-learn
- Treino/teste
- Métricas
- Risco de vazamento
- Preparar dados para um modelo: valores faltantes, categorias, escala e `Pipeline`
- Validação cruzada e ajuste de parâmetros

**Exercícios**
1. Um modelo supervisionado simples e avaliação
2. Comparar o modelo com um palpite simples (`DummyClassifier`) para saber se ele realmente aprendeu algo
3. Causar um vazamento de dados de propósito, ver a nota subir e explicar por que ela é falsa

**Projeto no Git**
- **Repositório:** `sklearn-basico` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Primeiros modelos com scikit-learn: treino, teste e métricas
- **Tópicos (topics):** `machine-learning`, `scikit-learn`, `iniciante`
- **Arquivos principais:**
  - `notebooks/01-pipeline.ipynb`
  - `notebooks/02-metricas.ipynb`
- **O README deve destacar:**
  - O problema, o dado, o modelo e as métricas
  - Aviso sobre vazamento de dados
- **Commits sugeridos:** `feat: pipeline de treino e teste`, `feat: métricas de classificação`, `docs: explica vazamento de dados`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Pipeline reprodutível com semente fixa.

#### Semana 42: Anomalias em dados tabulares

**Em palavras simples:** Os algoritmos desta semana procuram linhas "estranhas" sem que ninguém diga antes o que é estranho.

**Tópicos de estudo**
- Isolation Forest
- LOF
- PyOD
- Reduzir dimensões para enxergar anomalias (PCA, noções)

**Exercícios**
1. Detectar anomalias em dados tabulares sintéticos com defeitos injetados
2. Calcular precisão e revocação usando os defeitos que você mesma injetou
3. Variar o parâmetro `contamination` e montar um gráfico de acertos e alarmes falsos

**Projeto no Git**
- **Repositório:** `anomalias-tabulares` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Isolation Forest, LOF e PyOD em dados tabulares com defeitos injetados
- **Tópicos (topics):** `anomalias`, `pyod`, `scikit-learn`
- **Arquivos principais:**
  - `src/gerar_defeitos.py`: injeta defeitos conhecidos
  - `src/detectores.py`: Isolation Forest, LOF e PyOD
  - `results/metricas.md`: precisão e recall
- **O README deve destacar:**
  - Como os defeitos foram injetados
  - Tabela de precisão e recall por método
- **Commits sugeridos:** `feat: gera dados com defeitos`, `feat: adiciona Isolation Forest`, `feat: adiciona LOF`, `docs: publica métricas`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Precisão e recall medidos para cada detector.

#### Semana 43: Séries temporais

**Em palavras simples:** Série temporal é um número acompanhado ao longo do tempo. Conhecer o ritmo normal (dia de semana, fim de mês) ajuda a notar o que saiu dele.

**Tópicos de estudo**
- Séries temporais (tendência, sazonalidade, STL, previsão com intervalo)

**Exercícios**
1. Monitorar volume diário de linhas
2. Separar tendência, sazonalidade e resíduo de uma série sintética de 180 dias com o STL
3. Injetar uma queda em um domingo e outra em uma terça e ver se o detector entende a diferença

**Projeto no Git**
- **Repositório:** `series-temporais-qualidade` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Monitoramento de volume diário com STL e intervalos de previsão
- **Tópicos (topics):** `series-temporais`, `statsmodels`, `monitoramento`
- **Arquivos principais:**
  - `src/serie.py`: gera ou lê métricas diárias
  - `src/stl.py`: tendência e sazonalidade
  - `notebooks/01-deteccao.ipynb`
- **O README deve destacar:**
  - Gráfico com a banda esperada e os pontos fora dela
  - Limitações (poucos dados, sazonalidade irregular)
- **Commits sugeridos:** `feat: carrega série de volume`, `feat: decompõe com STL`, `feat: marca pontos fora da banda`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** O gráfico mostra a anomalia injetada na série.

#### Semana 44: Mudança de padrão e drift

**Em palavras simples:** Drift é quando os dados mudam de comportamento aos poucos ou de repente. O arquivo chega certinho, mas já não descreve a mesma realidade.

**Tópicos de estudo**
- Pontos de mudança (`ruptures`)
- Drift (PSI, teste KS)
- Teste de hipótese, p-valor e tamanho do efeito: diferença detectável não é o mesmo que diferença importante

**Exercícios**
1. Detectar mudança de distribuição entre duas cargas
2. Comparar duas cargas iguais e confirmar que o detector não dispara alarme falso
3. Testar o KS com mil e com um milhão de linhas e explicar por que amostras grandes acusam diferenças pequenas

**Projeto no Git**
- **Repositório:** `drift-detector` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Detecção de drift entre duas cargas com PSI e teste KS
- **Tópicos (topics):** `drift`, `estatistica`, `qualidade-de-dados`
- **Arquivos principais:**
  - `src/psi.py`
  - `src/ks.py`
  - `tests/`
- **O README deve destacar:**
  - Como interpretar PSI (limiares) e KS
  - Exemplo com duas cargas
- **Commits sugeridos:** `feat: calcula PSI`, `feat: adiciona teste KS`, `test: casos com e sem drift`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Detecta drift em dados sintéticos e não alarma sem drift.

#### Semana 45: Sugestão automática de testes

**Em palavras simples:** Aqui o Atalaia passa a dar palpites: olha o perfil da tabela e propõe testes. A pessoa sempre decide se aceita.

**Tópicos de estudo**
- Avaliação sem rótulos
- Quando o palpite engana: regra que vale na amostra, mas não na tabela inteira
- Do palpite ao produto: evidência, confiança, aceite da pessoa e registro das recusas

**Exercícios**
1. Sugestor de testes a partir do perfil (com nível de confiança) e avaliação com defeitos injetados
2. Mostrar, junto de cada sugestão, a evidência em uma frase (ex.: "0 nulos em 2 milhões de linhas")
3. Rodar o sugestor em 3 tabelas sintéticas e contar quantas sugestões você aceitaria
4. Criar uma tela em Streamlit para aceitar, editar ou recusar cada sugestão, guardando a escolha

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-suggest-rules` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Sugere regras de qualidade a partir do perfil de um arquivo Parquet, com nível de confiança
  - **Tópicos (topics):** `profiling`, `duckdb`, `data-quality`
  - **Entregas:** perfil por coluna; 5 heurísticas de sugestão; saída em YAML; avaliação com defeitos injetados
  - **Pronto quando:** As sugestões acertam a maioria dos defeitos injetados e o README mostra os números.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-45` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/profile/`: estatísticas por coluna
  - `engine/src/atalaia/suggest/`: regras que geram checks.yml com nível de confiança
  - `engine/tests/suggest/`: avaliação com defeitos injetados
- **O README deve destacar:**
  - Seção 'Sugestão automática' com exemplo
  - Como a confiança é calculada
- **Commits sugeridos:** `feat(profile): perfil por coluna`, `feat(suggest): gera sugestões com confiança`, `test(suggest): avalia com defeitos injetados`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** `atalaia suggest arquivo.parquet` gera um `checks.yml` útil.

#### Semana 46: Monitoramento e v0.2.0 (checkpoint)

**Em palavras simples:** Monitorar é repetir o exame todo dia e guardar os resultados. Assim o Atalaia compara o hoje com o histórico.

**Tópicos de estudo**
- Métricas de monitoramento (volume, nulos, distribuição)
- Séries de métricas em DuckDB/Parquet
- Alertas: limites fixos vs. adaptativos
- Guardar um modelo com sua versão, seus dados de treino e suas métricas (a base do MLOps da semana 169)

**Exercícios**
1. Comandos `profile`, `suggest` e `monitor`, histórico de métricas em DuckDB e alertas
2. Opcional: explicação de falhas com LLM local via Ollama
3. Simular 60 dias de execuções e ajustar o alerta para no máximo 2 alarmes falsos no período

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-metrics-monitor` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Monitor de métricas diárias (volume e nulos) com alerta por limite fixo e por z-score
  - **Tópicos (topics):** `monitoring`, `duckdb`, `anomaly-detection`
  - **Entregas:** tabela de métricas em DuckDB; detector por limite e por z-score; gráfico das anomalias; dados sintéticos com defeitos conhecidos
  - **Pronto quando:** O detector acha os defeitos injetados e o README mostra falsos positivos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-46` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/monitor/`: métricas e detecção
  - `engine/src/atalaia/store/`: séries em DuckDB/Parquet
  - `docs/monitoramento.md`
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Seção 'Monitoramento'
  - GIF do fluxo profile, suggest e monitor
- **Commits sugeridos:** `feat(monitor): histórico de métricas`, `feat(monitor): detecção de anomalias`, `docs: guia de monitoramento`, `chore: prepara release v0.2.0`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** Release publicada com notas.

**Perguntas para se testar**
- Quando a mediana descreve melhor os dados do que a média?
- Como você avalia um detector de anomalias sem ter exemplos marcados?
- Por que um alerta com muitos alarmes falsos deixa de ser útil?

**Checkpoint:** v0.2.0 sugestões e anomalias

**Post no blog:** "Sugerindo testes e detectando anomalias com ML gratuito" (seção 3.2).

---

### T7: Web: HTML, CSS, JavaScript e TypeScript (semanas 47–54)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [HTML5: Fundamentos para Construção de Páginas Web Modernas](https://aprendamais.mec.gov.br/course/search.php?search=HTML5) (Aprenda Mais, MEC, em português, 40 h, gratuito): certificado
- 🎓 [Certificação em Responsive Web Design](https://www.freecodecamp.org/learn/responsive-web-design-v9) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [Certificação em JavaScript](https://www.freecodecamp.org/learn/javascript-v9) (freeCodeCamp, em inglês, gratuito): certificado
- 💳 [TypeScript do básico ao avançado](https://www.udemy.com/course/typescript-do-basico-ao-avancado-c-react-express/) (Matheus Battisti, Udemy, em português, 16 h, pago, R$ 20 a R$ 30 em promoção): certificado
- 📘 MDN Web Docs, javascript.info, TypeScript Handbook e web.dev (Learn CSS)
- 🎓 DIO e Fundação Bradesco (Escola Virtual): cursos introdutórios gratuitos com certificado ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 47 | HTML | `web-01-html` |
| 48 | CSS e layout | `web-02-css-layout` |
| 49 | CSS responsivo e tema escuro | `web-03-painel-estatico` |
| 50 | JavaScript e DOM | `web-04-js-dom` |
| 51 | JavaScript assíncrono | `web-05-fetch` |
| 52 | TypeScript | `web-06-typescript` |
| 53 | Ferramentas do front-end | `web-07-tooling` |
| 54 (checkpoint) | Projeto de interface estática | `atalaia-ui-estatica` com GIF no README |

#### Semana 47: HTML

**Em palavras simples:** HTML é o esqueleto da página: diz o que é título, parágrafo, lista ou botão. A aparência vem depois.

**Pacote de estudante:** se quiser cursos de front-end em vídeo, ative os 6 meses de Frontend Masters (seção 1.3).

**Tópicos de estudo**
- HTML semântico
- Formulários
- Acessibilidade
- Como a web funciona: DNS, HTTP, HTTPS e o que acontece entre digitar um endereço e ver a página

**Exercícios**
1. Página estática de documentação
2. Navegar pela página inteira usando só o teclado e corrigir o que não der para alcançar
3. Conferir o código no validador do W3C e chegar a zero erros

**Projeto no Git**
- **Repositório:** `web-01-html` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Página de documentação semântica e acessível em HTML puro
- **Tópicos (topics):** `html`, `acessibilidade`, `iniciante`
- **Arquivos principais:**
  - `index.html`
  - `sobre.html`
  - `style.css`: estilo mínimo
- **O README deve destacar:**
  - Checklist de acessibilidade aplicado (alt, labels, títulos)
  - Link da página publicada no GitHub Pages
- **Commits sugeridos:** `feat: estrutura semântica da página`, `feat: formulário com labels`, `docs: checklist de acessibilidade`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Página publicada no GitHub Pages.

#### Semana 48: CSS e layout

**Em palavras simples:** CSS é a roupa da página: cores, tamanhos e posição de cada coisa. Flexbox organiza em linha ou coluna; grid organiza em grade.

**Tópicos de estudo**
- CSS (box model, flexbox, grid)
- **Prática paralela P2 (+2 h): Wireframes e fluxos.** Entender: fluxos de uso, wireframes no Figma ou no Penpot (open source), heurísticas de usabilidade de Nielsen. Entregável: relatório em `docs/` do repositório `atalaia-ux-research` (seção 3.1). Sem dados da empresa e sem informações pessoais.

**Exercícios**
1. Layout de painel com barra lateral
2. Fazer o mesmo layout uma vez com flexbox e outra com grid e comentar qual ficou mais simples
3. Usar o inspetor do navegador para explicar o tamanho real de um elemento (box model)

**Projeto no Git**
- **Repositório:** `web-02-css-layout` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Layout de painel com Flexbox e Grid
- **Tópicos (topics):** `css`, `flexbox`, `grid`
- **Arquivos principais:**
  - `index.html`
  - `css/layout.css`
  - `css/componentes.css`
- **O README deve destacar:**
  - Prints em desktop e celular
  - Quando usou flex e quando usou grid
- **Commits sugeridos:** `feat: barra lateral com flexbox`, `feat: grade de cartões com grid`, `style: ajusta espaçamentos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Layout correto de 360 a 1440 px.

#### Semana 49: CSS responsivo e tema escuro

**Em palavras simples:** Uma página responsiva se ajusta ao celular e ao monitor. Com variáveis de CSS, trocar para o tema escuro vira mudança de poucas linhas.

**Tópicos de estudo**
- CSS responsivo
- Variáveis
- Tema escuro

**Exercícios**
1. Reproduzir a tela "Painel" do protótipo
2. Testar a tela em 360, 768 e 1440 pixels e publicar as 3 capturas no README
3. Medir o contraste dos textos nos dois temas e corrigir o que ficar abaixo de 4,5:1

**Projeto no Git**
- **Repositório:** `web-03-painel-estatico` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Réplica estática da tela Painel do Atalaia, responsiva e com tema escuro
- **Tópicos (topics):** `css`, `responsivo`, `tema-escuro`
- **Arquivos principais:**
  - `index.html`
  - `css/tokens.css`: variáveis de cor
  - `css/painel.css`
- **O README deve destacar:**
  - Prints em tema claro e escuro
  - Variáveis CSS usadas
- **Commits sugeridos:** `feat: estrutura do painel`, `feat: variáveis de tema`, `feat: modo escuro e responsivo`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Painel igual ao protótipo e legível no celular.

#### Semana 50: JavaScript e DOM

**Em palavras simples:** JavaScript dá movimento à página: responde a cliques, filtra listas, atualiza textos. O DOM é a página vista como objetos que ele consegue mexer.

**Tópicos de estudo**
- JavaScript (tipos, funções, arrays, objetos)
- DOM e eventos
- Ferramentas do navegador: console, inspetor e aba de rede

**Exercícios**
1. Lista de testes com busca e filtros
2. Mostrar uma mensagem amigável quando a busca não encontra nada
3. Guardar o filtro escolhido no `localStorage` para ele continuar ali depois de recarregar

**Projeto no Git**
- **Repositório:** `web-04-js-dom` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Lista de testes com busca e filtros em JavaScript puro
- **Tópicos (topics):** `javascript`, `dom`, `iniciante`
- **Arquivos principais:**
  - `index.html`
  - `src/app.js`: filtros e busca
  - `src/dados.js`: dados mock
- **O README deve destacar:**
  - GIF da busca funcionando
- **Commits sugeridos:** `feat: renderiza lista a partir dos dados`, `feat: filtro por categoria`, `feat: busca em tempo real`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Busca e filtros combinados funcionam.

#### Semana 51: JavaScript assíncrono

**Em palavras simples:** Buscar dados na internet demora. Código assíncrono faz o pedido e continua trabalhando enquanto a resposta não chega.

**Tópicos de estudo**
- Promises
- `fetch`
- `async/await`
- Módulos ES

**Exercícios**
1. Consumir uma API simples
2. Tratar os três estados da tela: carregando, erro e sucesso
3. Simular uma rede lenta no navegador e cancelar o pedido com `AbortController`

**Projeto no Git**
- **Repositório:** `web-05-fetch` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Consome API pública com fetch e trata carregamento e erros
- **Tópicos (topics):** `javascript`, `fetch`, `async`
- **Arquivos principais:**
  - `index.html`
  - `src/api.js`
  - `src/ui.js`
- **O README deve destacar:**
  - Prints dos estados carregando, erro e vazio
- **Commits sugeridos:** `feat: busca dados com fetch`, `feat: estado de carregamento`, `fix: trata erro de rede`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A interface não quebra com a API fora do ar.

#### Semana 52: TypeScript

**Em palavras simples:** TypeScript é JavaScript com etiquetas de tipo. Ele aponta muitos erros enquanto você digita, antes de a página abrir.

**Tópicos de estudo**
- TypeScript (tipos, interfaces, genéricos, `tsconfig`)

**Exercícios**
1. Migrar o `web-04` para TypeScript
2. Ligar o modo `strict` e corrigir todos os erros sem usar `any`
3. Modelar o resultado de um teste como união de tipos (`passou`, `aviso`, `falhou`) e tratar todos os casos

**Projeto no Git**
- **Repositório:** `web-06-typescript` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Migração do projeto web-04 para TypeScript
- **Tópicos (topics):** `typescript`, `migracao`
- **Arquivos principais:**
  - `tsconfig.json`
  - `src/*.ts`
  - `src/tipos.ts`
- **O README deve destacar:**
  - Antes e depois: erros que o compilador evitou
- **Commits sugeridos:** `chore: configura TypeScript`, `refactor: migra funções para TS`, `feat: tipos para os dados`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** `tsc --noEmit` sem erros.

#### Semana 53: Ferramentas do front-end

**Em palavras simples:** São os ajudantes do front-end: um organiza o código, outro aponta problemas, outro monta a versão final do site.

**Tópicos de estudo**
- Node
- Pnpm
- Vite
- ESLint
- Prettier
- Vitest

**Exercícios**
1. Projeto com lint, formatação e testes na CI
2. Comparar o tamanho da pasta final antes e depois de remover uma biblioteca que você não usa
3. Escrever um teste no Vitest que falhe quando a formatação de números brasileiros estiver errada

**Projeto no Git**
- **Repositório:** `web-07-tooling` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Projeto base com Vite, ESLint, Prettier e Vitest na CI
- **Tópicos (topics):** `vite`, `eslint`, `vitest`
- **Arquivos principais:**
  - `package.json`
  - `eslint.config.js`
  - `vitest.config.ts`
  - `.github/workflows/ci.yml`
- **O README deve destacar:**
  - Scripts do package.json
  - Como rodar lint e testes
- **Commits sugeridos:** `chore: cria projeto com Vite`, `chore: configura ESLint e Prettier`, `test: adiciona primeiro teste com Vitest`, `ci: roda lint e testes`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** CI verde.

#### Semana 54: Projeto de interface estática (checkpoint)

**Em palavras simples:** Fim da base web: suas primeiras telas do Atalaia, ainda com dados de mentira. Separar os dados da tela agora facilita ligar o motor depois.

**Tópicos de estudo**
- Revisão de HTML, CSS e TypeScript
- Organização de projeto com Vite
- Como separar dados mock da interface

**Exercícios**
1. Construir o `atalaia-ui-estatica`: telas Painel e Conexões em TypeScript com dados mock
2. Gravar um GIF da interface
3. Trocar o arquivo de dados simulados por outro com 200 itens e corrigir o que quebrar no layout

**Projeto no Git**
- **Repositório:** `atalaia-ui-estatica` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Telas Painel e Conexões do Atalaia em TypeScript com dados mock
- **Tópicos (topics):** `typescript`, `vite`, `atalaia`
- **Arquivos principais:**
  - `src/telas/painel.ts`
  - `src/telas/conexoes.ts`
  - `src/mock/`
  - `docs/painel.gif`
- **O README deve destacar:**
  - GIF das telas
  - Estrutura de pastas explicada
- **Commits sugeridos:** `feat: tela Painel`, `feat: tela Conexões`, `docs: adiciona GIF`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Duas telas navegáveis com dados mock.

**Perguntas para se testar**
- Para que serve o HTML semântico, se a página fica igual sem ele?
- Qual é a diferença entre `const lista = []` e uma lista que nunca muda?
- O que o TypeScript encontra que o JavaScript deixa passar?

**Checkpoint:** Telas estáticas

**Post no blog:** "Do HTML ao TypeScript: as primeiras telas da plataforma" (seção 3.2).

---

### T8: React, React Flow e tabelas virtualizadas (semanas 55–62)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [React: Construindo Single Page Applications Dinâmicas](https://aprendamais.mec.gov.br/course/search.php?search=React) (Aprenda Mais, MEC, em português, 40 h, gratuito): certificado
- 💳 [React com TypeScript, do zero ao avançado](https://www.udemy.com/course/react-js-typescript/) (Matheus Fraga, Udemy, em português, 17 h, pago, R$ 20 a R$ 30 em promoção): certificado
- 🎓 [Certificação em Front-End Development Libraries](https://www.freecodecamp.org/learn/full-stack-developer-v9/) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [Introduction to Playwright](https://testautomationu.applitools.com/) (Test Automation University, em inglês, gratuito): certificado
- 📘 react.dev (tutorial oficial), documentação do React Flow, do Tailwind, do Testing Library e do Playwright

| Semana | Tema | Projeto no Git |
|---|---|---|
| 55 | Fundamentos do React | `react-01-componentes` |
| 56 | Estado, efeitos e renderização | `react-02-estado-performance` |
| 57 | Estado global e dados remotos | `react-03-app-multitelas` |
| 58 | Design system e ícones | `atalaia` (pasta `app/ui`) |
| 59 | Editor de nós com React Flow | `react-04-editor-de-nos` |
| 60 | Desfazer, salvar e abrir | `atalaia` (editor v1) |
| 61 | Tabelas e gráficos grandes | `react-05-tabela-gigante` |
| 62 (checkpoint) | Testes de interface e v0.3.0 | **release v0.3.0** (UI web) |

#### Semana 55: Fundamentos do React

**Em palavras simples:** React monta telas com blocos reutilizáveis, os componentes. Você cria um cartão uma vez e o usa em todo lugar.

**Tópicos de estudo**
- Componentes
- Props
- JSX

**Exercícios**
1. Biblioteca de componentes (botão, card, badge)
2. Montar uma lista com `map` e explicar para que serve a `key`
3. Criar uma página de exemplo mostrando todas as variações do botão e do badge

**Projeto no Git**
- **Repositório:** `react-01-componentes` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Biblioteca de componentes React (botão, card, badge)
- **Tópicos (topics):** `react`, `typescript`, `componentes`
- **Arquivos principais:**
  - `src/components/Button.tsx`
  - `src/components/Card.tsx`
  - `src/components/Badge.tsx`
  - `src/App.tsx`: página de demonstração
- **O README deve destacar:**
  - Catálogo com prints
  - Props de cada componente
- **Commits sugeridos:** `feat: componente Button com variantes`, `feat: Card e Badge`, `docs: catálogo no README`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada componente tem variantes e um teste.

#### Semana 56: Estado, efeitos e renderização

**Em palavras simples:** Estado é o que a tela lembra: o texto digitado, o item aberto. Quando ele muda, o React redesenha, e o truque é redesenhar só o necessário.

**Tópicos de estudo**
- `useState`
- `useEffect`
- `useMemo`
- `useCallback`
- Como o React renderiza
- **Prática paralela P3 (+2 h): Acessibilidade e design tokens.** Entender: WCAG, contraste, navegação por teclado, leitores de tela e tokens de design. Entregável: relatório em `docs/` do repositório `atalaia-ux-research` (seção 3.1). Sem dados da empresa e sem informações pessoais.

**Exercícios**
1. Lista grande otimizada com memoização
2. Usar o Profiler do React antes e depois de memorizar a lista e registrar os números
3. Remover um `useEffect` desnecessário, calculando o valor direto na renderização

**Projeto no Git**
- **Repositório:** `react-02-estado-performance` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Lista grande otimizada com memoização e medição no React Profiler
- **Tópicos (topics):** `react`, `performance`
- **Arquivos principais:**
  - `src/ListaLenta.tsx`
  - `src/ListaRapida.tsx`
  - `docs/profiler.md`: prints do Profiler
- **O README deve destacar:**
  - Antes e depois com número de renders
  - Técnica que mais ajudou
- **Commits sugeridos:** `feat: lista com 10 mil itens sem otimização`, `perf: memoiza itens e callbacks`, `docs: resultados do Profiler`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Redução de renders comprovada.

#### Semana 57: Estado global e dados remotos

**Em palavras simples:** Conforme o aplicativo cresce, várias telas precisam da mesma informação. O estado global e o cache evitam buscar e guardar tudo repetido.

**Tópicos de estudo**
- Zustand
- TanStack Query
- Roteamento

**Exercícios**
1. App com várias telas e cache de dados
2. Desligar a rede no navegador e garantir que a tela mostre o último dado e um aviso
3. Escrever uma tabela dizendo, para 8 informações do app, se ficam no componente, no Zustand ou no TanStack Query

**Projeto no Git**
- **Repositório:** `react-03-app-multitelas` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** App React com rotas, Zustand e TanStack Query
- **Tópicos (topics):** `react`, `zustand`, `tanstack-query`
- **Arquivos principais:**
  - `src/rotas/`
  - `src/store/`
  - `src/api/mock.ts`
- **O README deve destacar:**
  - Mapa de telas
  - Como o estado está organizado
- **Commits sugeridos:** `feat: configura rotas`, `feat: estado global com Zustand`, `feat: cache de dados com TanStack Query`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A navegação entre telas preserva estado e cache.

#### Semana 58: Design system e ícones

**Em palavras simples:** Design system é o guia de estilo em forma de código: as mesmas cores, botões e espaços no aplicativo inteiro.

**Tópicos de estudo**
- Tailwind
- Radix/shadcn
- Acessibilidade
- Tema escuro

**Exercícios**
1. Design system do Atalaia
2. Criar o conjunto de ícones das ferramentas (SVG de 24 px, traço de 2 px, estilo próprio)
3. Testar os ícones em 16, 24 e 32 pixels, nos temas claro e escuro, e ajustar os que ficarem confusos

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-icon-set` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Conjunto próprio de ícones SVG (24 px, traço de 2 px) para as ferramentas do editor de workflows
  - **Tópicos (topics):** `svg`, `icons`, `design-system`
  - **Entregas:** 20 ícones em SVG; página que mostra todos em tamanhos e cores; licença própria definida
  - **Pronto quando:** Os ícones ficam legíveis em 16, 24 e 32 px.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-58` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/ui/src/design-system/`: componentes e tokens
  - `app/ui/src/icons/`: ícones SVG próprios das ferramentas
  - `app/ui/src/design-system/README.md`: catálogo
- **O README deve destacar:**
  - Seção 'Design system' com prints dos componentes e ícones
- **Commits sugeridos:** `feat(ui): tokens de cor e tipografia`, `feat(ui): componentes base`, `feat(ui): conjunto de ícones das ferramentas`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Catálogo visual com todos os componentes e ícones em tema claro e escuro.

#### Semana 59: Editor de nós com React Flow

**Em palavras simples:** É a tela mais marcante do projeto: caixas ligadas por linhas, como no Alteryx. Cada caixa é um nó e cada linha leva os dados adiante.

**Tópicos de estudo**
- React Flow (nós customizados, handles, validação de conexões, mini-mapa, atalhos)

**Exercícios**
1. Editor com 5 tipos de nó
2. Impedir conexões inválidas (como ligar um nó nele mesmo) e mostrar o motivo
3. Medir a fluidez com 500 e com 2.000 nós e registrar o resultado em um ADR

**Projeto no Git**
- **Repositório:** `react-04-editor-de-nos` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Editor de workflow com React Flow e nós em formato de ícone
- **Tópicos (topics):** `react-flow`, `workflow`, `editor`
- **Arquivos principais:**
  - `src/nodes/ToolNode.tsx`
  - `src/nodes/tipos.ts`: 5 tipos de nó
  - `src/Editor.tsx`
  - `docs/teste-de-carga.md`: 500 e 2.000 nós
- **O README deve destacar:**
  - GIF do editor
  - Resultado do teste de carga e decisão (manter React Flow ou trocar a camada do canvas)
- **Commits sugeridos:** `feat: nó em formato de ícone`, `feat: validação de conexões`, `perf: teste com 500 e 2.000 nós`, `docs: registra decisão`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Teste de carga documentado e decisão registrada em ADR no `atalaia`.

#### Semana 60: Desfazer, salvar e abrir

**Em palavras simples:** Desfazer é uma pilha de fotos do que havia antes. Salvar é transformar o desenho da tela em um arquivo de texto que o Git entende.

**Tópicos de estudo**
- Histórico (desfazer/refazer)
- Serialização `.qflow`
- Copiar/colar
- Containers

**Exercícios**
1. Salvar e abrir workflows
2. Salvar, abrir e salvar de novo o mesmo workflow e confirmar que os dois arquivos são idênticos
3. Abrir um arquivo com versão antiga ou campo faltando e mostrar um erro compreensível

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-react-undo-redo` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Hook React de desfazer e refazer com histórico, aplicado a um editor simples de nós
  - **Tópicos (topics):** `react`, `typescript`, `undo-redo`
  - **Entregas:** hook `useHistory`; editor mínimo de caixas e setas; testes com Vitest
  - **Pronto quando:** Desfazer e refazer funcionam para mover, criar e apagar nós.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-60` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/ui/src/editor/serializar.ts`: salva e abre .qflow
  - `app/ui/src/editor/historico.ts`: desfazer e refazer
  - `docs/formato-qflow.md`: especificação do arquivo
  - `app/ui/tests/`
- **O README deve destacar:**
  - Formato .qflow com exemplo
  - GIF de desfazer, copiar e colar
- **Commits sugeridos:** `feat(editor): serializa para .qflow`, `feat(editor): desfazer e refazer`, `feat(editor): copiar e colar nós`, `docs: formato .qflow`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Abrir, editar, salvar e reabrir preserva o workflow.

#### Semana 61: Tabelas e gráficos grandes

**Em palavras simples:** Ninguém vê 5 milhões de linhas ao mesmo tempo. A virtualização desenha só as que cabem na tela, e por isso a rolagem fica leve.

**Tópicos de estudo**
- Virtualização
- Glide Data Grid
- UPlot/ECharts

**Exercícios**
1. Tabela com 5 milhões de linhas simuladas, rolando sem travar
2. Contar quantos elementos existem na página com a tabela comum e com a virtualizada
3. Desenhar uma série com 1 milhão de pontos no uPlot e medir o tempo até aparecer

**Projeto no Git**
- **Repositório:** `react-05-tabela-gigante` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Tabela com 5 milhões de linhas simuladas usando virtualização
- **Tópicos (topics):** `react`, `virtualizacao`, `performance`
- **Arquivos principais:**
  - `src/Tabela.tsx`
  - `src/dados/gerador.ts`: dados sob demanda
  - `docs/medicoes.md`: FPS e memória
- **O README deve destacar:**
  - GIF rolando a tabela
  - Medições de memória e FPS
- **Commits sugeridos:** `feat: gerador de dados sob demanda`, `feat: tabela virtualizada`, `perf: mede FPS e memória`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Rolagem fluida com 5 M de linhas.

#### Semana 62: Testes de interface e v0.3.0 (checkpoint)

**Em palavras simples:** Testes de interface usam a tela como uma pessoa usaria: clicam, digitam e conferem o resultado.

**Tópicos de estudo**
- Vitest
- Testing Library
- Playwright
- **Prática paralela P4 (+2 h): Teste de usabilidade.** Entender: testar a v0.3.0 com 3 a 5 pessoas, observar sem ajudar e priorizar o que encontrar. Entregável: relatório em `docs/` do repositório `atalaia-ux-research` (seção 3.1). Sem dados da empresa e sem informações pessoais.

**Exercícios**
1. Telas Painel, Conexões, Biblioteca e Workflow com dados mock e testes E2E
2. Escrever um teste no Playwright que monte um workflow de 3 nós, salve e abra de novo
3. Rodar uma verificação automática de acessibilidade (axe) nas 4 telas e corrigir os problemas graves

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-react-e2e` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Testes E2E com Playwright de um fluxo de editor: arrastar um nó, conectar, salvar e reabrir
  - **Tópicos (topics):** `playwright`, `testing`, `react`
  - **Entregas:** 3 cenários E2E; relatório HTML do Playwright; GIF do teste rodando
  - **Pronto quando:** Os 3 cenários passam na CI.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-62` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/ui/tests/e2e/`: testes Playwright
  - `.github/workflows/ui.yml`
  - `docs/ui.md`
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Prints das 4 telas
  - Como rodar a UI em desenvolvimento
- **Commits sugeridos:** `test(ui): E2E do fluxo de workflow`, `ci: roda testes da UI`, `docs: guia da interface`, `chore: prepara release v0.3.0`
- **Tag/Release:** `v0.3.0` ao concluir
- **Pronto quando:** E2E verde e release com notas.

**Perguntas para se testar**
- O que faz um componente ser desenhado de novo?
- Qual informação fica no componente e qual vai para o estado global?
- Como mostrar milhões de linhas sem travar o navegador?

**Checkpoint:** v0.3.0 UI web

**Post no blog:** "Um editor de workflows com React Flow" (seção 3.2).

---

### T9: API, IPC e streaming de dados (semanas 63–66)

**Recursos sugeridos** (legenda no início desta seção):
- 💳 [FastAPI: APIs Modernas e Assíncronas com Python](https://www.udemy.com/course/fastapi-apis-modernas-e-assincronas-com-python/) (Geek University, Udemy, em português, 12 h, pago, R$ 20 a R$ 30 em promoção): certificado
- 🎓 [Certificação em Back-End Development and APIs](https://www.freecodecamp.org/learn/back-end-development-and-apis-v9/) (freeCodeCamp, em inglês, gratuito): certificado
- 🎓 [OpenAPI Fundamentals (LFEL1011)](https://training.linuxfoundation.org/express-learning/openapi-fundamentals-lfel1011/) (Linux Foundation, em inglês, 1 h 30, gratuito): selo digital
- 🎓 [API Security Fundamentals](https://au.apisec.ai/courses/api-security-fundamentals) (APIsec University, em inglês, gratuito): certificado
- 📘 Documentação do FastAPI e do Apache Arrow (IPC)
- 📘 OWASP API Security Top 10

| Semana | Tema | Projeto no Git |
|---|---|---|
| 63 | API com FastAPI | `atalaia` (pasta `engine/api`) |
| 64 | Progresso em tempo real | `atalaia` (execução assíncrona) |
| 65 | Streaming com Arrow | `arrow-stream-demo` |
| 66 (checkpoint) | Integração ponta a ponta | `atalaia` (integração ponta a ponta) |

#### Semana 63: API com FastAPI

**Em palavras simples:** A API é a porta de entrada do motor. A interface pede ("rode este teste") e a API responde com o resultado.

**Tópicos de estudo**
- REST
- FastAPI
- OpenAPI
- Geração de cliente TypeScript
- **Prática paralela F1 (+2 h): Gramática da linguagem de fórmulas.** Entender: a sintaxe da linguagem (campos entre colchetes, números, textos, operadores, funções) em EBNF, com 30 exemplos. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. API para conexões, testes e execuções
2. Escrever 3 testes para entradas inválidas e conferir os códigos 404 e 422
3. Paginar a lista de execuções e testar a última página

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-fastapi-datasets` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** API mínima que lista datasets e devolve o perfil de cada um, com OpenAPI e testes
  - **Tópicos (topics):** `fastapi`, `pydantic`, `duckdb`
  - **Entregas:** rotas `GET /datasets` e `GET /datasets/{id}/profile`; documentação OpenAPI; testes com `httpx`
  - **Pronto quando:** A documentação interativa funciona e os testes passam.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-63` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/api/`: rotas FastAPI
  - `engine/src/atalaia/api/schemas.py`
  - `app/ui/src/api/cliente.ts`: cliente gerado do OpenAPI
  - `docs/api.md`
- **O README deve destacar:**
  - Como subir a API (`atalaia serve`)
  - Link para /docs (OpenAPI)
- **Commits sugeridos:** `feat(api): rotas de conexões`, `feat(api): rotas de testes e execuções`, `feat(ui): cliente TypeScript gerado`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** A UI lista conexões vindas da API.

#### Semana 64: Progresso em tempo real

**Em palavras simples:** Em vez de a tela perguntar "já acabou?" toda hora, o motor avisa a cada passo, como o rastreio de uma entrega.

**Tópicos de estudo**
- WebSocket/SSE
- Cancelamento de tarefas
- **Prática paralela F2 (+2 h): Parser com Lark.** Entender: transformar o texto de uma fórmula em uma árvore sintática; precedência de operadores; erros de sintaxe com posição. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. Progresso em tempo real por nó
2. Derrubar a conexão no meio de uma execução e fazer a tela se reconectar sozinha
3. Cancelar uma execução longa e confirmar que o DuckDB realmente parou

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-fastapi-progresso` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** WebSocket que transmite o progresso de tarefas longas, com cancelamento
  - **Tópicos (topics):** `fastapi`, `websocket`, `asyncio`
  - **Entregas:** endpoint WebSocket; tarefa simulada com progresso; cancelamento; cliente HTML simples
  - **Pronto quando:** O cancelamento interrompe a tarefa em menos de 1 segundo.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-64` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/api/ws.py`: WebSocket de progresso
  - `engine/src/atalaia/runner/cancel.py`: cancelamento
  - `app/ui/src/hooks/useProgresso.ts`
- **O README deve destacar:**
  - Diagrama do fluxo de progresso
- **Commits sugeridos:** `feat(api): progresso por nó via WebSocket`, `feat(runner): cancelamento cooperativo`, `feat(ui): barra de progresso por nó`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Cancelar interrompe a execução em segundos.

#### Semana 65: Streaming com Arrow

**Em palavras simples:** A tela pede só o pedaço que está mostrando, em um formato que não precisa ser traduzido. É isso que mantém tudo rápido com milhões de linhas.

**Tópicos de estudo**
- Arrow IPC
- Compressão
- Janelas de dados
- **Prática paralela F3 (+2 h): Árvore sintática e interpretador.** Entender: avaliar a árvore sobre valores simples para testar a linguagem antes de compilar. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. Enviar só as linhas visíveis para a tabela da UI
2. Comparar JSON e Arrow para 100 mil linhas em tamanho e em tempo até aparecer na tela
3. Rolar rápido até o fim da tabela e garantir que pedidos antigos sejam descartados

**Projeto no Git**
- **Repositório:** `arrow-stream-demo` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Streaming de linhas com Arrow IPC do Python para o navegador
- **Tópicos (topics):** `arrow`, `streaming`, `fastapi`
- **Arquivos principais:**
  - `server/main.py`
  - `web/src/tabela.ts`
  - `docs/medicoes.md`: tamanho e tempo vs JSON
- **O README deve destacar:**
  - Comparação Arrow IPC e JSON (tamanho e tempo)
- **Commits sugeridos:** `feat: servidor envia lotes Arrow`, `feat: cliente renderiza a janela visível`, `docs: compara com JSON`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Mostra 1 M de linhas sem carregar tudo.

#### Semana 66: Integração ponta a ponta (checkpoint)

**Em palavras simples:** Tudo se conecta: você clica na tela e o motor de verdade responde. A segurança local garante que só o seu aplicativo converse com ele.

**Tópicos de estudo**
- Segurança local (token por sessão, `127.0.0.1`, CORS)

**Exercícios**
1. UI conectada ao motor de verdade
2. Tentar acessar a API sem o token e a partir de outra origem e confirmar que os dois casos são recusados
3. Gravar um vídeo de 1 minuto do caminho completo: conectar, criar o teste, rodar e ver o resultado

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-e2e-demo` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Demo ponta a ponta: interface mínima, API e DuckDB, com GIF no README
  - **Tópicos (topics):** `demo`, `fastapi`, `react`
  - **Entregas:** interface com um botão "Executar"; API chamando o motor; resultado na tela; GIF
  - **Pronto quando:** Quem clona o repositório vê a demo funcionando com 2 comandos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-66` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/api/security.py`: token por sessão e 127.0.0.1
  - `docs/seguranca-local.md`
  - `app/ui/tests/e2e/integracao.spec.ts`
- **O README deve destacar:**
  - Seção 'Rodando a plataforma' ponta a ponta, com GIF
- **Commits sugeridos:** `feat(api): token por sessão`, `feat(api): restringe CORS e host`, `test: E2E UI e motor`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Fluxo conectar, executar e ver resultado funciona.

**Perguntas para se testar**
- Por que enviar Arrow no lugar de JSON para tabelas grandes?
- O que protege a API local de outros sites abertos no navegador?
- Como a tela fica sabendo do progresso sem perguntar toda hora?

**Checkpoint:** UI conectada ao motor

**Post no blog:** "Ligando a interface ao motor: API, WebSocket e Arrow" (seção 3.2).

---

### T10: Compilador de workflows e performance (semanas 67–74)

**Recursos sugeridos** (legenda no início desta seção):
- 📘 Documentação do SQLGlot, do NetworkX e do DuckDB (EXPLAIN e perfil de consultas)
- 📘 *Crafting Interpreters* (gratuito online), útil para entender compiladores e representações intermediárias

| Semana | Tema | Projeto no Git |
|---|---|---|
| 67 | Grafos e DAGs | `dag-lab` |
| 68 | Representação intermediária do workflow | `atalaia` (IR do workflow) |
| 69 | Compilador para SQL | `atalaia` (compilador SQL) |
| 70 | Nós híbridos (SQL e Python) | `atalaia` (nós híbridos) |
| 71 | Cache incremental | `atalaia` (cache incremental) |
| 72 | Prévia e execução parcial | `atalaia` (preview rápido) |
| 73 | Erros e linhagem de colunas | `atalaia` (linhagem) |
| 74 (checkpoint) | Benchmarks e v0.4.0 | **release v0.4.0** |

#### Semana 67: Grafos e DAGs

**Em palavras simples:** DAG é um conjunto de tarefas com setas, sem voltas. A ordenação topológica descobre em que ordem fazer tudo, como vestir a meia antes do sapato.

**Tópicos de estudo**
- Grafos
- DAG
- Ordenação topológica
- Ciclos
- NetworkX
- **Prática paralela F4 (+2 h): Tipos e funções embutidas.** Entender: sistema de tipos (número, texto, data, lógico, nulo), conversões e funções de texto, data e número. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. Executor ingênuo de DAG
2. Detectar um ciclo e dizer quais nós fazem parte dele
3. Listar os grupos de nós que poderiam rodar ao mesmo tempo

**Projeto no Git**
- **Repositório:** `dag-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Executor de DAG com ordenação topológica e detecção de ciclos
- **Tópicos (topics):** `grafos`, `dag`, `python`
- **Arquivos principais:**
  - `src/dag.py`
  - `src/executor.py`
  - `tests/test_dag.py`
- **O README deve destacar:**
  - Diagramas de exemplo
  - Como os ciclos são detectados
- **Commits sugeridos:** `feat: monta o grafo`, `feat: ordenação topológica`, `feat: detecta ciclos`, `test: casos com e sem ciclo`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Um ciclo gera erro claro.

#### Semana 68: Representação intermediária do workflow

**Em palavras simples:** A representação intermediária é o rascunho organizado entre o desenho da tela e o SQL final. Nela dá para achar erros antes de gastar tempo rodando.

**Tópicos de estudo**
- Representação intermediária (IR)
- Inferência de esquema por nó

**Exercícios**
1. Validar tipos e colunas antes de executar
2. Escrever 10 workflows com erro (coluna inexistente, tipo errado) e conferir a mensagem de cada um
3. Desenhar a representação de um workflow pequeno como diagrama Mermaid gerado pelo código

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-workflow-ir` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Representação intermediária de workflows em JSON, com validação de colunas e tipos entre os nós
  - **Tópicos (topics):** `compilers`, `pydantic`, `workflow`
  - **Entregas:** modelo de nó e de aresta; inferência de esquema por nó; erros claros quando uma coluna não existe
  - **Pronto quando:** Um workflow com coluna inexistente falha antes de executar, com mensagem útil.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-68` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/ir/`: representação intermediária
  - `engine/src/atalaia/ir/schema.py`: inferência de colunas e tipos
  - `docs/ir.md`
  - `engine/tests/ir/`
- **O README deve destacar:**
  - Seção 'Como um workflow vira um plano'
- **Commits sugeridos:** `feat(ir): modelo de nós e arestas`, `feat(ir): inferência de esquema`, `feat(ir): erros de validação por nó`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Workflow inválido é rejeitado antes de executar, com mensagem por nó.

#### Semana 69: Compilador para SQL

**Em palavras simples:** É o coração da velocidade: várias caixas da tela viram uma consulta só, e o banco otimiza o conjunto inteiro.

**Tópicos de estudo**
- CTEs
- Fusão de operadores
- **Prática paralela F5 (+2 h): Compilar fórmulas para SQL.** Entender: traduzir a árvore para SQL com SQLGlot e comparar com o interpretador. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. Nós Filtrar, Selecionar, Fórmula, Juntar, Agrupar, Ordenar compilados com SQLGlot em uma única consulta
2. Comparar o tempo da consulta única com o de uma versão que grava uma tabela a cada nó
3. Gerar workflows aleatórios pequenos e conferir se o resultado é igual ao do executor ingênuo da semana 67

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-nodes-to-sql` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Compila uma cadeia de nós (filtrar, juntar, fórmula, resumir) em uma única consulta SQL com CTEs
  - **Tópicos (topics):** `sqlglot`, `sql`, `compilers`
  - **Entregas:** compilador de 4 tipos de nó; testes comparando o resultado com SQL escrito à mão; `EXPLAIN` no README
  - **Pronto quando:** O SQL gerado e o escrito à mão dão resultados idênticos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-69` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/compiler/nodes/`: filtrar, selecionar, fórmula, juntar, agrupar e ordenar
  - `engine/src/atalaia/compiler/fusao.py`: fusão em CTEs
  - `engine/src/atalaia/expr/`: linguagem de fórmulas
  - `engine/tests/compiler/`
- **O README deve destacar:**
  - Exemplo: workflow e a consulta única gerada
- **Commits sugeridos:** `feat(compiler): compila filtrar e selecionar`, `feat(compiler): compila juntar e agrupar`, `feat(expr): linguagem de fórmulas para SQL`, `perf(compiler): funde nós em uma consulta`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Workflow de 6 nós gera 1 consulta (verificado com EXPLAIN).

#### Semana 70: Nós híbridos (SQL e Python)

**Em palavras simples:** Nem tudo cabe em SQL. Esta semana define onde o dado sai do banco, passa pelo Python e volta, gastando o mínimo nessa travessia.

**Tópicos de estudo**
- Fronteira entre SQL e código Python
- Parquet/Arrow como formato de materialização
- Contratos de entrada e saída entre nós

**Exercícios**
1. Nós que não são SQL (ML, Python) com pontos de materialização em Arrow/Parquet
2. Fazer o nó Python devolver uma coluna com tipo diferente do combinado e tratar o erro
3. Processar os dados em lotes e comparar o pico de memória com o processamento de uma vez só

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-hybrid-nodes` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Nó Python que roda sobre dados Arrow entre dois nós SQL, com materialização controlada
  - **Tópicos (topics):** `arrow`, `duckdb`, `python`
  - **Entregas:** nó SQL, nó Python e nó SQL em sequência; medição do custo de materializar; documentação dos limites
  - **Pronto quando:** O custo da materialização está medido e documentado.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-70` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/compiler/fronteira.py`: pontos de materialização
  - `engine/src/atalaia/nodes/ml.py e python.py`
  - `engine/tests/nodes/`
- **O README deve destacar:**
  - Nós SQL vs. nós Python e o custo de materializar
- **Commits sugeridos:** `feat(nodes): nó Python`, `feat(nodes): materialização em Arrow`, `test: workflow com nós mistos`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** O workflow misto materializa dados só onde é necessário.

#### Semana 71: Cache incremental

**Em palavras simples:** Cache é guardar a resposta para não refazer a conta. O difícil é saber quando a resposta guardada deixou de valer.

**Tópicos de estudo**
- Hash de conteúdo
- Invalidação
- **Prática paralela F6 (+2 h): Mensagens de erro e autocompletar.** Entender: erros úteis ("coluna X não existe; você quis dizer Y?") e autocompletar com CodeMirror. Entregável: commits no repositório `atalaia-formula-lang` (seção 3.1).

**Exercícios**
1. Cache por nó e execução paralela de ramos independentes
2. Mudar um nó no meio do workflow e provar, pelos logs, que só ele e os seguintes rodaram de novo
3. Definir um limite de tamanho para o cache e apagar primeiro o que não é usado há mais tempo

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-node-cache` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Cache por hash da configuração e das entradas de cada nó, com invalidação correta
  - **Tópicos (topics):** `cache`, `hashing`, `python`
  - **Entregas:** função de hash estável; cache em disco; teste de invalidação ao mudar um nó
  - **Pronto quando:** Mudar um nó refaz só ele e os seguintes.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-71` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/cache/`: chave por hash e armazenamento em Parquet
  - `engine/tests/cache/`
  - `docs/cache.md`
- **O README deve destacar:**
  - Como a chave de cache é calculada e quando invalida
- **Commits sugeridos:** `feat(cache): chave por hash`, `feat(cache): invalidação incremental`, `feat(runner): ramos independentes em paralelo`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Alterar um nó só reexecuta ele e os seguintes.

#### Semana 72: Prévia e execução parcial

**Em palavras simples:** Durante o desenho, ver uma amostra em um segundo vale mais do que ver tudo em um minuto.

**Tópicos de estudo**
- Amostragem (aleatória, reservatório, `USING SAMPLE`)
- Execução parcial de um grafo (até um nó)
- Cancelamento cooperativo de tarefas

**Exercícios**
1. Execução em amostra, "rodar até este nó", cancelamento
2. Mostrar um caso em que a amostra esconde um problema e avisar isso na tela
3. Medir o tempo entre o clique e a prévia em 5 workflows e listar os 2 mais lentos

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-sample-run` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Executar um grafo em amostra e "rodar até este nó", com cancelamento
  - **Tópicos (topics):** `sampling`, `duckdb`, `dag`
  - **Entregas:** execução em amostra configurável; execução parcial; cancelamento; testes
  - **Pronto quando:** A execução em amostra é pelo menos 10 vezes mais rápida que a completa no dataset de teste.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-72` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/runner/amostra.py`
  - `engine/src/atalaia/runner/parcial.py`: rodar até um nó
  - `app/ui/src/editor/RodarAteAqui.tsx`
- **O README deve destacar:**
  - GIF de 'rodar até aqui'
- **Commits sugeridos:** `feat(runner): execução em amostra`, `feat(runner): rodar até o nó`, `feat(ui): botão rodar até aqui`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** A prévia aparece em menos de 1 s em dataset grande.

#### Semana 73: Erros e linhagem de colunas

**Em palavras simples:** Linhagem de coluna responde "de onde veio este número?". Um bom erro responde "o que eu faço agora?".

**Tópicos de estudo**
- Linhagem de colunas com SQLGlot

**Exercícios**
1. Erros claros por nó e linhagem visível na UI
2. Mostrar a origem de uma coluna calculada a partir de duas tabelas
3. Reescrever 5 mensagens técnicas do DuckDB em linguagem simples, mantendo o detalhe original disponível

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-column-lineage` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Extrai a linhagem de colunas a partir de SQL com SQLGlot e exporta em Mermaid
  - **Tópicos (topics):** `sqlglot`, `lineage`, `mermaid`
  - **Entregas:** função que lê uma consulta e devolve colunas de origem; exportação Mermaid; 10 consultas de teste
  - **Pronto quando:** O diagrama Mermaid aparece renderizado no README.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-73` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/lineage/`: linhagem de colunas com SQLGlot
  - `app/ui/src/editor/Linhagem.tsx`
  - `docs/linhagem.md`
- **O README deve destacar:**
  - Print da linhagem de uma coluna
- **Commits sugeridos:** `feat(lineage): extrai linhagem de colunas`, `feat(ui): destaca a origem da coluna`, `feat(runner): erros por nó com contexto`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Clicar em uma coluna mostra de onde ela vem.

#### Semana 74: Benchmarks e v0.4.0 (checkpoint)

**Em palavras simples:** Hora de provar com números. Um benchmark honesto conta como foi medido e mostra também onde o projeto perde.

**Tópicos de estudo**
- Metodologia de benchmark (aquecimento, repetições, mediana)
- Medição de memória
- Como apresentar resultados de forma honesta

**Exercícios**
1. Suíte pública de benchmarks comparando o Atalaia com pandas e com SQL escrito à mão (e com outras ferramentas, quando você tiver acesso)
2. Meta: documentar tempos e memória; corrigir os maiores gargalos
3. Repetir a suíte em outra máquina (ou no GitHub Actions) e comentar o que mudou

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-bench-suite` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Suíte de benchmarks reprodutível (pandas, Polars, DuckDB) com tabelas e gráficos
  - **Tópicos (topics):** `benchmark`, `polars`, `duckdb`
  - **Entregas:** 3 cenários (testes, pipeline, junção grande); medição de tempo e memória; relatório gerado; instruções para outras máquinas
  - **Pronto quando:** Os resultados são reproduzidos por outra pessoa e a metodologia está descrita.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-74` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `benchmarks/`: scripts e resultados
  - `benchmarks/README.md`: metodologia
  - `docs/performance.md`
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Tabela de benchmarks (Atalaia, pandas e SQL manual)
  - Máquina e versões
- **Commits sugeridos:** `feat(bench): suíte de benchmarks`, `perf: corrige os 3 maiores gargalos`, `docs: publica resultados`, `chore: prepara release v0.4.0`
- **Tag/Release:** `v0.4.0` ao concluir
- **Pronto quando:** Benchmarks reproduzíveis publicados.

**Perguntas para se testar**
- Por que uma consulta única costuma ganhar de várias tabelas intermediárias?
- O que entra na chave do cache de um nó?
- O que torna um benchmark honesto?

**Checkpoint:** v0.4.0 workflows rápidos

**Post no blog:** "Como compilar um workflow visual em uma consulta só" (seção 3.2).

---

### T11: Rust essencial, Tauri e empacotamento (semanas 75–84)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Introduction to Playwright](https://testautomationu.applitools.com/) (Test Automation University, em inglês, gratuito): certificado
- 🎓 [Getting Started with Rust (LFEL1002)](https://training.linuxfoundation.org/express-learning/getting-started-with-rust-lfel1002/) (Linux Foundation, em inglês, 1 h 30, gratuito): selo digital
- 💳 [Curso Programação Rust Completo](https://www.udemy.com/course/curso-programacao-rust-completo-do-zero-ao-pleno/) (Code Puzzle, Udemy, em português, 58 h, pago, R$ 20 a R$ 30 em promoção): certificado
- 📘 *The Rust Programming Language* (livro oficial gratuito), Rustlings e a documentação do Tauri 2 e do PyInstaller
- Rust não tem certificação oficial relevante: o portfólio (`rustlings-resolvidos`, `rust-mini-grep`) é a prova

| Semana | Tema | Projeto no Git |
|---|---|---|
| 75 | Rust: ownership | `rustlings-resolvidos` |
| 76 | Rust: structs, enums e erros | atualização do mesmo repo |
| 77 | Rust: traits e coleções | atualização |
| 78 (checkpoint) | Rust: projeto mini grep | `rust-mini-grep` |
| 79 | Introdução ao Tauri | `tauri-hello-atalaia` |
| 80 | Motor Python como sidecar | `atalaia` (shell) |
| 81 | Integração nativa | `atalaia` (integração nativa) |
| 82 | Empacotar o motor | `atalaia` (build do motor) |
| 83 | Instaladores multiplataforma | `atalaia` (releases automáticas) |
| 84 (checkpoint) | Testes E2E e v0.5.0 | **release v0.5.0 beta desktop** |

#### Semana 75: Rust: ownership

**Em palavras simples:** Rust é uma linguagem rápida que evita muitos erros de memória antes de o programa rodar. A regra central é que cada valor tem um único dono.

**Tópicos de estudo**
- Instalar Rust
- `cargo`
- Ownership e borrowing (The Rust Book)

**Exercícios**
1. Rustlings (parte 1)
2. Escrever 3 programas que o compilador recusa por ownership e corrigir cada um
3. Refazer em Rust a calculadora da semana 3 e comparar com a versão em Python

**Projeto no Git**
- **Repositório:** `rustlings-resolvidos` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Soluções e anotações dos exercícios do Rustlings
- **Tópicos (topics):** `rust`, `rustlings`, `aprendizado`
- **Arquivos principais:**
  - `exercises/`: suas soluções
  - `notas/ownership.md`
- **O README deve destacar:**
  - Progresso (quantos exercícios concluídos)
  - Anotações sobre as mensagens do compilador
- **Commits sugeridos:** `feat: resolve exercícios de variáveis e funções`, `docs: notas sobre ownership`, `feat: resolve exercícios de move e borrow`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Parte 1 do Rustlings concluída.

#### Semana 76: Rust: structs, enums e erros

**Em palavras simples:** Structs agrupam dados e enums listam possibilidades. Em Rust, o "pode dar erro" faz parte do tipo, então você não consegue esquecê-lo.

**Tópicos de estudo**
- Structs
- Enums
- Pattern matching
- `Result`/`Option`

**Exercícios**
1. Rustlings (parte 2)
2. Modelar o resultado de um teste de qualidade com `enum` e `match`
3. Trocar todos os `unwrap()` de um programa por tratamento de erro com `?`

**Projeto no Git**
- **Repositório:** `rustlings-resolvidos` (já existe: trabalhe em uma branch `feat/semana-76` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `exercises/`: soluções da parte 2
  - `notas/enums-e-erros.md`
- **O README deve destacar:**
  - Progresso atualizado
- **Commits sugeridos:** `feat: resolve exercícios de structs e enums`, `feat: resolve exercícios de Result e Option`, `docs: notas sobre tratamento de erros`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Parte 2 concluída.

#### Semana 77: Rust: traits e coleções

**Em palavras simples:** Um trait é um contrato: quem o cumpre pode ser usado do mesmo jeito. É parecido com o `Protocol` que você viu em Python.

**Tópicos de estudo**
- Traits
- Genéricos
- Coleções
- Lifetimes (noções)

**Exercícios**
1. Rustlings (parte 3)
2. Criar o trait `Check` e duas implementações, guardadas na mesma lista
3. Contar palavras de um arquivo com `HashMap` e mostrar as 10 mais comuns

**Projeto no Git**
- **Repositório:** `rustlings-resolvidos` (já existe: trabalhe em uma branch `feat/semana-77` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `exercises/`: soluções da parte 3
  - `notas/traits-e-lifetimes.md`
- **O README deve destacar:**
  - Progresso atualizado
- **Commits sugeridos:** `feat: resolve exercícios de traits e genéricos`, `feat: resolve exercícios de coleções`, `docs: notas sobre lifetimes`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Parte 3 concluída.

#### Semana 78: Rust: projeto mini grep (checkpoint)

**Em palavras simples:** Você junta o que aprendeu de Rust em uma ferramenta útil: procurar um texto dentro de arquivos.

**Tópicos de estudo**
- Módulos
- Testes
- `clippy`
- Crates

**Exercícios**
1. Mini `grep` em Rust
2. Adicionar as opções de ignorar maiúsculas e de mostrar o número da linha, com testes
3. Comparar o tempo com o `grep` do sistema em um arquivo de 500 MB gerado por você

**Projeto no Git**
- **Repositório:** `rust-mini-grep` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Mini grep em Rust com testes
- **Tópicos (topics):** `rust`, `cli`, `grep`
- **Arquivos principais:**
  - `src/main.rs`
  - `src/lib.rs`
  - `tests/integracao.rs`
- **O README deve destacar:**
  - Uso e exemplos
  - O que aprendeu de Rust
- **Commits sugeridos:** `feat: lê argumentos e arquivo`, `feat: busca com e sem diferenciação de maiúsculas`, `test: testes de integração`, `chore: configura clippy`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** `cargo clippy` e `cargo test` sem avisos.

**Perguntas para se testar**
- O que quer dizer "cada valor tem um dono" em Rust?
- Por que o motor Python roda como processo separado?
- O que muda para quem usa quando o instalador é assinado?

**Checkpoint:** `rust-mini-grep` publicado e Rust básico dominado.

#### Semana 79: Introdução ao Tauri

**Em palavras simples:** O Tauri coloca a sua interface web dentro de uma janela de aplicativo de verdade, com ícone e instalador.

**Tópicos de estudo**
- Arquitetura do Tauri 2 (comandos, eventos, permissões)

**Exercícios**
1. App Tauri com a UI React
2. Criar um comando em Rust chamado pela tela e tratar o erro dos dois lados
3. Remover uma permissão do aplicativo, ver o que deixa de funcionar e explicar o motivo

**Projeto no Git**
- **Repositório:** `tauri-hello-atalaia` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Aplicativo Tauri 2 mínimo com interface React
- **Tópicos (topics):** `tauri`, `rust`, `react`
- **Arquivos principais:**
  - `src-tauri/`
  - `src/`
  - `docs/arquitetura.md`
- **O README deve destacar:**
  - Print do app
  - Como rodar (`pnpm tauri dev`)
- **Commits sugeridos:** `chore: cria projeto Tauri com React`, `feat: comando Rust chamado pela UI`, `docs: arquitetura`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** O app abre e a UI chama um comando em Rust.

#### Semana 80: Motor Python como sidecar

**Em palavras simples:** O motor em Python roda "de carona" com o aplicativo: abre junto, trabalha em segundo plano e fecha junto.

**Tópicos de estudo**
- Processos filhos: iniciar, monitorar e encerrar com segurança
- Portas livres e comunicação local
- Captura de logs do processo auxiliar

**Exercícios**
1. Iniciar e encerrar o motor Python como processo auxiliar (sidecar), escolher porta livre, capturar logs
2. Encerrar o motor à força e fazer o aplicativo perceber e oferecer reiniciar
3. Fechar a janela e confirmar que nenhum processo do motor continua rodando

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-tauri-sidecar` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** App Tauri que inicia e encerra um processo Python auxiliar e mostra seus logs
  - **Tópicos (topics):** `tauri`, `rust`, `python`
  - **Entregas:** processo auxiliar iniciado na abertura; porta livre; encerramento limpo ao fechar; logs na tela
  - **Pronto quando:** Fechar o app não deixa processo órfão.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-80` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/src-tauri/src/sidecar.rs`: inicia e encerra o motor
  - `app/src-tauri/tauri.conf.json`: permissões
  - `docs/arquitetura-desktop.md`
- **O README deve destacar:**
  - Diagrama shell e motor
- **Commits sugeridos:** `feat(app): inicia o motor como sidecar`, `feat(app): porta livre e logs`, `fix(app): encerra o motor ao fechar`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Fechar o app nunca deixa processo órfão.

#### Semana 81: Integração nativa

**Em palavras simples:** São os detalhes que fazem parecer um aplicativo do sistema: arrastar um arquivo, usar atalhos, abrir pelo menu.

**Tópicos de estudo**
- APIs de diálogos, menus e atalhos do Tauri
- Eventos de arrastar e soltar
- Permissões e escopo de arquivos no Tauri

**Exercícios**
1. Diálogos de arquivo, menus, atalhos, arrastar e soltar arquivos de dados
2. Arrastar um tipo de arquivo não aceito e mostrar uma mensagem que diga quais são aceitos
3. Testar os atalhos em pelo menos dois sistemas (uma máquina virtual serve) e listar as diferenças

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-tauri-nativo` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Recursos nativos em Tauri: diálogo de arquivo, menu, atalhos e arrastar-e-soltar
  - **Tópicos (topics):** `tauri`, `desktop`, `typescript`
  - **Entregas:** abrir arquivo por diálogo; menu com atalhos; arrastar um Parquet para a janela
  - **Pronto quando:** Os três recursos funcionam em pelo menos um sistema operacional, com os demais documentados.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-81` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/src-tauri/src/menu.rs`
  - `app/ui/src/atalhos.ts`
  - `app/src-tauri/capabilities/`: escopo de arquivos
- **O README deve destacar:**
  - GIF de arrastar um Parquet para o canvas
- **Commits sugeridos:** `feat(app): diálogos de abrir e salvar`, `feat(app): menu e atalhos`, `feat(app): arrastar e soltar dados`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Arrastar um Parquet cria um nó de entrada.

#### Semana 82: Empacotar o motor

**Em palavras simples:** Quem usa o Atalaia não precisa ter Python instalado. O empacotamento coloca tudo o que o motor precisa em uma pasta.

**Tópicos de estudo**
- PyInstaller (onedir)
- Tamanho e tempo de inicialização

**Exercícios**
1. Empacotar o motor e reduzir o start
2. Listar os 10 maiores itens do pacote e remover os que não são usados
3. Rodar o motor empacotado em uma máquina virtual sem Python

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-pyinstaller-startup` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Mede tamanho e tempo de abertura de um executável Python com DuckDB e Polars
  - **Tópicos (topics):** `pyinstaller`, `performance`, `python`
  - **Entregas:** empacotamento em modo `onedir`; medição de tempo de abertura; tabela de dependências por tamanho
  - **Pronto quando:** Há uma tabela com o tamanho e o tempo de abertura antes e depois das otimizações.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-82` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/packaging/atalaia-engine.spec`: PyInstaller (onedir)
  - `docs/empacotamento.md`: tamanho e tempo de início medidos
- **O README deve destacar:**
  - Tabela de tamanho e tempo de inicialização
- **Commits sugeridos:** `build: empacota o motor com PyInstaller`, `perf: reduz tempo de inicialização`, `docs: registra tamanhos`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** O motor empacotado inicia em poucos segundos.

#### Semana 83: Instaladores multiplataforma

**Em palavras simples:** Um robô gera os três instaladores a cada versão, para você não precisar ter os três computadores.

**Tópicos de estudo**
- GitHub Actions em matriz
- Assinatura de código e notarização (conceitos)
- Atualização automática

**Exercícios**
1. Instaladores para Windows, macOS e Linux
2. Publicar os hashes SHA-256 dos instaladores e ensinar, no README, como conferi-los
3. Simular uma atualização da versão anterior para a nova e confirmar que os workflows salvos continuam lá

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-release-matriz` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** GitHub Actions em matriz que gera artefatos para Windows, macOS e Linux
  - **Tópicos (topics):** `github-actions`, `ci-cd`, `release`
  - **Entregas:** workflow em matriz; artefatos anexados em uma release; cache de dependências
  - **Pronto quando:** Uma tag dispara o build e publica os 3 artefatos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-83` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `.github/workflows/release.yml`: matriz Windows, macOS e Linux
  - `docs/assinatura.md`
  - `app/src-tauri/tauri.conf.json`: atualizador
- **O README deve destacar:**
  - Seção 'Instalação' com links da release
- **Commits sugeridos:** `ci: build em matriz`, `ci: publica artefatos na release`, `docs: estratégia de assinatura`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Uma release de teste gera os 3 instaladores.

#### Semana 84: Testes E2E e v0.5.0 (checkpoint)

**Em palavras simples:** Beta é a versão para gente curiosa testar. O objetivo é descobrir problemas que não aparecem no seu computador.

**Tópicos de estudo**
- Estratégia de testes E2E para aplicativo desktop
- Checklist de release beta
- Como coletar feedback de testadores

**Exercícios**
1. Testes E2E do aplicativo instalado
2. Preparar um roteiro de teste de 10 minutos e aplicá-lo com 3 pessoas
3. Transformar o que elas relataram em issues com prioridade

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-desktop-e2e` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Teste de fumaça (smoke test) de um aplicativo desktop empacotado
  - **Tópicos (topics):** `e2e`, `tauri`, `testing`
  - **Entregas:** script que abre o app, verifica a janela e fecha; execução na CI; relatório
  - **Pronto quando:** O teste roda sozinho na CI.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-84` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/tests/e2e/`: testes do app instalado
  - `docs/beta.md`: como testar e reportar bugs
  - `CHANGELOG.md`
- **O README deve destacar:**
  - Aviso de versão beta
  - Como reportar problemas
- **Commits sugeridos:** `test(app): E2E do aplicativo`, `docs: guia para testadores`, `chore: prepara release v0.5.0`
- **Tag/Release:** `v0.5.0` ao concluir
- **Pronto quando:** Beta publicada.

**Checkpoint:** v0.5.0 desktop beta

**Post no blog:** "Rust, Tauri e um instalador para 3 sistemas" (seção 3.2).

---

### T12: Engenharia de produto e comunidade (semanas 85–90)

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Open Source Licensing Basics (LFC191)](https://training.linuxfoundation.org/training/open-source-licensing-basics-for-software-developers/) (Linux Foundation, em inglês, 2 h, gratuito): selo digital
- 🎓 [A Beginner's Guide to Open Source Software Development (LFD102)](https://training.linuxfoundation.org/training/beginners-guide-open-source-software-development/) (Linux Foundation, em inglês, 3 h, gratuito): selo digital
- 🎓 [Open Source Technical Documentation Essentials (LFC111)](https://training.linuxfoundation.org/training/open-source-technical-documentation-essentials-lfc111/) (Linux Foundation, em inglês, 4 h, gratuito): selo digital
- 🎓 [Creating Effective Documentation for Developers (LFC112)](https://training.linuxfoundation.org/training/creating-effective-documentation-for-developers-lfc112/) (Linux Foundation, em inglês, 4 h, gratuito): selo digital
- 🎓 [Developing Secure Software (LFD121)](https://training.linuxfoundation.org/training/developing-secure-software-lfd121/) (Linux Foundation e OpenSSF, em inglês, 18 h, gratuito): certificado
- 🎓 [Understanding the OWASP Top 10 (SKF100)](https://training.linuxfoundation.org/training/owasp-top-ten-security-threats-skf100/) (Linux Foundation, em inglês, 12 h, gratuito): selo digital
- 📘 opensource.guide e a documentação do MkDocs Material
- 🎓 *Open Source Software Development, Linux and Git* (Linux Foundation, edX): auditoria grátis, certificado pago ❓
- 📘 Guias da OWASP
- 💳 GitHub Foundations (GH-900), opcional ❓

| Semana | Tema | Projeto no Git |
|---|---|---|
| 85 | Benchmarks na CI | `atalaia` (pasta `benchmarks`) |
| 86 | Documentação | site de documentação |
| 87 | Segurança | `SECURITY.md` |
| 88 | Comunidade | ajustes no `atalaia` |
| 89 | Acessibilidade e idiomas | `atalaia` (i18n) |
| 90 (checkpoint) | Lançamento v0.5.5 | **release v0.5.5** |

#### Semana 85: Benchmarks na CI

**Em palavras simples:** Você ensina o robô da CI a avisar quando uma mudança deixar o Atalaia mais lento.

**Tópicos de estudo**
- Benchmarks automatizados na CI
- Limites de regressão e ruído de medição
- Publicação de resultados (gráficos no README)

**Exercícios**
1. Benchmarks na CI para detectar regressão de performance
2. Rodar o mesmo benchmark 20 vezes e usar a variação para escolher o limite do alerta
3. Introduzir uma lentidão proposital em um pull request e confirmar que a CI acusa

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-ci-regressao` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** CI que roda benchmarks e falha quando o desempenho piora acima de um limite
  - **Tópicos (topics):** `ci-cd`, `benchmark`, `performance`
  - **Entregas:** benchmarks com `pytest-benchmark`; comparação com a execução anterior; gráfico no README
  - **Pronto quando:** Uma regressão proposital derruba a CI.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-85` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `benchmarks/`: script que falha se houver regressão
  - `.github/workflows/bench.yml`
  - `docs/performance.md`
- **O README deve destacar:**
  - Gráfico de desempenho entre versões
- **Commits sugeridos:** `ci: executa benchmarks`, `ci: falha em regressão`, `docs: gráfico de desempenho`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Um PR que piora o desempenho é bloqueado.

#### Semana 86: Documentação

**Em palavras simples:** Documentação é a diferença entre um projeto que só você usa e um que outras pessoas adotam. O site deste plano já é um exemplo de MkDocs para consultar.

**Pacote de estudante:** se quiser um endereço próprio para a documentação, use o domínio gratuito de 1 ano (seção 1.3). Depois ele é pago.

**Tópicos de estudo**
- MkDocs Material e o seu sucessor, o Zensical (confira qual está em uso quando chegar aqui: o suporte ao Material vai até 05/05/2027)
- Os quatro tipos de documentação (Diátaxis): tutorial, guia prático, referência e explicação

**Exercícios**
1. Guia de início rápido, tutoriais, galeria de workflows de exemplo
2. Classificar cada página nos quatro tipos e criar a que estiver faltando
3. Fazer a CI falhar quando houver link quebrado (`mkdocs build --strict`)

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-mkdocs` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Site de documentação com MkDocs Material, tutorial e publicação no GitHub Pages
  - **Tópicos (topics):** `mkdocs`, `docs`, `github-pages`
  - **Entregas:** 5 páginas (início rápido, guias, referência); publicação automática; busca funcionando
  - **Pronto quando:** O site está no ar e atualiza a cada push.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-86` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `docs/mkdocs.yml`
  - `docs/index.md`
  - `docs/tutoriais/*.md`
  - `docs/workflows-exemplo/`: arquivos .qflow prontos
  - `.github/workflows/docs.yml`: publica no GitHub Pages
- **O README deve destacar:**
  - Link do site de documentação
- **Commits sugeridos:** `docs: configura MkDocs Material`, `docs: quickstart e tutoriais`, `docs: galeria de workflows`, `ci: publica a documentação`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Site publicado e o quickstart funciona.

#### Semana 87: Segurança

**Em palavras simples:** Segurança começa com uma pergunta simples: o que alguém mal-intencionado tentaria aqui, e o que eu perderia?

**Tópicos de estudo**
- Segurança de dependências
- Modelo de ameaças simples
- Armazenamento seguro de senhas de conexão (cofre do sistema operacional)
- Isolamento de código Python customizado

**Exercícios**
1. Correções e documentação de segurança
2. Escrever um modelo de ameaças de uma página, com 5 riscos e a defesa de cada um
3. Procurar segredos no histórico do Git com o gitleaks e documentar o resultado

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-seguranca-ci` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Checklist de segurança automatizado: detecção de segredos, auditoria de dependências e varredura de imagem
  - **Tópicos (topics):** `security`, `gitleaks`, `trivy`
  - **Entregas:** workflow com gitleaks, pip-audit e Trivy; relatório; documento explicando cada alerta
  - **Pronto quando:** A CI bloqueia um segredo falso colocado de propósito.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-87` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `SECURITY.md`: como reportar vulnerabilidades
  - `docs/ameacas.md`: modelo de ameaças
  - `.github/dependabot.yml`
  - `engine/src/atalaia/secrets.py`: cofre do sistema
- **O README deve destacar:**
  - Seção 'Segurança'
- **Commits sugeridos:** `docs: política de segurança`, `chore: ativa Dependabot`, `feat: guarda senhas no cofre do sistema`, `docs: modelo de ameaças`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Nenhuma senha em texto puro nos arquivos de projeto.

#### Semana 88: Comunidade

**Em palavras simples:** Comunidade não aparece sozinha. Um projeto acolhedor explica como ajudar, responde rápido e agradece.

**Tópicos de estudo**
- Boas práticas de projetos open source (governança, rótulos, triagem de issues)
- Como escrever boas `good first issue`
- Código de conduta e política de contribuição

**Exercícios**
1. CONTRIBUTING, templates de issue e PR, rótulos, `good first issue`, roadmap público, código de conduta
2. Seguir o próprio CONTRIBUTING em uma pasta nova, do zero, e corrigir cada passo que falhar
3. Escrever 5 `good first issue` com contexto, arquivos envolvidos e critério de pronto

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-oss-template` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Modelo de repositório open source com templates de issue e PR, CONTRIBUTING e código de conduta
  - **Tópicos (topics):** `open-source`, `template`, `community`
  - **Entregas:** templates de issue (erro e funcionalidade); template de PR; CONTRIBUTING; rótulos padrão
  - **Pronto quando:** O repositório é marcado como template no GitHub e você o usa em outro projeto.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-88` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `.github/ISSUE_TEMPLATE/`: bug.yml e feature.yml
  - `.github/pull_request_template.md`
  - `GOVERNANCE.md`
  - `ROADMAP.md`
- **O README deve destacar:**
  - Seção 'Como contribuir' atualizada
- **Commits sugeridos:** `docs: templates de issue e PR`, `docs: governança e roadmap`, `chore: rótulos e good first issue`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Pelo menos 10 `good first issue` abertas, com instruções.

#### Semana 89: Acessibilidade e idiomas

**Em palavras simples:** Acessibilidade é garantir que todo mundo consiga usar, inclusive quem não usa mouse ou não enxerga a tela. Internacionalizar é separar os textos do código para traduzi-los.

**Tópicos de estudo**
- Acessibilidade e internacionalização (pt-BR e inglês)

**Exercícios**
1. Navegação por teclado, contraste, traduções
2. Usar o aplicativo por 10 minutos com um leitor de tela (NVDA ou VoiceOver) e anotar os problemas
3. Conferir datas e números em pt-BR e em inglês e fazer a CI acusar textos sem tradução

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-i18n-react` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Internacionalização pt-BR e inglês em React, com verificação de acessibilidade automatizada
  - **Tópicos (topics):** `i18n`, `react`, `accessibility`
  - **Entregas:** troca de idioma; arquivos de tradução; teste com axe; checklist de navegação por teclado
  - **Pronto quando:** Nenhum erro crítico no axe e todas as telas funcionam só com teclado.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-89` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `app/ui/src/i18n/pt-BR.json e en.json`
  - `docs/acessibilidade.md`
- **O README deve destacar:**
  - Idiomas suportados
- **Commits sugeridos:** `feat(i18n): extrai textos`, `feat(i18n): adiciona inglês`, `fix(a11y): navegação por teclado e contraste`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** O app inteiro existe em pt-BR e en e é navegável por teclado.

#### Semana 90: Lançamento v0.5.5 (checkpoint)

**Em palavras simples:** Lançar é contar a história: que problema o projeto resolve, para quem, e como experimentar em 5 minutos.

**Tópicos de estudo**
- Como escrever um post técnico
- Como preparar uma demo curta (GIF/vídeo)
- Onde divulgar projetos de dados e open source

**Exercícios**
1. Divulgação (post técnico, vídeo curto, comunidades de dados, LinkedIn)
2. Escrever a descrição do projeto em 1 frase, em 1 parágrafo e em 1 página
3. Fazer uma retrospectiva da Fase 1: o que manter, o que mudar e o que cortar na Fase 2

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-launch-kit` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Kit de lançamento reutilizável: checklist, roteiro de GIF de demonstração, modelo de post e de anúncio
  - **Tópicos (topics):** `launch`, `docs`, `open-source`
  - **Entregas:** checklist de lançamento; modelo de post (pt-BR e inglês); roteiro da demo; lista de lugares para divulgar
  - **Pronto quando:** Você usa o kit para lançar a v0.5.5.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-90` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `CHANGELOG.md`
  - `docs/blog/lancamento.md`: post técnico
  - `docs/img/demo.gif`
- **O README deve destacar:**
  - GIF de demonstração no topo do README
- **Commits sugeridos:** `docs: post de lançamento`, `docs: demo em GIF`, `chore: prepara v0.5.5`
- **Tag/Release:** `v0.5.5` ao concluir
- **Pronto quando:** Release pública e post publicado.

**Perguntas para se testar**
- O que precisa estar escrito para uma pessoa nova contribuir sem falar com você?
- Quais são os três maiores riscos de segurança do aplicativo hoje?
- O que você faria diferente na Fase 1?

**Checkpoint:** v0.5.5

**Post no blog:** "Lançando a versão desktop: o que aprendi" (seção 3.2).

---

### T13: Containers e Docker (semanas 91–94)

Você já viu o básico de Docker nas semanas 20 e 22. Aqui você aprofunda e entrega o **primeiro modo servidor**: a plataforma inteira subindo com um único comando.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to Docker](https://www.datacamp.com/courses/introduction-to-docker) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação oficial do Docker ("Get started" e "Build best practices")
- 📘 *Docker Deep Dive* (Nigel Poulton, livro pago)
- 🎓 Google Cloud Skills Boost e Microsoft Learn: trilhas de contêineres gratuitas com selos de conclusão ❓
- 📘 Documentação do Docker Compose, do Trivy e do GitHub Container Registry

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 91–92 | Docker na prática | `docker-lab` |
| 93–94 | Imagem do Atalaia e servidor com Compose | `atalaia` |

#### Semanas 91–92: Docker na prática

**Em palavras simples:** Um contêiner é uma marmita: leva o programa e tudo de que ele precisa, e funciona igual em qualquer máquina. A imagem é a receita congelada da marmita.

**Tópicos de estudo**
- Camadas e cache de build
- Dockerfile multi-stage, imagens enxutas e usuário não-root
- `.dockerignore`, redes, volumes e healthchecks
- Docker Compose (serviços, dependências, perfis, `.env`)
- Registries: GitHub Container Registry e Docker Hub
- Linux para contêineres: usuários, permissões (`chmod`), processos, sinais e variáveis de ambiente
- Script de shell que para no primeiro erro (`set -euo pipefail`)

**Exercícios**
1. Dockerfile multi-stage do motor (uv + Python 3.12), medindo o tamanho final da imagem
2. Compose com uma API de exemplo, PostgreSQL, volume persistente e healthcheck
3. Publicar a imagem no GitHub Container Registry via GitHub Actions
4. Escanear a imagem com Trivy e corrigir os alertas críticos

**Projeto no Git**
- **Repositório:** `docker-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de Docker e Compose: imagens enxutas, multi-stage, healthchecks e publicação no GHCR
- **Tópicos (topics):** `docker`, `docker-compose`, `containers`, `learning`
- **Arquivos principais:**
  - `Dockerfile`: multi-stage com usuário não-root
  - `compose.yaml`: API + PostgreSQL com volume e healthcheck
  - `.github/workflows/docker.yml`: build e publicação no GHCR
  - `docs/tamanho-das-imagens.md`: comparação entre imagens `slim` e completas
- **O README deve destacar:**
  - Como subir (`docker compose up -d`)
  - Tamanho da imagem antes e depois da otimização
  - Como o cache de camadas foi aproveitado
- **Commits sugeridos:** `feat: Dockerfile multi-stage`, `feat: compose com PostgreSQL e healthcheck`, `ci: publica imagem no GHCR`, `docs: compara tamanhos de imagem`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** `docker compose up` sobe tudo do zero e a imagem não tem falhas críticas no Trivy.

#### Semanas 93–94: Imagem do Atalaia e servidor com Compose

**Em palavras simples:** Um único comando passa a ligar todas as peças juntas: a tela, a API, os trabalhadores e o banco.

**Pacote de estudante:** o crédito mensal da Heroku pode pagar uma demonstração do servidor no ar, mas pede cartão e cobra o que passar do limite (seção 1.3).

**Tópicos de estudo**
- Separar processos (UI, API, workers) e configuração por variáveis de ambiente (12-factor)
- Migrações de banco na inicialização
- Proxy reverso (Caddy ou Nginx) e HTTPS local
- Perfis do Compose (dev e produção) e `docker compose watch`

**Exercícios**
1. Imagem do motor, usada pela API e pelos workers com comandos diferentes
2. Imagem da UI servida por Nginx ou Caddy
3. `deploy/docker/compose.yaml` com UI, API, worker, PostgreSQL e SeaweedFS opcional
4. Tutorial "do zero ao primeiro teste em 5 minutos", testado em máquina limpa

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-compose-fullstack` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Compose com interface estática, API e PostgreSQL, com healthchecks, volumes e backup
  - **Tópicos (topics):** `docker`, `docker-compose`, `postgresql`
  - **Entregas:** `compose.yaml` com 3 serviços; healthchecks; script de backup e restauração; README com diagrama
  - **Pronto quando:** `docker compose up` sobe tudo e o backup é restaurado com sucesso.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `deploy/docker/compose.yaml`: servidor completo
  - `deploy/docker/Dockerfile.engine`: imagem do motor
  - `deploy/docker/Dockerfile.ui`: imagem da interface
  - `deploy/docker/.env.example`: variáveis de ambiente documentadas
  - `docs/install/docker.md`: guia de instalação
- **O README deve destacar:**
  - Comando único para subir o servidor
  - Variáveis de ambiente
  - Como fazer backup e restaurar o volume
- **Commits sugeridos:** `feat(deploy): imagens do motor e da UI`, `feat(deploy): compose completo com PostgreSQL`, `docs: guia de instalação com Docker`
- **Tag/Release:** `v0.6.0` (primeiro modo servidor)
- **Pronto quando:** Uma pessoa nova sobe o servidor com um comando e roda o primeiro workflow pelo navegador.

**Perguntas para se testar**
- Qual é a diferença entre imagem, contêiner e volume?
- Por que não rodar o contêiner como root?
- O que o *healthcheck* evita?

**Checkpoint:** Servidor completo com Docker Compose (**v0.6.0**).

**Post no blog:** "Docker Compose para uma plataforma de dados" (seção 3.2).

---

### T14: Metadados em PostgreSQL, autenticação e multiusuário (semanas 95–100)

O desktop usa SQLite; o servidor precisa de PostgreSQL, usuários, permissões e segredos bem guardados.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Database Design](https://www.datacamp.com/courses/database-design) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão ⭐
- 📘 Documentação do PostgreSQL, SQLAlchemy 2.0 e Alembic
- 📘 oauth.net e documentação do OpenID Connect e do Keycloak
- 📘 OWASP ASVS e OWASP API Security Top 10
- 📘 PortSwigger Web Security Academy (labs gratuitos, sem certificado formal) ❓

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 95–96 | PostgreSQL, SQLAlchemy 2 e Alembic | `atalaia` |
| 97–98 | Autenticação e autorização | `auth-oidc-lab` |
| 99–100 | Segredos, conexões e permissões | `atalaia` |

#### Semanas 95–96: PostgreSQL, SQLAlchemy 2 e Alembic

**Em palavras simples:** O SQLite é ótimo para uma pessoa. Quando uma equipe inteira usa ao mesmo tempo, entra o PostgreSQL. Migrações são o histórico das mudanças na estrutura do banco.

**Tópicos de estudo**
- Modelagem relacional dos metadados (conexões, datasets, testes, execuções, resultados)
- SQLAlchemy 2.0 (Core e ORM, sessões, transações)
- Migrações com Alembic
- Índices, `EXPLAIN`, JSONB para configurações
- Abstração para SQLite no desktop e PostgreSQL no servidor; testes com Testcontainers

**Exercícios**
1. Desenhar o diagrama das entidades principais
2. Repositórios com SQLAlchemy funcionando em SQLite e em PostgreSQL
3. Migrações versionadas e reversíveis
4. Testes de integração com PostgreSQL em contêiner na CI

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-sqlalchemy-alembic` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Modelos SQLAlchemy 2 e migrações Alembic funcionando em SQLite e PostgreSQL
  - **Tópicos (topics):** `sqlalchemy`, `alembic`, `postgresql`
  - **Entregas:** 3 modelos; migração para cima e para baixo; testes nos dois bancos
  - **Pronto quando:** O mesmo código passa nos testes nos dois bancos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/db/models.py`: modelos
  - `engine/migrations/`: migrações Alembic
  - `engine/tests/integration/`: testes com Testcontainers
  - `docs/adr/0007-metadados-postgres.md`: decisão
- **O README deve destacar:**
  - Como rodar as migrações
  - Diagrama das entidades
  - Como rodar os testes de integração
- **Commits sugeridos:** `feat(db): modelos e repositórios`, `feat(db): migrações Alembic`, `test: integração com PostgreSQL`, `docs: ADR 0007`
- **Tag/Release:** sem tag
- **Pronto quando:** O mesmo código funciona em SQLite e PostgreSQL e as migrações sobem e descem sem erro.

#### Semanas 97–98: Autenticação e autorização

**Em palavras simples:** Autenticação responde "quem é você?". Autorização responde "o que você pode fazer?". São perguntas diferentes e as duas precisam de resposta.

**Tópicos de estudo**
- Sessões vs tokens (JWT); OAuth 2.0 e OpenID Connect; Authorization Code com PKCE
- Provedores (Keycloak, Authentik, Google, Azure AD)
- RBAC (admin, engenheiro de dados, analista, leitor), tokens de API de serviço
- Auditoria; OWASP Top 10 e ASVS

**Exercícios**
1. Subir o Keycloak no Compose e autenticar via OIDC
2. RBAC na API FastAPI usando dependências
3. Tokens de API de serviço (para o Airflow) com escopo e expiração
4. Log de auditoria: quem fez o quê e quando

**Projeto no Git**
- **Repositório:** `auth-oidc-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de autenticação com FastAPI, Keycloak (OIDC), RBAC e tokens de API
- **Tópicos (topics):** `fastapi`, `oidc`, `keycloak`, `security`
- **Arquivos principais:**
  - `compose.yaml`: Keycloak + API + PostgreSQL
  - `src/app/auth.py`: validação de tokens e RBAC
  - `src/app/audit.py`: log de auditoria
  - `docs/fluxo-oidc.md`: diagrama do fluxo
- **O README deve destacar:**
  - Diagrama do fluxo de login
  - Papéis e permissões (tabela)
  - Como criar um token de API
- **Commits sugeridos:** `feat: login OIDC com Keycloak`, `feat: RBAC por papel`, `feat: tokens de API com escopo`, `feat: log de auditoria`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Usuários com papéis diferentes veem e fazem coisas diferentes, e tudo fica registrado.

#### Semanas 99–100: Segredos, conexões e permissões

**Em palavras simples:** As senhas dos bancos das pessoas vão morar no Atalaia. Esta etapa trata de guardá-las cifradas e de nunca deixá-las aparecer em um log.

**Pacote de estudante:** o Doppler é uma opção para guardar segredos (seção 1.3).

**Tópicos de estudo**
- Criptografia de credenciais em repouso (chave mestra, rotação)
- Cofres: HashiCorp Vault, Kubernetes Secrets, gerenciadores de segredos de nuvem
- Mascaramento de segredos em logs
- Permissões por conexão e por domínio; rate limit, CORS e CSRF

**Exercícios**
1. Cofre de credenciais com criptografia e rotação de chave
2. Interface `SecretsProvider` (variáveis de ambiente, arquivo, Vault, Kubernetes)
3. Permissões por conexão e por domínio
4. Revisão com o checklist do OWASP ASVS (nível 1)

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-segredos` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Interface de provedores de segredos (variável de ambiente, arquivo e Vault em modo desenvolvimento) com criptografia
  - **Tópicos (topics):** `security`, `secrets`, `python`
  - **Entregas:** interface `SecretsProvider`; 3 implementações; criptografia em repouso; teste de que o segredo não aparece em logs
  - **Pronto quando:** Nenhum segredo aparece em log, banco ou resposta da API.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/security/secrets.py`: provedores de segredos
  - `engine/src/atalaia/security/crypto.py`: criptografia
  - `docs/security/threat-model.md`: modelo de ameaças simples
  - `docs/security/asvs-checklist.md`: checklist ASVS nível 1
- **O README deve destacar:**
  - Como configurar cada provedor de segredos
  - Modelo de ameaças resumido
- **Commits sugeridos:** `feat(security): provedores de segredos`, `feat(security): criptografia de credenciais`, `docs: modelo de ameaças e checklist ASVS`
- **Tag/Release:** sem tag
- **Pronto quando:** Nenhuma credencial aparece em logs, banco ou respostas da API em texto puro.

**Perguntas para se testar**
- Qual é a diferença entre autenticação e autorização?
- Como você troca a chave que cifra as senhas sem perder os dados?
- Por que toda migração deveria ter caminho de volta?

**Checkpoint:** Servidor multiusuário com PostgreSQL, SSO e segredos seguros.

**Post no blog:** "Autenticação, papéis e segredos em uma plataforma de dados" (seção 3.2).

---

### T15: Airflow e orquestração (semanas 101–106)

Estude e teste só com **dados e DAGs próprios**, nunca com código de uma empresa.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to Apache Airflow in Python](https://www.datacamp.com/courses/introduction-to-apache-airflow-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Building Data Pipelines with Airflow](https://www.datacamp.com/courses/building-data-pipelines-with-airflow) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 💳 Certificações Astronomer (Airflow 3 Fundamentals e DAG Authoring): exame de US$ 150, com selo digital
- 📘 Documentação do Apache Airflow e do OpenLineage
- 📘 Documentação de providers de terceiros (padrão `airflow-provider-<nome>`)

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 101–102 | Airflow na prática | `airflow-lab` |
| 103–104 | Provider Airflow do Atalaia | `airflow-provider-atalaia` |
| 105–106 | Agendamento, filas e OpenLineage | `atalaia` |

#### Semanas 101–102: Airflow na prática

**Em palavras simples:** O Airflow é um maestro: não toca os instrumentos, mas diz quem entra, em que ordem e o que fazer se alguém errar.

**Tópicos de estudo**
- Arquitetura (scheduler, API server, workers, banco de metadados, triggerer)
- DAGs, tasks, operators, hooks, sensors, XCom, TaskFlow API
- Agendamento, `catchup`, retentativas
- Executores (Local, Celery, Kubernetes) e `KubernetesPodOperator`
- Testes de DAGs com pytest

**Exercícios**
1. Subir o Airflow local com o Docker Compose da documentação oficial
2. DAG que roda `dbt build` em contêiner
3. DAG com sensor, retentativas e alertas
4. Testes de DAG com pytest (importação e estrutura)

**Projeto no Git**
- **Repositório:** `airflow-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de Apache Airflow: DAGs, sensors, executores e testes
- **Tópicos (topics):** `airflow`, `data-engineering`, `docker`, `learning`
- **Arquivos principais:**
  - `compose.yaml`: Airflow local
  - `dags/`: DAGs de estudo
  - `tests/test_dags.py`: testes de importação e estrutura
  - `docs/arquitetura.md`: diagrama dos componentes
- **O README deve destacar:**
  - Como subir o ambiente
  - Descrição de cada DAG
  - Como rodar os testes
- **Commits sugeridos:** `feat: ambiente Airflow com Compose`, `feat: DAG com dbt build`, `test: valida importação das DAGs`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** As DAGs aparecem, rodam e os testes passam.

#### Semanas 103–104: Provider Airflow do Atalaia

**Em palavras simples:** Um provider é o pacote que ensina o Airflow a falar com o Atalaia, para quem já usa o Airflow não precisar mudar nada.

**Tópicos de estudo**
- Anatomia de um provider (hooks, operators, sensors, conexões, `provider.yaml`)
- Empacotamento, versionamento e publicação
- Testes de unidade e de integração
- Operators adiáveis (*deferrable*, noções)

**Exercícios**
1. `AtalaiaHook` (conexão do Airflow para a API)
2. `AtalaiaRunWorkflowOperator` e `AtalaiaRunChecksOperator` (falham a task conforme a severidade)
3. `AtalaiaRunSensor` (espera o resultado)
4. DAG de exemplo e README com instruções

**Projeto no Git**
- **Repositório:** `airflow-provider-atalaia` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Provider do Apache Airflow para executar workflows e testes de qualidade do Atalaia
- **Tópicos (topics):** `airflow`, `airflow-provider`, `data-quality`
- **Arquivos principais:**
  - `src/atalaia_provider/hooks/atalaia.py`: hook
  - `src/atalaia_provider/operators/`: operators
  - `src/atalaia_provider/sensors/`: sensors
  - `example_dags/`: DAGs de exemplo
  - `tests/`: testes
- **O README deve destacar:**
  - Instalação (`pip install`)
  - Exemplo de DAG completo
  - Tabela de operators e parâmetros
- **Commits sugeridos:** `feat: hook de conexão`, `feat: operators de workflow e de testes`, `feat: sensor de execução`, `docs: exemplos e README`
- **Tag/Release:** `v0.1.0` (publique também no TestPyPI)
- **Pronto quando:** Uma DAG de exemplo executa um workflow do Atalaia e falha quando um teste crítico falha.

#### Semanas 105–106: Agendamento, filas e OpenLineage

**Em palavras simples:** Quando chegam muitos pedidos de uma vez, a fila organiza e os trabalhadores atendem no ritmo deles. Idempotência garante que repetir um pedido não cause estrago.

**Tópicos de estudo**
- Agendador interno (APScheduler) vs delegar ao Airflow
- Fila de tarefas (avaliar Dramatiq, arq, Celery ou fila em PostgreSQL)
- Idempotência, retentativas e cancelamento
- Eventos OpenLineage (run, job, dataset, facets)
- Notificações (webhook, Slack, e-mail)

**Exercícios**
1. Agendar workflows por cron na própria plataforma
2. Fila com workers separados e limite de concorrência
3. Emitir eventos OpenLineage em cada execução
4. Notificações configuráveis por teste e severidade

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-agendador` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Agendador com APScheduler e fila em PostgreSQL, com retentativas e cancelamento
  - **Tópicos (topics):** `scheduler`, `postgresql`, `python`
  - **Entregas:** agendamento por cron; fila persistente; retentativas com espera crescente; testes
  - **Pronto quando:** Uma tarefa que falha é tentada de novo e depois fica marcada como falha.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/scheduler/`: agendador e fila
  - `engine/src/atalaia/lineage/openlineage.py`: emissão de eventos
  - `engine/src/atalaia/notify/`: notificações
  - `docs/adr/0008-fila-e-agendamento.md`: decisão
- **O README deve destacar:**
  - Como agendar execuções
  - Como receber eventos OpenLineage
  - Canais de notificação suportados
- **Commits sugeridos:** `feat(scheduler): agendamento por cron`, `feat(queue): workers e concorrência`, `feat(lineage): eventos OpenLineage`, `feat(notify): webhook, Slack e e-mail`
- **Tag/Release:** `v0.7.0` (multiusuário + Airflow)
- **Pronto quando:** Execuções agendadas pelo Atalaia e pelo Airflow aparecem no mesmo histórico, com eventos OpenLineage.

**Perguntas para se testar**
- O que o Airflow faz e o que ele não deveria fazer?
- O que é idempotência e por que as retentativas dependem dela?
- Quando usar um sensor?

**Checkpoint:** Plataforma multiusuário integrada ao Airflow (**v0.7.0**).

**Post no blog:** "Um provider de Airflow para qualidade de dados" (seção 3.2).

---

### T16: Kubernetes e Helm (semanas 107–112)

Estude com um cluster local (kind) próprio. **Não use um cluster de trabalho** para experimentos.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to Kubernetes](https://www.datacamp.com/courses/introduction-to-kubernetes) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação oficial do Kubernetes (tutoriais) e do kind
- 💳 CKA e CKAD (Linux Foundation): exames pagos, opcionais
- 📘 Documentação do Helm e do `helm-unittest`

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 107–108 | Kubernetes: fundamentos com kind | `k8s-kind-lab` |
| 109–110 | Helm chart do Atalaia | `atalaia` |
| 111–112 | Jobs, CronJobs e execução no cluster | `atalaia` |

#### Semanas 107–108: Kubernetes: fundamentos com kind

**Em palavras simples:** O Kubernetes cuida de muitos contêineres ao mesmo tempo: liga, desliga, substitui os que caem. Você diz como quer que fique e ele trabalha para manter assim.

**Tópicos de estudo**
- Arquitetura (control plane, nós, kubelet)
- Pods, Deployments, Services, Ingress
- ConfigMaps, Secrets, volumes e PVCs
- Probes, requests e limits, namespaces, `kubectl`

**Exercícios**
1. Criar um cluster local com kind
2. Deploy de API + PostgreSQL com manifests YAML
3. Expor a API por Ingress (NGINX ou Traefik)
4. Provocar falhas (matar pods, estourar memória) e observar o comportamento

**Projeto no Git**
- **Repositório:** `k8s-kind-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de Kubernetes com kind: Deployments, Services, Ingress, probes e falhas controladas
- **Tópicos (topics):** `kubernetes`, `kind`, `devops`, `learning`
- **Arquivos principais:**
  - `kind-config.yaml`: cluster local
  - `manifests/`: Deployments, Services, Ingress
  - `docs/experimentos-de-falha.md`: o que aconteceu em cada falha
  - `Makefile`: atalhos (cluster up/down, apply)
- **O README deve destacar:**
  - Passo a passo para subir o cluster
  - Diagrama da aplicação no cluster
  - Resultados dos experimentos de falha
- **Commits sugeridos:** `feat: cluster kind e manifests básicos`, `feat: ingress e probes`, `docs: experimentos de falha`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A aplicação sobrevive à morte de um pod e responde pelo Ingress.

#### Semanas 109–110: Helm chart do Atalaia

**Em palavras simples:** O Helm é o instalador do Kubernetes. O chart junta todos os arquivos e deixa a pessoa mudar só o que interessa.

**Tópicos de estudo**
- Charts, `values.yaml`, templates, helpers e hooks
- Boas práticas: labels padrão, `values.schema.json`
- Subcharts (PostgreSQL embutido ou externo)
- Ingress, HPA, PodDisruptionBudget, NetworkPolicy
- `helm lint`, `helm template`, publicação do chart (OCI no GHCR)

**Exercícios**
1. Chart `atalaia` com UI, API, workers e migrações como Job
2. `values.yaml` documentado e `values.schema.json`
3. Opção de PostgreSQL externo ou embutido
4. Testes do chart (`helm unittest`) e CI com kind

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-helm-chart` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Chart Helm de uma API simples com `values.schema.json` e testes
  - **Tópicos (topics):** `helm`, `kubernetes`, `devops`
  - **Entregas:** chart com Deployment, Service e Ingress; schema de valores; testes com `helm-unittest`; instalação em kind
  - **Pronto quando:** `helm install` em um cluster kind novo funciona.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `deploy/helm/atalaia/Chart.yaml`: metadados do chart
  - `deploy/helm/atalaia/values.yaml`: valores documentados
  - `deploy/helm/atalaia/templates/`: templates
  - `.github/workflows/helm.yml`: lint, testes e publicação do chart
  - `docs/install/kubernetes.md`: guia de instalação
- **O README deve destacar:**
  - `helm install` em 3 comandos
  - Tabela de valores principais
  - Como usar PostgreSQL externo
- **Commits sugeridos:** `feat(helm): chart base`, `feat(helm): values e schema`, `test(helm): testes unitários do chart`, `ci: publica o chart`
- **Tag/Release:** `chart-v0.1.0` (versão do chart)
- **Pronto quando:** `helm install` em um cluster kind novo deixa a plataforma funcionando.

#### Semanas 111–112: Jobs, CronJobs e execução no cluster

**Em palavras simples:** Um Job é uma tarefa com começo e fim; um CronJob é a mesma tarefa com hora marcada. É o encaixe perfeito para rodar testes de qualidade.

**Tópicos de estudo**
- Job e CronJob
- Um pod por execução vs workers permanentes
- Recursos por execução, ServiceAccount e RBAC do Kubernetes
- `KubernetesPodOperator` com a imagem do Atalaia
- Logs e eventos básicos

**Exercícios**
1. Modo de execução `kubernetes` que cria um Job por execução
2. ServiceAccount com permissões mínimas
3. DAG do Airflow que roda `atalaia run` via KubernetesPodOperator
4. Guia `docs/install/kubernetes.md` testado em kind do zero

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-k8s-jobs` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Cria e acompanha Jobs do Kubernetes a partir de Python
  - **Tópicos (topics):** `kubernetes`, `python`, `jobs`
  - **Entregas:** script que cria um Job; leitura de logs e status; limpeza automática; ServiceAccount mínima
  - **Pronto quando:** O Job roda, termina e é removido sem deixar recursos.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/runners/kubernetes.py`: execução por Job
  - `deploy/airflow/example_dag_k8s.py`: DAG de exemplo
  - `docs/install/kubernetes.md`: guia atualizado
- **O README deve destacar:**
  - Modos de execução (processo, worker, Kubernetes)
  - Permissões necessárias no cluster
- **Commits sugeridos:** `feat(runner): execução por Job no Kubernetes`, `docs: exemplo com KubernetesPodOperator`
- **Tag/Release:** sem tag
- **Pronto quando:** Uma execução disparada pela UI roda em um pod próprio e libera os recursos ao terminar.

**Perguntas para se testar**
- O que acontece quando um pod morre?
- Qual é a diferença entre *requests* e *limits*?
- Quando usar um Job no lugar de um Deployment?

**Checkpoint:** Plataforma instalável por Helm e executável em Kubernetes.

**Post no blog:** "Helm e Kubernetes: instalando a plataforma em um cluster" (seção 3.2).

---

### T17: dbt e integração com o Atalaia (semanas 113–118)

O cenário desta trilha é comum em equipes de dados: dbt orquestrado pelo Airflow, em Kubernetes. Construa os exemplos com **dados sintéticos e código próprio**. Nada de uma empresa vai para repositórios públicos.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to dbt](https://www.datacamp.com/courses/introduction-to-dbt) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Intermediate dbt](https://www.datacamp.com/courses/intermediate-dbt) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎓 dbt Learn (cursos gratuitos da dbt Labs: Fundamentals, Macros e Packages com Jinja, Materializações avançadas, Refatoração de SQL); o Fundamentals dá um selo (*badge*)
- 📘 Documentação do dbt (testes, artefatos, `dbt docs generate`)
- 📘 [Documentação do OpenMetadata sobre dbt](https://docs.open-metadata.org/v2.1.x/connectors/database/dbt) (como referência de modelo de ingestão)

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 113–114 | dbt Core na prática | `dbt-lab` |
| 115–116 | Ingestão de artefatos dbt | `atalaia` |
| 117–118 | dbt + Airflow + Kubernetes + Atalaia | `atalaia` |

#### Semanas 113–114: dbt Core na prática

**Em palavras simples:** O dbt organiza transformações em SQL como um projeto de software: com dependências, testes e documentação.

**Tópicos de estudo**
- Projeto dbt (models, sources, seeds, snapshots), materializações
- `ref()` e `source()`, testes genéricos e singulares
- Macros e Jinja, packages
- `dbt docs generate` e os artefatos de `target/`
- Adapters (dbt-duckdb e dbt-postgres)

**Exercícios**
1. Projeto dbt de exemplo com DuckDB sobre o dataset de pedidos
2. 10 testes (genéricos e singulares) e 1 macro própria
3. Rodar `dbt build` e `dbt docs generate` e inspecionar os 3 JSONs
4. Parser simples do `manifest.json` (nós, dependências, testes)

**Projeto no Git**
- **Repositório:** `dbt-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de dbt com DuckDB: models, testes, macros e leitura dos artefatos
- **Tópicos (topics):** `dbt`, `duckdb`, `analytics-engineering`, `learning`
- **Arquivos principais:**
  - `dbt_project.yml`: projeto
  - `models/`: modelos
  - `tests/ e macros/`: testes singulares e macros
  - `scripts/ler_manifest.py`: parser do manifest.json
  - `docs/artefatos.md`: explicação dos campos dos 3 JSONs
- **O README deve destacar:**
  - Como rodar (`dbt build`)
  - Explicação dos artefatos
  - Diagrama de linhagem dos modelos
- **Commits sugeridos:** `feat: projeto dbt com DuckDB`, `feat: testes e macro`, `feat: parser do manifest`, `docs: explica os artefatos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** `dbt build` passa e o parser lista modelos, dependências e testes corretamente.

#### Semanas 115–116: Ingestão de artefatos dbt

**Em palavras simples:** Cada vez que roda, o dbt deixa arquivos contando o que fez. O Atalaia lê esses arquivos e aproveita tudo, sem precisar repetir o trabalho.

**Tópicos de estudo**
- Estrutura de `manifest.json`, `catalog.json` e `run_results.json` (nós, fontes, `depends_on`, `compiled_code`, testes)
- Linhagem a partir do manifest e coluna a coluna com SQLGlot
- Descrições, tags, donos e exposures
- Resultados de testes; fontes de artefatos (local, S3/GCS/Azure, HTTP) e dbt Cloud (opcional)
- Compatibilidade entre versões do dbt

**Exercícios**
1. Módulo `atalaia.ingest.dbt` que lê os artefatos e alimenta o catálogo e a linhagem
2. Importar testes e resultados do dbt como execuções no histórico
3. Detectar mudanças entre execuções (modelos novos, removidos, testes quebrando)
4. Testes com artefatos de versões diferentes do dbt

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-dbt-artifacts-parser` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Parser tipado dos artefatos do dbt (manifest, catalog e run_results) com testes por versão
  - **Tópicos (topics):** `dbt`, `pydantic`, `parser`
  - **Entregas:** modelos Pydantic; fixtures de 2 versões do dbt; função que lista modelos, dependências e testes
  - **Pronto quando:** O parser funciona nas 2 versões e falha com mensagem clara em arquivo inválido.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/ingest/dbt/`: leitor de artefatos
  - `engine/tests/fixtures/dbt/`: artefatos de exemplo por versão
  - `docs/guides/dbt.md`: guia de uso
  - `docs/adr/0009-ingestao-dbt.md`: decisão
- **O README deve destacar:**
  - Como configurar a fonte dos artefatos
  - O que é importado (linhagem, descrições, testes, resultados)
  - Versões do dbt testadas
- **Commits sugeridos:** `feat(ingest): leitor de manifest e catalog`, `feat(ingest): resultados de testes do run_results`, `feat(lineage): coluna a coluna com SQLGlot`, `docs: guia de integração com dbt`
- **Tag/Release:** sem tag
- **Pronto quando:** Os artefatos do `dbt-lab` aparecem no Atalaia com linhagem e resultados de testes.

#### Semanas 117–118: dbt + Airflow + Kubernetes + Atalaia

**Em palavras simples:** É o ensaio geral do cenário mais comum em equipes de dados: o Airflow chama, o dbt transforma, o Kubernetes hospeda e o Atalaia confere.

**Tópicos de estudo**
- Padrões de execução do dbt no Airflow (um pod por `dbt build`, seleções com `--select`)
- Publicar artefatos como etapa final da DAG
- Falhas parciais e estado
- Onde o Atalaia entra (pós-dbt): ingestão, testes extras e alertas
- Converter testes `not_null`, `unique`, `accepted_values` e `relationships` em checks do Atalaia; nó `dbt` no workflow visual

**Exercícios**
1. DAG de exemplo: `dbt build` → upload dos artefatos → `AtalaiaDbtIngestOperator` → `AtalaiaRunChecksOperator`
2. Importador de testes dbt para o YAML do Atalaia
3. Nó "Ler artefatos dbt" na UI (e opcionalmente "Executar dbt")
4. Tutorial completo reproduzindo o cenário dbt + Airflow + Kubernetes em kind, com dados sintéticos

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-dbt-airflow-k8s` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Exemplo reproduzível com dados sintéticos: DAG do Airflow executando dbt via KubernetesPodOperator em kind
  - **Tópicos (topics):** `dbt`, `airflow`, `kubernetes`
  - **Entregas:** projeto dbt sintético; DAG; manifests; passo a passo para reproduzir; diagrama do fluxo
  - **Pronto quando:** Alguém reproduz o exemplo em uma máquina limpa só com o README.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `examples/dbt-airflow-k8s/`: exemplo completo (DAG, manifests, projeto dbt sintético)
  - `engine/src/atalaia/checks/from_dbt.py`: conversor de testes dbt
  - `app/ui/src/nodes/dbt/`: nós de dbt na UI
  - `docs/guides/dbt-airflow-k8s.md`: tutorial
- **O README deve destacar:**
  - Diagrama do fluxo completo
  - Como reproduzir o exemplo em kind
  - Limites: o que o Atalaia lê e o que continua sendo do dbt
- **Commits sugeridos:** `feat(examples): dbt + Airflow + Kubernetes`, `feat(checks): converte testes dbt`, `feat(ui): nós de dbt`, `docs: tutorial do fluxo completo`
- **Tag/Release:** `v0.8.0` (Kubernetes/Helm + dbt)
- **Pronto quando:** Alguém reproduz o exemplo do zero em uma máquina limpa seguindo só o tutorial.

**Perguntas para se testar**
- O que cada um dos três artefatos do dbt conta?
- Por que o Atalaia lê os artefatos em vez de executar o dbt?
- O que acontece com os alertas quando só uma parte do dbt falha?

**Checkpoint:** Integração dbt + Airflow + Kubernetes funcionando (**v0.8.0**).

**Post no blog:** "dbt, Airflow, Kubernetes e qualidade de dados, com dados sintéticos" (seção 3.2).

---

### T18: Catálogo, linhagem e governança no produto (semanas 119–126)

Aqui o produto deixa de ser só "testes de qualidade" e passa a ser também catálogo e governança. Os módulos G1 a G10 (seção 3.1) já devem estar feitos.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Data Governance Concepts](https://www.datacamp.com/courses/data-governance-concepts) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação do OpenMetadata, do OpenLineage e do DataHub (como referências de modelo)
- 📘 *Data Governance: The Definitive Guide* (O'Reilly) e *Data Mesh* (Zhamak Dehghani)
- 📘 DAMA-DMBOK (livro pago) e 💳 CDMP (certificação da DAMA, exame pago) ❓
- 📘 Texto da LGPD (Lei 13.709/2018) e guias da ANPD (gratuitos)

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 119–120 | Modelo de metadados e API | `atalaia` |
| 121–122 | Busca, glossário, classificação e propriedade | `atalaia` |
| 123–124 | Linhagem e análise de impacto | `atalaia` |
| 125–126 | Governança e qualidade no produto | `atalaia` |

#### Semanas 119–120: Modelo de metadados e API

**Em palavras simples:** Metadado é o dado sobre o dado: o nome da tabela, quem cuida dela, quando mudou. O catálogo é a biblioteca que organiza tudo isso.

**Tópicos de estudo**
- Entidades (serviço, banco, esquema, tabela, coluna, pipeline, dashboard, tópico) e nomes qualificados (FQN)
- Versionamento de entidades e histórico de mudanças
- Relacionamentos (donos, domínios, tags)
- JSON Schema/Pydantic como fonte única; API REST (paginação, filtros, PATCH)
- Eventos de mudança

**Exercícios**
1. Esquemas Pydantic das entidades, geração de JSON Schema e do cliente TypeScript
2. CRUD com versionamento e `diff`
3. Ingerir metadados de um PostgreSQL (tabelas e colunas) para o catálogo
4. Telas de lista e de detalhe de tabelas

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-metadata-api` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** API de metadados com entidades versionadas (tabelas, colunas, donos) em FastAPI e Pydantic
  - **Tópicos (topics):** `fastapi`, `metadata`, `pydantic`
  - **Entregas:** CRUD de entidades; histórico de versões e diff; testes; diagrama das entidades
  - **Pronto quando:** Alterar uma entidade gera uma nova versão que pode ser comparada com a anterior.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/catalog/entities.py`: entidades
  - `engine/src/atalaia/catalog/api.py`: rotas
  - `app/ui/src/pages/catalog/`: telas do catálogo
  - `docs/adr/0010-modelo-de-metadados.md`: decisão
- **O README deve destacar:**
  - Diagrama das entidades
  - Exemplo de chamada da API
  - Captura de tela do catálogo
- **Commits sugeridos:** `feat(catalog): entidades e versionamento`, `feat(catalog): API REST`, `feat(ui): lista e detalhe de tabelas`
- **Tag/Release:** sem tag
- **Pronto quando:** Um PostgreSQL é ingerido e as tabelas aparecem no catálogo com histórico de mudanças.

#### Semanas 121–122: Busca, glossário, classificação e propriedade

**Em palavras simples:** Um catálogo só ajuda se as pessoas encontram o que procuram e entendem o significado. Daí a busca, o glossário e o nome de quem responde por cada tabela.

**Tópicos de estudo**
- Busca (PostgreSQL full-text e trigramas; OpenSearch opcional)
- Glossário de negócio e termos relacionados
- Tags e classificações (ex.: PII), donos, domínios, data products, camadas de confiança
- Permissões por domínio

**Exercícios**
1. Busca com ranking e filtros (tipo, dono, tag)
2. Glossário hierárquico com termos ligados a colunas
3. Classificação automática de PII por regras (CPF, e-mail, telefone) e por nome de coluna
4. Telas de catálogo, glossário e detalhe do ativo

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-search-glossario` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Busca full-text em PostgreSQL com glossário e classificação de dados pessoais por regras
  - **Tópicos (topics):** `postgresql`, `search`, `lgpd`
  - **Entregas:** busca com ranking e filtros; glossário hierárquico; classificadores de CPF, e-mail e telefone; avaliação dos classificadores
  - **Pronto quando:** Buscar "cpf" encontra colunas e termos do glossário, e a avaliação mostra acertos e erros.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/catalog/search.py`: busca
  - `engine/src/atalaia/governance/glossary.py`: glossário
  - `engine/src/atalaia/governance/classifiers.py`: classificadores de PII
  - `app/ui/src/pages/glossary/`: telas do glossário
- **O README deve destacar:**
  - Como funciona a busca
  - Regras de classificação de PII (e limites)
  - Captura de tela do glossário
- **Commits sugeridos:** `feat(search): busca full-text`, `feat(governance): glossário`, `feat(governance): classificação de PII`
- **Tag/Release:** sem tag
- **Pronto quando:** Buscar "cpf" encontra colunas, termos do glossário e tabelas relacionadas, com PII marcada.

#### Semanas 123–124: Linhagem e análise de impacto

**Em palavras simples:** É o mapa dos caminhos dos dados. Antes de mudar uma coluna, você vê tudo que depende dela.

**Tópicos de estudo**
- OpenLineage (eventos e facets)
- Linhagem de tabela e de coluna com SQLGlot
- Armazenar e consultar o grafo (CTE recursiva)
- Análise de impacto: o que quebra se esta coluna mudar
- Visualização com React Flow; linhagem vinda de dbt, Airflow e consultas

**Exercícios**
1. Extrair linhagem de coluna a partir de SQL com SQLGlot
2. Armazenar e consultar com CTE recursiva
3. Tela de linhagem com expansão a montante e a jusante
4. Análise de impacto: listar testes e dashboards afetados

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-lineage-graph` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Armazena linhagem em tabelas e consulta o impacto com CTE recursiva
  - **Tópicos (topics):** `lineage`, `postgresql`, `graphs`
  - **Entregas:** tabelas de nós e arestas; consulta de impacto a montante e a jusante; visualização em Mermaid; teste com 10 mil nós
  - **Pronto quando:** A consulta de impacto responde em tempo razoável com 10 mil nós.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/lineage/sql.py`: linhagem a partir de SQL
  - `engine/src/atalaia/lineage/graph.py`: armazenamento e consultas
  - `app/ui/src/pages/lineage/`: tela de linhagem
  - `benchmarks/lineage/`: desempenho com grafos grandes
- **O README deve destacar:**
  - Captura de tela da linhagem
  - Limites da análise de SQL (o que não é suportado)
  - Desempenho com 10 mil nós
- **Commits sugeridos:** `feat(lineage): coluna a coluna com SQLGlot`, `feat(lineage): consultas de impacto`, `feat(ui): grafo de linhagem`
- **Tag/Release:** sem tag
- **Pronto quando:** Escolhendo uma coluna, a tela mostra de onde ela vem e o que depende dela.

#### Semanas 125–126: Governança e qualidade no produto

**Em palavras simples:** Governança é combinar as regras da casa: quem cuida, o que se espera de cada tabela e o que fazer quando algo falha.

**Tópicos de estudo**
- Contratos de dados (esquema, qualidade, SLA)
- Incidentes de qualidade (abrir, atribuir, resolver)
- Alertas, painéis por domínio, políticas como código
- LGPD: inventário de dados pessoais, retenção, mascaramento; auditoria

**Exercícios**
1. Entidade "Contrato de dados" em YAML validada contra o esquema real
2. Fluxo de incidentes ligado às falhas de testes
3. Políticas como código (ex.: tabela com PII sem dono é violação)
4. Relatório de conformidade (ex.: % de colunas PII classificadas e com dono)

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-data-contracts` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Contratos de dados em YAML validados contra o esquema real de uma tabela
  - **Tópicos (topics):** `data-contracts`, `yaml`, `data-quality`
  - **Entregas:** formato do contrato; validador contra DuckDB; relatório de violações; 3 exemplos
  - **Pronto quando:** Uma mudança de esquema proposital quebra o contrato e o relatório mostra o motivo.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/governance/contracts.py`: contratos de dados
  - `engine/src/atalaia/governance/incidents.py`: incidentes
  - `engine/src/atalaia/governance/policies.py`: políticas
  - `examples/contracts/`: exemplos de contratos
- **O README deve destacar:**
  - Exemplo de contrato de dados
  - Fluxo de incidentes
  - Relatório de conformidade
- **Commits sugeridos:** `feat(governance): contratos de dados`, `feat(governance): incidentes`, `feat(governance): políticas e relatório`
- **Tag/Release:** `v0.9.0` (catálogo e governança)
- **Pronto quando:** Uma falha de teste abre um incidente, notifica o dono e aparece no relatório de conformidade.

**Perguntas para se testar**
- O que um contrato de dados promete, e a quem?
- Como você descobre o que quebra se uma coluna mudar de nome?
- Por que toda tabela com dado pessoal precisa de uma pessoa responsável?

**Checkpoint:** Catálogo, linhagem e governança no produto (**v0.9.0**).

**Post no blog:** "Catálogo, linhagem e governança: o que construí e o que aprendi" (seção 3.2).

---

### T19: Conectores (semanas 127–138)

A meta de cobrir a lista do OpenMetadata (Apêndice B) é de longo prazo. Esta trilha constrói o SDK e as ondas 1 a 3; o resto continua depois, com a comunidade.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Introduction to Snowflake SQL](https://www.datacamp.com/courses/introduction-to-snowflake-sql) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to Apache Kafka](https://www.datacamp.com/courses/introduction-to-apache-kafka) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação do SQLAlchemy (dialetos), do ADBC e do DuckDB (scanners e extensões)
- 📘 Documentação de conectores do OpenMetadata (como referência do que extrair)
- 📘 Documentação de emuladores (Floci, moto, SeaweedFS, Azurite; o LocalStack aberto foi arquivado em 2026) e do Testcontainers
- O portfólio de conectores é a melhor prova

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 127–128 | SDK de conectores | `atalaia` |
| 129–130 | Onda 1a: bancos relacionais | `atalaia` |
| 131–132 | Onda 1b: warehouses, lakehouse e data lakes | `atalaia` |
| 133–134 | Onda 1c: pipelines, dashboards e mensageria | `atalaia` |
| 135–136 | Onda 2: ampliando a cobertura | `atalaia` |
| 137–138 | Onda 3 e matriz de compatibilidade automática | `atalaia` |

#### Semanas 127–128: SDK de conectores

**Em palavras simples:** Em vez de escrever cem adaptadores do zero, você constrói a forma que ajuda a fazer cada um deles.

**Tópicos de estudo**
- Interface do conector (`test_connection`, listar contêineres, extrair metadados, *profiling*, linhagem, uso)
- Configuração tipada (Pydantic) e formulário gerado a partir do JSON Schema
- Descoberta por entry points (pluggy)
- Testes de contrato compartilhados; Docker para serviços de teste

**Exercícios**
1. Definir a interface e a suíte de testes de contrato
2. Gerador `atalaia connector new <nome>` (cookiecutter ou copier)
3. Formulário de conexão gerado do schema na UI
4. Guia "como escrever um conector em 1 dia"

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-connector-sdk` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Interface de conector, suíte de contrato e gerador de template de conector
  - **Tópicos (topics):** `connectors`, `sdk`, `testing`
  - **Entregas:** interface base; suíte de testes que qualquer conector deve passar; gerador (cookiecutter ou copier)
  - **Pronto quando:** Você gera um conector novo e ele passa na suíte em menos de 1 hora.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/base.py`: interface
  - `engine/tests/connectors/contract/`: testes de contrato
  - `templates/connector/`: template do gerador
  - `docs/connectors/writing-a-connector.md`: guia
- **O README deve destacar:**
  - Como criar um conector
  - Tabela de capacidades por conector
- **Commits sugeridos:** `feat(connectors): interface base`, `test(connectors): suíte de contrato`, `feat(cli): gerador de conectores`, `docs: guia de conectores`
- **Tag/Release:** sem tag
- **Pronto quando:** Uma pessoa de fora cria um conector de exemplo seguindo só o guia.

#### Semanas 129–130: Onda 1a: bancos relacionais

**Em palavras simples:** Os bancos relacionais são os mais usados e os mais parecidos entre si. É o melhor lugar para testar se o SDK ficou bom.

**Tópicos de estudo**
- SQLAlchemy (dialetos e drivers) e ADBC
- Inspeção de catálogo (`information_schema`, `Inspector`), tipos e constraints
- Estatísticas aproximadas; diferenças entre dialetos (SQLGlot)
- Testes com Testcontainers

**Exercícios**
1. Conectores PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Azure SQL e Oracle
2. Cada um passando na suíte de contrato
3. Documentar limites e permissões mínimas de cada banco
4. Tabela de compatibilidade inicial

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-connectors-relacionais` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Dois conectores relacionais (PostgreSQL e MySQL) passando na mesma suíte de contrato
  - **Tópicos (topics):** `connectors`, `postgresql`, `mysql`
  - **Entregas:** 2 conectores; Testcontainers; documentação de permissões mínimas
  - **Pronto quando:** Os dois passam na suíte de contrato na CI.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/postgresql/`: e demais pastas, uma por conector
  - `docs/connectors/<nome>.md`: permissões e exemplos
  - `docs/connectors/matrix.md`: matriz inicial
- **O README deve destacar:**
  - Lista de conectores e status
  - Permissões mínimas por banco
- **Commits sugeridos:** `feat(connectors): PostgreSQL`, `feat(connectors): MySQL e MariaDB`, `feat(connectors): SQL Server e Azure SQL`, `feat(connectors): Oracle`
- **Tag/Release:** sem tag
- **Pronto quando:** Sete conectores passam na suíte de contrato em CI.

#### Semanas 131–132: Onda 1b: warehouses, lakehouse e data lakes

**Em palavras simples:** Warehouses são bancos feitos para análise, quase sempre na nuvem e cobrados pelo uso. Além de funcionar, o conector precisa ser econômico.

**Tópicos de estudo**
- Autenticação em nuvem (service accounts, OAuth, par de chaves)
- Custo de consultas (amostragem, partições)
- Formatos de tabela (Iceberg, Delta, Hudi: noções) e catálogos (Glue, Unity Catalog)
- Leitura de data lakes com DuckDB (S3, GCS, Azure)

**Exercícios**
1. Conectores Snowflake, BigQuery, Redshift, Databricks, Unity Catalog, Trino, Presto, Athena, Glue, ClickHouse e DuckDB
2. Data lakes S3, GCS e ADLS
3. Testes com emuladores (Floci ou moto, SeaweedFS, Azurite, fake-gcs-server) e contas gratuitas para validação manual
4. Guia de custos e permissões por provedor

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-connectors-emuladores` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Conectores de armazenamento de objetos (S3, GCS e Azure) testados com SeaweedFS e emuladores
  - **Tópicos (topics):** `connectors`, `s3`, `minio`
  - **Entregas:** 3 conectores de leitura; emuladores no Compose; testes sem conta paga
  - **Pronto quando:** Os testes rodam na CI sem credenciais reais.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/`: um diretório por conector
  - `docs/connectors/cloud-costs.md`: como evitar custos
  - `.github/workflows/connectors-emulators.yml`: testes com emuladores
- **O README deve destacar:**
  - Matriz de compatibilidade atualizada
  - Como testar sem conta paga
- **Commits sugeridos:** `feat(connectors): Snowflake`, `feat(connectors): BigQuery`, `feat(connectors): data lakes S3/GCS/ADLS`, `ci: testes com emuladores`
- **Tag/Release:** sem tag
- **Pronto quando:** Os conectores da onda 1b passam nos testes (emuladores ou contas gratuitas).

#### Semanas 133–134: Onda 1c: pipelines, dashboards e mensageria

**Em palavras simples:** Aqui os conectores saem dos bancos e chegam às ferramentas em volta: quem agenda, quem mostra gráficos e quem transporta mensagens.

**Tópicos de estudo**
- APIs REST: paginação, limites de taxa, OAuth e tokens
- Esquemas de dashboards (gráficos e datasets)
- Metadados de DAGs do Airflow; OpenLineage
- Kafka (tópicos e schema registry)

**Exercícios**
1. Conectores Airflow, dbt Cloud, OpenLineage, Metabase, Superset e Kafka
2. Testes com respostas gravadas (VCR) e instâncias locais em Docker
3. Linhagem dashboard → tabela quando possível
4. Documentação de cada conector

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-connector-rest` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Conector de API REST com paginação, limite de taxa e testes com respostas gravadas (VCR)
  - **Tópicos (topics):** `connectors`, `rest`, `testing`
  - **Entregas:** cliente com paginação e retentativas; cassetes de teste; documentação
  - **Pronto quando:** Os testes passam sem acesso à internet.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/`: airflow, dbt_cloud, openlineage, metabase, superset, kafka
  - `engine/tests/cassettes/`: respostas gravadas
  - `docs/connectors/`: documentação
- **O README deve destacar:**
  - Matriz de compatibilidade atualizada
  - Como gravar e usar cassetes de teste
- **Commits sugeridos:** `feat(connectors): Airflow`, `feat(connectors): Metabase e Superset`, `feat(connectors): Kafka`, `feat(connectors): dbt Cloud`
- **Tag/Release:** sem tag
- **Pronto quando:** Cada conector extrai metadados reais da instância local de teste.

#### Semanas 135–136: Onda 2: ampliando a cobertura

**Em palavras simples:** É a hora de escolher. Dez conectores bem mantidos ajudam mais do que cinquenta abandonados.

**Pacote de estudante:** o crédito do MongoDB Atlas serve para testar o conector na nuvem, só com dados sintéticos (seção 1.3).

**Tópicos de estudo**
- Lidar com APIs proprietárias (limites de taxa, versões, sandboxes)
- Respostas gravadas para testar sem acesso ao serviço
- Como dividir o trabalho com a comunidade

**Exercícios**
1. Priorizar os 10 conectores mais úteis para a comunidade e implementá-los
2. Transformar os demais em issues `good first issue` com o template de conector
3. Responder PRs de conectores com revisão guiada
4. Atualizar a matriz de compatibilidade

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-matriz-conectores` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Gerador da matriz de compatibilidade de conectores a partir de manifests
  - **Tópicos (topics):** `connectors`, `docs`, `automation`
  - **Entregas:** formato de manifest; gerador de tabela em Markdown; verificação na CI
  - **Pronto quando:** A matriz é gerada sem edição manual.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/connectors/`: novos conectores
  - `.github/ISSUE_TEMPLATE/new-connector.yml`: template de pedido de conector
  - `docs/connectors/matrix.md`: matriz atualizada
- **O README deve destacar:**
  - Lista de conectores com status
  - Como pedir ou contribuir com um conector
- **Commits sugeridos:** `feat(connectors): <conector>` (um commit por conector), `docs: atualiza matriz`
- **Tag/Release:** sem tag
- **Pronto quando:** Pelo menos 10 conectores da onda 2 entregues e o restante em issues abertas.

#### Semanas 137–138: Onda 3 e matriz de compatibilidade automática

**Em palavras simples:** Com muitos conectores, ninguém atualiza tabelas à mão. O próprio código passa a gerar a documentação do que funciona.

**Tópicos de estudo**
- Conectores beta e de nicho
- Geração de documentação a partir dos manifests dos conectores
- Política de manutenção (versões suportadas, depreciação)

**Exercícios**
1. Gerar `docs/connectors/` e a matriz automaticamente
2. Escrever a política de manutenção
3. Revisar os conectores com os testes mais frágeis
4. Publicar o guia de contribuição de conectores

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `atalaia-docs-conectores` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Gerador de documentação de conectores a partir dos metadados de cada um
  - **Tópicos (topics):** `docs`, `connectors`, `automation`
  - **Entregas:** modelo de página; geração para 5 conectores; índice e busca
  - **Pronto quando:** As páginas geradas são publicadas no site de documentação.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `docs/connectors/`: páginas geradas
  - `scripts/gen_connector_docs.py`: gerador
  - `docs/connectors/maintenance-policy.md`: política de manutenção
- **O README deve destacar:**
  - Matriz gerada
  - Política de manutenção
- **Commits sugeridos:** `feat(docs): matriz de conectores automática`, `docs: política de manutenção`
- **Tag/Release:** `v0.10.0` (conectores)
- **Pronto quando:** A matriz mostra, por conector, metadados, *profiling*, linhagem, uso e testes, gerada sem edição manual.

**Perguntas para se testar**
- O que o teste de contrato garante em um conector?
- Como testar um conector de um serviço ao qual você não tem acesso?
- Como você decide qual conector fazer primeiro?

**Checkpoint:** SDK e ondas de conectores publicados (**v0.10.0**).

**Post no blog:** "Conectores: como escalar de 1 para 30 sem perder o controle" (seção 3.2).

---

### T20: Operação em produção (semanas 139–144)

Última etapa antes do **v1.0.0**: observar, proteger, documentar e provar que a plataforma aguenta o uso real.

**Recursos sugeridos** (legenda no início desta seção):
- 📘 Documentação do OpenTelemetry, do Prometheus e do Grafana
- 📘 *Site Reliability Engineering* (Google, gratuito online)
- 🎓 Google Cloud Skills Boost e AWS Skill Builder: cursos gratuitos com selos ❓
- 💳 Prometheus Certified Associate (CNCF), exame pago, opcional ❓
- 📘 Documentação do Trivy, Syft, cosign e do k6 ou Locust

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 139–140 | Observabilidade e testes de carga | `atalaia` |
| 141–142 | Segurança e cadeia de suprimentos | `atalaia` |
| 143–144 | Documentação de instalação, atualizações e v1.0.0 | `atalaia` |

#### Semanas 139–140: Observabilidade e testes de carga

**Em palavras simples:** Observabilidade é o painel do carro: mostra velocidade, temperatura e luzes de alerta. O teste de carga descobre até onde o motor aguenta.

**Pacote de estudante:** semana de ativar a Datadog e o Sentry, se quiser comparar com as ferramentas abertas do plano (seção 1.3).

**Tópicos de estudo**
- OpenTelemetry (traces, métricas, logs)
- Prometheus e Grafana
- Logs estruturados em JSON e métricas de negócio (execuções, falhas, duração)
- Testes de carga (k6 ou Locust) e dimensionamento
- Escrever o que é "funcionar bem" antes do painel: SLI, SLO e alerta que pede ação

**Exercícios**
1. Dashboards Grafana prontos para operar a plataforma
2. Teste de carga da API e de 50 execuções simultâneas
3. Relatório de capacidade (quantos usuários e execuções por recurso)
4. Alertas básicos (fila parada, erro alto)

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-otel-grafana` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** API instrumentada com OpenTelemetry, Prometheus e um dashboard Grafana no Compose
  - **Tópicos (topics):** `opentelemetry`, `prometheus`, `grafana`
  - **Entregas:** API de exemplo; métricas e traces; dashboard exportado em JSON; teste de carga simples
  - **Pronto quando:** O dashboard mostra requisições, erros e latência em tempo real.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `deploy/observability/`: Prometheus, Grafana e dashboards
  - `benchmarks/load/`: testes de carga
  - `docs/operations/capacity.md`: relatório de capacidade
- **O README deve destacar:**
  - Dashboards de exemplo (captura de tela)
  - Resultados do teste de carga
- **Commits sugeridos:** `feat(obs): métricas e traces com OpenTelemetry`, `feat(deploy): dashboards Grafana`, `test(load): cenários k6`
- **Tag/Release:** sem tag
- **Pronto quando:** Os dashboards mostram uma execução de ponta a ponta e o teste de carga tem resultados documentados.

#### Semanas 141–142: Segurança e cadeia de suprimentos

**Em palavras simples:** A cadeia de suprimentos é tudo o que o seu projeto usa e não foi você quem fez. O SBOM é a lista de ingredientes dessa receita.

**Tópicos de estudo**
- Varredura (Trivy, Grype), SBOM (Syft, CycloneDX), assinatura de imagens (cosign)
- Dependabot ou Renovate, `SECURITY.md`, divulgação responsável
- Hardening de contêineres e do chart (`securityContext`, rede)
- Backup e restauração

**Exercícios**
1. Pipeline de release com varredura, SBOM e assinatura
2. Chart passando em verificadores (kubeconform, kube-linter)
3. Teste automático de restauração de backup
4. Revisão final com o checklist OWASP ASVS

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-supply-chain` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Pipeline de release com SBOM, varredura de imagem e assinatura
  - **Tópicos (topics):** `security`, `sbom`, `cosign`
  - **Entregas:** geração de SBOM com Syft; varredura com Trivy; assinatura com cosign; verificação documentada
  - **Pronto quando:** Uma release sai assinada e com SBOM anexado.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `.github/workflows/release.yml`: release com varredura, SBOM e assinatura
  - `SECURITY.md`: política de segurança
  - `docs/operations/backup-restore.md`: backup e restauração
- **O README deve destacar:**
  - Como verificar a assinatura das imagens
  - Política de segurança
- **Commits sugeridos:** `ci: varredura, SBOM e assinatura de imagens`, `feat(deploy): securityContext e NetworkPolicy`, `docs: backup e restauração`
- **Tag/Release:** sem tag
- **Pronto quando:** Cada release sai com SBOM, imagens assinadas e sem vulnerabilidades críticas conhecidas.

#### Semanas 143–144: Documentação de instalação, atualizações e v1.0.0

**Em palavras simples:** A versão 1.0 é uma promessa: quem instalar pode confiar que as próximas atualizações não vão quebrar o que já funciona.

**Tópicos de estudo**
- Documentação de instalação para Docker Compose, Kubernetes/Helm e Airflow
- Política de versões (SemVer), depreciações e compatibilidade
- Migrações de banco em atualizações; runbook de operação
- Versão de suporte de longo prazo (LTS)

**Exercícios**
1. Runbook de operação
2. Testes automáticos de atualização (v0.9 → v1.0) na CI
3. Site de documentação completo
4. Release v1.0.0 e post de lançamento

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-upgrade-test` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Teste automático de atualização entre duas versões, com migração de banco
  - **Tópicos (topics):** `testing`, `migrations`, `ci-cd`
  - **Entregas:** instala a versão anterior; carrega dados; atualiza; verifica os dados
  - **Pronto quando:** O teste detecta uma migração quebrada colocada de propósito.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `docs/install/`: Docker, Kubernetes e Airflow
  - `docs/operations/runbook.md`: runbook
  - `.github/workflows/upgrade-test.yml`: teste de atualização
  - `CHANGELOG.md`: histórico completo
- **O README deve destacar:**
  - Os três caminhos de instalação
  - Política de versões
- **Commits sugeridos:** `docs: runbook e instalação completa`, `ci: teste de atualização`, `chore: release v1.0.0`
- **Tag/Release:** `v1.0.0`
- **Pronto quando:** Alguém de fora instala por Docker ou Helm, integra com Airflow e roda o primeiro workflow só com a documentação.

**Perguntas para se testar**
- Qual alerta acordaria alguém de madrugada e qual pode esperar?
- Quando foi a última vez que você restaurou um backup?
- O que a versão 1.0 promete a quem usa?

**Checkpoint:** Plataforma pronta para produção (**v1.0.0**).

**Post no blog:** "O que significa "pronta para produção"" (seção 3.2).

---

### T21: Trilha avançada opcional (semanas 145–154)

Cada módulo dura 2 semanas e vira um repositório ou uma contribuição ao `atalaia`. Faça somente depois do **v1.0.0**.

**Recursos sugeridos** (legenda no início desta seção):
- 📘 Documentação do PyO3, do maturin, do Apache DataFusion, do wasmtime, do Ollama e do OpenLineage
- Cada módulo vira um repositório ou uma contribuição pública

#### Semanas 145–146: Rust + PyO3/maturin

**Em palavras simples:** Você troca só o pedacinho lento do Python por Rust e mede se valeu a pena. Se o ganho for pequeno, essa também é uma boa conclusão.

**Tópicos de estudo**
- Chamar Rust a partir do Python (PyO3, maturin)
- Profiling para achar gargalos reais (flamegraph, py-spy)
- Alocação de memória e estruturas de dados em Rust

**Exercícios**
1. Reescrever em Rust um ponto lento comprovado por profiling
2. Medir o ganho antes e depois com `pytest-benchmark`
3. Manter uma versão em Python como reserva e testar que as duas dão o mesmo resultado

**Projeto no Git**
- **Repositório:** `atalaia-native` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Módulo opcional em Rust (PyO3) que acelera pontos críticos do Atalaia
- **Tópicos (topics):** `rust`, `pyo3`, `performance`
- **Arquivos principais:**
  - `Cargo.toml e pyproject.toml (maturin)`
  - `src/lib.rs`: função otimizada
  - `benchmarks/antes-depois.md`
  - `python/tests/`
- **O README deve destacar:**
  - Gráfico antes e depois
  - Como compilar (`maturin develop`)
  - Quando usar este módulo
- **Commits sugeridos:** `feat: projeto PyO3 com maturin`, `perf: reimplementa a função lenta em Rust`, `test: compara com a versão Python`, `docs: publica benchmark`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Ganho medido e resultado idêntico ao da versão em Python.

#### Semanas 147–148: Apache DataFusion e Arrow em Rust

**Em palavras simples:** O DataFusion é um motor de consultas em Rust que se desmonta em peças. Estudá-lo mostra o que acontece dentro de um banco de dados.

**Tópicos de estudo**
- Arquitetura do DataFusion
- Arrow em Rust (arrays e schemas)
- Planos lógicos e físicos

**Exercícios**
1. Protótipo de motor alternativo embutido
2. Comparar com o DuckDB nos mesmos benchmarks
3. Seguir uma consulta simples do texto SQL ao plano físico e explicar cada etapa em um diagrama

**Projeto no Git**
- **Repositório:** `datafusion-engine-proto` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Protótipo de motor embutido alternativo com Apache DataFusion
- **Tópicos (topics):** `rust`, `datafusion`, `arrow`
- **Arquivos principais:**
  - `src/main.rs`
  - `benchmarks/comparacao.md`
  - `docs/analise.md`: prós e contras
- **O README deve destacar:**
  - Comparação com o DuckDB
  - Decisão: adotar ou não
- **Commits sugeridos:** `feat: executa consulta com DataFusion`, `feat: roda os benchmarks do projeto`, `docs: análise comparativa`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** ADR registrando a decisão.

#### Semanas 149–150: Plugins isolados

**Em palavras simples:** Um código feito por outra pessoa precisa rodar em um cercadinho, sem enxergar os seus arquivos nem consumir a máquina inteira.

**Tópicos de estudo**
- Processos isolados e comunicação segura
- WebAssembly (wasmtime)
- Limites de CPU, memória e tempo

**Exercícios**
1. Executar um teste customizado de terceiros em isolamento
2. Testar com código malicioso de exemplo
3. Definir e testar 4 limites: tempo, memória, acesso a arquivos e acesso à rede

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-wasm-sandbox` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Executa um plugin em WebAssembly com limites de tempo e de memória
  - **Tópicos (topics):** `wasm`, `sandbox`, `security`
  - **Entregas:** plugin de exemplo; host com limites; teste com um plugin que tenta consumir tudo
  - **Pronto quando:** O plugin abusivo é interrompido pelo limite.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/97-98` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/plugins/sandbox/`: execução isolada
  - `docs/seguranca-plugins.md`
  - `engine/tests/sandbox/`: testes com código malicioso de exemplo
- **O README deve destacar:**
  - Modelo de ameaças dos plugins
- **Commits sugeridos:** `feat(plugins): executa em processo isolado`, `feat(plugins): limites de CPU, memória e tempo`, `test: código malicioso de exemplo`
- **Tag/Release:** sem tag nesta semana
- **Pronto quando:** Um plugin malicioso de exemplo é contido.

#### Semanas 151–152: LLM local

**Em palavras simples:** Um modelo de linguagem que roda no seu computador ajuda a explicar falhas em português, sem enviar dados para fora.

**Tópicos de estudo**
- Ollama e llama.cpp
- Prompts estruturados e avaliação
- Riscos: alucinação e privacidade

**Exercícios**
1. Explicar falhas de testes em linguagem natural
2. Gerar rascunhos de testes a partir do perfil
3. Avaliar a qualidade das sugestões com casos de teste

**Projeto no Git**
- **Repositório:** `atalaia-ai` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Explicação de falhas e geração de testes com LLM local (Ollama)
- **Tópicos (topics):** `llm`, `ollama`, `atalaia`
- **Arquivos principais:**
  - `src/explicar.py`
  - `src/gerar_testes.py`
  - `eval/casos.yml`: casos de avaliação
  - `eval/resultados.md`
- **O README deve destacar:**
  - Privacidade: tudo roda local
  - Resultados da avaliação e limitações
- **Commits sugeridos:** `feat: explica falhas de testes`, `feat: sugere testes a partir do perfil`, `test: suíte de avaliação`, `docs: publica resultados`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Avaliação com casos de teste publicada.

#### Semanas 153–154: Performance extrema e v1.1.0

**Em palavras simples:** Você volta aos benchmarks do começo e ataca os três pontos mais lentos, sempre com medida antes e depois.

**Tópicos de estudo**
- Flamegraphs, memória e SIMD (conceitos)
- Revisão final de segurança e documentação

**Exercícios**
1. Otimizar os 3 maiores gargalos dos benchmarks
2. Preparar as notas de lançamento
3. Reverter uma otimização que não trouxe ganho e registrar o que você aprendeu

**Projeto no Git**
- **Mini-projeto da semana (repositório próprio, até ~3 h):** `lab-flamegraph` (novo: crie público, com README, licença e `.gitignore`; tag `v0.1.0` ao concluir)
  - **Descrição (About):** Profiling com py-spy e flamegraph de um gargalo real, com otimização medida
  - **Tópicos (topics):** `profiling`, `performance`, `python`
  - **Entregas:** programa lento de exemplo; flamegraph antes e depois; tabela de ganho
  - **Pronto quando:** O ganho está medido e o flamegraph está no README.
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/103-104` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `CHANGELOG.md`
  - `docs/performance.md`: flamegraphs
  - `docs/releases/v1.1.0.md`
- **O README deve destacar:**
  - Notas de lançamento da v1.1.0
- **Commits sugeridos:** `perf: otimiza os 3 maiores gargalos`, `docs: atualiza benchmarks`, `chore: prepara v1.1.0`
- **Tag/Release:** `v1.1.0` ao concluir
- **Pronto quando:** Release v1.1.0 publicada.

**Perguntas para se testar**
- Qual otimização não valeu a pena, e como você soube?
- O que um plugin isolado não consegue fazer?
- Como você confere se a explicação de um LLM está certa?

**Post no blog:** "Rust dentro do Python: o ganho medido e o que não valeu a pena" (seção 3.2).

---

### T22: Ferramentas avançadas (semanas 155–162)

Opcional, depois do **v1.1.0**. Aproxima a plataforma das ferramentas mais conhecidas dos produtos de workflow visual.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Supervised Learning with scikit-learn](https://www.datacamp.com/courses/supervised-learning-with-scikit-learn) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação da extensão espacial do DuckDB, do MapLibre GL, do Playwright, do scikit-learn e do SHAP
- Cada módulo vira um repositório público

| Semanas | Tema | Projeto no Git |
|---|---|---|
| 155–156 | Ferramentas espaciais | `atalaia-spatial-lab` |
| 157–158 | Relatórios | `atalaia-reports-lab` |
| 159–160 | ML visual (treinar, avaliar, prever) | `atalaia-ml-nodes` |
| 161–162 | Macros e apps | `atalaia-macros-lab` |

#### Semanas 155–156: Ferramentas espaciais

**Em palavras simples:** Dado espacial tem lugar no mapa. Com ele dá para perguntar quais clientes estão dentro de um bairro ou a que distância fica a loja mais próxima.

**Tópicos de estudo**
- Dados geoespaciais: pontos, linhas, polígonos, SRID e projeções
- Extensão espacial do DuckDB e formatos (GeoJSON, GeoParquet)
- Mapas com MapLibre GL
- Ponto em polígono, distância, buffer e junção espacial

**Exercícios**
1. Nó "Junção espacial" (ponto em polígono) compilado para SQL
2. Nó "Distância" entre pontos
3. Resultado exibido em um mapa na interface
4. Testes com dados abertos (confira a licença de cada fonte)

**Projeto no Git**
- **Repositório:** `atalaia-spatial-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Ferramentas espaciais para workflows: junção espacial, distância e mapa com MapLibre
- **Tópicos (topics):** `duckdb`, `spatial`, `maplibre`
- **Arquivos principais:**
  - `src/spatial_nodes.py`: nós espaciais
  - `web/map.html`: mapa de resultado
  - `tests/`: testes com polígonos e pontos conhecidos
  - `docs/fontes-de-dados.md`: fontes e licenças
- **O README deve destacar:**
  - Captura de tela do mapa
  - Como carregar um GeoJSON
  - Limites de precisão e projeções
- **Commits sugeridos:** `feat: junção espacial`, `feat: nó de distância`, `feat: mapa com MapLibre`, `docs: fontes e licenças`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Um conjunto de pontos é classificado por polígono e exibido no mapa, com testes.

#### Semanas 157–158: Relatórios

**Em palavras simples:** Um relatório bem feito leva o resultado até quem nunca vai abrir o aplicativo.

**Tópicos de estudo**
- Relatórios HTML parametrizados com Jinja
- Geração de PDF a partir de HTML (navegador sem interface com Playwright)
- Gráficos estáticos para relatório
- Envio agendado (e-mail ou webhook)

**Exercícios**
1. Nó "Relatório" com tabelas e gráficos
2. Exportar para HTML e PDF
3. Modelo de relatório reutilizável com parâmetros
4. Envio agendado para um webhook de teste

**Projeto no Git**
- **Repositório:** `atalaia-reports-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Relatórios parametrizados em HTML e PDF para workflows de dados
- **Tópicos (topics):** `reports`, `jinja`, `playwright`
- **Arquivos principais:**
  - `templates/`: modelos de relatório
  - `src/render.py`: geração de HTML e PDF
  - `examples/`: relatórios gerados
  - `tests/`: testes de renderização
- **O README deve destacar:**
  - Exemplo de relatório (HTML e PDF)
  - Como criar um modelo novo
  - Como agendar o envio
- **Commits sugeridos:** `feat: modelo de relatório`, `feat: exportação para PDF`, `feat: envio agendado`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Um mesmo modelo gera relatórios diferentes com parâmetros diferentes, em HTML e PDF.

#### Semanas 159–160: ML visual (treinar, avaliar, prever)

**Em palavras simples:** As etapas do aprendizado de máquina viram caixas no editor: uma treina, outra avalia, outra prevê.

**Tópicos de estudo**
- Regressão, classificação e clusterização com scikit-learn em nós
- Validação cruzada, métricas e vazamento de dados
- Explicabilidade (importância de variáveis; noções de SHAP)
- Treino em amostra e aplicação em lotes

**Exercícios**
1. Nós "Treinar" e "Prever" com modelo salvo e versionado
2. Nó "Avaliar" com métricas e gráfico
3. Workflow de exemplo ponta a ponta com um dataset público
4. Limites de memória e amostragem configuráveis

**Projeto no Git**
- **Repositório:** `atalaia-ml-nodes` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Nós de machine learning para workflows: treinar, avaliar e prever com scikit-learn
- **Tópicos (topics):** `scikit-learn`, `ml`, `workflow`
- **Arquivos principais:**
  - `src/train.py`: nó de treino
  - `src/predict.py`: nó de previsão
  - `src/evaluate.py`: métricas e gráficos
  - `examples/`: workflow de exemplo
- **O README deve destacar:**
  - Fluxo treinar → avaliar → prever
  - Como evitar vazamento de dados
  - Limites de tamanho de dados
- **Commits sugeridos:** `feat: nó de treino`, `feat: nó de avaliação`, `feat: nó de previsão`, `docs: exemplo ponta a ponta`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** O workflow de exemplo treina, avalia e prevê, e o modelo é salvo com versão.

#### Semanas 161–162: Macros e apps

**Em palavras simples:** Macro é um workflow guardado dentro de uma caixa, para reaproveitar. Um app é essa mesma caixa com um formulário na frente.

**Tópicos de estudo**
- Sub-workflows parametrizados (macros) e versionamento
- Entradas e saídas tipadas e validação de parâmetros
- Apps: formulário gerado a partir dos parâmetros do workflow
- Compartilhamento e importação de macros em pacotes

**Exercícios**
1. Nó "Macro" que executa um sub-workflow
2. Gerar um formulário a partir do esquema de parâmetros
3. Biblioteca de 5 macros de exemplo (limpeza, validação, relatório)
4. Testes e documentação das macros

**Projeto no Git**
- **Repositório:** `atalaia-macros-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Macros e apps para workflows: sub-workflows parametrizados e formulários gerados
- **Tópicos (topics):** `workflow`, `macros`, `forms`
- **Arquivos principais:**
  - `src/macro_node.py`: nó de macro
  - `src/form_from_schema.py`: gerador de formulário
  - `macros/`: biblioteca de exemplo
  - `tests/`: testes
- **O README deve destacar:**
  - Como criar e usar uma macro
  - Exemplo de app com formulário
  - Como compartilhar macros
- **Commits sugeridos:** `feat: nó de macro`, `feat: formulário a partir de parâmetros`, `feat: biblioteca de macros`, `docs: guia de macros`
- **Tag/Release:** `v1.2.0` do `atalaia` ao integrar
- **Pronto quando:** Uma macro é usada em dois workflows diferentes e tem um formulário gerado.

**Perguntas para se testar**
- Por que a distância entre dois pontos depende da projeção usada?
- O que precisa ser salvo junto com um modelo treinado?
- O que muda para as pessoas quando uma macro ganha uma versão nova?

**Checkpoint:** Ferramentas avançadas integradas (**v1.2.0**).

**Post no blog:** "Do SQL ao mapa e ao modelo: estendendo uma plataforma de workflows" (seção 3.2).

---

### T23: IA aplicada aos dados (semanas 163–170)

Aqui o Atalaia aprende a **responder perguntas sobre os dados**, a sugerir testes com ajuda de um modelo de linguagem e a cuidar de modelos em produção. A base vem da T6 (estatística e ML). Se quiser chegar logo ao nível sênior, faça esta trilha e a T24 logo depois da **v1.0.0** (semana 144) e deixe a T21 e a T22, que são opcionais, para o fim.

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [LLM Zoomcamp](https://github.com/DataTalksClub/llm-zoomcamp) (DataTalks.Club, gratuito, em inglês): RAG, busca vetorial e avaliação; o certificado só sai para quem entrega o projeto na turma ao vivo
- 🎓 [MLOps Zoomcamp](https://datatalks.club/blog/mlops-zoomcamp.html) (DataTalks.Club, gratuito, em inglês) ❓
- 🎟️ [Monitoring Machine Learning Concepts](https://www.datacamp.com/courses/monitoring-machine-learning-concepts) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Working with Hugging Face](https://www.datacamp.com/courses/working-with-hugging-face) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Developing LLM Applications with LangChain](https://www.datacamp.com/courses/developing-llm-applications-with-langchain) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to MLflow](https://www.datacamp.com/courses/introduction-to-mlflow) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação do [MLflow](https://mlflow.org/docs/latest/ml/model-registry/), do [Ollama](https://docs.ollama.com/capabilities/structured-outputs), da [busca vetorial do DuckDB](https://duckdb.org/docs/2.0/core_extensions/vss) e do [Streamlit](https://docs.streamlit.io/get-started/fundamentals/main-concepts.md)
- 📘 [OWASP Top 10 para aplicações com LLM, edição de 2026](https://cloudsecurityalliance.org/blog/2026/10/21/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters) (resumo)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 163 | Como um LLM funciona e como conversar com ele por código | `llm-saida-estruturada` |
| 164 | Embeddings e busca por significado | `busca-semantica-catalogo` |
| 165 | RAG: respostas com fonte | `rag-dicionario-de-dados` |
| 166 | Perguntas em português que viram SQL | `pergunte-aos-dados` |
| 167 | Avaliação e segurança das respostas | `pergunte-aos-dados` v0.2 |
| 168 | Sugestão de testes com perfil e LLM | `sugestor-hibrido` |
| 169 | MLOps: do notebook à produção | `mlops-anomalias` |
| 170 (checkpoint) | Pergunte ao Atalaia | `atalaia` (módulo `ask`) |

#### Semana 163: Como um LLM funciona e como conversar com ele por código

**Em palavras simples:** Um modelo de linguagem completa textos: ele escolhe, pedaço por pedaço, a continuação mais provável. Ele não consulta a verdade, e por isso o seu programa precisa conferir o que ele responde.

**Tópicos de estudo**
- Tokens, janela de contexto e temperatura
- Por que um LLM inventa respostas (alucinação)
- Rodar um modelo aberto com Ollama e chamá-lo por HTTP
- Instrução de sistema, exemplos no prompt e versionamento de prompts
- Saída estruturada: exigir JSON que siga um esquema e validar com Pydantic

**Exercícios**
1. Enviar a mesma pergunta 10 vezes com temperatura 0 e com temperatura 1 e comparar as respostas
2. Transformar a mensagem de erro de um teste em um JSON com `causa`, `gravidade` e `proximo_passo`, validado com Pydantic
3. Provocar uma resposta fora do esquema e fazer o programa tentar de novo no máximo 2 vezes
4. Medir tempo de resposta e memória de dois modelos de tamanhos diferentes na sua máquina

**Projeto no Git**
- **Repositório:** `llm-saida-estruturada` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Explica falhas de testes com LLM local e saída JSON validada
- **Tópicos (topics):** `llm`, `ollama`, `pydantic`
- **Arquivos principais:**
  - `src/cliente.py`: chamada ao Ollama com tempo limite e novas tentativas
  - `src/esquema.py`: modelo Pydantic da resposta
  - `prompts/explicar_falha_v1.md`: prompt versionado
  - `tests/`: testes com respostas gravadas, sem precisar do modelo
- **O README deve destacar:**
  - Tabela com modelo, tempo, memória e taxa de respostas válidas
  - O que acontece quando a resposta vem errada
- **Commits sugeridos:** `feat: chama o modelo local`, `feat: valida resposta com pydantic`, `test: usa respostas gravadas`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** 50 falhas sintéticas geram JSON válido ou um erro tratado, e os números estão no README.

#### Semana 164: Embeddings e busca por significado

**Em palavras simples:** Embedding é um endereço numérico para o significado de um texto. Textos parecidos moram perto, então dá para achar "faturamento" mesmo quando a pessoa digita "receita".

**Tópicos de estudo**
- O que é um vetor e o que é similaridade de cosseno
- Gerar embeddings com um modelo local
- Busca exata e busca aproximada com índice HNSW
- Extensão `vss` do DuckDB: índice em memória e o aviso de que gravá-lo em disco ainda é experimental
- Busca híbrida: palavra-chave somada ao significado

**Exercícios**
1. Calcular a similaridade de cosseno à mão, com NumPy, para 3 pares de frases
2. Criar um catálogo sintético com 200 colunas e descrições e buscar por significado
3. Comparar busca por palavra, por significado e híbrida em 20 perguntas, medindo em quantas a coluna certa aparece entre as 5 primeiras
4. Comparar o tempo da busca exata e da busca com índice em 100 mil vetores

**Projeto no Git**
- **Repositório:** `busca-semantica-catalogo` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Busca por significado em um catálogo de dados sintético com DuckDB
- **Tópicos (topics):** `embeddings`, `duckdb`, `search`
- **Arquivos principais:**
  - `src/catalogo.py`: gera o catálogo sintético
  - `src/busca.py`: busca por palavra, por vetor e híbrida
  - `avaliacao/perguntas.yml`: 20 perguntas com a resposta esperada
  - `app.py`: tela em Streamlit para testar buscas
- **O README deve destacar:**
  - Tabela de acertos por tipo de busca
  - Exemplo em que a busca por significado erra
- **Commits sugeridos:** `feat: gera embeddings do catálogo`, `feat: adiciona busca híbrida`, `docs: publica avaliação`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A avaliação roda com um comando e compara os três tipos de busca.

#### Semana 165: RAG: respostas com fonte

**Em palavras simples:** RAG é dar ao modelo uma prova com consulta. Antes de responder, o programa procura os trechos certos nos seus documentos e pede uma resposta baseada só neles.

**Tópicos de estudo**
- As etapas do RAG: dividir, indexar, buscar, montar o contexto e responder
- Tamanho dos trechos e sobreposição
- Citar a fonte e saber dizer "não encontrei"
- Avaliar a busca separada da resposta
- Permissões: a pessoa só pode receber trechos que já poderia ler

**Exercícios**
1. Montar um dicionário de dados sintético com 30 tabelas e regras de negócio
2. Responder 20 perguntas citando o arquivo e a seção usados
3. Fazer 10 perguntas sem resposta nos documentos e medir quantas vezes o sistema admite que não sabe
4. Mudar o tamanho dos trechos e registrar o efeito nos acertos

**Projeto no Git**
- **Repositório:** `rag-dicionario-de-dados` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Responde perguntas sobre um dicionário de dados e cita a fonte
- **Tópicos (topics):** `rag`, `llm`, `data-catalog`
- **Arquivos principais:**
  - `docs-sinteticos/`: dicionário de dados inventado
  - `src/indexar.py` e `src/responder.py`
  - `avaliacao/`: perguntas, gabarito e resultados
- **O README deve destacar:**
  - Desenho das etapas
  - Resultados com e sem RAG
  - Limitações
- **Commits sugeridos:** `feat: indexa o dicionário`, `feat: responde com fonte`, `test: perguntas sem resposta`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Toda resposta cita a fonte e as perguntas sem resposta foram medidas.

#### Semana 166: Perguntas em português que viram SQL

**Em palavras simples:** A pessoa pergunta "quantos pedidos atrasaram em maio?", o modelo escreve o SQL e o banco calcula. O número vem sempre do banco, nunca da imaginação do modelo.

**Tópicos de estudo**
- Texto para SQL: enviar o esquema, descrições e exemplos certos
- Camada semântica: definir uma vez o que é "receita" ou "cliente ativo"
- Validar o SQL com SQLGlot: uma única instrução, só leitura e só tabelas permitidas
- Conexão somente leitura, limite de linhas, tempo limite e bloqueio de acesso externo no DuckDB
- Mostrar sempre o SQL e a explicação para a pessoa conferir
- Streamlit para o protótipo: `st.chat_input`, `st.dataframe` e cache

**Exercícios**
1. Responder 20 perguntas sobre um banco sintético de pedidos, mostrando pergunta, SQL e resultado
2. Bloquear `DELETE`, `DROP`, duas instruções juntas e leitura de arquivos externos, com um teste para cada caso
3. Criar 5 métricas na camada semântica e comparar os acertos com e sem ela
4. Fazer o sistema pedir esclarecimento quando a pergunta for ambígua ("os melhores clientes")

**Projeto no Git**
- **Repositório:** `pergunte-aos-dados` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Perguntas em português respondidas com SQL validado e somente leitura
- **Tópicos (topics):** `text-to-sql`, `duckdb`, `streamlit`
- **Arquivos principais:**
  - `src/gerar_sql.py`: monta o contexto e chama o modelo
  - `src/validar_sql.py`: regras de segurança com SQLGlot
  - `semantica/metricas.yml`: métricas de negócio
  - `app.py`: conversa em Streamlit
- **O README deve destacar:**
  - GIF da conversa
  - Camadas de proteção
  - Perguntas que o sistema ainda erra
- **Commits sugeridos:** `feat: gera SQL a partir da pergunta`, `feat: valida SQL somente leitura`, `feat: tela de conversa`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os comandos perigosos são bloqueados pelos testes e o SQL aparece em toda resposta.

#### Semana 167: Avaliação e segurança das respostas

**Em palavras simples:** "Parece bom" não é medida. Você monta uma prova com gabarito, aplica a cada mudança e descobre se o sistema melhorou ou piorou.

**Tópicos de estudo**
- Conjunto de referência: perguntas, SQL esperado e resultado esperado
- Acurácia de execução: comparar o resultado das consultas, não o texto do SQL
- Avaliação automática na CI e limite mínimo para aceitar uma mudança
- LLM como avaliador: quando ajuda e por que precisa de amostra revisada por pessoas
- Injeção de prompt, vazamento de dados e excesso de autonomia (OWASP para LLM)
- Registrar pergunta, SQL, tempo e versão do prompt sem guardar dado pessoal

**Exercícios**
1. Montar 50 perguntas em três níveis de dificuldade, com gabarito conferido por você
2. Comparar 2 prompts e 2 modelos na mesma prova e montar uma tabela
3. Esconder uma instrução maliciosa na descrição de uma coluna e provar que ela não muda o comportamento permitido
4. Classificar 10 erros por causa: esquema, junção, filtro, métrica ou pergunta ambígua

**Projeto no Git**
- **Repositório:** `pergunte-aos-dados` (já existe: trabalhe em uma branch `feat/semana-167` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `avaliacao/perguntas.yml`: 50 perguntas com gabarito
  - `avaliacao/rodar.py`: calcula acertos e tempo
  - `tests/test_seguranca.py`: ataques conhecidos
  - `.github/workflows/avaliacao.yml`: prova na CI, com respostas gravadas
- **O README deve destacar:**
  - Tabela de resultados por versão
  - Tipos de erro mais comuns
- **Commits sugeridos:** `test: cria conjunto de referência`, `feat: mede acurácia de execução`, `test: cobre injeção de prompt`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** Uma mudança que piora os acertos faz a CI falhar.

#### Semana 168: Sugestão de testes com perfil e LLM

**Em palavras simples:** As contas dizem que a coluna nunca teve nulos; o modelo entende que "cpf" pede uma validação própria. Juntos, eles sugerem testes melhores do que cada um sozinho.

**Tópicos de estudo**
- Revisão do sugestor por regras (semana 45) e seus limites
- O que enviar ao modelo: nome, tipo e estatísticas, nunca linhas com dados pessoais
- Gerar apenas testes que existem no Atalaia, validados pela especificação YAML
- Confirmar cada sugestão rodando o teste em dados históricos
- Aprender com a pessoa: guardar aceites e recusas para ordenar as próximas sugestões
- Medir precisão e cobertura das sugestões

**Exercícios**
1. Comparar três sugestores (regras, LLM e híbrido) em 5 tabelas sintéticas com gabarito
2. Descartar automaticamente sugestões que falham nos dados históricos
3. Explicar cada sugestão em uma frase, com a evidência numérica
4. Treinar um modelo simples que ordena as sugestões pelo histórico de aceites e comparar com a ordem original

**Projeto no Git**
- **Repositório:** `sugestor-hibrido` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Sugere testes de qualidade combinando estatística, regras e LLM local
- **Tópicos (topics):** `data-quality`, `llm`, `profiling`
- **Arquivos principais:**
  - `src/regras.py`, `src/llm.py` e `src/combinar.py`
  - `avaliacao/tabelas/`: tabelas sintéticas com gabarito
  - `app.py`: tela em Streamlit para aceitar ou recusar sugestões
- **O README deve destacar:**
  - Precisão e cobertura dos três sugestores
  - Que dados são enviados ao modelo
- **Commits sugeridos:** `feat: combina regras e LLM`, `feat: confirma sugestão no histórico`, `docs: compara sugestores`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A tabela compara os três métodos e nenhuma linha de dados sai do computador.

#### Semana 169: MLOps: do notebook à produção

**Em palavras simples:** Treinar um modelo é cozinhar uma vez; produção é servir todo dia com a mesma qualidade. MLOps é a receita anotada, a cozinha organizada e o aviso quando algo sai do ponto.

**Tópicos de estudo**
- Pipeline do scikit-learn: preparar os dados e prever como uma peça só
- MLflow: experimentos, parâmetros, métricas e registro de modelos com apelidos (*aliases*)
- Previsão em lote e previsão por API com FastAPI
- Arquivo de modelo é código: por que nunca abrir um `pickle` de origem desconhecida
- Monitorar entrada, previsão e desempenho; quando treinar de novo
- Voltar para a versão anterior com segurança

**Exercícios**
1. Registrar 10 experimentos do detector de anomalias e escolher um com critério escrito antes
2. Servir o modelo por API, com validação de entrada e teste
3. Simular drift, disparar o alerta e treinar uma nova versão
4. Promover a versão nova, encontrar um problema e voltar para a anterior em menos de 5 minutos

**Projeto no Git**
- **Repositório:** `mlops-anomalias` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Ciclo de vida completo de um detector de anomalias com MLflow e FastAPI
- **Tópicos (topics):** `mlops`, `mlflow`, `fastapi`
- **Arquivos principais:**
  - `src/treinar.py`, `src/prever.py` e `src/monitorar.py`
  - `api/main.py`: serviço de previsão
  - `compose.yaml`: API e MLflow
  - `docs/ficha-do-modelo.md`: uso previsto, dados, métricas e limites
- **O README deve destacar:**
  - Desenho do ciclo de vida
  - Como promover e como voltar uma versão
- **Commits sugeridos:** `feat: registra experimentos`, `feat: serve o modelo por API`, `feat: monitora drift`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Outra pessoa treina, serve e volta uma versão seguindo só o README.

#### Semana 170: Pergunte ao Atalaia (checkpoint)

**Em palavras simples:** Você junta as peças: a pessoa pergunta, o Atalaia busca o contexto, calcula, mostra a conta e avisa se a qualidade do dado usado está ruim.

**Tópicos de estudo**
- Arquitetura do módulo `ask`: catálogo, camada semântica, validação e execução
- Juntar a resposta com a qualidade: avisar quando a tabela usada tem teste falhando
- Trocar de modelo sem reescrever o sistema (interface de provedor)
- Quando usar agentes e quando um fluxo fixo basta
- Do protótipo em Streamlit para a tela em React

**Exercícios**
1. Integrar o módulo `ask` ao motor, com o SQL sempre visível
2. Avisar quando a resposta usa uma tabela com falha recente de qualidade
3. Rodar a prova de 50 perguntas da semana 167 no módulo integrado
4. Pedir a 3 pessoas que usem o protótipo e anotar onde elas não confiaram na resposta

**Projeto no Git**
- **Contribuição ao repositório principal:** `atalaia` (já existe: trabalhe em uma branch `feat/semana-170` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `engine/src/atalaia/ask/`: perguntas, validação e execução
  - `engine/tests/ask/`: avaliação e segurança
  - `examples/streamlit-ask/app.py`: protótipo
  - `docs/adr/`: decisão sobre modelo local, provedores e limites
- **O README deve destacar:**
  - Seção 'Pergunte ao Atalaia' com GIF
  - Resultado da avaliação e limitações conhecidas
- **Commits sugeridos:** `feat(ask): responde perguntas com SQL validado`, `feat(ask): avisa sobre qualidade da fonte`, `test(ask): conjunto de referência`
- **Tag/Release:** `v1.3.0` ao concluir
- **Pronto quando:** O módulo passa na prova definida, bloqueia escrita e mostra a origem de cada número.

**Perguntas para se testar**
- Por que o número da resposta precisa vir do banco, e não do modelo?
- Como você prova que uma mudança no prompt melhorou o sistema?
- O que precisa ser monitorado depois que um modelo vai para produção?
- Que proteções continuam valendo mesmo se o modelo for enganado?

**Checkpoint:** v1.3.0 perguntas sobre os dados

**Post no blog:** "Perguntas em português que viram SQL: o que acertou, o que errou e como medi" (seção 3.2).

**Próximo passo sugerido:** faça agora a semana 193 (trilha T27, agentes de IA e MCP) e depois siga para a semana 171.

---

### T24: Engenharia de dados sênior (semanas 171–182)

O Atalaia processa muito em uma máquina só. Esta trilha cobre o que ele não exige, mas que uma pessoa sênior precisa dominar: dados distribuídos, tempo real, nuvem, desenho de sistemas e decisões em equipe. **Estudo e projetos dão a base; a senioridade se completa com tempo de trabalho real**, com sistemas em uso, incidentes e pessoas dependendo de você. Por isso, os exercícios simulam essas situações.

**Recursos sugeridos** (legenda no início desta seção):
- 🎟️ [Data Warehousing Concepts](https://www.datacamp.com/courses/data-warehousing-concepts) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to PySpark](https://www.datacamp.com/courses/introduction-to-pyspark) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to Apache Kafka](https://www.datacamp.com/courses/introduction-to-apache-kafka) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Streaming Concepts](https://www.datacamp.com/courses/streaming-concepts) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Understanding Modern Data Architecture](https://www.datacamp.com/courses/understanding-modern-data-architecture) (DataCamp, em inglês, com opção de tradução, 2 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Livro *Fundamentals of Data Engineering* (Reis e Housley) e livro *Designing Data-Intensive Applications* (Kleppmann)
- 📘 [Técnicas de modelagem dimensional](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling/) (Kimball Group)
- 📘 [Documentação do Apache Spark](https://spark.apache.org/docs/latest/), do [Apache Kafka](https://kafka.apache.org/44/design/design/), do [Apache Iceberg](https://iceberg.apache.org/) e do [Debezium](https://debezium.io/documentation/)
- 📘 [Curso PySpark para Humanos](https://www.youtube.com/playlist?list=PLJg-54gewWI4JUOCIQLWm8SWWTl0OcTVw) (vídeos)
- 📘 [Livro de SRE do Google](https://sre.google/sre-book/table-of-contents/) (gratuito on-line)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 171 | Modelagem dimensional a fundo | `dw-vendas-sintetico` |
| 172 | Spark: fundamentos | `spark-lab` (pasta `01-fundamentos`) |
| 173 | Spark: desempenho | `spark-lab` (pasta `02-desempenho`) |
| 174 | Tabelas abertas: Iceberg e Delta | `lakehouse-iceberg` |
| 175 | Kafka na prática | `eventos-kafka` |
| 176 | Processamento em tempo real | `eventos-kafka` v0.2 |
| 177 | CDC e reprocessamento | `cdc-postgres` |
| 178 | Nuvem para dados | `nuvem-dados-lab` |
| 179 | Infraestrutura como código e entrega contínua | `nuvem-dados-lab` v0.2 |
| 180 | Desenho de sistemas de dados | `desenhos-de-sistemas` |
| 181 | Confiabilidade, incidentes e custo | `operacao-de-dados` |
| 182 (checkpoint) | Projeto final e liderança técnica | `plataforma-de-dados-completa` |

#### Semana 171: Modelagem dimensional a fundo

**Em palavras simples:** Modelar é decidir o que cada linha significa. Se a linha da tabela de vendas é "um item de um pedido", todas as contas seguintes dependem dessa frase.

**Tópicos de estudo**
- Processo de negócio, grão, dimensões e fatos, nessa ordem
- Tipos de fato: transação, foto periódica e foto acumulada
- Medidas aditivas, semiaditivas e não aditivas
- Dimensões conformadas, chave substituta e histórico (SCD tipos 1, 2 e 3)
- Fato que chega atrasado e membro desconhecido
- Data Vault e tabela larga: quando considerar

**Exercícios**
1. Escrever o grão de 5 processos em uma frase cada, antes de criar qualquer tabela
2. Carregar uma dimensão de clientes com SCD tipo 2 e provar que uma venda antiga continua ligada ao endereço antigo
3. Tratar uma venda que chega antes do cadastro do cliente
4. Mostrar por que somar saldo diário ao longo do mês dá um número errado

**Projeto no Git**
- **Repositório:** `dw-vendas-sintetico` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Modelo dimensional de vendas com dbt, DuckDB e histórico SCD tipo 2
- **Tópicos (topics):** `dimensional-modeling`, `dbt`, `duckdb`
- **Arquivos principais:**
  - `gerador/`: dados sintéticos com mudanças ao longo do tempo
  - `models/`: camadas de preparação, dimensões e fatos
  - `docs/grao.md`: grão e medidas de cada fato
  - `tests/`: unicidade do grão e integridade referencial
- **O README deve destacar:**
  - Diagrama estrela
  - 5 perguntas de negócio respondidas
- **Commits sugeridos:** `docs: define o grão dos fatos`, `feat: dimensão de clientes com histórico`, `test: garante o grão`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Todos os testes de grão passam e o histórico de um cliente pode ser reconstruído.

#### Semana 172: Spark: fundamentos

**Em palavras simples:** O Spark divide uma tabela enorme em fatias e manda cada fatia para um trabalhador. Compensa quando os dados não cabem bem em uma máquina; em arquivos menores, o DuckDB costuma ser mais simples.

**Tópicos de estudo**
- Driver, executors, jobs, stages e tasks
- DataFrame, Spark SQL e avaliação preguiçosa
- Partições e transformações estreitas e largas
- Ler e gravar Parquet particionado
- Funções nativas no lugar de UDFs em Python
- Quando escolher Spark e quando ficar com DuckDB ou Polars

**Exercícios**
1. Refazer 10 consultas do `sql-lab` em PySpark e conferir se os resultados batem
2. Abrir a Spark UI e localizar jobs, stages e tasks de uma consulta
3. Rodar a mesma agregação com UDF em Python e com função nativa e medir
4. Comparar Spark local e DuckDB em 3 tamanhos de dados e escrever a conclusão

**Projeto no Git**
- **Repositório:** `spark-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Exercícios de PySpark, dos fundamentos ao ajuste de desempenho
- **Tópicos (topics):** `spark`, `pyspark`, `data-engineering`
- **Arquivos principais:**
  - `01-fundamentos/`: consultas e testes
  - `dados/gerar.py`: dados sintéticos em três tamanhos
  - `compose.yaml`: ambiente reproduzível
- **O README deve destacar:**
  - Tabela Spark e DuckDB, com máquina e método
  - Imagem da Spark UI comentada
- **Commits sugeridos:** `feat: consultas básicas em pyspark`, `perf: compara udf e função nativa`, `docs: quando usar spark`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** As consultas têm teste e o README explica a escolha de motor com números.

#### Semana 173: Spark: desempenho

**Em palavras simples:** Quase toda lentidão no Spark é mudança de casa: dados viajando entre máquinas. Seu trabalho é viajar menos e dividir a carga por igual.

**Tópicos de estudo**
- Shuffle: por que `join` e `groupBy` custam caro
- Broadcast join
- Dados desbalanceados (*skew*) e como enxergá-los na Spark UI
- Execução adaptativa (AQE)
- Número e tamanho de partições; problema dos arquivos pequenos
- Cache, memória e derramamento em disco

**Exercícios**
1. Criar uma chave com 80% das linhas e observar a task lenta
2. Corrigir o desbalanceamento de duas formas e comparar
3. Trocar um join comum por broadcast e explicar os dois planos com `explain()`
4. Gravar 10 mil arquivos pequenos, medir a leitura, compactar e medir de novo

**Projeto no Git**
- **Repositório:** `spark-lab` (já existe: trabalhe em uma branch `feat/semana-173` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `02-desempenho/skew.py`, `joins.py` e `arquivos_pequenos.py`
  - `02-desempenho/relatorio.md`: hipótese, medida e conclusão de cada caso
- **O README deve destacar:**
  - Antes e depois de cada otimização
  - Uma tentativa que não ajudou
- **Commits sugeridos:** `perf: corrige chave desbalanceada`, `perf: usa broadcast join`, `docs: relatório de desempenho`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** Cada ganho tem plano de execução e tempo antes e depois.

#### Semana 174: Tabelas abertas: Iceberg e Delta

**Em palavras simples:** Um data lake é uma pasta cheia de arquivos. Iceberg e Delta acrescentam um caderno de registros que diz quais arquivos formam a tabela agora e como ela era ontem.

**Tópicos de estudo**
- Metadados, snapshots e manifestos
- Transações, evolução de esquema e viagem no tempo
- Particionamento oculto do Iceberg
- Atualizar e apagar linhas: cópia na escrita e junção na leitura
- Manutenção: compactar arquivos e expirar snapshots
- Catálogos e leitura da mesma tabela por mais de um motor

**Exercícios**
1. Gravar 5 versões de uma tabela, consultar a segunda e desfazer uma carga ruim
2. Adicionar e renomear uma coluna sem reescrever os dados
3. Ler a mesma tabela com Spark e com DuckDB
4. Simular duas escritas ao mesmo tempo e explicar o resultado

**Projeto no Git**
- **Repositório:** `lakehouse-iceberg` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Lakehouse local com Iceberg: histórico, manutenção e dois motores
- **Tópicos (topics):** `iceberg`, `lakehouse`, `spark`
- **Arquivos principais:**
  - `compose.yaml`: armazenamento compatível com S3, catálogo e Spark
  - `jobs/`: carga, correção e manutenção
  - `docs/anatomia.md`: o que muda nos arquivos a cada operação
- **O README deve destacar:**
  - Linha do tempo das versões
  - Comparação curta entre Iceberg e Delta
- **Commits sugeridos:** `feat: cria tabela iceberg`, `feat: desfaz carga ruim`, `chore: agenda manutenção`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Uma carga errada é desfeita com um comando documentado.

**Próximo passo sugerido:** faça agora as semanas 191 e 192 (trilha T26, Databricks) e depois volte para a semana 175.

#### Semana 175: Kafka na prática

**Em palavras simples:** O Kafka é um diário de acontecimentos: quem produz escreve no fim, e cada grupo de leitores marca a página em que parou.

**Tópicos de estudo**
- Tópico, partição, offset, réplica e retenção
- Chave da mensagem e ordem dentro da partição
- Grupos de consumidores e atraso (*lag*)
- Entrega no máximo uma vez, pelo menos uma vez e exatamente uma vez
- Contrato de evento, Avro ou JSON Schema e compatibilidade
- Mensagens com defeito: fila de descarte (*dead letter*)

**Exercícios**
1. Produzir 1 milhão de eventos sintéticos de pedidos e medir a vazão
2. Derrubar um consumidor no meio e provar que nenhum pedido foi perdido
3. Tornar o consumidor idempotente e provar que repetição não duplica resultado
4. Publicar uma versão incompatível do contrato e fazer a CI recusar

**Projeto no Git**
- **Repositório:** `eventos-kafka` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Eventos de pedidos com Kafka, contratos e consumidor idempotente
- **Tópicos (topics):** `kafka`, `streaming`, `data-contracts`
- **Arquivos principais:**
  - `produtor/` e `consumidor/`
  - `contratos/pedido.v1.json`
  - `tests/`: queda, repetição e mensagem inválida
- **O README deve destacar:**
  - Garantia de entrega escolhida e por quê
  - Resultado do teste de queda
- **Commits sugeridos:** `feat: produz eventos de pedidos`, `feat: consumidor idempotente`, `test: queda do consumidor`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Queda e repetição não mudam o total final de pedidos.

#### Semana 176: Processamento em tempo real

**Em palavras simples:** Em tempo real, os dados chegam fora de ordem, como cartas atrasadas. Você define até quando espera antes de fechar a conta de cada janela.

**Tópicos de estudo**
- Hora do evento e hora do processamento
- Janelas fixas, deslizantes e de sessão
- Marca d'água (*watermark*) e dados atrasados
- Estado, checkpoint e recuperação
- Spark Structured Streaming; Flink: noções e quando considerar
- Testes de qualidade em fluxo: volume, atraso e esquema por janela

**Exercícios**
1. Contar pedidos por janela de 5 minutos com eventos fora de ordem
2. Variar a marca d'água e registrar quantos eventos ficam de fora
3. Reiniciar o processamento e conferir se o total continua certo
4. Emitir alerta quando uma janela vier com volume anormal

**Projeto no Git**
- **Repositório:** `eventos-kafka` (já existe: trabalhe em uma branch `feat/semana-176` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `fluxo/janelas.py`: agregação por janela
  - `fluxo/qualidade.py`: testes por janela
  - `painel/app.py`: acompanhamento em Streamlit
- **O README deve destacar:**
  - Desenho da linha do tempo com um evento atrasado
  - Efeito da marca d'água nos resultados
- **Commits sugeridos:** `feat: agrega por janela de evento`, `feat: testa qualidade por janela`, `docs: explica dados atrasados`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** O total após reiniciar é igual ao total sem interrupção.

#### Semana 177: CDC e reprocessamento

**Em palavras simples:** CDC é acompanhar o diário do banco e copiar só o que mudou, inclusive o que foi apagado, sem reler a tabela inteira.

**Tópicos de estudo**
- Carga completa, incremental por data e captura de mudanças (CDC)
- Log do PostgreSQL e Debezium
- Foto inicial, atualizações e exclusões
- `MERGE` idempotente no destino
- Reprocessar um período (*backfill*) sem parar o dia a dia
- Conciliação entre origem e destino

**Exercícios**
1. Mostrar uma exclusão que a carga por data não percebe e o CDC percebe
2. Aplicar o mesmo lote duas vezes e provar que nada muda
3. Reprocessar 30 dias em fatias, com registro de progresso
4. Conciliar origem e destino por contagem, soma e amostra

**Projeto no Git**
- **Repositório:** `cdc-postgres` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Captura de mudanças do PostgreSQL até um lakehouse, com conciliação
- **Tópicos (topics):** `cdc`, `debezium`, `postgresql`
- **Arquivos principais:**
  - `compose.yaml`: PostgreSQL, Kafka e Debezium
  - `jobs/aplicar_mudancas.py` e `jobs/reprocessar.py`
  - `conciliacao/`: comparação entre origem e destino
- **O README deve destacar:**
  - Caminho de uma linha alterada, do banco ao destino
  - Roteiro de reprocessamento
- **Commits sugeridos:** `feat: captura mudanças`, `feat: aplica merge idempotente`, `feat: concilia origem e destino`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Inserção, atualização e exclusão chegam ao destino e a conciliação fecha.

#### Semana 178: Nuvem para dados

**Em palavras simples:** Nuvem é alugar computadores e serviços por uso. O segredo sênior é dar só a permissão necessária e saber quanto custa antes de ligar.

**Pacote de estudante:** semana de ativar o Azure for Students e a licença da LocalStack (seção 1.3). Os 12 meses do crédito do Azure começam quando você ativa.

**Tópicos de estudo**
- Regiões, zonas, redes, sub-redes e pontos de acesso privados
- Armazenamento de objetos: classes, ciclo de vida e versionamento
- Identidade e permissões: menor privilégio, papéis e credenciais temporárias
- Warehouses gerenciados e preço por consulta ou por tempo
- Alerta de orçamento e etiquetas de custo
- Equivalências entre AWS, Google Cloud e Azure

**Exercícios**
1. Escolher uma nuvem, ativar o alerta de orçamento **antes** de criar qualquer recurso e registrar os limites da conta gratuita
2. Criar um armazenamento privado e uma permissão que só lê uma pasta
3. Estimar o custo mensal de guardar 1 TB e consultar 100 GB por dia, com a fonte dos preços
4. Testar o mesmo código contra um emulador local, como Floci ou `moto`, e anotar o que ele não reproduz

**Projeto no Git**
- **Repositório:** `nuvem-dados-lab` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Laboratório de dados na nuvem com menor privilégio e custo controlado
- **Tópicos (topics):** `cloud`, `iam`, `finops`
- **Arquivos principais:**
  - `src/`: carga para o armazenamento de objetos
  - `docs/permissoes.md`: quem acessa o quê
  - `docs/custos.md`: estimativa e fontes
- **O README deve destacar:**
  - Desenho da arquitetura
  - Como apagar tudo no fim
- **Commits sugeridos:** `feat: envia dados ao armazenamento`, `docs: matriz de permissões`, `docs: estimativa de custo`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Não há chave no repositório, o alerta de orçamento existe e os recursos foram apagados.

#### Semana 179: Infraestrutura como código e entrega contínua

**Em palavras simples:** Em vez de clicar no painel da nuvem, você descreve o ambiente em arquivos. Assim ele pode ser revisado, repetido e desfeito.

**Tópicos de estudo**
- Terraform e OpenTofu: provedores, recursos, variáveis e módulos
- Estado remoto, trava e segredos no estado
- `plan` no pull request e `apply` com aprovação
- Ambientes de desenvolvimento, homologação e produção
- Entrega de pipelines: teste de dados, publicação gradual e volta atrás
- Desvio entre o código e o ambiente real (*drift* de infraestrutura)

**Exercícios**
1. Recriar o ambiente da semana 178 por código e apagá-lo com um comando
2. Transformar o armazenamento em um módulo usado por dois ambientes
3. Mudar algo no painel e encontrar a diferença com `plan`
4. Montar a CI que mostra o plano e exige aprovação

**Projeto no Git**
- **Repositório:** `nuvem-dados-lab` (já existe: trabalhe em uma branch `feat/semana-179` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `infra/modulos/` e `infra/ambientes/`
  - `.github/workflows/infra.yml`: verificação e plano
  - `docs/voltar-atras.md`: como desfazer uma publicação
- **O README deve destacar:**
  - Como criar e destruir o ambiente
  - Fluxo de aprovação
- **Commits sugeridos:** `feat: cria módulo de armazenamento`, `ci: mostra plano no pull request`, `docs: roteiro para voltar atrás`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** O ambiente nasce e morre só com código, sem segredo versionado.

#### Semana 180: Desenho de sistemas de dados

**Em palavras simples:** Desenhar um sistema é fazer boas perguntas antes de escolher ferramentas: quanto dado, com que pressa, quem usa e o que acontece quando falha.

**Tópicos de estudo**
- Requisitos: volume, frescor, consistência, privacidade e orçamento
- Contas de estimativa: linhas por dia, armazenamento e vazão
- Lote, tempo real e desenho misto
- Replicação, particionamento e consistência
- Pontos únicos de falha e degradação controlada
- Documento de desenho: alternativas, riscos e plano de migração

**Exercícios**
1. Estimar armazenamento e vazão de 50 milhões de eventos por dia, mostrando as contas
2. Desenhar 3 sistemas: vendas diárias, fraude em segundos e catálogo de uma empresa
3. Para cada desenho, defender uma alternativa mais simples
4. Explicar um dos desenhos em 45 minutos, em voz alta, e revisar o que ficou confuso

**Projeto no Git**
- **Repositório:** `desenhos-de-sistemas` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Estudos de desenho de sistemas de dados, com contas e alternativas
- **Tópicos (topics):** `system-design`, `data-engineering`, `architecture`
- **Arquivos principais:**
  - `01-vendas.md`, `02-fraude.md` e `03-catalogo.md`
  - `modelo-documento-de-desenho.md`
- **O README deve destacar:**
  - Índice com o problema de cada caso
  - O que mudou depois da revisão
- **Commits sugeridos:** `docs: desenho do caso de vendas`, `docs: compara lote e tempo real`, `docs: aplica revisão`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Cada caso tem contas, falhas previstas e uma alternativa recusada com motivo.

#### Semana 181: Confiabilidade, incidentes e custo

**Em palavras simples:** Sistemas falham. A diferença está em combinar o que é aceitável, perceber cedo, consertar com calma e mudar algo para não repetir.

**Tópicos de estudo**
- SLI, SLO e margem de erro aplicados a frescor e qualidade
- Alertas que pedem ação e roteiros de operação
- Papéis e comunicação em um incidente
- Análise pós-incidente sem culpados
- Custo por pipeline, por consulta e por equipe (FinOps)
- Recuperação de desastre: quanto se pode perder (RPO) e em quanto tempo voltar (RTO)

**Exercícios**
1. Definir 3 SLOs para uma tabela importante e calcular a margem de erro mensal
2. Simular uma carga duplicada, medir o tempo até perceber e escrever a análise
3. Restaurar um backup em ambiente vazio e cronometrar
4. Encontrar o pipeline mais caro de um conjunto sintético e propor corte com o efeito esperado

**Projeto no Git**
- **Repositório:** `operacao-de-dados` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** SLOs, roteiros, simulação de incidentes e custo de pipelines
- **Tópicos (topics):** `sre`, `data-observability`, `finops`
- **Arquivos principais:**
  - `slos/`: definição e cálculo
  - `roteiros/`: carga atrasada, duplicada e com esquema quebrado
  - `incidentes/2026-exemplo.md`: análise de um incidente simulado
- **O README deve destacar:**
  - Linha do tempo do incidente
  - Ações com responsável e prazo
- **Commits sugeridos:** `docs: define SLOs`, `docs: roteiro de carga duplicada`, `docs: análise do incidente simulado`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Outra pessoa resolve a falha simulada usando só o roteiro.

#### Semana 182: Projeto final e liderança técnica (checkpoint)

**Em palavras simples:** Você fecha o ciclo com uma plataforma de ponta a ponta e com o que mais diferencia uma pessoa sênior: explicar escolhas, ouvir e fazer outras pessoas avançarem.

**Tópicos de estudo**
- Proposta técnica (RFC): problema, opções, decisão e consequências
- Revisão de código e de desenho com respeito e clareza
- Dividir um projeto grande em entregas pequenas
- Traduzir problema técnico em impacto para o negócio
- Mentoria e documentação que evita interrupções
- Entrevista sênior: histórias com situação, ação e resultado medido

**Exercícios**
1. Integrar eventos, CDC, lakehouse, dbt, Airflow, Atalaia e um painel em Streamlit em um ambiente reproduzível
2. Injetar 5 falhas e mostrar como o Atalaia percebe cada uma
3. Pedir revisão do documento de desenho a 2 pessoas e responder a cada comentário
4. Preparar uma apresentação de 15 minutos para quem não programa

**Projeto no Git**
- **Repositório:** `plataforma-de-dados-completa` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Plataforma de dados de ponta a ponta com qualidade medida pelo Atalaia
- **Tópicos (topics):** `data-platform`, `data-engineering`, `portfolio`
- **Arquivos principais:**
  - `docs/desenho.md`: proposta, alternativas e riscos
  - `compose.yaml` e `infra/`
  - `pipelines/`, `modelos/` e `qualidade/`
  - `falhas/`: roteiro para injetar cada defeito
- **O README deve destacar:**
  - Desenho da arquitetura e vídeo de até 3 minutos
  - Falha, detecção e tempo de resposta
  - Custos e limites
- **Commits sugeridos:** `docs: proposta da plataforma`, `feat: integra fluxo de ponta a ponta`, `test: injeta cinco falhas`
- **Tag/Release:** `v1.0.0` ao concluir
- **Pronto quando:** Sobe com um comando, detecta as 5 falhas e o desenho foi revisado por outra pessoa.

**Perguntas para se testar**
- Quando Spark é a escolha errada?
- O que garante que reprocessar um dia não duplica dados?
- Como você explicaria a uma diretora por que um painel ficou errado?
- Que parte do seu desenho falha primeiro se o volume crescer 10 vezes?

**Checkpoint:** `plataforma-de-dados-completa`

**Post no blog:** "Do primeiro comando a uma plataforma de dados completa: decisões, falhas e números" (seção 3.2).

### T25: Nuvem na prática com AWS (semanas 183–190)

A semana 178 apresenta as três nuvens. Aqui você escolhe uma e vai a fundo: **AWS**. Em 8 semanas, um arquivo de vendas entra em um lado e sai do outro como uma tabela conferida, sem nenhum servidor para cuidar.

**Por que AWS?**

| | AWS | Azure | Google Cloud |
|---|---|---|---|
| Uso no trabalho por quem é da área de dados no Brasil ([State of Data 2025-26](https://cv10x.escoladados.com/mercado/estado-dos-dados), recalculado pela Escola de Dados) | **48,3%** | 34,8% | 30,9% |
| Para estudar sem gastar | [US$ 100, e até mais US$ 100 por tarefas](https://aws.amazon.com/free/free-tier-faqs/), por 6 meses | [US$ 200 por 30 dias](https://azure.microsoft.com/en-us/pricing/free-trial-faq/), ou US$ 100 por 12 meses para estudantes (seção 1.3) | [US$ 300 por 90 dias](https://cloud.google.com/signup-faqs?hl=en), ou só o [BigQuery, sem prazo](https://docs.cloud.google.com/bigquery/docs/sandbox) |
| Cartão | Não é pedido à maioria das contas novas | De crédito, no Brasil. A conta de estudante não pede | Pede para os US$ 300. O BigQuery sozinho não pede |
| Se o crédito acabar | No plano gratuito, a conta é suspensa e **não cobra** | A conta é desativada, se você não mudar de plano | Não cobra, se você não ativar a conta paga |

A pesquisa mostra o que as pessoas **usam**, e não o número de vagas abertas: não encontrei uma contagem de vagas com método explicado. Se a vaga que você quer pede outra nuvem, as ideias são as mesmas e mudam os nomes.

**Quando fazer:** depois da semana 179, porque a trilha usa Terraform, Spark e Iceberg. Pode vir antes da semana 180 ou depois da 182. **Só crie a conta na AWS no dia em que começar a semana 183**: os 6 meses contam a partir dali, e a trilha dura cerca de 2.

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [AWS Educate](https://aws.amazon.com/pt/education/awseducate/) (gratuito, sem cartão, com laboratórios, em inglês e com parte em português): selo digital
- 🎟️ [AWS Security and Cost Management Concepts](https://www.datacamp.com/courses/aws-security-and-cost-management) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Introduction to AWS Boto in Python](https://www.datacamp.com/courses/introduction-to-aws-boto-in-python) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Serverless Applications with AWS Lambda](https://www.datacamp.com/courses/serverless-applications-with-aws-lambda) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Monitoring and Troubleshooting AWS](https://www.datacamp.com/courses/monitoring-and-troubleshooting-aws) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Streaming Data with AWS Kinesis and Lambda](https://www.datacamp.com/courses/streaming-data-with-aws-kinesis-and-lambda) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 💳 [AWS Certified Data Engineer – Associate](https://aws.amazon.com/certification/certified-data-engineer-associate/) (US$ 150, prova em inglês, opcional)
- 📘 Documentação do [Athena](https://docs.aws.amazon.com/athena/latest/ug/what-is.html), do [Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html), do [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), do [Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html) e do [Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 183 | Conta segura e gasto sob controle | `feira-na-aws` v0.1 |
| 184 | Lago de dados com S3 e Athena | `feira-na-aws` v0.2 |
| 185 | Tabelas Iceberg no Athena | `feira-na-aws` v0.3 |
| 186 | Arquivos que se processam sozinhos: SQS e Lambda | `feira-na-aws` v0.4 |
| 187 | Spark sem servidor: AWS Glue | `feira-na-aws` v0.5 |
| 188 | Fluxo diário com teste de qualidade: Step Functions | `feira-na-aws` v0.6 |
| 189 | Armazém de dados: Redshift Serverless | `feira-na-aws` v0.7 |
| 190 (checkpoint) | A plataforma inteira na nuvem | `feira-na-aws` v1.0 |

#### Semana 183: Conta segura e gasto sob controle

**Em palavras simples:** Antes de ligar qualquer coisa na nuvem, você tranca a porta e põe um limite no gasto. É uma semana sem dados, e é a que evita sustos.

**Tópicos de estudo**
- Conta raiz, usuário de trabalho e segundo fator (MFA)
- Plano gratuito e plano pago: créditos, prazos e o que acontece no fim
- Entrar pelo terminal com `aws login`, sem chave fixa
- Orçamento e alerta antes dos créditos
- Etiquetas para achar e apagar tudo
- Criar no começo do dia e destruir no fim

**Exercícios**
1. Criar a conta, ligar o MFA na conta raiz e nunca mais usá-la no dia a dia
2. Criar o usuário de trabalho e entrar com `aws login`, sem gerar chave de acesso
3. Criar o orçamento por código e conferir se o e-mail do alerta está certo
4. Escrever `docs/custos.md` com o saldo de créditos, a data em que o plano acaba e o que cobra parado

**Projeto no Git**
- **Repositório:** `feira-na-aws` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Plataforma de dados sem servidor na AWS, com qualidade, custo controlado e infraestrutura como código
- **Tópicos (topics):** `aws`, `data-engineering`, `terraform`, `iceberg`
- **Arquivos principais:**
  - `infra/conta/`: orçamento e alertas
  - `ferramentas/sobras.py`: lista o que ainda está ligado
  - `docs/custos.md`: créditos, prazos e preços com fonte
- **O README deve destacar:**
  - Como criar e apagar tudo
  - Quanto custou cada semana
- **Commits sugeridos:** `feat: cria orçamento com alerta`, `feat: lista recursos que sobraram`, `docs: anota créditos e prazos`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** A conta raiz tem MFA, não existe chave de acesso, o orçamento foi criado por código e o repositório não mostra o seu e-mail.

#### Semana 184: Lago de dados com S3 e Athena

**Em palavras simples:** Os arquivos ficam guardados em um lugar barato, e você faz perguntas em SQL direto neles. Paga pelo que a pergunta lê, então ler menos é economizar.

**Tópicos de estudo**
- Bucket do lago: pastas, bloqueio público e prazo de validade
- Glue Data Catalog: a ficha que descreve cada tabela
- Athena: SQL sobre arquivos e cobrança por dado lido
- CSV e Parquet na conta do fim do mês
- Partições e projeção de partições
- Grupo de trabalho com limite de leitura por consulta

**Exercícios**
1. Gerar 3 milhões de vendas em CSV e em Parquet e enviar as duas versões
2. Criar as duas tabelas e rodar a mesma pergunta em cada uma, anotando os MB lidos e o preço
3. Repetir com e sem filtro de dia e explicar a diferença
4. Baixar o limite do grupo de trabalho para o mínimo aceito e provocar um cancelamento

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-184` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `gerador/vendas.py`: dados inventados
  - `infra/plataforma/lago.tf`: bucket, catálogo e grupo de trabalho
  - `sql/01-tabelas.sql`
  - `ferramentas/consulta.py`: roda o SQL e mostra o preço
- **O README deve destacar:**
  - Tabela com MB lidos e preço: CSV, Parquet e Parquet com filtro
  - Por que as pastas têm esses nomes
- **Commits sugeridos:** `feat: gera vendas em dois formatos`, `feat: cria lago e catálogo`, `docs: compara o custo das consultas`
- **Tag/Release:** `v0.2.0` ao concluir
- **Pronto quando:** A mesma pergunta aparece medida nos dois formatos, e `terraform destroy` apaga tudo.

#### Semana 185: Tabelas Iceberg no Athena

**Em palavras simples:** Com arquivos soltos, corrigir uma linha é reescrever tudo à mão. O Iceberg dá aos arquivos do lago os poderes de um banco: corrigir, desfazer e voltar no tempo.

**Tópicos de estudo**
- O que o Iceberg acrescenta aos arquivos Parquet no S3
- `MERGE` para corrigir e acrescentar de uma vez
- Fotos da tabela e consulta ao passado
- Arquivos pequenos: `OPTIMIZE` e `VACUUM`
- Particionar por mês sem criar coluna nova
- S3 Tables: quando deixar a manutenção com a AWS

**Exercícios**
1. Criar uma tabela Iceberg de preços e aplicar uma lista de correções com `MERGE`, duas vezes, sem duplicar
2. Apagar linhas de propósito e recuperá-las de uma foto antiga
3. Fazer 20 inserções pequenas, contar os arquivos, compactar e contar de novo
4. Descobrir o que o `VACUUM` impede de fazer depois

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-185` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `sql/02-painel.sql`: tabela que alimenta o painel
  - `sql/precos/`: criação, correção e recuperação
  - `docs/manutencao.md`: quando compactar e quanto guardar
- **O README deve destacar:**
  - Passo a passo da recuperação de um erro
  - Número de arquivos antes e depois
- **Commits sugeridos:** `feat: tabela de preços em iceberg`, `feat: aplica correções com merge`, `docs: rotina de manutenção`
- **Tag/Release:** `v0.3.0` ao concluir
- **Pronto quando:** Rodar a correção duas vezes dá o mesmo resultado, e as linhas apagadas voltaram.

#### Semana 186: Arquivos que se processam sozinhos: SQS e Lambda

**Em palavras simples:** Alguém solta um arquivo na pasta de entrada e, segundos depois, ele já foi conferido e separado. Nenhum computador ficou ligado esperando.

**Tópicos de estudo**
- Eventos do S3: a pasta que avisa
- Fila entre o aviso e a função
- Lambda: tempo, memória e papel com menor privilégio
- A mesma mensagem pode chegar duas vezes
- Quarentena para linhas ruins e fila de erros para arquivos ruins
- Devolver só o que falhou

**Exercícios**
1. Escrever a função que separa linhas boas e ruins, com testes, sem tocar na AWS
2. Ligar o bucket, a fila e a função, e enviar um arquivo com 3 linhas, uma delas ruim
3. Enviar um arquivo ilegível e acompanhar o caminho dele até a fila de erros
4. Tirar da função a permissão de escrever e ler o erro no CloudWatch

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-186` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `ingestao/separar.py`
  - `tests/test_separar.py`
  - `infra/plataforma/ingestao.tf`
  - `docs/fila-de-erros.md`: o que fazer quando há mensagem nela
- **O README deve destacar:**
  - Desenho do caminho de um arquivo
  - O que acontece com linha ruim e com arquivo ruim
- **Commits sugeridos:** `feat: separa linhas boas e ruins`, `feat: fila e função`, `docs: roteiro da fila de erros`
- **Tag/Release:** `v0.4.0` ao concluir
- **Pronto quando:** Nenhuma linha some: boas mais ruins é igual ao total, mesmo enviando o arquivo duas vezes.

#### Semana 187: Spark sem servidor: AWS Glue

**Em palavras simples:** O Glue empresta um grupo de computadores com Spark por alguns minutos e depois os devolve. Você escreve a transformação e testa tudo no seu computador antes de pagar por ele.

**Tópicos de estudo**
- O que é um job do Glue e quanto custa uma DPU
- Transformação em funções, separada do que é da AWS
- Testar no computador com a mesma versão do Spark
- Escrever em Iceberg pelo catálogo do Glue
- Chegada atrasada e correção de venda
- Lambda, Athena ou Glue: qual usar

**Exercícios**
1. Escrever os testes de repetição, correção e arquivo atrasado antes do job
2. Fazer os testes passarem no computador, com Spark e Iceberg locais
3. Rodar o job na AWS uma vez, anotar as DPUs e os segundos e calcular o preço
4. Fazer a mesma limpeza com SQL no Athena e dizer qual você manteria

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-187` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `etl/vendas.py`
  - `tests/test_etl.py`
  - `infra/plataforma/etl.tf`
  - `docs/adr/0001-glue-ou-athena.md`
- **O README deve destacar:**
  - Como rodar os testes sem conta na AWS
  - Preço medido de uma execução
- **Commits sugeridos:** `test: regras da carga de vendas`, `feat: job do glue com merge`, `docs: escolha entre glue e athena`
- **Tag/Release:** `v0.5.0` ao concluir
- **Pronto quando:** Os testes passam sem internet da AWS, e rodar o job duas vezes não muda a tabela.

#### Semana 188: Fluxo diário com teste de qualidade: Step Functions

**Em palavras simples:** Um maestro chama cada etapa na ordem, espera, tenta de novo e avisa. Entre juntar e publicar há um porteiro: dado reprovado não chega ao painel.

**Tópicos de estudo**
- Máquina de estados: tarefa, escolha, nova tentativa e captura de erro
- Esperar um job terminar com `.sync`
- Escrever, conferir e só então publicar
- Aviso por e-mail com SNS
- Agendar no fuso de São Paulo
- Step Functions ou Airflow

**Exercícios**
1. Desenhar o fluxo no papel, com os caminhos de erro, antes de abrir o editor
2. Testar no computador os três finais: publicou, reprovou e quebrou
3. Trocar os testes de qualidade em SQL por uma execução do Atalaia e comparar os resultados
4. Provocar uma reprovação na AWS e conferir que o painel continua com o número de ontem

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-188` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `infra/plataforma/fluxo.asl.json` e `fluxo.tf`
  - `sql/conferir.sql` e `sql/publicar.sql`
  - `tests/test_fluxo.py`
- **O README deve destacar:**
  - Imagem do fluxo, tirada do painel do Step Functions
  - Lista dos testes que barram a publicação
- **Commits sugeridos:** `feat: fluxo diário`, `feat: barra publicação com dado ruim`, `test: três finais do fluxo`
- **Tag/Release:** `v0.6.0` ao concluir
- **Pronto quando:** Um dado ruim gera e-mail e não muda a tabela do painel.

#### Semana 189: Armazém de dados: Redshift Serverless

**Em palavras simples:** O Athena cobra por pergunta, e o Redshift cobra por minuto acordado. Para poucas perguntas, vence o primeiro. Para muita gente perguntando o dia todo, o segundo.

**Tópicos de estudo**
- Armazém e lago: o que cada um faz melhor
- RPU, cobrança mínima e limite de uso por dia
- Ler as tabelas Iceberg sem copiar
- Copiar para dentro: chave de distribuição e de ordenação
- Visão materializada para o painel
- A conta: a partir de quantas consultas compensa

**Exercícios**
1. Calcular, antes de criar, quanto custa um painel que recarrega a cada minuto
2. Criar o Redshift com limite diário, consultar a tabela do lago e anotar o tempo
3. Copiar a tabela para dentro, criar a visão materializada e medir de novo
4. Apagar o Redshift no mesmo dia e conferir a cobrança no dia seguinte

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-189` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `infra/plataforma/armazem.tf`, desligado por padrão
  - `sql/redshift/`
  - `ferramentas/preco.py`: compara Athena e Redshift
  - `docs/adr/0002-athena-ou-redshift.md`
- **O README deve destacar:**
  - Tabela com tempo e preço dos três jeitos
  - Quando você trocaria de escolha
- **Commits sugeridos:** `feat: redshift com limite diário`, `feat: compara preço de athena e redshift`, `docs: escolha do armazém`
- **Tag/Release:** `v0.7.0` ao concluir
- **Pronto quando:** A escolha está escrita com números medidos, e o Redshift foi apagado.

#### Semana 190: A plataforma inteira na nuvem (checkpoint)

**Em palavras simples:** Você junta as peças, quebra cada uma de propósito e mostra que a plataforma percebe. Depois apaga tudo com um comando, com o custo anotado.

**Tópicos de estudo**
- O caminho completo de uma venda, do arquivo ao painel
- Integração contínua sem credencial da nuvem
- Cinco falhas e quem percebe cada uma
- Custo por mês da plataforma, ligada de verdade
- O que a certificação AWS Data Engineer Associate cobra além desta trilha
- Contar o projeto em uma entrevista

**Exercícios**
1. Subir tudo do zero em uma pasta limpa, seguindo só o seu README, e cronometrar
2. Provocar as 5 falhas e anotar quem percebeu e em quanto tempo
3. Estimar o custo mensal com 1 arquivo por hora e com 1.000 arquivos por hora
4. Responder às questões oficiais de amostra da certificação, ou a uma lista parecida, e marcar os assuntos fracos

**Projeto no Git**
- **Repositório:** `feira-na-aws` (já existe: trabalhe em uma branch `feat/semana-190` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `Makefile`: subir, enviar, rodar e apagar
  - `.github/workflows/testes.yml`
  - `falhas/provocar.py`
  - `docs/desenho.md`, `docs/roteiro.md` e `docs/custos.md`
- **O README deve destacar:**
  - Desenho da arquitetura e vídeo de até 3 minutos
  - Tabela de falhas: quem percebeu e em quanto tempo
  - Custo real das 8 semanas
- **Commits sugeridos:** `feat: sobe e apaga com um comando`, `test: injeta cinco falhas`, `docs: desenho, roteiro e custos`
- **Tag/Release:** `v1.0.0` ao concluir
- **Pronto quando:** Outra pessoa entende o projeto só pelo README, as 5 falhas foram percebidas e não sobrou nenhum recurso ligado.

**Perguntas para se testar**
- Por que filtrar pelo dia deixa a consulta mais barata?
- O que acontece se o mesmo arquivo chegar duas vezes?
- Quando você trocaria o Athena pelo Redshift?
- Qual permissão a função Lambda tem, e por que só essa?

**Checkpoint:** `feira-na-aws` v1.0

**Post no blog:** "Uma plataforma de dados na AWS: desenho, falhas e a conta" (seção 3.2).

---

### T26: Databricks na prática (semanas 191–192)

O Databricks é uma plataforma na nuvem construída em volta do Spark: notebooks, tabelas, permissões, pipelines e agendamento no mesmo lugar. Você já aprendeu as ideias nas semanas 172 a 174. Aqui você vê como elas aparecem em uma ferramenta pronta, em 2 semanas e sem gastar nada.

**Quando fazer:** logo depois da semana **174**, com Spark e Iceberg frescos na memória. Os números 191 e 192 existem só para não mudar a numeração das outras semanas e não perder o que você já marcou.

**A versão gratuita** ([Free Edition](https://docs.databricks.com/aws/pt/getting-started/free-edition-limitations), regras consultadas em 01/01/2027)

| | O que vale |
|---|---|
| Cartão e prazo | [Não pede pagamento](https://docs.databricks.com/aws/en/getting-started/free-trial-vs-free-edition) e não tem data para acabar |
| Se passar do limite | O processamento para até o dia seguinte e, em casos extremos, até o fim do mês. Os dados ficam guardados |
| Tamanho | 1 SQL warehouse pequeno, 5 tarefas de job ao mesmo tempo e 1 pipeline ativo de cada tipo |
| Linguagens | Python e SQL. Não aceita R nem Scala |
| Uso | Só para estudo, sem fins comerciais. O Databricks se reserva o direito de treinar com os seus dados: **use apenas dados inventados** |

Não confunda com o *Free Trial*, o teste para empresas, em que os créditos valem 28 dias.

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [Databricks Fundamentals](https://www.databricks.com/resources/learn/training/databricks-fundamentals) (Databricks, gratuito, 2 h, com a [prova do selo em português](https://www.databricks.com/br/training/catalog/databricks-fundamentals-accreditation-portuguese-br-2338)): selo digital
- 🎟️ [Databricks Concepts](https://www.datacamp.com/courses/databricks-concepts) (DataCamp, em inglês, com opção de tradução, 4 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 🎟️ [Data Transformation with Spark SQL in Databricks](https://www.datacamp.com/courses/data-transformation-with-spark-sql-in-databricks) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 💳 [Databricks Certified Data Engineer Associate](https://www.databricks.com/learn/certification/data-engineer-associate) (US$ 200, prova em português, vale 2 anos, opcional)
- 📘 [Documentação do Databricks](https://docs.databricks.com/aws/pt/) (em português)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 191 | Databricks: do arquivo à tabela | `feira-no-databricks` v0.1 |
| 192 (checkpoint) | Pipeline com qualidade, todo dia | `feira-no-databricks` v1.0 |

#### Semana 191: Databricks: do arquivo à tabela

**Em palavras simples:** O Spark é o motor, e o Databricks é o carro inteiro: painel, chave, garagem e revisão. Nesta semana você cria a conta gratuita, guarda os arquivos da feira e faz a primeira tabela, com histórico para desfazer erros.

**Tópicos de estudo**
- O que o Databricks acrescenta ao Spark
- Free Edition: o que ela dá e onde ela para
- Unity Catalog: catálogo, esquema, tabela e volume
- Tabelas Delta: `MERGE`, histórico e `RESTORE`
- Regras em Python comum, testadas fora do Databricks

**Exercícios**
1. Criar a conta na Free Edition e anotar em `docs/limites.md` os limites que afetam este projeto
2. Gerar 3 dias de vendas inventadas, criar o volume e enviar os arquivos
3. Criar a tabela com SQL, rodar o mesmo `MERGE` duas vezes e mostrar que nada duplicou
4. Apagar uma feira inteira por engano, achar a versão anterior no histórico e desfazer
5. Escrever a limpeza em Python, com 4 testes que rodam no seu computador, e chamá-la em um notebook

**Projeto no Git**
- **Repositório:** `feira-no-databricks` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Pipeline de vendas no Databricks gratuito, com testes de qualidade e tudo definido em código
- **Tópicos (topics):** `databricks`, `data-engineering`, `pyspark`, `delta-lake`
- **Arquivos principais:**
  - `gerador/vendas.py`: dados inventados, com erros de propósito
  - `sql/`: volume, tabela e `MERGE`
  - `src/feira/vendas.py`: regras e limpeza
  - `tests/test_vendas.py`
- **O README deve destacar:**
  - Como criar a conta gratuita e repetir o projeto
  - Imagem do histórico da tabela, antes e depois de desfazer o erro
- **Commits sugeridos:** `feat: gera vendas com erros`, `feat: cria tabela com merge`, `test: limpeza roda sem o databricks`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os testes passam no GitHub Actions sem conta no Databricks, e o `MERGE` repetido não muda o número de linhas.

#### Semana 192: Pipeline com qualidade, todo dia (checkpoint)

**Em palavras simples:** Em vez de apertar botões na ordem certa, você descreve as tabelas que quer ter, e a plataforma descobre a ordem. Cada linha passa por regras, as reprovadas vão para uma sala separada, e tudo roda sozinho às 7h.

**Tópicos de estudo**
- Pipeline declarativo: dizer o que, e não a ordem
- Auto Loader: só os arquivos novos
- Expectativas: avisar, descartar ou parar
- Quarentena e conferência das contas
- Job com horário e aviso de falha
- Bundle: o projeto inteiro em YAML
- Quando o Databricks vale a pena

**Exercícios**
1. Publicar o pipeline em `dev` com um comando e rodar com os 3 dias de vendas
2. Enviar o arquivo do 4º dia, rodar de novo e mostrar que só ele foi lido
3. Comparar os descartados que a tela mostra com as linhas da quarentena e explicar a diferença
4. Publicar em `prod` com horário às 7h, esperar uma execução automática e depois apagar tudo com um comando
5. Escrever `docs/escolha.md`: DuckDB, AWS ou Databricks para esta feira, com motivos

**Projeto no Git**
- **Repositório:** `feira-no-databricks` (já existe: trabalhe em uma branch `feat/semana-192` e abra um pull request, como na seção 1.1)
- **Arquivos principais:**
  - `databricks.yml` e `resources/feira.yml`: pipeline, job e ambientes
  - `src/transformacoes/vendas.py`: bronze, prata, quarentena, ouro e conferência
  - `.github/workflows/testes.yml`
  - `docs/escolha.md`
- **O README deve destacar:**
  - Desenho do pipeline e imagem da tela de qualidade
  - O que entrou, passou e foi reprovado, com números que fecham
- **Commits sugeridos:** `feat: pipeline com regras e quarentena`, `feat: job diário às 7h`, `docs: quando usar databricks`
- **Tag/Release:** `v1.0.0` ao concluir
- **Pronto quando:** Um comando publica tudo, a conferência fecha (entraram = passaram + reprovadas), e o repositório não mostra o seu e-mail nem uma senha.

**Perguntas para se testar**
- O que o Unity Catalog faz que uma pasta de arquivos não faz?
- Por que o mesmo `MERGE` pode rodar duas vezes sem duplicar?
- Quando você usaria avisar, descartar ou parar?
- Para 50 GB, você escolheria o Databricks? Por quê?

**Checkpoint:** `feira-no-databricks` v1.0

**Post no blog:** "Testei o Databricks de graça: o que aprendi com uma feira inventada" (seção 3.2).

---

### T27: Agentes de IA e MCP (semana 193)

Na semana 170, o Atalaia respondeu perguntas com um **fluxo fixo**: os passos são sempre os mesmos. Um **agente** escolhe os passos. O **MCP** é o padrão que liga qualquer programa de IA às suas ferramentas. Aqui você constrói os dois do zero, com modelo gratuito no seu computador, e mede quando o agente compensa.

**Quando fazer:** logo depois da semana **170**, com a trilha de IA fresca na memória. O número 193 existe só para não mudar a numeração das outras semanas e não perder o que você já marcou.

**Recursos sugeridos** (legenda no início desta seção):
- 🎓 [AI Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction) (Hugging Face, gratuito e sem prazo, em inglês): certificado de fundamentos com a unidade 1, e de conclusão com o projeto final
- 🎓 [Introduction to Model Context Protocol](https://anthropic.skilljar.com/introduction-to-model-context-protocol) (Anthropic Academy, gratuito, em inglês): certificado de conclusão
- 🎟️ [Introduction to Model Context Protocol (MCP)](https://www.datacamp.com/pt/courses/introduction-to-model-context-protocol-mcp) (DataCamp, em inglês, com opção de tradução, 3 h, incluído nos 3 meses do pacote de estudante): certificado de conclusão
- 📘 Documentação do [MCP](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture) e do [SDK de Python](https://py.sdk.modelcontextprotocol.io/)
- 📘 [Guia de segurança de MCP da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet)

| Semana | Tema | Projeto no Git |
|---|---|---|
| 193 (checkpoint) | Um agente que investiga, com ferramentas por MCP | `agente-vigia` |

#### Semana 193: Um agente que investiga, com ferramentas por MCP (checkpoint)

**Em palavras simples:** Um agente é um modelo que pode pedir ferramentas, uma de cada vez, até ter a resposta. O MCP é a tomada padrão: você faz a ferramenta uma vez, e qualquer programa de IA compatível consegue usar. Quem executa, e quem diz "isso não", é sempre o seu código.

**Tópicos de estudo**
- O laço do agente: pedir, executar, devolver e parar
- Fluxo fixo ou agente: como escolher
- MCP: o programa de IA, o cliente e o servidor
- Ferramentas boas: poucas, com nome claro e erro que ensina
- Segurança: só leitura, autorização e texto que não é ordem
- Prova do agente: defeito plantado e diário de passos

**Exercícios**
1. Criar o servidor MCP com duas ferramentas de leitura e testá-lo em memória, sem modelo
2. Escrever o laço do agente, com limite de passos, e testá-lo com um modelo de mentira
3. Plantar 6 defeitos diferentes e comparar o agente com um fluxo fixo: acertos, tempo e ferramentas usadas
4. Esconder uma ordem falsa na nota de um teste e mostrar o que o agente fez e o que o código impediu
5. Ligar o mesmo servidor a um programa pronto, como o VS Code ou o Claude Code, só com dados inventados

**Projeto no Git**
- **Repositório:** `agente-vigia` (novo: crie público, com README, licença e `.gitignore`)
- **Descrição (About):** Agente de IA local que investiga falhas de qualidade de dados com ferramentas MCP
- **Tópicos (topics):** `mcp`, `ai-agents`, `data-quality`, `ollama`
- **Arquivos principais:**
  - `servidor.py`: servidor MCP, com leitura separada de escrita
  - `agente.py`: o laço, o limite de passos e a autorização
  - `fluxo.py`: a mesma investigação sem modelo
  - `prova.py`: defeitos plantados, perguntas e ataques
  - `tests/`: servidor em memória e modelo de mentira
- **O README deve destacar:**
  - Tabela do agente contra o fluxo fixo, com modelo, acertos e tempo
  - O que o agente pode fazer, o que precisa de autorização e o que é impossível
  - Como ligar o servidor a outro programa
- **Commits sugeridos:** `feat: servidor mcp só de leitura`, `feat: laço do agente com limite`, `test: defeitos plantados e ordem falsa`
- **Tag/Release:** `v0.1.0` ao concluir
- **Pronto quando:** Os testes passam sem modelo, a prova roda com um comando, e nenhuma escrita acontece sem uma pessoa autorizar.

**Perguntas para se testar**
- Quem executa a ferramenta: o modelo ou o seu programa?
- Quando um fluxo fixo é melhor que um agente?
- O que o MCP padroniza, e o que ele não resolve?
- O que continua seguro mesmo se o modelo obedecer a uma ordem falsa?

**Checkpoint:** `agente-vigia` v0.1

**Post no blog:** "Fiz um agente investigar meus dados: quando ele ajuda e quando um `for` resolve" (seção 3.2).

---

## 5. Marcos do produto

| Versão | Conteúdo | Semana |
|---|---|---|
| v0.1.0 | CLI com testes embutidos, customizados, conectores e relatórios | 38 |
| v0.2.0 | Profiling, sugestão de testes e anomalias | 46 |
| v0.3.0 | Interface web com editor visual | 62 |
| v0.4.0 | Workflows compilados, cache e benchmarks | 74 |
| v0.5.0 | Aplicativo desktop beta | 84 |
| v0.5.5 | Desktop pronto: documentação, comunidade e divulgação | 90 |
| v0.6.0 | Primeiro modo servidor (Docker Compose) | 94 |
| v0.7.0 | Multiusuário, segurança e provider do Airflow | 106 |
| v0.8.0 | Kubernetes/Helm e integração com dbt | 118 |
| v0.9.0 | Catálogo, linhagem e governança | 126 |
| v0.10.0 | SDK e ondas de conectores | 138 |
| v1.0.0 | Plataforma pronta para produção | 144 |
| v1.1.0 | Trilha avançada concluída | 154 |
| v1.2.0 | Ferramentas avançadas (espacial, relatórios, ML visual, macros) | 162 |
| v1.3.0 | Pergunte ao Atalaia: perguntas em português com SQL validado | 170 |

---

## 6. Rotina e como lidar com obstáculos

**Rotina semanal (10 h):** 2 h estudo · 5 h prática · 1 h testes · 1 h README/publicação · 1 h revisão e planejamento.

**Mini-projeto da semana:** toda semana termina com um repositório publicado. Até a T4 ele ocupa a maior parte da prática. A partir da T5, o mini-projeto fica em até ~3 h e o restante vai para o `atalaia`. Se a semana apertar, entregue um mini-projeto menor, nunca nenhum, e adie a contribuição ao `atalaia` para a semana de folga.

**Semana de folga:** a cada 5 semanas de conteúdo, reserve 1 semana sem conteúdo novo (+20%, daí as ~228 semanas de calendário). Use para recuperar atraso, revisar READMEs, escrever o post da trilha, descansar e responder issues. Se não precisar dela para atraso, aproveite para ler código de projetos parecidos.

**Blog:** o post de cada trilha (seção 3.2) leva de 3 a 4 h; escreva na semana de folga mais próxima do checkpoint.

**Quando travar:**
1. Reduza o problema ao menor exemplo que reproduz o erro.
2. Leia a mensagem de erro inteira, de baixo para cima.
3. Procure na documentação oficial antes de procurar tutoriais.
4. Registre a dúvida e a solução no `estudo-diario` (isso vira conteúdo de portfólio).
5. Se ficar mais de 2 horas sem avanço, peça ajuda com o exemplo mínimo.

**Se tiver menos tempo:** mantenha 1 commit por semana e estique o calendário; nunca zere a semana.

**Se tiver mais tempo:** não pule etapas; use o tempo extra para refazer exercícios sem consultar o código e para escrever posts.

---

## 7. Riscos e como evitá-los

| Risco | Como evitar |
|---|---|
| Escopo gigante | Fatias verticais e marcos de versão; o motor sempre funciona por CLI |
| Desânimo no meio do caminho | Marcos públicos a cada 6–8 semanas; diário de estudos |
| Otimizar cedo demais | Benchmarks antes de qualquer reescrita; Rust só para gargalos provados |
| Código customizado inseguro | Começar só com SQL e expressões; Python custom isolado na trilha T21 |
| Dependências desatualizadas | Dependabot e revisão trimestral das versões |
| Estimativas otimistas | 20% de folga embutida; revisar o plano a cada checkpoint e ajustar o que não coube |
| Desgaste ao longo de 4 anos ou mais | Marcos públicos, blog, comunidade e pausas planejadas; o mini-projeto semanal mantém a sensação de progresso |
| Mudança do mercado e das ferramentas | Revisão trimestral; os ADRs registram o porquê de cada decisão, para poder rever |
| Afirmar desempenho sem medir | Toda afirmação de velocidade ou memória tem benchmark reproduzível no repositório (semanas 34 e 74) |
| Falta de contribuidores | `good first issue`, documentação clara, respostas rápidas |
| Conectores demais para uma pessoa só | SDK primeiro, ondas por prioridade de uso real, comunidade para o restante (Apêndice B) |
| Manutenção de muitos conectores | Matriz de compatibilidade, política de manutenção e testes de contrato na CI |
| Segurança do modo servidor | Trilhas T14 e T20, checklist OWASP ASVS, varredura de imagens, política de divulgação |
| Misturar código ou dados da empresa | Regra 6: nada da empresa em repositórios públicos; use dados sintéticos |
| Concorrência com projetos maduros (OpenMetadata, DataHub, Soda) | Diferencial: visual + local-first + testes reutilizáveis; considerar integração em vez de competição |

---

## Apêndice A: Semana 31 em detalhe (nasce o repositório principal)

**Objetivo:** ter, ao final da semana, um repositório público profissional com visão, decisões de arquitetura, estrutura do monorepo, regras de contribuição e as primeiras issues. Ainda não há código do motor.

### A.1 Roteiro da semana (~10 h)

| Bloco | Tempo | O que fazer |
|---|---|---|
| Estudo | 2 h | Ler sobre ADRs (modelo de Michael Nygard), monorepos e modelagem de domínio |
| Prática 1 | 1 h | Criar o repositório e a estrutura de pastas |
| Prática 2 | 3 h | Escrever os 6 ADRs e o modelo de domínio |
| Prática 3 | 1 h | README, CONTRIBUTING e CODE_OF_CONDUCT |
| Prática 4 | 1 h | Abrir as 10 primeiras issues e o quadro do projeto |
| Revisão | 2 h | Checklist de publicação, `estudo-diario`, post curto |

### A.2 Criar o repositório e a estrutura

```bash
gh repo create atalaia --public --license apache-2.0 --gitignore Python \
  --description "Plataforma open source de qualidade de dados com workflows visuais" --clone
cd atalaia

mkdir -p engine/src/atalaia engine/tests \
  app/ui app/src-tauri \
  deploy/docker deploy/helm deploy/airflow \
  plugins examples benchmarks \
  docs/adr docs/install docs/connectors \
  .github/workflows .github/ISSUE_TEMPLATE
touch engine/src/atalaia/__init__.py
find . -type d -empty -not -path './.git/*' -exec touch {}/.gitkeep \;
```

Resultado esperado (o Git só guarda pastas com arquivos, por isso os `.gitkeep`):

```text
atalaia/
├── README.md · README.pt-BR.md · LICENSE · CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md
├── engine/          # motor em Python (src/atalaia, tests)
├── app/             # ui (React) e src-tauri (desktop)
├── deploy/          # docker, helm, airflow (modo servidor)
├── plugins/ · examples/ · benchmarks/
├── docs/            # adr, install, connectors
└── .github/         # workflows, ISSUE_TEMPLATE, PULL_REQUEST_TEMPLATE.md
```

### A.3 Os 6 primeiros ADRs (modelo completo)

Cada ADR é um arquivo em `docs/adr/` com este formato:

```markdown
# 0001: Título da decisão
- **Status:** aceita (data)
- **Contexto:** o problema e as restrições.
- **Decisão:** o que escolhemos.
- **Alternativas consideradas:** o que descartamos e por quê.
- **Consequências:** o que ganhamos e o que passamos a ter que lidar.
```

**0001: Motor de dados: DuckDB + Polars + Arrow.** *Contexto:* precisamos processar dezenas de milhões de linhas em uma máquina comum, sem servidor, e executar testes de qualidade onde os dados estão. *Decisão:* DuckDB como motor padrão (SQL); Polars como alternativa escolhida por tipo de teste e por transformação, depois de medir (benchmarks da semana 34); interface `Engine` para trocar sem mexer no resto; Arrow como formato de troca; Parquet para persistência. *Alternativas:* pandas (lento e usa muita memória), Spark/Deequ (pesado para desktop). *Consequências:* o núcleo fala SQL (geração com SQLGlot); unicidade exata é cara e roda à parte, com modo aproximado; precisamos de benchmarks para provar o desempenho e rever a escolha.

**0002: Orquestração e API em Python.** *Contexto:* ecossistema de ML, Airflow, dbt e conectores é Python, e o cálculo pesado roda em código nativo. *Decisão:* Python 3.12+, FastAPI, Pydantic v2. *Alternativas:* Java/Kotlin, Go, Rust. *Consequências:* mais contribuidores e menos código a escrever; reavaliar com benchmarks na trilha T10; UI e motor separados por API facilitam trocar depois.

**0003: Testes declarativos em YAML compilados para SQL.** *Contexto:* testes devem ser versionáveis, reutilizáveis e rodar na origem dos dados. *Decisão:* especificação YAML validada por Pydantic; cada teste vira SQL; vários testes de uma tabela viram uma única consulta. *Alternativas:* testes escritos em Python linha a linha. *Consequências:* execução rápida e portável entre bancos; testes avançados em Python ficam como recurso opcional e isolado.

**0004: Interface em React + TypeScript; desktop com Tauri.** *Contexto:* editor visual de workflows, tabelas gigantes e formulários ricos. *Decisão:* React, React Flow (atrás de uma interface `WorkflowCanvas`), Glide Data Grid, Tailwind; casca desktop com Tauri 2. *Alternativas:* Svelte, Qt, Flutter, Electron. *Consequências:* ecossistema grande; teste de desempenho com 500 e 2.000 nós na semana 59 pode levar a trocar só a camada do canvas.

**0005: Monorepo e licença Apache-2.0.** *Contexto:* motor, UI, implantação e documentação evoluem juntos, e queremos contribuições. *Decisão:* um único repositório com `engine/`, `app/`, `deploy/`, `docs/`; licença Apache-2.0 (permissiva, com concessão de patentes). *Alternativas:* vários repositórios; MIT; AGPL. *Consequências:* PRs atravessam camadas; CI precisa rodar por partes (filtros por pasta).

**0006: Dois modos de implantação com o mesmo motor.** *Contexto:* uso individual (desktop) e de equipe (servidor com Docker/Kubernetes/Airflow). *Decisão:* desktop usa SQLite e o motor como processo auxiliar; servidor usa PostgreSQL, workers e Helm chart; ambos expõem a mesma API. *Alternativas:* só desktop; só servidor. *Consequências:* camada de persistência abstrata desde o início; testes nos dois modos na CI.

### A.4 Modelo de domínio (cole no `docs/domain-model.md`; o GitHub renderiza o diagrama)

````markdown
```mermaid
erDiagram
    WORKSPACE ||--o{ CONNECTION : possui
    CONNECTION ||--o{ DATASET : expoe
    DATASET ||--o{ CHECK : "e validado por"
    CHECK_TEMPLATE ||--o{ CHECK : instancia
    SUITE ||--o{ CHECK : agrupa
    WORKFLOW ||--o{ NODE : contem
    WORKFLOW ||--o{ RUN : gera
    SUITE ||--o{ RUN : gera
    RUN ||--o{ RESULT : produz
    CHECK ||--o{ RESULT : refere
```
````

Glossário mínimo para o mesmo arquivo: **Conexão** (acesso a uma fonte), **Dataset** (tabela ou arquivo), **Teste/Check** (regra sobre um dataset), **Modelo de teste** (regra reutilizável com parâmetros), **Suíte** (grupo de testes), **Workflow** (grafo de nós), **Execução/Run** (uma rodada), **Resultado** (passou, aviso ou falhou, com amostra de linhas).

### A.5 Arquivos de comunidade

- **`README.md`** (inglês) e **`README.pt-BR.md`**: use o modelo com emojis da seção 1.1. Status **pré-alfa**, visão em 3 frases, tabela de roadmap (v0.1 → v1.0), como contribuir e mapa do repositório.
  - **Logo e identidade visual** (já criados, em SVG): o **logo principal** é o Quero (quero-quero) vigiando do alto da torre, com o nome "Atalaia", o slogan e a legenda "Data quality & observability · open source" (`atalaia-logo-principal.svg` e `atalaia-logo-principal-escuro.svg`). Há versões monocromáticas (`atalaia-logo-mono-claro.svg` e `atalaia-logo-mono-escuro.svg`), o ícone do app, o glifo de terminal e o `favicon.svg`. Para tamanhos pequenos (favicon, terminal), use **só a torre com o sinal de alerta**, que continua legível em 16 px. Guarde tudo em `docs/assets/` e use `<picture>` no topo do README para alternar entre tema claro e escuro. Cores: azul-marinho `#12304D`, fundo escuro `#0B1B2B`, creme `#F6F1E7`, âmbar `#F2A93B`, vermelho `#D8443C`, verde `#2FA866`. Fonte do nome: Inter Bold (licença aberta OFL). A folha `atalaia-folha-identidade.svg` reúne tudo.
  - **Mascote Quero** ao lado do logo no topo do README e como avatar do perfil (ver seção 1.1).
  - Slogan sob o título: "The watchtower for your data" (`README.md`) e "A torre de vigia dos seus dados" (`README.pt-BR.md`).
  - Seção opcional "📜 Sobre o nome" com o significado de atalaia (vigia da torre), em 2 ou 3 frases, como sugerido na seção 1.1.
- **`CONTRIBUTING.md`:** como preparar o ambiente (`uv sync`, `pnpm install`), rodar testes e *lint*, convenção de commits, fluxo de PR, rótulos das issues.
- **`CODE_OF_CONDUCT.md`:** use o texto oficial do **Contributor Covenant 2.1** (contributor-covenant.org), trocando o contato.
- **`SECURITY.md`:** como relatar vulnerabilidades em privado.
- **`.github/PULL_REQUEST_TEMPLATE.md`** e **`ISSUE_TEMPLATE/`** (relato de erro e pedido de funcionalidade).

### A.6 Primeiras 10 issues (com rótulos)

| # | Título | Rótulos |
|---|---|---|
| 1 | Definir formato YAML dos testes (rascunho) | `design`, `help wanted` |
| 2 | Criar CLI mínima `atalaia --version` | `good first issue` |
| 3 | Configurar CI (ruff, pyright, pytest) | `good first issue`, `infra` |
| 4 | Dataset de exemplo (pedidos.parquet) e script gerador | `good first issue`, `docs` |
| 5 | Escrever guia "como contribuir" passo a passo | `good first issue`, `docs` |
| 6 | Prototipar teste `not_null` compilado para SQL | `enhancement` |
| 7 | Prototipar teste `unique` compilado para SQL | `enhancement` |
| 8 | Pesquisa: comparar Great Expectations, Soda e testes do dbt | `research` |
| 9 | Pesquisa: conectores do OpenMetadata a priorizar | `research`, `connectors` |
| 10 | Confirmar a disponibilidade do nome Atalaia (GitHub, PyPI, npm, domínio, INPI) | `decision` |

Crie também um **GitHub Project** (quadro) com as colunas *Ideias, A fazer, Em andamento, Em revisão, Concluído* e um **milestone** por versão (v0.1.0 em diante).

### A.7 Sequência de commits (comandos)

```bash
git switch -c docs/semana-31
# 1) estrutura
git add . && git commit -m "chore: cria estrutura do monorepo"
# 2) ADRs
git add docs/adr && git commit -m "docs: adiciona ADRs 0001 a 0006"
# 3) modelo de domínio
git add docs/domain-model.md && git commit -m "docs: adiciona modelo de domínio"
# 4) README
git add README.md README.pt-BR.md && git commit -m "docs: cria README e roadmap"
# 5) comunidade
git add CONTRIBUTING.md CODE_OF_CONDUCT.md SECURITY.md .github && git commit -m "docs: adiciona arquivos de comunidade e templates"
git push -u origin docs/semana-31
gh pr create --fill
# revise o próprio PR, espere a CI (quando houver) e faça o merge (squash)
```

### A.8 Pronto quando

- [ ] Repositório público com descrição, topics e licença Apache-2.0
- [ ] 6 ADRs, modelo de domínio e estrutura do monorepo publicados
- [ ] README em inglês e português seguindo o padrão com emojis
- [ ] CONTRIBUTING, CODE_OF_CONDUCT e SECURITY presentes
- [ ] 10 issues abertas e quadro do projeto criado
- [ ] Nota da semana no `estudo-diario` e um post curto ("Por que estou construindo uma plataforma de qualidade de dados open source")

---

## Apêndice B: Conectores (meta: cobertura da lista do OpenMetadata)

**Fonte:** página de conectores da [documentação do OpenMetadata v2.1.x](https://docs.open-metadata.org/v2.1.x/connectors), consultada em 14/12/2026. (β) indica conector em beta no OpenMetadata. A contagem da página e a lista reproduzida aqui diferem em alguns itens; **confira a página oficial** e atualize esta tabela quando começar a trilha T19, pois a lista cresce a cada versão.

### Realismo sobre "todos os conectores"

São mais de 100 conectores. O OpenMetadata construiu isso ao longo de anos, com empresa por trás e comunidade. Para uma pessoa só, a meta é viável **em ondas e com a comunidade**:

1. Primeiro, um **SDK de conectores** bem feito (trilha T19, módulo 1): com ele, um conector novo passa a custar poucos dias, não semanas.
2. **Conectores genéricos** (SQLAlchemy, ADBC e DuckDB) cobrem muitos bancos com pouco código.
3. **Prioridade** pelo que a comunidade realmente usa.
4. O restante vira issues `good first issue` com um template de conector e testes de contrato.
5. **Critério de aceite de cada conector:** testar conexão, extrair metadados, tipos e chaves, *profiling* (quando houver), linhagem (quando houver), documentação e testes de contrato (contêiner Docker ou emulador quando existir).
6. **Sem acesso a serviços pagos:** use emuladores (Floci ou moto, SeaweedFS, Azurite, fake-gcs-server), contas gratuitas e respostas gravadas (VCR) em testes.

> **Licenças:** antes de reaproveitar qualquer trecho de código do OpenMetadata ou de outro projeto, confira a licença no repositório. Se for permissiva, mantenha os avisos de copyright; se não for, reimplemente a partir da documentação do serviço de origem. Em caso de dúvida, consulte um advogado.

**Integração em vez de cópia:** se uma equipe usa (ou vai usar) o OpenMetadata, um conector "OpenMetadata sink" (enviar resultados de testes e linhagem para lá) é uma integração valiosa e barata, e pode vir antes de muitos conectores de origem.

### Lista de conectores por categoria e onda

| Categoria | Onda 1 (trilha T19, módulos 2–4) | Onda 2 (módulo 5) | Onda 3 (módulo 6 e comunidade) |
|---|---|---|---|
| **Bancos e data lakes** | PostgreSQL, MySQL, MariaDB, SQLite, MSSQL, AzureSQL, Oracle, Snowflake, BigQuery, Redshift, Databricks, Unity Catalog, Trino, Presto, Athena, Glue, Clickhouse, S3 Datalake, GCS Datalake, ADLS Datalake, **DuckDB** (nosso) e **dbt** (trilha T17) | Hive, Impala, DB2, Teradata, Vertica, SAP HANA, SAP ERP, Greenplum, Doris, Druid, PinotDB, SingleStore, Exasol, SAS, Salesforce, MongoDB, DynamoDB, Couchbase, BigTable, Domo | BurstIQ (β), Cassandra (β), Cockroach (β), ClickZetta (β), Databend (β), Epic (β), IOMETE (β), Neo4j (β), QuestDB (β), Salesforce Data360 (β), StarRocks (β), TimescaleDB (β) |
| **Dashboards** | Metabase, Superset | Looker, PowerBI, Tableau, QuickSight, Redash, Mode, Qlik Cloud, Qlik Sense, Sigma, Lightdash, SSRS, MicroStrategy, Domo | Grafana (β), Hex (β), Omni (β), Rill (β) |
| **Pipelines** | Airflow, dbt Cloud, OpenLineage | Dagster, Fivetran, Airbyte, Databricks, Glue, NiFi, Flink, KafkaConnect, Domo | Prefect (β), Spline (β), Salesforce Data 360 Pipeline (β), Tableau Pipeline (β) |
| **Mensageria** | Kafka | Kinesis, Pub/Sub, Redpanda | NATS JetStream (β) |
| **Modelos de ML** | | | MLflow, Sagemaker |
| **Armazenamento** | | | S3 Storage, GCS |
| **Metadados (outros catálogos)** | | | AlationSink, Amundsen, Atlas |
| **Busca** | | | Elasticsearch, OpenSearch (β) |
| **Arquivos (Drive)** | | | Custom Drive, Google Drive (β), SFTP (β) |
| **API** | | | REST |

Acompanhe o progresso com uma issue "Conector: <nome>" por linha e uma **matriz de compatibilidade gerada automaticamente** em `docs/connectors/` (trilha T19, módulo 6).

---

## Apêndice C: Glossário para quem está começando

Volte aqui sempre que uma palavra travar a leitura. As definições são curtas de propósito.

### Programação e Git

| Termo | Em palavras simples |
|---|---|
| **API** | Um jeito combinado de um programa pedir algo a outro |
| **Ambiente virtual** | Uma pasta com as bibliotecas de um projeto, separada dos outros |
| **Biblioteca** | Código pronto, feito por outras pessoas, que você usa no seu |
| **Branch** | Uma linha paralela do projeto, para mexer sem estragar a principal |
| **CI (integração contínua)** | Um robô que roda os seus testes a cada envio |
| **CLI** | Um programa usado pelo terminal |
| **Commit** | Uma foto do projeto em um momento, com uma mensagem |
| **Dependência** | Uma biblioteca de que o seu projeto precisa para funcionar |
| **Fork** | A sua cópia do repositório de outra pessoa |
| **Função** | Um pedaço de código com nome, que você pode usar várias vezes |
| **Issue** | Um cartão no GitHub com um problema ou uma ideia |
| **Lint** | Um corretor que aponta problemas de estilo e erros comuns |
| **Merge** | Juntar o trabalho de uma branch com o de outra |
| **Pull request (PR)** | Um pedido para juntar a sua mudança ao projeto, com espaço para revisão |
| **Refatorar** | Melhorar o código sem mudar o que ele faz |
| **Release** | Uma versão publicada para as pessoas usarem |
| **Repositório** | A pasta do projeto junto com todo o seu histórico |
| **Teste automatizado** | Um código que confere se outro código funciona |
| **YAML e JSON** | Formatos de texto para guardar configurações e dados |

### Dados e bancos

| Termo | Em palavras simples |
|---|---|
| **Agregação** | Resumir muitas linhas em um número (total, média, contagem) |
| **Arrow** | Um formato de tabela na memória que vários programas entendem |
| **Catálogo de dados** | A lista organizada das tabelas, com dono e significado |
| **Chave primária** | A coluna que identifica cada linha, como um CPF |
| **Contrato de dados** | O combinado entre quem produz e quem usa uma tabela |
| **CTE** | Uma etapa da consulta SQL que ganha um nome |
| **Data lake e warehouse** | Um depósito de arquivos; um banco organizado para análise |
| **Dados sintéticos** | Dados inventados que imitam os reais, sem expor ninguém |
| **Drift** | Quando o comportamento dos dados muda com o tempo |
| **DuckDB** | Um banco de análise que roda dentro do seu programa |
| **ETL e ELT** | Os passos de buscar, transformar e guardar dados, em ordens diferentes |
| **Índice** | Um atalho para o banco achar linhas, como o índice de um livro |
| **Join** | Juntar duas tabelas por uma informação em comum |
| **Linhagem** | O caminho que um dado percorreu até chegar ali |
| **Metadado** | O dado sobre o dado: nome, tipo, dono, data |
| **Nulo** | Ausência de valor. Não é zero nem texto vazio |
| **Outlier** | Um valor que destoa dos demais |
| **Parquet** | Um arquivo que guarda tabelas por coluna, menor e mais rápido que o CSV |
| **Perfil (*profiling*)** | O resumo de uma tabela: vazios, únicos, mínimo e máximo |
| ***Pushdown*** | Filtrar já na origem, para trazer menos dados |
| **Schema (esquema)** | A estrutura da tabela: quais colunas e de que tipo |
| **Embedding** | Lista de números que representa o significado de um texto, para comparar textos parecidos |
| **RAG** | Buscar trechos de documentos antes de pedir a resposta ao modelo de linguagem |
| **Camada semântica** | Lugar único onde se define o que cada métrica de negócio significa |
| **Shuffle** | Dados trocando de máquina no meio de um cálculo distribuído; costuma ser a parte cara |
| **CDC** | Copiar só o que mudou em um banco, inclusive o que foi apagado |
| **SLO** | Meta combinada de funcionamento, como "tabela pronta até as 8h em 99% dos dias" |
| **Infraestrutura como código** | Descrever servidores e serviços em arquivos, para criar e apagar com um comando |

### Interface, servidores e operação

| Termo | Em palavras simples |
|---|---|
| **Agente de IA** | Um modelo que escolhe qual ferramenta usar, passo a passo, até ter a resposta |
| **Airflow** | O programa que agenda tarefas e respeita a ordem entre elas |
| **Benchmark** | Uma medição que pode ser repetida para comparar desempenho |
| **Cache** | Uma resposta guardada para não refazer o trabalho |
| **Cluster** | Vários computadores trabalhando como se fossem um |
| **Componente** | Um bloco de tela reutilizável, como um botão |
| **Contêiner e imagem** | O programa rodando com tudo de que precisa; o molde de onde ele sai |
| **DAG** | Tarefas ligadas por setas, sem voltas |
| **dbt** | A ferramenta que organiza transformações em SQL como código |
| **Deploy** | Colocar uma versão para funcionar no servidor |
| **Front-end e back-end** | A parte que a pessoa vê; a parte que trabalha nos bastidores |
| **Helm** | O instalador de aplicações no Kubernetes |
| **Idempotência** | Poder repetir uma operação sem mudar o resultado |
| **Kubernetes** | O sistema que cuida de muitos contêineres ao mesmo tempo |
| **Latência** | O tempo de espera entre o pedido e a resposta |
| **MCP** | O padrão que liga programas de IA a ferramentas e dados, como uma tomada |
| **Migração** | Uma mudança registrada na estrutura do banco |
| **RBAC** | Permissões definidas pelo papel de cada pessoa |
| **SSO** | Uma única conta para entrar em vários sistemas |
| **Virtualização de tabela** | Desenhar só as linhas que aparecem na tela |

---

## Apêndice D: Colas rápidas

Para deixar aberto enquanto você pratica.

### D.1 Terminal

| Quero | macOS, Linux e PowerShell |
|---|---|
| Ver em que pasta estou | `pwd` |
| Listar os arquivos | `ls` |
| Entrar em uma pasta / voltar uma | `cd nome` / `cd ..` |
| Criar uma pasta | `mkdir nome` |
| Copiar / mover ou renomear | `cp a.txt b.txt` / `mv a.txt b.txt` |
| Ler um arquivo | `cat arquivo.txt` |
| Apagar um arquivo (não vai para a lixeira) | `rm arquivo.txt` |
| Repetir o comando anterior | Seta para cima |
| Parar o que está rodando | `Ctrl + C` |

### D.2 Git do dia a dia

```bash
git status                      # o que mudou?
git switch -c feat/minha-ideia  # cria uma branch e entra nela
git add arquivo.py              # escolhe o que vai no commit
git commit -m "feat: descreve a mudança"
git push -u origin HEAD         # envia para o GitHub
git switch main && git pull     # volta e atualiza
```

| Quero desfazer | Comando |
|---|---|
| Mudanças em um arquivo que ainda não foram para o commit | `git restore arquivo.py` (elas se perdem) |
| Um `git add` | `git restore --staged arquivo.py` |
| A mensagem do último commit, antes do push | `git commit --amend` |
| Um commit já publicado | `git revert CODIGO` (cria um commit que desfaz o outro) |

### D.3 Python

```python
nome = "Quero"
print(f"Olá, {nome}!")                       # texto com variável

notas = [7.5, 9.0, 6.0]
media = sum(notas) / len(notas)

contato = {"nome": "Ana", "cidade": "Recife"}
print(contato.get("telefone", "sem telefone"))  # não quebra se faltar

pares = [n for n in range(10) if n % 2 == 0]    # lista filtrada

try:
    idade = int(input("Idade: "))
except ValueError:
    print("Digite só números.")

with open("dados.csv", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha.strip())
```

### D.4 SQL

```sql
-- total por cidade, só acima de 1000, do maior para o menor
SELECT cidade, COUNT(*) AS pedidos, SUM(valor) AS total
FROM pedidos
WHERE status = 'pago'
GROUP BY cidade
HAVING SUM(valor) > 1000
ORDER BY total DESC;

-- quantos nulos há em uma coluna
SELECT COUNT(*) - COUNT(email) AS nulos FROM clientes;

-- chaves duplicadas
SELECT id, COUNT(*) AS vezes
FROM clientes
GROUP BY id
HAVING COUNT(*) > 1;

-- pedidos sem cliente (órfãos)
SELECT p.*
FROM pedidos p
LEFT JOIN clientes c ON c.id = p.cliente_id
WHERE c.id IS NULL;
```

### D.5 Projeto Python com uv

| Quero | Comando |
|---|---|
| Começar um projeto simples | `uv init --no-package meu-projeto` |
| Adicionar uma biblioteca | `uv add duckdb` |
| Adicionar uma só para desenvolvimento | `uv add --dev pytest ruff` |
| Rodar um programa | `uv run main.py` |
| Rodar os testes | `uv run pytest` |
| Organizar o código | `uv run ruff format .` |

### D.6 Como pedir ajuda (modelo)

```text
O que eu queria: ler um CSV e contar as linhas
O que fiz: (o menor código que mostra o problema)
O que aconteceu: (a mensagem de erro inteira, copiada)
O que já tentei: trocar a codificação para latin-1
Meu ambiente: Windows 11, Python 3.13
```
