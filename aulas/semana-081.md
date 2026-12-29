Um site dentro de uma janela funciona. Um **aplicativo** tem modos: aceita um arquivo arrastado, responde ao Ctrl+S e tem o menu no lugar de sempre. São detalhes que a pessoa só nota quando faltam.

## Escolher arquivos

- 🎬 [Tauri: Open Dialog and Reading File Contents](https://www.youtube.com/watch?v=87SbZs-phmA) (usa o Tauri 1: siga o código daqui)
- 📄 [Dialog](https://v2.tauri.app/plugin/dialog/) (Tauri, em inglês)

A janela de abrir arquivo é do **sistema**, e não sua. A pessoa já conhece, e os favoritos dela estão ali.

```bash
pnpm tauri add dialog
```

O comando instala o plugin dos dois lados e já põe a permissão. Na tela:

```ts title="src/abrir.ts"
import { open } from '@tauri-apps/plugin-dialog'

export async function escolherDados(): Promise<string[]> {
  const caminhos = await open({
    multiple: true,
    filters: [{ name: 'Dados', extensions: ['parquet', 'csv', 'json'] }],
  })
  return caminhos ?? []
}
```

Cancelar devolve `null`, e **não é um erro**. Não mostre nada.

O que volta é um **caminho**, e não o conteúdo. É o que você quer: o caminho vai para o motor, e o DuckDB lê direto do disco. Um arquivo de 10 GB nunca passa pela tela.

O filtro ajuda, e não protege. A pessoa pode digitar outro nome. Quem confere é o motor.

## Arrastar e soltar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Webview: onDragDropEvent](https://v2.tauri.app/reference/javascript/api/namespacewebview/) (Tauri, em inglês)

No navegador, um arquivo solto não diz o **caminho**, por segurança. No Tauri, há um evento próprio que diz. Separe a decisão do evento, e ela fica fácil de testar:

```ts title="src/soltos.ts"
const ACEITOS = ['parquet', 'csv', 'json']

export function separar(caminhos: string[]): { aceitos: string[]; aviso: string | null } {
  const extensao = (c: string) => /\.([^./\\]+)$/.exec(c)?.[1]?.toLowerCase() ?? ''
  const aceitos = caminhos.filter((c) => ACEITOS.includes(extensao(c)))
  const recusados = caminhos.filter((c) => !aceitos.includes(c))
  if (recusados.length === 0) return { aceitos, aviso: null }
  const nomes = recusados.map((c) => c.split(/[/\\]/).pop()).join(', ')
  return { aceitos, aviso: `Não sei abrir ${nomes}. Aceito ${ACEITOS.join(', ')}.` }
}
```

```ts
import { separar } from './src/soltos.ts'

console.log(separar(['/dados/Vendas.PARQUET', 'C:\\fotos\\praia.png']))
// → {
// →   aceitos: [ '/dados/Vendas.PARQUET' ],
// →   aviso: 'Não sei abrir praia.png. Aceito parquet, csv, json.'
// → }
```

O evento entra em um `useEffect`, e a limpeza tira o ouvinte:

```ts title="src/usarSoltos.ts"
import { getCurrentWebview } from '@tauri-apps/api/webview'
import { useEffect } from 'react'

export function useSoltos(aoSoltar: (caminhos: string[], x: number, y: number) => void) {
  useEffect(() => {
    const parar = getCurrentWebview().onDragDropEvent(({ payload }) => {
      if (payload.type !== 'drop') return
      const { x, y } = payload.position.toLogical(window.devicePixelRatio)
      aoSoltar(payload.paths, x, y)
    })
    return () => void parar.then((f) => f())
  }, [aoSoltar])
}
```

A posição vem em pontos **físicos** da tela. Em um monitor de alta resolução, sem o `toLogical`, a caixa nasce longe do mouse. Depois, o `screenToFlowPosition` do React Flow a leva para o lugar certo do quadro.

**Uma briga conhecida:** com esse evento ligado, no Windows o arrastar **dentro** da página, do HTML, não funciona. Se a sua paleta de caixas usa isso, escolha: mude a paleta para eventos de ponteiro, ou desligue o evento do Tauri com `dragDropEnabled: false` e fique sem o caminho.

**Experimente:** a pessoa solta uma **pasta**. O que o `separar` responde?

??? tip "Resposta"
    "Não sei abrir vendas". É honesto, e pouco útil. Uma pasta de Parquet é comum em dados. Quem sabe se é uma pasta é o disco, e não o nome: pergunte ao motor.

## Menu e atalhos

- 🎬 [Tauri: Custom Window Menu](https://www.youtube.com/watch?v=wx1dNwa4Vi4) (usa o Tauri 1: siga o código daqui)
- 📄 [Window Menu](https://v2.tauri.app/learn/window-menu/) (Tauri, em inglês)

O menu é criado no Rust, e só manda um recado para a tela:

```rust title="src-tauri/src/menu.rs"
use tauri::menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder};
use tauri::{App, Emitter};

pub fn montar(app: &App) -> tauri::Result<()> {
    let abrir = MenuItemBuilder::with_id("abrir", "Abrir…")
        .accelerator("CmdOrCtrl+O")
        .build(app)?;
    let salvar = MenuItemBuilder::with_id("salvar", "Salvar")
        .accelerator("CmdOrCtrl+S")
        .build(app)?;
    let arquivo = SubmenuBuilder::new(app, "Arquivo")
        .items(&[&abrir, &salvar])
        .separator()
        .quit()
        .build()?;
    let editar = SubmenuBuilder::new(app, "Editar")
        .cut()
        .copy()
        .paste()
        .select_all()
        .build()?;
    app.set_menu(MenuBuilder::new(app).items(&[&arquivo, &editar]).build()?)?;
    app.on_menu_event(|app, evento| {
        let _ = app.emit("menu", evento.id().as_ref());
    });
    Ok(())
}
```

- `CmdOrCtrl` vira ⌘ no macOS e Ctrl nos outros.
- **O "Editar" não é enfeite.** No macOS, se o seu menu não tem copiar e colar, o ⌘C para de funcionar **no aplicativo inteiro**. Também no macOS, o primeiro submenu vira o do aplicativo, com o nome dele.

**Um lugar só para as ações.** O botão, o menu, o atalho e a paleta de comandos fazem o mesmo "salvar". Escreva a ação uma vez, com um nome, e deixe os quatro a chamarem. O recado do menu é justamente esse nome.

**Quem ouve o Ctrl+Z?** Dentro de um campo de texto, ele deve desfazer a **letra**, e não a caixa que sumiu. Por isso o menu acima não tem um "Desfazer": quem decide é a tela, que sabe onde está o cursor. É a regra da semana 60.

## Permissões de arquivo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Permissions](https://v2.tauri.app/security/permissions/) (Tauri, em inglês)

Quem lê os dados é o motor, então a tela **não precisa** de permissão para ler o disco. Não instale o plugin de arquivos "por garantia". Uma permissão que não existe não pode ser abusada.

Se um dia precisar, há o **escopo**: em vez de "ler tudo", "ler o que está nesta pasta". E pense nos caminhos que chegam ao motor: um fluxo recebido de um estranho pode apontar para um arquivo seu. Mostre o caminho, e peça uma confirmação na primeira vez.

## 🧪 Laboratório: `lab-tauri-nativo`

Tempo estimado: 3 horas.

1. Os três recursos: abrir por diálogo, menu com atalhos e arrastar um Parquet.
2. Testes mínimos do `separar`: maiúsculas na extensão, barra do Windows, arquivo sem extensão e um nome como `dados.v2.csv`.
3. Mostre onde soltar: ao passar por cima com o arquivo, o quadro muda de aparência. O evento tem os tipos `enter`, `over` e `leave`.
4. Teste em dois sistemas. Uma máquina virtual serve. Faça uma tabela: o que muda no menu, nos atalhos e no arrastar.
5. No README, diga em quais sistemas você **testou** e em quais não.

    ??? tip "Pista: o atalho não faz nada"
        O menu manda o recado, e a tela precisa estar ouvindo, com `listen('menu', …)`. No Linux, veja também se outro programa já não usa a combinação.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-81`.

1. Liste as ações do editor em `app/ui/src/atalhos.ts`: nome, título, atalho e quando está disponível. O menu, os botões e uma página "Atalhos" saem dessa lista.

    ??? tip "Pista: a lista em dois idiomas"
        O menu nasce no Rust, e a lista está no TypeScript. Duas saídas: criar o menu pela API de JavaScript, ou ter um teste que compara os dois. Escolha, e escreva por quê.

2. Arrastar um Parquet cria um nó de entrada **onde** a pessoa soltou. Três arquivos criam três, sem ficar um em cima do outro.
3. Testes mínimos: a mesma tela continua funcionando **no navegador**, sem o Tauri. Lá, o diálogo e o menu não existem.
4. A pessoa fecha a janela com um fluxo não salvo. O Tauri avisa antes, com `onCloseRequested`. O que você mostra? E se o motor estiver no meio de uma execução?
