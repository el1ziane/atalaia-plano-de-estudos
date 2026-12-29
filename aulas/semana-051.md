Pedir algo pela internet demora, e às vezes nem volta. A página não pode congelar enquanto espera, nem fingir que deu certo. Esta semana é sobre **esperar direito**.

## Promises

- 🎬 [Por que seu JavaScript executa fora de ordem](https://www.youtube.com/watch?v=7Bs4-rqbCQc)
- 🎬 [O Event Loop não é mágica](https://www.youtube.com/watch?v=xsBUIKmLL1E)
- 📄 [Usando promises](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises) (MDN, em português)

O JavaScript da página tem **uma pessoa só** trabalhando. Se ela ficar parada esperando a resposta, nenhum clique funciona. Então ela anota o pedido e segue o serviço.

Uma **Promise** é a senha do restaurante: ainda não é o prato, mas garante que você será chamado. Ela termina de um de dois jeitos, **cumprida** ou **rejeitada**.

```js
const espera = (ms, valor) => new Promise((pronto) => setTimeout(() => pronto(valor), ms))

console.log('1. pedi')
const pedido = espera(20, 'suco').then((v) => console.log('3. chegou', v))
console.log('2. segui a vida')
await pedido
// → 1. pedi
// → 2. segui a vida
// → 3. chegou suco
```

Repare na ordem: o que está no `then` só roda depois que a linha atual terminou **tudo** o que tinha para fazer. Por isso uma conta pesada em JavaScript trava a tela, mesmo com promises. Promise ajuda a **esperar**, e não a calcular.

## `async` e `await`

- 🎬 [Promises e async/await](https://www.youtube.com/watch?v=EcmkfVaFypM)
- 📄 [Como usar promises](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Async_JS/Promises) (MDN, em português)

É a mesma promise, escrita como se fosse código comum:

```js
async function preparar(prato, ms) {
  await espera(ms)
  if (prato === 'peixe') throw new Error('acabou o peixe')
  return `${prato} pronto`
}

try {
  console.log(await preparar('arroz', 5))
  console.log(await preparar('peixe', 5))
} catch (erro) {
  console.log('avisar a mesa:', erro.message)
}
// → arroz pronto
// → avisar a mesa: acabou o peixe
```

**Um de cada vez, ou todos juntos?** Cada `await` espera o anterior. Se os pedidos não dependem um do outro, faça todos de uma vez:

```js
let inicio = performance.now()
for (const prato of ['arroz', 'feijão', 'salada']) await preparar(prato, 100)
const emFila = performance.now() - inicio

inicio = performance.now()
await Promise.all(['arroz', 'feijão', 'salada'].map((p) => preparar(p, 100)))
const juntos = performance.now() - inicio

console.log(`em fila levou ${Math.round(emFila / juntos)} vezes o tempo`)
// → em fila levou 3 vezes o tempo
```

O `Promise.all` desiste no primeiro erro. Quando metade da tela pode funcionar sem a outra metade, use o `allSettled`, que conta o que houve com cada um:

```js
const mesa = await Promise.allSettled([preparar('arroz', 5), preparar('peixe', 5)])
console.log(mesa.map((r) => r.status))
// → [ 'fulfilled', 'rejected' ]
```

**Esqueceu o `await`?** Você recebe a senha no lugar do prato, e o erro dela escapa do seu `try`. Se aparecer `[object Promise]` na tela, foi isso.

## `fetch`

- 🎬 [Fetch API na prática: consumindo API com JavaScript](https://www.youtube.com/watch?v=1O5GyaGcpos)
- 🎬 [Fetch API em 13 minutos](https://www.youtube.com/watch?v=mLjrUc5oMGw)
- 🎬 [Erros com fetch()](https://www.youtube.com/watch?v=myaxLGD8KBI)
- 📄 [Usando Fetch](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch) (MDN, em português)

Para estudar erros, é melhor ter um servidor que erra quando você manda:

```js title="servidor.js"
import { createServer } from 'node:http'

export const servidor = createServer((pedido, resposta) => {
  resposta.setHeader('Access-Control-Allow-Origin', '*')
  if (pedido.url === '/plantas') return resposta.end('[{"nome": "Cacto"}]')
  if (pedido.url === '/lento') return setTimeout(() => resposta.end('[]'), 5000)
  resposta.statusCode = 404
  resposta.end('não existe')
})
```

```js
import { servidor } from './servidor.js'

await new Promise((pronto) => servidor.listen(8123, pronto))
const API = 'http://localhost:8123'

const resposta = await fetch(`${API}/plnatas`) // erro de digitação
console.log('ok:', resposta.ok, '| código:', resposta.status)
// → ok: false | código: 404
```

Essa é a surpresa mais cara do `fetch`: um 404 ou um 500 **não é erro** para ele. A resposta chegou, e para ele está tudo bem. O `catch` só pega a falha de rede. Conferir o `ok` é com você:

```js
async function buscar(caminho, opcoes) {
  const r = await fetch(API + caminho, opcoes)
  if (!r.ok) throw new Error(`o servidor respondeu ${r.status}`)
  return r.json()
}

console.log(await buscar('/plantas'))
// → [ { nome: 'Cacto' } ]
console.log(await buscar('/plnatas').catch((e) => e.message))
// → o servidor respondeu 404
```

**Ninguém espera para sempre.** O `fetch` não tem prazo próprio. Dê um, ou cancele quando a pessoa desistir:

```js
console.log(await buscar('/lento', { signal: AbortSignal.timeout(50) }).catch((e) => e.name))
// → TimeoutError

const controle = new AbortController()
setTimeout(() => controle.abort(), 50)
console.log(await buscar('/lento', { signal: controle.signal }).catch((e) => e.name))
// → AbortError
servidor.close()
servidor.closeAllConnections()
```

Os nomes são diferentes de propósito. `TimeoutError` merece um aviso. `AbortError` foi a própria pessoa que pediu: **não mostre erro nenhum**.

**A resposta atrasada.** A pessoa digita "ca" e depois "cacto". Partem dois pedidos, e o primeiro demora mais. Sem cuidado, a tela mostra "cacto" no campo e o resultado de "ca" na lista. A correção é cancelar o pedido anterior antes de fazer o novo.

**E o CORS?** O navegador não deixa a página de um site ler a resposta de outro, a menos que o outro **autorize**, com o cabeçalho `Access-Control-Allow-Origin`. Se aparecer esse erro no console, a correção é no servidor, e não no seu JavaScript. Você vai configurar isso na trilha T10.

**Experimente:** no inspetor, aba Rede, troque *No throttling* por *3G*. Recarregue uma página que você conhece. O que ela mostra enquanto espera?

??? tip "Resposta"
    Tela branca? Um rodopio? Os blocos cinza no lugar do conteúdo? Escolha o que deu menos agonia e copie a ideia para o seu projeto.

## Módulos ES

- 🎬 [Import e export em JavaScript](https://www.youtube.com/watch?v=I8cDieBWXQc)
- 📄 [Módulos JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules) (MDN, em português)

```js title="api.js"
export async function listar() {
  return ['Cacto', 'Jiboia']
}
```

```js
import { listar } from './api.js'

console.log((await listar()).length)
// → 2
```

Três diferenças para o Python: tudo é privado até você escrever `export`; o caminho começa com `./`; e no navegador a extensão `.js` é obrigatória.

Prefira exportar com nome, como acima. O `export default` deixa cada arquivo inventar um nome diferente para a mesma coisa.

## 🧪 Laboratório: `web-05-fetch`

Tempo estimado: 4 horas.

Use uma API pública e sem senha. A [Brasil API](https://brasilapi.com.br/docs) tem feriados, bancos e CEPs, com documentação em português. É um serviço gratuito, mantido por voluntários: peça só o que uma pessoa pediria, e nunca em laço.

1. Em `src/api.js`, escreva o `buscar`. Ele **recebe** o `fetch`, e assim o teste entrega um de mentira:

    ```js title="tests/api.test.js"
    import assert from 'node:assert/strict'
    import { test } from 'node:test'

    import { buscar } from '../src/api.js'

    const responde = (corpo, status = 200) => async () => new Response(corpo, { status })

    test('devolve os dados', async () => {
      const r = await buscar('/x', { rede: responde('[1, 2]') })
      assert.deepEqual(r, { estado: 'sucesso', dados: [1, 2] })
    })

    test('lista sem nada é vazio, e não sucesso', async () => {
      assert.equal((await buscar('/x', { rede: responde('[]') })).estado, 'vazio')
    })

    test('erro do servidor não quebra', async () => {
      const r = await buscar('/x', { rede: responde('ops', 500) })
      assert.equal(r.estado, 'erro')
      assert.match(r.mensagem, /500/)
    })

    test('sem internet não quebra', async () => {
      const rede = async () => { throw new TypeError('fetch failed') }
      assert.equal((await buscar('/x', { rede })).estado, 'erro')
    })

    test('resposta que não é JSON não quebra', async () => {
      assert.equal((await buscar('/x', { rede: responde('<html>') })).estado, 'erro')
    })

    test('cancelar não é erro', async () => {
      const rede = async () => { throw new DOMException('parou', 'AbortError') }
      assert.equal((await buscar('/x', { rede })).estado, 'cancelado')
    })
    ```

    ??? tip "Pista: por que devolver um estado, em vez de lançar erro?"
        A tela tem um desenho para cada estado. Com `{ estado: ... }`, fica difícil esquecer um deles. Na semana 52, o TypeScript vai cobrar isso de você.

    ??? success "Uma solução possível"
        ```js title="src/api.js"
        export async function buscar(url, { rede = fetch, signal } = {}) {
          try {
            const r = await rede(url, { signal })
            if (!r.ok) return { estado: 'erro', mensagem: `O servidor respondeu ${r.status}.` }
            const dados = await r.json()
            return dados.length === 0 ? { estado: 'vazio' } : { estado: 'sucesso', dados }
          } catch (e) {
            if (e.name === 'AbortError') return { estado: 'cancelado' }
            return { estado: 'erro', mensagem: 'Não consegui falar com o servidor. Tente de novo.' }
          }
        }
        ```

2. Em `src/ui.js`, uma função recebe o estado e desenha: carregando, sucesso, vazio e erro. No erro, mostre um botão "Tentar de novo".
3. Ao trocar o ano ou o CEP, cancele o pedido anterior.
4. Teste com a aba Rede em **Offline** e em **3G**. Tire um print de cada estado.
5. A mensagem de "carregando" fica em um elemento com `role="status"`, e a de erro em um com `role="alert"`.
6. Publique, e escreva no README o que acontece quando a API está fora do ar.
