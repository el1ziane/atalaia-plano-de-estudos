// Roda Python fora da página principal: um laço sem fim não trava o site, e o
// botão "Parar" encerra este worker.
import { loadPyodide } from "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/pyodide.mjs";

const pronto = (async () => {
  const arnes = fetch(new URL("arnes.py" + new URL(import.meta.url).search, import.meta.url)).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  });
  const pyodide = await loadPyodide();
  pyodide.FS.writeFile("arnes.py", await arnes);
  pyodide.runPython("import sys; sys.path.insert(0, '.'); import arnes, json");
  return pyodide;
})();

pronto.then(() => postMessage({ pronto: true }), (erro) => postMessage({ falhou: String(erro) }));

onmessage = async ({ data }) => {
  const pyodide = await pronto;
  pyodide.globals.set("pedido", JSON.stringify(data));
  const resposta = pyodide.runPython(`
p = json.loads(pedido)
json.dumps(arnes.corrigir(p["codigo"], p["testes"]) if p.get("testes") else arnes.rodar(p["codigo"], p["entradas"]))
`);
  postMessage({ resposta: JSON.parse(resposta) });
};
