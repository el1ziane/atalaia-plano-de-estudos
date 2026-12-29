Boas-vindas ao Rust, a sua terceira linguagem. Você vai usar pouco: só a casca do aplicativo do Atalaia. Mas ele ensina a pensar em memória de um jeito que melhora também o seu Python.

📘 O livro oficial, [*The Rust Programming Language*](https://doc.rust-lang.org/book/), é gratuito e em inglês. Em português, há o curso [*Comprehensive Rust*](https://google.github.io/comprehensive-rust/pt-BR/), da equipe do Android, no Google.

## Instalar, e o primeiro programa

- 🎬 [Learn Rust: Installing Rust and Your First Program](https://www.youtube.com/watch?v=kJENhpGdBOs)
- 📄 [Primeiros passos](https://rust-lang.org/pt-BR/learn/get-started) (site oficial, em português)

O instalador se chama **rustup**. Siga a página acima. No Windows, ele pede também as ferramentas de C++ da Microsoft: aceite.

Junto vêm três programas:

| Programa | No mundo do Python, seria |
|---|---|
| `rustc`, o compilador | O `python`, mas ele gera um arquivo pronto |
| **`cargo`** | O `uv` e o `pytest` |
| `clippy` e `rustfmt` | O `ruff` |

O Python lê o seu código e vai fazendo. O Rust **traduz tudo antes** para um executável. Demora na hora de construir, e voa na hora de rodar. E muitos erros aparecem nessa tradução, antes de o programa existir.

## Cargo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hello, Cargo!](https://doc.rust-lang.org/book/ch01-03-hello-cargo.html) (The Rust Book, em inglês)

```bash
cargo new calculadora
cd calculadora
cargo run
```

Ele cria a pasta, um Git, o `Cargo.toml` (o `pyproject.toml` daqui) e o `src/main.rs`. No dia a dia:

- `cargo check`: só confere. É o mais rápido, e o que você mais vai usar.
- `cargo run`: constrói e roda.
- `cargo test`: roda os testes.
- `cargo build --release`: a versão otimizada. **Nunca meça velocidade sem o `--release`.** A diferença pode ser de dez vezes ou mais.

Um pouco da língua, com uma feira:

```rust
fn com_desconto(preco: f64, por_cento: f64) -> f64 {
    preco * (1.0 - por_cento / 100.0)
}

fn main() {
    let banana = 8.0;
    let mut sacola = 0.0;
    for quilos in [1.0, 2.5] {
        sacola += com_desconto(banana * quilos, 10.0);
    }
    println!("total: {sacola:.2}");
    // → total: 25.20
}
```

O que estranha quem vem do Python:

- `let` cria. Sem o `mut`, o valor **não muda** nunca mais.
- A última linha da função, sem ponto e vírgula, é a resposta. Com ponto e vírgula, ela devolve "nada".
- `println!` tem uma exclamação porque é uma **macro**: código que escreve código.
- `f64` é o número com vírgula, e `i64` o inteiro. O Rust **não mistura** os dois sozinho: `1 + 2.0` nem compila.

**Experimente:** tire o `mut` e rode `cargo check`. Leia a mensagem inteira.

??? tip "Resposta"
    `cannot assign twice to immutable variable`. Ele mostra a linha, o motivo e até a correção: `consider making this binding mutable: mut sacola`. As mensagens do Rust são professoras. Copie as melhores no seu `notas/`.

## Cada valor tem um dono

- 🎬 [O conceito mais importante da linguagem Rust](https://www.youtube.com/watch?v=5eo87qHNPDU)
- 🎬 [Um dos conceitos mais importantes de Rust](https://www.youtube.com/watch?v=JiAYv4UgyJ0)
- 📄 [What is Ownership?](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) (The Rust Book, em inglês)

Todo programa pede memória e precisa **devolver**. No Python, um faxineiro passa de vez em quando e recolhe o que ninguém usa. É cômodo, e custa tempo e memória. Em C, quem devolve é você, e esquecer é um dos erros mais caros da história.

O Rust escolheu um terceiro caminho, com três regras:

1. Cada valor tem um **dono**.
2. Só um de cada vez.
3. Quando o dono sai de cena, o valor é devolvido.

Pense em um livro. Se eu **dou** o livro a você, ele não está mais comigo:

```rust
fn main() {
    let livro = String::from("Dom Casmurro");
    let estante_da_ana = livro;
    println!("{livro}");
    // erro → error[E0382]: borrow of moved value: `livro`
}
```

`borrow of moved value`: você tentou usar um valor que **mudou de dono**. No Python, os dois nomes apontariam para o mesmo texto, e pronto. Aqui, isso não compila.

Passar para uma função também é dar. Três saídas:

- **Emprestar**, com `&`. É a mais comum, e o próximo assunto.
- **Copiar**, com `.clone()`. Funciona, e gasta memória. Enquanto aprende, use sem culpa.
- Pedir de volta, na resposta da função. Raro.

Números, `bool` e `char` são exceção: de tão pequenos, são copiados sozinhos.

## Emprestar

- 🎬 [Clube do Livro: Ownership e Borrowing](https://www.youtube.com/watch?v=7EOFv_0t438) (mais longo)
- 📄 [References and Borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html) (The Rust Book, em inglês)

Um `&` é um empréstimo: quem recebe **olha**, e o dono continua sendo você.

```rust
fn paginas(livro: &String) -> usize {
    livro.len()
}

fn anotar(livro: &mut String) {
    livro.push_str(", com anotações");
}

fn main() {
    let mut livro = String::from("Dom Casmurro");
    println!("{}", paginas(&livro));
    anotar(&mut livro);
    println!("{livro}");
    // → 12
    // → Dom Casmurro, com anotações
}
```

O doze são letras, e não páginas, mas você entendeu.

A regra dos empréstimos é de biblioteca: **muita gente pode ler ao mesmo tempo, ou uma pessoa só pode escrever**. Nunca as duas coisas.

```rust
fn main() {
    let mut fila = vec!["Ana", "Bia"];
    for pessoa in &fila {
        fila.push(pessoa);
    }
    // erro → error[E0502]: cannot borrow `fila` as mutable because it is also borrowed as immutable
}
```

Mexer em uma lista enquanto anda por ela. No Python isso **roda**, e dá resultados estranhos ou nunca termina. O Rust recusa antes. A mesma regra impede duas threads de escreverem no mesmo lugar, que é o defeito mais difícil de achar que existe.

**Experimente:** `fn paginas(livro: &String)` funciona, mas o `clippy` sugere `&str`. O que muda?

??? tip "Resposta"
    `String` é o texto com dono. `&str` é uma **vista** de um texto qualquer: uma `String` inteira, um pedaço dela ou um texto escrito no código. Pedindo `&str`, a função aceita todos. É parecido com o que o `Protocol` faz no Python: peça o mínimo.

## 🧪 Laboratório: `rustlings-resolvidos`

Tempo estimado: 6 a 8 horas, em várias sentadas.

O **Rustlings** é uma coleção de programinhas quebrados. Você conserta, e ele mostra o próximo.

1. Instale e comece:

    ```bash
    cargo install rustlings
    rustlings init
    cd rustlings
    rustlings
    ```

2. A **parte 1** vai de `00_intro` até `06_move_semantics`, mais o primeiro quiz. Ele roda sozinho a cada vez que você salva. Aperte `h` para uma dica.
3. Um commit por pasta. Ao terminar cada uma, escreva três linhas no `notas/`.
4. Em `notas/ownership.md`, os 3 programas que o compilador recusa: um valor usado depois de dado; ler e escrever ao mesmo tempo; e devolver um empréstimo de algo que já sumiu. Para cada um, o código, o erro **exato** e a correção.
5. Refaça a calculadora da semana 3. O que no Python era uma exceção, aqui aparece onde? Não precisa resolver bem ainda: a semana 76 é sobre isso.

**Não tenha pressa.** Quase todo mundo briga com o compilador nas primeiras semanas. A briga diminui de repente.
