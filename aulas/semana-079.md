A sua tela funciona no navegador. Agora ela vai morar em uma janela própria, com ícone e lugar no menu. Quem faz isso é o **Tauri**.

O exemplo é um caderno de receitas.

## Como o Tauri funciona

- 🎬 [Tauri 2 Full Course: React + Rust Desktop App, Part 1](https://www.youtube.com/watch?v=OZBOJjgKaBA)
- 🎬 [Tauri: Create a Desktop App in 5 Minutes](https://www.youtube.com/watch?v=xVAU6JLkKj8)
- 📄 [Tauri Architecture](https://v2.tauri.app/concept/architecture/) (documentação oficial, em inglês)

Um aplicativo Tauri tem dois lados:

| | O que é | O que pode |
|---|---|---|
| A **tela** | A sua página React, em uma janela | Quase nada |
| O **núcleo** | Um programa em Rust | Arquivos, processos, menus |

A tela pede, e o núcleo decide. É como um caixa de banco: você não entra no cofre, você preenche um pedido.

O Tauri não leva um navegador junto, como o Electron. Ele usa o que **já existe** no sistema: WebView2 no Windows, WebKit no macOS e no Linux. Por isso, o instalador é pequeno. O preço é que são navegadores diferentes. O que funciona no Windows pode falhar no Linux, e você só sabe testando.

Usamos a versão **2**. A 3 já apareceu em versões de teste, e não é a hora dela.

```bash
pnpm create tauri-app
cd tauri-hello-atalaia
pnpm install
pnpm tauri dev
```

Antes, instale o que cada sistema pede, na página de [pré-requisitos](https://v2.tauri.app/start/prerequisites/). A primeira construção demora vários minutos, porque compila centenas de crates. As seguintes levam segundos.

## Comandos: a tela chama o Rust

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Calling Rust from the Frontend](https://v2.tauri.app/develop/calling-rust/) (documentação oficial, em inglês)

Um **comando** é uma função do Rust que a tela pode chamar. Se ela devolve um `Result`, o `Err` vira uma exceção no JavaScript:

```rust title="src-tauri/src/receitas.rs"
use serde::Serialize;

#[derive(Debug, Serialize, PartialEq)]
#[serde(tag = "tipo", rename_all = "camelCase")]
pub enum ErroDeReceita {
    SemPorcoes,
    Demais { maximo: u32 },
}

#[tauri::command]
pub fn ovos_para(porcoes: u32) -> Result<u32, ErroDeReceita> {
    const MAXIMO: u32 = 200;
    match porcoes {
        0 => Err(ErroDeReceita::SemPorcoes),
        p if p > MAXIMO => Err(ErroDeReceita::Demais { maximo: MAXIMO }),
        p => Ok(p.div_ceil(4)),
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn arredonda_para_cima() {
        assert_eq!(ovos_para(5), Ok(2));
    }

    #[test]
    fn o_erro_vira_json_com_tipo() {
        let erro = serde_json::to_value(ovos_para(0).unwrap_err()).unwrap();
        assert_eq!(erro, serde_json::json!({ "tipo": "semPorcoes" }));
    }
}
```

Repare: o comando é uma função comum, e o teste nem abre janela. Do outro lado, o erro tem a forma de uma união, da semana 52:

```ts title="src/receitas.ts"
import { invoke } from '@tauri-apps/api/core'

type ErroDeReceita = { tipo: 'semPorcoes' } | { tipo: 'demais'; maximo: number }

export async function ovosPara(porcoes: number): Promise<string> {
  try {
    return `${await invoke<number>('ovos_para', { porcoes })} ovos`
  } catch (e) {
    const erro = e as ErroDeReceita
    return erro.tipo === 'demais' ? `No máximo ${erro.maximo} porções.` : 'Quantas porções?'
  }
}
```

O nome vai como texto, então um erro de digitação só aparece rodando. Junte todas as chamadas em um arquivo só, como este. Falta registrar o comando no `lib.rs`:

```rust title="src-tauri/src/lib.rs"
mod receitas;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![receitas::ovos_para])
        .run(tauri::generate_context!())
        .expect("não consegui abrir o aplicativo");
}
```

**Comando demorado?** Escreva `async fn`, e ele não trava a janela.

**Experimente:** no Atalaia, a tela já fala com o motor por HTTP. Então, para que servem os comandos?

??? tip "Resposta"
    Para o que o motor não pode fazer: abrir a janela de escolher arquivo, mexer no menu, iniciar o próprio motor. Todo o resto continua pela API. Assim, a mesma tela funciona no navegador, e você tem **um** caminho para testar.

## Eventos: o Rust avisa a tela

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Calling the Frontend from Rust](https://v2.tauri.app/develop/calling-frontend/) (documentação oficial, em inglês)

O comando responde uma vez. Para avisar **várias**, ou sem ninguém ter perguntado, existe o evento: `app.emit("motor-caiu", motivo)` no Rust, e `listen('motor-caiu', …)` na tela.

O `listen` devolve uma função para parar de ouvir. Chame-a na limpeza do `useEffect`. Senão, a cada vez que a tela monta, há um ouvinte a mais.

E há uma corrida: o aviso pode sair **antes** de a tela começar a ouvir. Guarde o estado no Rust e ofereça um comando "como está agora". É a mesma lição da semana 64.

## Permissões

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Capabilities](https://v2.tauri.app/security/capabilities/) (documentação oficial, em inglês)
- 📄 [Content Security Policy](https://v2.tauri.app/security/csp/) (documentação oficial, em inglês)

O que a tela pode pedir está em `src-tauri/capabilities/default.json`:

```json title="src-tauri/capabilities/default.json"
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "O que a janela principal pode fazer",
  "windows": ["main"],
  "permissions": ["core:default"]
}
```

Por que limitar a **sua** própria tela? Porque ela pode ser enganada. Um nome de coluna com um `<script>` dentro, uma biblioteca com defeito: se alguém conseguir rodar código ali, só terá o que você liberou.

A segunda camada é a **CSP**, no `tauri.conf.json`. Ela diz de onde a página pode carregar coisas. O modelo vem com `"csp": null`, que é **desligada**. Ligue já no primeiro dia, porque ligar depois quebra tudo de uma vez:

```json
"security": { "csp": "default-src 'self'; connect-src ipc: http://ipc.localhost" }
```

**Uma pegadinha:** os comandos que **você** escreve ficam liberados para todas as janelas por padrão. As permissões do arquivo valem para o que vem do Tauri e dos plugins. Para restringir os seus, declare-os no `build.rs`, como a página das *capabilities* explica.

**Experimente:** tire `core:default` da lista e use `getCurrentWindow().setTitle('Oi')`. O que aparece?

??? tip "Resposta"
    Uma recusa no console, dizendo que aquela permissão não foi dada, e o nome dela. E mesmo com `core:default` a troca de título é recusada: falta `core:window:allow-set-title`. O padrão deixa **ler** a janela, e mudar é à parte.

## 🧪 Laboratório: `tauri-hello-atalaia`

Tempo estimado: 5 horas.

1. Crie o aplicativo com React e TypeScript. Troque o ícone com `pnpm tauri icon logo.png`.
2. Um comando seu, com **dois** erros possíveis, e a mensagem certa na tela para cada um. Testes no Rust com `cargo test`, dentro de `src-tauri`. Na tela, o `mockIPC`, de `@tauri-apps/api/mocks`, faz o papel do Rust.
3. Ligue a CSP. O que parou de funcionar?
4. Faça o exercício da permissão removida, e escreva no `docs/arquitetura.md` o que cada item da lista libera.
5. Gere o instalador do **seu** sistema com `pnpm tauri build`. Anote o tamanho.

    ??? tip "Pista: a janela abre em branco"
        Quase sempre é a tela que não foi construída, ou a CSP. Clique com o botão direito e escolha Inspecionar: as ferramentas do navegador estão ali, na versão de desenvolvimento.
