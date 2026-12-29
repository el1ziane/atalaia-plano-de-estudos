O motor é um programa em Python. A janela é outro, em Rust. Quem usa não pode saber disso: um clique abre os dois, e fechar a janela fecha os dois. **Sempre.** Esse "sempre" é o assunto da semana.

## Um processo que cuida de outro

- 🎬 [Tauri With External Binary (Sidecar)](https://www.youtube.com/watch?v=dMJKXUFxD0Y) (usa o Tauri 1: a ideia é a mesma, e a configuração mudou)
- 📄 [Embedding External Binaries](https://v2.tauri.app/pt-br/develop/sidecar/) (Tauri, em português)

Um programa auxiliar que anda junto se chama **sidecar**, o carrinho lateral da moto. Por que separado, e não tudo em um só?

- Se o motor travar ou faltar memória, a janela **continua viva** e pode explicar.
- O motor funciona sem janela: na linha de comando, em um servidor.
- Python e Rust ficam cada um com a sua instalação.

O preço é cuidar da vida de outro processo. O auxiliar pode: não abrir, demorar, cair no meio, ignorar o pedido de parar ou **sobreviver** ao dono. Um processo que sobrevive é chamado de **órfão**. Ele segue comendo memória e segurando o arquivo do banco, e a pessoa só percebe quando o computador esquenta.

## A conversa inicial: porta e segredo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Popen](https://docs.python.org/pt-br/3/library/subprocess.html#popen-constructor) (Python, em português)

Em qual porta o motor vai ouvir? Uma fixa, como a 8000, pode estar ocupada. Procurar uma livre e depois usar deixa um buraco entre as duas coisas, em que outro programa pode pegá-la.

O jeito certo: peça a porta **zero**. O sistema escolhe uma livre e já a entrega. O motor então **conta** qual foi, na primeira linha da saída:

```python title="motor.py"
import json
import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer


class Balcao(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        certo = self.headers.get("X-Token") == os.environ.get("MOTOR_TOKEN")
        self.send_response(200 if certo else 401)
        self.end_headers()
        self.wfile.write(b"vivo" if certo else b"")

    def log_message(self, formato: str, *args: object) -> None:
        print("pedido:", formato % args, file=sys.stderr, flush=True)


def sair_quando_o_dono_sair() -> None:
    sys.stdin.read()
    os._exit(0)


servidor = HTTPServer(("127.0.0.1", 0), Balcao)
threading.Thread(target=sair_quando_o_dono_sair, daemon=True).start()
print(json.dumps({"porta": servidor.server_port}), flush=True)
servidor.serve_forever()
```

Três detalhes que custam horas a quem não conhece:

- O **`flush=True`**. Sem ele, o Python guarda a linha para mandar depois, e o Rust espera para sempre.
- O **token** vai em uma variável de ambiente. Se fosse um argumento, qualquer programa veria na lista de processos.
- A **saída padrão** é da conversa, e a **saída de erros** é dos registros. Um `print` perdido na primeira quebra o combinado.

## Nunca deixar um órfão

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [std::process](https://doc.rust-lang.org/std/process/index.html) (Rust, em inglês)

Fechar a janela normalmente é fácil: o Rust avisa e espera. E se a janela **for morta** à força, ou o Rust der pânico? Aí ninguém avisa ninguém.

A solução está no `sair_quando_o_dono_sair`. O Rust segura a ponta da **entrada** do motor. Quando o Rust morre, por qualquer motivo, o sistema fecha essa ponta. A leitura termina, e o motor sabe que está sozinho. Funciona nos três sistemas, sem perguntar nada a ninguém.

No Rust, uma `struct` é a **dona** do processo. É a ideia da semana 75, aplicada ao mundo real:

```rust title="src-tauri/src/motor.rs"
use std::io::{self, BufRead, BufReader};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::time::{Duration, Instant};

use serde::Deserialize;

#[derive(Deserialize)]
struct Apresentacao {
    porta: u16,
}

/// O dono do processo. Quando ele sai de cena, o motor é encerrado.
pub struct Motor {
    filho: Child,
    entrada: Option<ChildStdin>,
    pub porta: u16,
}

impl Motor {
    pub fn iniciar(comando: &mut Command, token: &str) -> io::Result<Self> {
        let mut filho = comando
            .env("MOTOR_TOKEN", token)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()?;
        let entrada = filho.stdin.take();
        let mut linha = String::new();
        if let Some(saida) = filho.stdout.take() {
            BufReader::new(saida).read_line(&mut linha)?;
        }
        match serde_json::from_str::<Apresentacao>(&linha) {
            Ok(Apresentacao { porta }) => Ok(Self {
                filho,
                entrada,
                porta,
            }),
            Err(_) => {
                let _ = filho.kill();
                let fim = filho.wait()?;
                Err(io::Error::other(format!(
                    "o motor não se apresentou ({fim})"
                )))
            }
        }
    }

    pub fn vivo(&mut self) -> bool {
        matches!(self.filho.try_wait(), Ok(None))
    }
}

impl Drop for Motor {
    fn drop(&mut self) {
        drop(self.entrada.take()); // o pedido educado: "pode sair"
        let limite = Instant::now() + Duration::from_secs(3);
        while self.vivo() && Instant::now() < limite {
            std::thread::sleep(Duration::from_millis(20));
        }
        let _ = self.filho.kill();
        let _ = self.filho.wait();
    }
}
```

O **`Drop`** roda quando o dono sai de cena. Você não precisa lembrar de encerrar: não dá para esquecer. Pede com educação, espera 3 segundos e só então força.

E o `wait` no final? Um processo que acabou, e ninguém conferiu, fica na lista como **zumbi**. O `wait` é a conferência.

Os testes, sem janela nenhuma:

```rust title="src-tauri/tests/motor.rs"
use std::process::Command;

use app_lib::motor::Motor;

fn python(codigo: &str) -> Command {
    let mut comando = Command::new("python3");
    comando.args(["-c", codigo]);
    comando
}

const BOM: &str = "import sys; print('{\"porta\": 4321}', flush=True); sys.stdin.read()";

#[test]
fn le_a_porta_e_fica_vivo() {
    let mut motor = Motor::iniciar(&mut python(BOM), "x").unwrap();
    assert_eq!(motor.porta, 4321);
    assert!(motor.vivo());
}

#[test]
fn quem_quebra_ao_abrir_vira_erro() {
    let erro = Motor::iniciar(&mut python("import nao_existe"), "x")
        .err()
        .unwrap();
    assert!(erro.to_string().contains("não se apresentou"));
}

#[test]
fn encerra_ate_quem_ignora_o_pedido() {
    let teimoso = "print('{\"porta\": 1}', flush=True)\nimport time; time.sleep(60)";
    let inicio = std::time::Instant::now();
    drop(Motor::iniciar(&mut python(teimoso), "x").unwrap());
    let segundos = inicio.elapsed().as_secs();
    assert!((3..10).contains(&segundos));
}
```

**Experimente:** o motor abre, e não escreve nada. O que o `iniciar` faz?

??? tip "Resposta"
    Espera para sempre, e a janela não abre. É um defeito de propósito, para você consertar no laboratório. Ponha a leitura em outra thread e espere por ela com um prazo: `mpsc::channel` e `recv_timeout`.

## Ligar ao aplicativo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [State Management](https://v2.tauri.app/develop/state-management/) (Tauri, em inglês)

O Tauri guarda o `Motor` em um estado compartilhado. Ao sair, você o tira de lá, e o `Drop` faz o resto:

```rust title="src-tauri/src/lib.rs"
pub mod motor;

use std::process::Command;
use std::sync::Mutex;

use motor::Motor;
use tauri::{Manager, RunEvent, State};

struct Guardado(Mutex<Option<Motor>>);

#[tauri::command]
fn porta_do_motor(guardado: State<Guardado>) -> Option<u16> {
    guardado.0.lock().unwrap().as_ref().map(|motor| motor.porta)
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![porta_do_motor])
        .setup(|app| {
            let mut comando = Command::new("python3");
            comando.arg("../motor.py");
            let motor = Motor::iniciar(&mut comando, "troque-por-um-sorteado")?;
            app.manage(Guardado(Mutex::new(Some(motor))));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("não consegui abrir o aplicativo")
        .run(|app, evento| {
            if let RunEvent::Exit = evento {
                app.state::<Guardado>().0.lock().unwrap().take();
            }
        });
}
```

Por que não confiar no `Drop` até aqui? Porque, ao sair, o Tauri encerra o programa, e o estado pode não ser devolvido. O `take()` garante.

**E o sidecar oficial?** O Tauri tem o `externalBin` e o `app.shell().sidecar(...)`, da leitura do começo. É ótimo para um executável de **um arquivo só**. O motor do Atalaia vai ser uma **pasta**, e a semana 82 mostra por quê. Então ele viaja em `resources`, e você o inicia como acima.

## Registros

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Logging](https://v2.tauri.app/plugin/logging/) (Tauri, em inglês)

Quando der errado na casa de alguém, o registro é tudo o que você terá. Mande a saída de erros do motor para um arquivo, na pasta que o sistema reserva: `app.path().app_log_dir()`. Troque de arquivo quando crescer demais.

**Não ignore a saída.** Se você pede `Stdio::piped()` para os erros e nunca lê, o cano enche, e o motor **trava** ao escrever a próxima linha. Leia sempre, ou mande direto para um arquivo.

E lembre: sem senhas, sem token e sem valores das tabelas. A pessoa vai anexar esse arquivo em uma issue **pública**.

## 🧪 Laboratório: `lab-tauri-sidecar`

Tempo estimado: 3 horas.

1. Monte com o código acima e faça os três testes passarem.
2. Conserte o "abre e não fala nada", com um prazo de 10 segundos. Escreva o teste antes.
3. Sorteie o token a cada abertura. Procure um crate para números aleatórios, e leia a página dele antes de escolher.
4. Prove que não há órfãos, dos três jeitos: fechar a janela; `kill -9` no aplicativo; e o motor que ignora o pedido. Confira com `ps` ou o Gerenciador de Tarefas, e escreva o resultado no README.

    ??? tip "Pista: no Windows, pisca uma janela preta"
        É o console do Python. O `CommandExt` do Windows tem `creation_flags`, e a bandeira `CREATE_NO_WINDOW` (`0x08000000`) resolve. Use `#[cfg(windows)]`, para compilar nos outros.

5. O exercício do reinício: mate o motor, e a tela deve perceber e oferecer "Reiniciar". Quem percebe primeiro, o Rust ou a tela?

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-80`, em `app/src-tauri/`.

1. No motor, o `atalaia serve` ganha uma opção para este modo: porta zero, apresentação em JSON e "sair quando a entrada fechar". Ela tem testes em Python, sem Rust nenhum.
2. Responda no `docs/arquitetura-desktop.md`, com o diagrama:
    - como a tela recebe a porta e o token? Eles aparecem em algum registro?
    - o motor e a tela podem ser de versões diferentes? O que a apresentação deveria dizer além da porta?
    - a pessoa abre o aplicativo **duas vezes**. O que acontece com o SQLite?
    - o `Host` e o token da semana 66 continuam valendo?
3. Testes mínimos: os do laboratório; e o motor que cai no meio de uma execução. A tela avisa o que se perdeu?
4. A CSP precisa liberar `http://127.0.0.1:*`. Escreva por quê, e o que continua protegido.
