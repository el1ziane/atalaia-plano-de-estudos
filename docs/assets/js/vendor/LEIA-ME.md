# duckdb.js

Cópia gerada a partir dos pacotes `@duckdb/duckdb-wasm` 1.33.1-dev57.0 (MIT) e `apache-arrow` 17 (Apache 2.0). Não edite à mão.

Para gerar de novo, com os pacotes e o `esbuild` instalados:

```bash
echo 'export { AsyncDuckDB, VoidLogger } from "@duckdb/duckdb-wasm/dist/duckdb-browser.mjs";' > e.mjs
npx esbuild e.mjs --bundle --format=esm --minify --target=es2022 --legal-comments=eof --outfile=duckdb.js
```

Ao trocar a versão, troque também o endereço `DUCKDB` em `../pratica.js`.
