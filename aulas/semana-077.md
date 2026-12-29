Você já sabe guardar dados e tratar erros. Falta escrever código que serve para **muitos** tipos, sem repetir. No Python, foi o `Protocol`. Aqui, é o trait.

O exemplo é uma banda.

## Traits

- 🎬 [Entendendo tipos genéricos, traits e lifetimes em Rust](https://www.youtube.com/watch?v=hX0QMS5a3XI) (serve para a semana toda)
- 📄 [Traits](https://google.github.io/comprehensive-rust/pt-BR/methods-and-traits/traits.html) (Comprehensive Rust, em português)

Um **trait** é um contrato: "quem quiser ser um instrumento precisa saber tocar".

```rust
trait Instrumento {
    fn tocar(&self) -> String;

    fn afinar(&self) -> String {
        "pronto".into()
    }
}

struct Cuica;
struct Violao { cordas: u8 }

impl Instrumento for Cuica {
    fn tocar(&self) -> String {
        "uí-uí".into()
    }
}

impl Instrumento for Violao {
    fn tocar(&self) -> String {
        "blem".into()
    }

    fn afinar(&self) -> String {
        format!("{} cordas afinadas", self.cordas)
    }
}

fn main() {
    let banda: Vec<Box<dyn Instrumento>> = vec![Box::new(Cuica), Box::new(Violao { cordas: 7 })];
    for i in &banda {
        println!("{}: {}", i.afinar(), i.tocar());
    }
    // → pronto: uí-uí
    // → 7 cordas afinadas: blem
}
```

Duas diferenças do `Protocol`:

- O contrato é **declarado**: `impl Instrumento for Cuica`. Ter um método com o nome certo não basta.
- Pode trazer um comportamento pronto, como o `afinar`.

Você já usou traits sem saber. O `#[derive(Debug, Clone)]` implementa dois, e o `From` da semana passada é outro.

## Genéricos: `<T>` ou `dyn`?

- 🎬 [Intro to Rust: Traits and Generic Types](https://www.youtube.com/watch?v=B9cHhfspDDE)
- 📄 [Generics](https://google.github.io/comprehensive-rust/pt-BR/generics.html) (Comprehensive Rust, em português)

Uma função pode pedir "qualquer coisa que toque":

```rust
use std::fmt::Display;

fn maior<T: PartialOrd>(lista: &[T]) -> Option<&T> {
    let mut itens = lista.iter();
    let mut campeao = itens.next()?;
    for item in itens {
        if item > campeao {
            campeao = item;
        }
    }
    Some(campeao)
}

fn anunciar(o_que: &impl Display) {
    println!("com vocês: {o_que}");
}

fn main() {
    println!("{:?} {:?}", maior(&[3, 9, 4]), maior(&["surdo", "cuíca"]));
    println!("{:?}", maior::<i32>(&[]));
    anunciar(&"Bateria");
    // → Some(9) Some("surdo")
    // → None
    // → com vocês: Bateria
}
```

O `T: PartialOrd` é a exigência: precisa saber comparar. Sem ela, o `>` não compila.

Há dois jeitos de aceitar "vários tipos":

| | `<T: Instrumento>` | `Box<dyn Instrumento>` |
|---|---|---|
| Quem escolhe o tipo | O compilador, antes | O programa, rodando |
| Velocidade | Máxima | Um passo a mais por chamada |
| Misturar tipos na mesma lista | Não | **Sim** |

A banda precisava misturar, então usou `dyn`. No resto, comece pelo genérico.

O `Box` põe o valor em outro lugar da memória e guarda o endereço. É necessário porque a lista precisa de itens de **tamanho igual**, e uma cuíca e um violão têm tamanhos diferentes.

## Coleções

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Common Collections](https://doc.rust-lang.org/book/ch08-00-common-collections.html) (The Rust Book, em inglês)

| Python | Rust |
|---|---|
| `list` | `Vec<T>` |
| `dict` | `HashMap<K, V>` |
| `str` | `String`, ou `&str` emprestado |
| `set` | `HashSet<T>` |

O contador, que no Python era o `Counter`:

```rust
use std::collections::HashMap;

fn main() {
    let letra = "olha o samba olha a roda olha";
    let mut vezes: HashMap<&str, u32> = HashMap::new();
    for palavra in letra.split_whitespace() {
        *vezes.entry(palavra).or_insert(0) += 1;
    }
    let mut ordem: Vec<_> = vezes.into_iter().collect();
    ordem.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    println!("{:?}", &ordem[..3]);
    // → [("olha", 3), ("a", 1), ("o", 1)]
}
```

O `entry` acha a chave ou cria, e devolve um **endereço** para mudar. O `*` na frente vai até ele. O desempate por nome não é capricho: a ordem de um `HashMap` muda a cada execução.

**Textos têm acento, e isso conta.** O `len()` conta **bytes**, e não letras:

```rust
fn main() {
    let nome = "cuíca";
    println!("{} {}", nome.len(), nome.chars().count());
    // → 6 5
}
```

Por isso `nome[0]` nem compila. Cortar no meio de um acento daria um texto quebrado.

**Iteradores** são preguiçosos, como os geradores do Python: `iter()`, `map`, `filter`, e nada acontece até um `collect()` ou `sum()`. E costumam ser tão rápidos quanto um laço escrito à mão.

## Lifetimes: por quanto tempo vale o empréstimo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Lifetimes](https://google.github.io/comprehensive-rust/pt-BR/lifetimes.html) (Comprehensive Rust, em português)

Um empréstimo não pode durar mais do que o dono. Quase sempre, o compilador percebe sozinho. Às vezes, ele pergunta:

```rust
fn mais_longo(a: &str, b: &str) -> &str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    println!("{}", mais_longo("surdo", "tamborim"));
    // erro → error[E0106]: missing lifetime specifier
}
```

A resposta é um empréstimo. **De quem?** De `a` ou de `b`? Quem chama precisa saber, para não jogar fora o dono errado. O `'a` responde "vale enquanto **os dois** valerem":

```rust
fn mais_longo<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    println!("{}", mais_longo("surdo", "tamborim"));
    // → tamborim
}
```

O `'a` não faz nada viver mais. Ele só **descreve**.

Conselho de quem já brigou com isso: se uma `struct` sua está pedindo lifetimes, guarde uma `String` em vez de um `&str`. Resolve quase tudo, e o custo raramente importa.

**Experimente:** por que `fn primeira(frase: &str) -> &str` compila sem nenhum `'a`?

??? tip "Resposta"
    Só entrou **um** empréstimo, então a resposta só pode vir dele. O compilador completa sozinho os casos óbvios.

## 🧪 Laboratório: `rustlings-resolvidos`, parte 3

Tempo estimado: 6 a 8 horas.

1. Trabalhe em `feat/semana-77`. A **parte 3**: `11_hashmaps`, `14_generics`, `15_traits`, `16_lifetimes`, `17_tests` e `18_iterators`, mais os quizzes que faltam. Do `19` em diante é opcional. O `22_clippy` e o `23_conversions` ajudam na semana que vem.
2. Em `extras/check.rs`, um trait `Check` com `nome` e `falhas(&self, valores: &[Option<i64>]) -> usize`. Implemente "não vazio" e "entre um mínimo e um máximo". Guarde os dois na mesma lista e rode. O vazio conta como falha no segundo? Decida, e escreva um teste.

    ??? tip "Pista"
        A lista é um `Vec<Box<dyn Check>>`, como a banda. Compare com o registro que você fez em Python: o que ficou mais seguro e o que ficou mais trabalhoso?

3. As 10 palavras mais comuns de um arquivo. Trate maiúsculas e pontuação. Use um livro em domínio público, como os de Machado de Assis.
4. Em `notas/traits-e-lifetimes.md`, explique `<T>` e `dyn` com um exemplo **seu**.
