Em Python, `None` pode aparecer em qualquer lugar, e qualquer função pode levantar uma exceção. Você descobre rodando. No Rust, as duas coisas estão **escritas no tipo**, e o compilador não deixa esquecer.

O exemplo é o correio.

## Structs

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Using Structs](https://doc.rust-lang.org/book/ch05-00-structs.html) (The Rust Book, em inglês)

Uma **struct** junta dados com nome. É o `dataclass` daqui. Os métodos ficam em um bloco à parte, o `impl`:

```rust
#[derive(Debug, Clone, PartialEq)]
struct Pacote {
    destino: String,
    gramas: u32,
}

impl Pacote {
    fn novo(destino: &str, gramas: u32) -> Self {
        Self { destino: destino.to_string(), gramas }
    }

    fn pesado(&self) -> bool {
        self.gramas > 5_000
    }
}

fn main() {
    let caixa = Pacote::novo("Belém", 7_200);
    println!("{} {:?}", caixa.pesado(), caixa);
    // → true Pacote { destino: "Belém", gramas: 7200 }
}
```

- `#[derive(...)]` pede ao compilador para escrever o que é repetitivo: mostrar, copiar, comparar.
- `&self` olha. `&mut self` muda. `self`, sozinho, **consome**: depois da chamada, o pacote não existe mais. É útil para um `enviar(self)`: não dá para enviar duas vezes.

## Enums e `match`

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Enums and Pattern Matching](https://doc.rust-lang.org/book/ch06-00-enums.html) (The Rust Book, em inglês)

O **enum** do Rust é a união do TypeScript, da semana 52: um valor que é **uma** entre várias formas, e cada forma carrega os seus dados.

```rust
enum Rastreio {
    NoBalcao,
    ACaminho { cidade: String, dias: u8 },
    Entregue(String),
}

fn frase(r: &Rastreio) -> String {
    match r {
        Rastreio::NoBalcao => "ainda não saiu".into(),
        Rastreio::ACaminho { dias: 0, .. } => "chega hoje".into(),
        Rastreio::ACaminho { cidade, dias } => format!("em {cidade}, faltam {dias} dias"),
        Rastreio::Entregue(quem) => format!("recebido por {quem}"),
    }
}

fn main() {
    let passos = [
        Rastreio::NoBalcao,
        Rastreio::ACaminho { cidade: "Recife".into(), dias: 2 },
        Rastreio::ACaminho { cidade: "Natal".into(), dias: 0 },
        Rastreio::Entregue("Bia".into()),
    ];
    for passo in &passos {
        println!("{}", frase(passo));
    }
    // → ainda não saiu
    // → em Recife, faltam 2 dias
    // → chega hoje
    // → recebido por Bia
}
```

O `match` tem de cobrir **tudo**. Acrescente uma forma nova, `Extraviado`, e o compilador mostra cada lugar do programa que precisa de atenção:

```rust
enum Farol { Verde, Amarelo, Vermelho }

fn main() {
    let farol = Farol::Amarelo;
    let anda = match farol {
        Farol::Verde => true,
        Farol::Vermelho => false,
    };
    println!("{anda}");
    // erro → error[E0004]: non-exhaustive patterns: `Farol::Amarelo` not covered
}
```

Por isso, evite o `_ => …`, que pega "todo o resto". Ele cala justamente esse aviso.

**Experimente:** no `frase`, troque a ordem dos dois `ACaminho`. O que acontece?

??? tip "Resposta"
    Compila, com um aviso de `unreachable pattern`. O `match` vai de cima para baixo e para no primeiro que serve. O caso geral, na frente, engole o particular.

## `Option`: pode não ter

- 🎬 [Option em 300 segundos](https://www.youtube.com/watch?v=OrL0DEChwpQ)
- 📄 [Option](https://google.github.io/comprehensive-rust/pt-BR/std-types/option.html) (Comprehensive Rust, em português)

Não existe `None` solto. Se algo pode faltar, o tipo é `Option<T>`, um enum com duas formas: `Some(valor)` ou `None`.

```rust
fn cep_de(cidade: &str) -> Option<u32> {
    match cidade {
        "Belém" => Some(66_000_000),
        _ => None,
    }
}

fn main() {
    if let Some(cep) = cep_de("Belém") {
        println!("achei {cep}");
    }
    println!("{}", cep_de("Atlântida").unwrap_or(0));
    println!("{:?}", cep_de("Belém").map(|c| c / 1_000));
    // → achei 66000000
    // → 0
    // → Some(66000)
}
```

Você não consegue somar 1 a um `Option<u32>`. Precisa abrir a caixa antes, e decidir o que fazer se estiver vazia. É o erro mais comum do Python, transformado em erro de compilação.

## `Result` e o `?`

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Recoverable Errors with Result](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html) (The Rust Book, em inglês)

O que pode **falhar** devolve `Result<T, E>`: `Ok(valor)` ou `Err(motivo)`. O ponto de interrogação diz "se deu erro, devolva esse erro já; senão, me dê o valor":

```rust
use std::num::ParseIntError;

#[derive(Debug)]
enum ErroDeEtiqueta {
    SemPeso,
    PesoRuim(ParseIntError),
}

impl From<ParseIntError> for ErroDeEtiqueta {
    fn from(erro: ParseIntError) -> Self {
        Self::PesoRuim(erro)
    }
}

fn ler_peso(etiqueta: &str) -> Result<u32, ErroDeEtiqueta> {
    let (_, peso) = etiqueta.split_once(';').ok_or(ErroDeEtiqueta::SemPeso)?;
    Ok(peso.trim().parse()?)
}

fn main() {
    for etiqueta in ["Belém; 700", "Belém", "Belém; leve"] {
        println!("{:?}", ler_peso(etiqueta));
    }
    // → Ok(700)
    // → Err(SemPeso)
    // → Err(PesoRuim(ParseIntError { kind: InvalidDigit }))
}
```

Os dois `?` fazem coisas diferentes. O primeiro já tem o erro certo. O segundo recebe um `ParseIntError`, e o `From` o converte sozinho no seu tipo.

**E o `unwrap()`?** Ele abre a caixa à força e, se estiver vazia, derruba o programa. Serve em testes e em rascunhos. Fora disso, prefira o `?`, ou `expect("motivo")`, que explica por que você tem certeza.

**Um erro ou um pânico?** Se quem chama pode fazer algo a respeito, devolva um `Result`. O pânico é para "isto nunca deveria acontecer, e o defeito é meu".

**Experimente:** a exceção do Python também "sobe" sozinha. O que o `?` tem de melhor?

??? tip "Resposta"
    Dá para **ver**. No Python, qualquer linha pode levantar algo, e o tipo não conta. No Rust, cada ponto de saída tem um `?`, e a assinatura diz quais erros existem. O preço é escrever mais.

## 🧪 Laboratório: `rustlings-resolvidos`, parte 2

Tempo estimado: 6 horas.

1. Trabalhe em `feat/semana-76`. A **parte 2** vai de `07_structs` a `10_modules`, mais `12_options` e `13_error_handling`. O `11_hashmaps` fica para a semana que vem.
2. O exercício do teste de qualidade, em `extras/resultado.rs`. Modele com um `enum`: passou, falhou com quantas linhas, e não conseguiu rodar com um motivo. Escreva a função que decide o código de saída, e os testes primeiro:

    ```rust title="extras/resultado.rs"
    #[cfg(test)]
    mod testes {
        use super::*;

        #[test]
        fn tudo_passou() {
            assert_eq!(codigo_de_saida(&[Resultado::Passou, Resultado::Passou]), 0);
        }

        #[test]
        fn uma_falha_de_qualidade() {
            assert_eq!(codigo_de_saida(&[Resultado::Passou, Resultado::Falhou { linhas: 3 }]), 1);
        }

        #[test]
        fn nao_rodar_e_mais_grave_do_que_falhar() {
            let lista = [
                Resultado::NaoRodou("sem conexão".into()),
                Resultado::Falhou { linhas: 3 },
            ];
            assert_eq!(codigo_de_saida(&lista), 2);
        }

        #[test]
        fn lista_vazia_nao_e_sucesso() {
            assert_eq!(codigo_de_saida(&[]), 2);
        }
    }
    ```

    ??? tip "Pista"
        Escreva antes uma função que dá a **gravidade** de um resultado, com `match`. Depois, `iter().map(gravidade).max()`. O `max` de uma lista vazia devolve um `Option`: adivinhe para quê.

    ??? success "Uma solução possível"
        ```rust title="extras/resultado.rs"
        pub enum Resultado {
            Passou,
            Falhou { linhas: u64 },
            NaoRodou(String),
        }

        fn gravidade(resultado: &Resultado) -> i32 {
            match resultado {
                Resultado::Passou => 0,
                Resultado::Falhou { .. } => 1,
                Resultado::NaoRodou(_) => 2,
            }
        }

        pub fn codigo_de_saida(resultados: &[Resultado]) -> i32 {
            resultados.iter().map(gravidade).max().unwrap_or(2)
        }
        ```

        Por que vazio é 2? Porque "nada foi conferido" não é uma boa notícia.

3. Pegue a calculadora da semana 75 e tire **todos** os `unwrap()`.
4. Em `notas/enums-e-erros.md`, uma tabela: `None`, `raise`, `try/except` e `Enum` do Python, e o que cada um virou.
