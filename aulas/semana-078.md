Hora de fazer algo útil em Rust, do começo ao fim: o seu próprio `grep`, que procura um texto dentro de um arquivo. É pequeno, e tem tudo que um projeto de verdade tem.

## Módulos: o miolo longe da borda

- 🎬 [Build your first real project (grep) in Rust](https://www.youtube.com/watch?v=PX4dEky1pxA)
- 📄 [An I/O Project: Building a Command Line Program](https://doc.rust-lang.org/book/ch12-00-an-io-project.html) (The Rust Book, em inglês)

Um pacote pode ter dois começos:

- `src/lib.rs`: a **biblioteca**. Funções puras, fáceis de testar.
- `src/main.rs`: o **programa**. Lê os argumentos, imprime e escolhe o código de saída.

É a mesma separação que você faz no Python. O `main.rs` usa a biblioteca pelo nome do pacote, `use rust_mini_grep::buscar`.

Quando a biblioteca cresce, `mod busca;` procura o arquivo `src/busca.rs`. Tudo nasce **privado**. O `pub` abre, e só o que precisa.

## Testes

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Writing Automated Tests](https://doc.rust-lang.org/book/ch11-00-testing.html) (The Rust Book, em inglês)

Você já viu os testes de unidade, dentro do próprio arquivo, em `#[cfg(test)]`. Esse aviso tira os testes do programa final.

Os de **integração** ficam em `tests/`, e só enxergam o que é `pub`. Eles rodam o programa como a pessoa roda.

Há um terceiro tipo, muito bom: os exemplos da **documentação** também são testes. Um comentário com `///` e um bloco de código roda no `cargo test`. O exemplo nunca fica velho sem avisar.

## Clippy e formatação

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Clippy](https://doc.rust-lang.org/clippy/) (documentação oficial, em inglês)

O **clippy** conhece centenas de tropeços e explica cada um. Ele é o melhor professor depois do compilador.

```bash
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

Os três, nessa ordem, são a sua CI. O `-D warnings` faz um aviso virar erro. Assim, eles não se acumulam.

## Crates

- 🎬 [Learn modules and crates the right way](https://www.youtube.com/watch?v=-0J0MKwCI5k)
- 📄 [Rust CLI Book](https://rust-cli.github.io/book/index.html) (grupo oficial de CLI, em inglês)

Um **crate** é um pacote, e o [crates.io](https://crates.io/) é o PyPI daqui. Dois bastam:

```bash
cargo add clap --features derive
cargo add --dev assert_cmd
```

- **clap** lê os argumentos a partir de uma `struct`. É o Typer daqui.
- **assert_cmd** roda o seu programa dentro dos testes.

Guarde o `Cargo.lock` no Git. E escolha com critério: cada crate traz outros, aumenta o tempo de construir e é código de estranho rodando com os seus poderes. O `cargo tree` mostra a família inteira.

## 🧪 Laboratório: `rust-mini-grep`

Tempo estimado: 6 horas.

```bash
cargo new rust-mini-grep
```

1. Comece pela biblioteca. Os testes:

    ```rust title="tests/busca.rs"
    use rust_mini_grep::{Opcoes, buscar};

    const LETRA: &str = "Olha o samba\nolha a roda\nÁgua de beber";

    fn achar(padrao: &str, ignorar_caixa: bool) -> Vec<(usize, String)> {
        let opcoes = Opcoes { ignorar_caixa };
        buscar(LETRA.as_bytes(), padrao, &opcoes)
            .map(|achado| achado.unwrap())
            .map(|achado| (achado.numero, achado.linha))
            .collect()
    }

    #[test]
    fn diferencia_maiusculas() {
        assert_eq!(achar("olha", false), [(2, "olha a roda".to_string())]);
    }

    #[test]
    fn ignora_maiusculas_ate_com_acento() {
        assert_eq!(achar("OLHA", true).len(), 2);
        assert_eq!(achar("água", true), [(3, "Água de beber".to_string())]);
    }

    #[test]
    fn nao_achou() {
        assert!(achar("rock", true).is_empty());
    }
    ```

    ??? tip "Pista: por que um leitor, e não um texto?"
        Um arquivo de 500 MB não precisa caber na memória. Peça `impl BufRead` e use `.lines()`, que entrega uma linha por vez. No teste, um `&[u8]` também serve de leitor.

    ??? success "Uma solução possível"
        ```rust title="src/lib.rs"
        use std::io::{self, BufRead};

        pub struct Opcoes {
            pub ignorar_caixa: bool,
        }

        pub struct Achado {
            pub numero: usize,
            pub linha: String,
        }

        /// Procura `padrao` em cada linha, sem carregar tudo na memória.
        pub fn buscar(
            leitor: impl BufRead,
            padrao: &str,
            opcoes: &Opcoes,
        ) -> impl Iterator<Item = io::Result<Achado>> {
            let ignorar = opcoes.ignorar_caixa;
            let padrao = if ignorar {
                padrao.to_lowercase()
            } else {
                padrao.to_string()
            };
            leitor
                .lines()
                .enumerate()
                .filter_map(move |(i, linha)| match linha {
                    Err(erro) => Some(Err(erro)),
                    Ok(linha) => {
                        let achou = if ignorar {
                            linha.to_lowercase().contains(&padrao)
                        } else {
                            linha.contains(&padrao)
                        };
                        achou.then_some(Ok(Achado {
                            numero: i + 1,
                            linha,
                        }))
                    }
                })
        }
        ```

        Na edição 2024 do Rust, um `impl Iterator` devolvido "segura" todos os empréstimos que entraram. Se o compilador reclamar das `opcoes`, é isso. Aqui, os testes só usam `opcoes` enquanto ela existe.

2. Agora a borda. O `grep` tem um costume que os scripts esperam: **0** se achou, **1** se não achou, **2** se deu erro. E o erro vai para a saída de erros:

    ```rust title="tests/integracao.rs"
    use assert_cmd::Command;

    fn mini_grep() -> Command {
        Command::cargo_bin("rust-mini-grep").unwrap()
    }

    #[test]
    fn mostra_o_numero_da_linha() {
        let pasta = std::env::temp_dir().join("mini-grep.txt");
        std::fs::write(&pasta, "um\ndois\n").unwrap();
        mini_grep()
            .args(["-n", "dois"])
            .arg(&pasta)
            .assert()
            .code(0)
            .stdout("2:dois\n");
        mini_grep()
            .arg("três")
            .arg(&pasta)
            .assert()
            .code(1)
            .stdout("");
    }

    #[test]
    fn arquivo_que_nao_existe() {
        let saida = mini_grep()
            .args(["x", "nao-existe.txt"])
            .assert()
            .code(2)
            .stdout("");
        let erro = String::from_utf8(saida.get_output().stderr.clone()).unwrap();
        assert!(erro.contains("nao-existe.txt"));
    }
    ```

    ??? success "Uma solução possível"
        ```rust title="src/main.rs"
        use std::fs::File;
        use std::io::{self, BufReader, BufWriter, Write};
        use std::path::PathBuf;
        use std::process::ExitCode;

        use clap::Parser;
        use rust_mini_grep::{Opcoes, buscar};

        /// Procura um texto dentro de um arquivo.
        #[derive(Parser)]
        struct Argumentos {
            padrao: String,
            arquivo: PathBuf,
            /// Ignora maiúsculas e minúsculas
            #[arg(short, long)]
            ignorar_caixa: bool,
            /// Mostra o número da linha
            #[arg(short, long)]
            numero: bool,
        }

        fn rodar(args: &Argumentos) -> io::Result<bool> {
            let leitor = BufReader::new(File::open(&args.arquivo)?);
            let opcoes = Opcoes {
                ignorar_caixa: args.ignorar_caixa,
            };
            let mut saida = BufWriter::new(io::stdout().lock());
            let mut achou = false;
            for achado in buscar(leitor, &args.padrao, &opcoes) {
                let achado = achado?;
                achou = true;
                if args.numero {
                    write!(saida, "{}:", achado.numero)?;
                }
                writeln!(saida, "{}", achado.linha)?;
            }
            saida.flush()?;
            Ok(achou)
        }

        fn main() -> ExitCode {
            let args = Argumentos::parse();
            match rodar(&args) {
                Ok(true) => ExitCode::SUCCESS,
                Ok(false) => ExitCode::from(1),
                Err(erro) => {
                    eprintln!("{}: {erro}", args.arquivo.display());
                    ExitCode::from(2)
                }
            }
        }
        ```

3. Crie um arquivo de 500 MB e compare com o `grep` do sistema, **sempre com `--release`**. Você vai perder. O `grep` de verdade não separa linha por linha: ele procura no bloco inteiro e só depois acha a linha. Escreva isso no README.

    ??? tip "Pista: ficou lento demais?"
        Confira o `--release`. Depois, veja se a saída está passando por um `BufWriter`. Escrever na tela linha por linha é o vilão mais comum. E o `.lines()` cria uma `String` nova por linha: o `read_line`, com a mesma `String` reaproveitada, evita isso.

4. Rode em um arquivo que não é texto, como uma imagem. O que acontece, e o que deveria acontecer?
5. CI com os três comandos. Publique a `v0.1.0`.

**Checkpoint:** você terminou o Rust básico. Confira o aprendizado:

- O que quer dizer "cada valor tem um dono" em Rust?
- Por que o motor Python vai rodar como processo separado? (Pense no que aconteceria com a janela, se o motor travasse.)
- O que muda para quem usa quando o instalador é assinado? (Você responde na semana 83.)
