<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/img/atalaia-logo-principal-escuro.svg">
  <img src="docs/assets/img/atalaia-logo-principal.svg" alt="Atalaia: a torre de vigia dos seus dados" width="460">
</picture>

# Plano de estudos Atalaia

**Do zero em programação a uma plataforma open source de qualidade de dados, em 162 semanas.**

[![Publicar o site](https://github.com/el1ziane/atalaia-plano-de-estudos/actions/workflows/publicar.yml/badge.svg)](https://github.com/el1ziane/atalaia-plano-de-estudos/actions/workflows/publicar.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-12304D)](LICENSE)

[**Abrir o site**](https://el1ziane.github.io/atalaia-plano-de-estudos/)

</div>

## 📖 Sobre

Este é o plano que estou seguindo para aprender a programar e construir o **Atalaia**. Cada semana tem uma explicação simples, tópicos de estudo, exercícios e um projeto para publicar no GitHub.

## ✨ Funcionalidades

- 🗓️ 23 trilhas e 162 semanas, com uma página para cada etapa
- 💡 Explicação "em palavras simples" em todas as semanas
- ✅ Botão para marcar a semana como concluída e página de progresso
- 🔎 Busca em português
- 📚 Glossário e colas rápidas para quem está começando
- 🌗 Tema claro e escuro

## 🛠️ Tecnologias

[MkDocs](https://www.mkdocs.org) com o tema [Material](https://squidfunk.github.io/mkdocs-material/), Python e GitHub Actions.

## 🚀 Como usar

Com o [uv](https://docs.astral.sh/uv/) instalado:

```bash
git clone https://github.com/el1ziane/atalaia-plano-de-estudos.git
cd atalaia-plano-de-estudos
uv venv
uv pip install -r requirements.txt
uv run mkdocs serve
```

Abra <http://127.0.0.1:8000>. A página se atualiza sozinha quando você salva um arquivo.

## ✏️ Como mudar o plano

1. Edite **só** o arquivo [`plano/plano-de-estudos-atalaia.md`](plano/plano-de-estudos-atalaia.md).
2. Confira com `uv run mkdocs build --strict`, que avisa se algum link quebrou.
3. Faça o commit e o push. O site é publicado sozinho em alguns minutos.

## 🗂️ Estrutura do projeto

```text
├── plano/        # o plano completo, em um arquivo só (edite aqui)
├── ganchos/      # script que transforma o plano em páginas
├── docs/         # capa, página de progresso, imagens e estilos
├── tema/         # página de erro 404
├── mkdocs.yml    # configuração do site
└── .github/      # publicação automática
```

## 📄 Licença

[MIT](LICENSE).

## 👩‍💻 Autora

[@el1ziane](https://github.com/el1ziane)
