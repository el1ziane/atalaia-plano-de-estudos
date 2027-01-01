// Roda Python e SQL dentro da aula, no próprio navegador, sem servidor.
// Nada é baixado até o primeiro clique em "Rodar" ou "Conferir".
(function () {
  "use strict";

  var blocos = document.querySelectorAll(".pratica, .highlight.rodar");
  if (!blocos.length) return;

  var BASE = document.currentScript.src.replace(/assets\/js\/pratica\.js.*$/, "");
  // O endereço deste arquivo termina em "?v=...": repetir a versão nos outros evita
  // misturar arquivos novos com antigos guardados pelo navegador.
  var VERSAO = new URL(document.currentScript.src).search;
  var PASTA = BASE + "assets/pratica/";
  var DUCKDB = "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.33.1-dev57.0/dist/";
  var CHAVE_RASCUNHOS = "atalaia-rascunhos"; // o código em andamento fica só neste navegador
  var LIMITE_LINHAS = 50;

  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  function lerChave(chave) {
    try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch (erro) { return {}; }
  }

  function guardarRascunho(id, codigo) {
    var todos = lerChave(CHAVE_RASCUNHOS);
    if (codigo === null) delete todos[id]; else todos[id] = codigo;
    try { localStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(todos)); } catch (erro) { /* segue sem guardar */ }
  }

  function buscar(endereco, tipo) {
    return fetch(endereco).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r[tipo]();
    });
  }

  // ---------- Python (Pyodide, em um worker) ----------

  var python = {
    tamanho: "Baixando o Python (cerca de 7 MB, só na primeira vez)…",
    worker: null,
    pronto: null,
    pedir: null,
    ligar: function () {
      if (python.pronto) return python.pronto;
      python.worker = new Worker(PASTA + "python-worker.js" + VERSAO, { type: "module" });
      python.pronto = new Promise(function (sim, nao) {
        python.worker.onerror = function () { nao(new Error("motor")); };
        python.worker.onmessage = function (m) {
          if (m.data.pronto) sim();
          else if (m.data.falhou) nao(new Error("motor"));
          else python.pedir(m.data.resposta);
        };
      });
      return python.pronto;
    },
    desligar: function () {
      if (python.worker) python.worker.terminate();
      python.worker = python.pronto = null;
    },
    rodar: function (codigo, entradas, exercicio) {
      return new Promise(function (sim) {
        python.pedir = sim;
        python.worker.postMessage({ codigo: codigo, entradas: entradas, testes: exercicio && exercicio.testes });
      });
    }
  };

  // ---------- SQL (DuckDB, em um worker) ----------

  // Separa os comandos no ";", sem se enganar com textos e comentários.
  function separar(sql) {
    var partes = sql.match(/'(?:[^']|'')*'|"(?:[^"]|"")*"|\$\$[\s\S]*?\$\$|--[^\n]*|\/\*[\s\S]*?\*\/|;|[^'"$\-\/;]+|[\s\S]/g) || [];
    var comandos = [], atual = "", temCodigo = false;
    partes.concat(";").forEach(function (p) {
      if (p === ";") {
        if (temCodigo) comandos.push(atual.trim());
        atual = "";
        temCodigo = false;
        return;
      }
      atual += p;
      if (!/^(--|\/\*)/.test(p) && p.trim()) temCodigo = true;
    });
    return comandos;
  }

  function doisDigitos(n, casas) { return String(n).padStart(casas || 2, "0"); }

  // Escreve o valor como o DuckDB escreve no terminal. null continua null.
  function valorComoTexto(valor, tipo) {
    if (valor === null || valor === undefined) return null;
    var nome = String(tipo);
    if (nome.startsWith("Decimal")) {
      var n = 0n;
      for (var i = valor.length - 1; i >= 0; i--) n = (n << 32n) | BigInt(valor[i]);
      n = BigInt.asIntN(32 * valor.length, n);
      var sinal = n < 0n ? "-" : "", digitos = String(n < 0n ? -n : n).padStart(tipo.scale + 1, "0");
      return sinal + (tipo.scale ? digitos.slice(0, -tipo.scale) + "." + digitos.slice(-tipo.scale) : digitos);
    }
    if (nome.startsWith("Date")) return new Date(Number(valor)).toISOString().slice(0, 10);
    if (nome.startsWith("Timestamp")) {
      var t = new Date(Number(valor)).toISOString().replace("T", " ").replace("Z", "");
      return t.replace(/\.000$/, "");
    }
    if (nome.startsWith("Float")) return Number.isInteger(valor) ? valor.toFixed(1) : String(valor);
    if (nome.startsWith("List")) return "[" + Array.from(valor, function (v) { return valorComoTexto(v, tipo.children[0].type); }).join(", ") + "]";
    return String(valor);
  }

  function emLinhas(tabela) {
    var campos = tabela.schema.fields, linhas = [];
    for (var i = 0; i < tabela.numRows; i++) {
      linhas.push(campos.map(function (c, j) { return valorComoTexto(tabela.getChildAt(j).get(i), c.type); }));
    }
    return { colunas: campos.map(function (c) { return c.name; }), linhas: linhas };
  }

  // INSERT, CREATE e parecidos devolvem só a contagem; não viram tabela na tela.
  function ehConsulta(comando) {
    var limpo = comando.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "").trim();
    if (/^\(*\s*(select|from|values|table|describe|summarize|show|explain|pragma)\b/i.test(limpo)) return true;
    return /^with\b/i.test(limpo) && !/\b(insert\s+into|update\s+\w+\s+set|delete\s+from)\b/i.test(limpo);
  }

  function erroDoSql(erro) {
    var texto = String(erro.message || erro).replace(/^Error:\s*/, "");
    var dica = /Parser Error/.test(texto) ? "O DuckDB não conseguiu ler o comando. Olhe a palavra apontada e a que vem antes dela: pode faltar uma vírgula, um parêntese ou a ordem das partes está trocada."
      : /Binder Error.*GROUP BY/s.test(texto) ? "Toda coluna do SELECT precisa estar no GROUP BY ou dentro de uma função, como SUM ou COUNT."
      : /Binder Error/.test(texto) ? "Um nome de coluna não foi encontrado ou é ambíguo. Lembre que texto usa aspas simples."
      : /Catalog Error/.test(texto) ? "Essa tabela ou função não existe. Confira o nome na lista de tabelas."
      : /Constraint Error/.test(texto) ? "Uma restrição da tabela barrou esta linha. É o banco protegendo os dados."
      : /Conversion Error/.test(texto) ? "Um valor não pôde ser convertido para o tipo da coluna."
      : "";
    return { texto: texto, dica: dica };
  }

  var sql = {
    tamanho: "Baixando o DuckDB (cerca de 9 MB, só na primeira vez)…",
    banco: null,
    worker: null,
    pronto: null,
    rodadas: 0,
    ligar: function () {
      if (sql.pronto) return sql.pronto;
      sql.pronto = Promise.all([
        import(BASE + "assets/js/vendor/duckdb.js" + VERSAO),
        buscar(PASTA + "dados.sql" + VERSAO, "text"),
        buscar(DUCKDB + "duckdb-browser-eh.worker.js", "blob")
      ]).then(function (r) {
        var endereco = URL.createObjectURL(new Blob([r[2]], { type: "text/javascript" }));
        sql.dados = r[1];
        sql.worker = new Worker(endereco);
        sql.banco = new r[0].AsyncDuckDB(new r[0].VoidLogger(), sql.worker);
        return sql.banco.instantiate(DUCKDB + "duckdb-eh.wasm");
      });
      return sql.pronto;
    },
    desligar: function () {
      if (sql.worker) sql.worker.terminate();
      sql.worker = sql.banco = sql.pronto = null;
    },

    // Cada execução usa um banco novo, com as tabelas da aula recém-criadas.
    emBancoNovo: function (usar) {
      var nome = "aula" + (++sql.rodadas), conexao;
      return sql.banco.connect().then(function (c) {
        conexao = c;
        return c.query("ATTACH ':memory:' AS " + nome + "; USE " + nome + ";");
      }).then(function () { return conexao.query(sql.dados); })
        .then(function () { return usar(conexao); })
        .finally(function () {
          return conexao.query("ROLLBACK").catch(function () {})
            .then(function () { return conexao.query("USE memory; DETACH " + nome + ";"); })
            .catch(function () {})
            .then(function () { return conexao.close(); });
        });
    },

    executar: function (conexao, codigo) {
      var saida = { tabelas: [], erro: null, feitos: 0 };
      return separar(codigo).reduce(function (antes, comando) {
        return antes.then(function () {
          if (saida.erro) return null;
          return conexao.query(comando).then(function (t) {
            saida.feitos += 1;
            if (ehConsulta(comando)) saida.tabelas.push(emLinhas(t));
          }, function (erro) { saida.erro = erroDoSql(erro); });
        });
      }, Promise.resolve()).then(function () { return saida; });
    },

    // Código que só cria ou muda tabelas não devolve linhas: mostra como elas ficaram.
    mostrarMudancas: function (conexao, codigo, saida) {
      if (saida.erro || saida.tabelas.length) return saida;
      var nomes = [], limpo = codigo.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "");
      var padrao = /\b(?:create\s+(?:or\s+replace\s+)?(?:temp\s+|temporary\s+)?(?:table|view)(?:\s+if\s+not\s+exists)?|insert\s+into|update|delete\s+from)\s+(\w+)/gi, achou;
      while ((achou = padrao.exec(limpo))) {
        // "ON CONFLICT DO UPDATE SET" não é nome de tabela.
        var nome = achou[1].toLowerCase();
        if (nome !== "set" && nomes.indexOf(nome) < 0) nomes.push(nome);
      }
      return nomes.reduce(function (antes, nome) {
        return antes.then(function () { return conexao.query('SELECT * FROM "' + nome + '" LIMIT 10'); })
          .then(function (t) {
            var tabela = emLinhas(t);
            tabela.titulo = "Como ficou a tabela " + nome + (tabela.linhas.length === 10 ? " (até 10 linhas)" : "");
            saida.tabelas.push(tabela);
          }, function () { /* a tabela pode ter sido apagada no próprio código */ });
      }, Promise.resolve()).then(function () { return saida; });
    },

    // Nos exercícios que criam ou mudam tabelas, "conferir" é uma lista de
    // comandos que mostra como elas ficaram. Erro também é resposta: serve
    // para provar que uma restrição barra a linha errada.
    observar: function (conexao, codigo, conferir) {
      return sql.executar(conexao, codigo).then(function (saida) {
        if (saida.erro || !conferir) return { saida: saida, visto: saida.tabelas.slice(-1) };
        var visto = [];
        return separar(conferir).reduce(function (antes, comando) {
          return antes.then(function () { return conexao.query(comando); })
            .then(function (t) { visto.push(ehConsulta(comando) ? emLinhas(t) : "aceito"); }, function () { visto.push("recusado"); });
        }, Promise.resolve()).then(function () { return { saida: saida, visto: visto }; });
      });
    },

    rodar: function (codigo, entradas, exercicio) {
      if (!exercicio) return sql.emBancoNovo(function (c) {
        return sql.executar(c, codigo).then(function (saida) { return sql.mostrarMudancas(c, codigo, saida); });
      });
      var meu;
      return sql.emBancoNovo(function (c) { return sql.observar(c, codigo, exercicio.conferir); })
        .then(function (r) {
          meu = r;
          if (r.saida.erro) return null;
          return sql.emBancoNovo(function (c) { return sql.observar(c, exercicio.solucao, exercicio.conferir); });
        }).then(function (certo) {
          var resposta = meu.saida;
          resposta.testes = certo ? comparar(meu.visto, certo.visto, exercicio) : [];
          return resposta;
        });
    }
  };

  // "200.0" e "200.00" são o mesmo número.
  function igualar(valor) {
    if (valor === null) return "\u0000nulo";
    return valor !== "" && isFinite(valor) ? String(Number(Number(valor).toFixed(6))) : valor;
  }

  function comparar(meu, certo, exercicio) {
    if (exercicio.conferir) {
      return certo.map(function (c, i) {
        var bate = typeof c === "string" ? meu[i] === c : typeof meu[i] !== "string" && compararTabelas(meu[i], c, true).every(function (t) { return t.certo; });
        var nome = exercicio.nomes[i];
        return { nome: nome, certo: bate, detalhe: bate ? "" : c === "recusado" ? "O banco aceitou, e deveria recusar." : c === "aceito" ? "O banco recusou, e deveria aceitar." : "As tabelas não ficaram como o enunciado pede." };
      });
    }
    if (!meu.length) return [{ nome: "Há uma consulta para conferir", certo: false, detalhe: "Escreva um SELECT. A correção olha o resultado da última consulta." }];
    return compararTabelas(meu[0], certo[0], exercicio.ordem);
  }

  function compararTabelas(meu, certo, ordem) {
    var testes = [], nc = certo.colunas.length, nl = certo.linhas.length;
    testes.push({
      nome: "Traz " + nc + (nc === 1 ? " coluna" : " colunas"), certo: meu.colunas.length === nc,
      detalhe: "A sua consulta trouxe " + meu.colunas.length + ". Confira o que vem depois do SELECT."
    });
    testes.push({
      nome: "Traz " + nl + (nl === 1 ? " linha" : " linhas"), certo: meu.linhas.length === nl,
      detalhe: "A sua consulta trouxe " + meu.linhas.length + "."
    });
    if (testes.some(function (t) { return !t.certo; })) return testes;
    var chave = function (linha) { return JSON.stringify(linha.map(igualar)); };
    var a = meu.linhas.map(chave), b = certo.linhas.map(chave);
    var mesmas = a.slice().sort().join() === b.slice().sort().join();
    testes.push({ nome: "Os valores estão certos", certo: mesmas, detalhe: "O tamanho bate, mas algum valor é diferente. Confira também a ordem das colunas." });
    if (mesmas && ordem) testes.push({ nome: "As linhas estão na ordem pedida", certo: a.join() === b.join(), detalhe: "As linhas são as certas. Confira o ORDER BY." });
    return testes;
  }

  // ---------- Tela ----------

  function mostrarTabela(t) {
    if (!t.linhas.length) return criar("p", "pratica-vazia", "A consulta rodou e não trouxe nenhuma linha.");
    var rolagem = criar("div", "pratica-tabela"), tabela = criar("table"), cabeca = criar("tr"), corpo = criar("tbody");
    rolagem.tabIndex = 0;
    t.colunas.forEach(function (c) { cabeca.appendChild(criar("th", "", c)); });
    tabela.appendChild(criar("thead")).appendChild(cabeca);
    t.linhas.slice(0, LIMITE_LINHAS).forEach(function (linha) {
      var tr = criar("tr");
      linha.forEach(function (v) { tr.appendChild(v === null ? criar("td", "nulo", "NULL") : criar("td", "", v)); });
      corpo.appendChild(tr);
    });
    tabela.appendChild(corpo);
    rolagem.appendChild(tabela);
    if (t.linhas.length > LIMITE_LINHAS) rolagem.appendChild(criar("p", "pratica-vazia", "Mostrando " + LIMITE_LINHAS + " de " + t.linhas.length.toLocaleString("pt-BR") + " linhas."));
    return rolagem;
  }

  function mostrarResposta(alvo, r) {
    var partes = [];
    if (r.testes && r.testes.length) {
      var certos = r.testes.filter(function (t) { return t.certo; }).length;
      var passou = certos === r.testes.length;
      partes.push(criar("p", "pratica-nota " + (passou ? "certo" : "errado"), passou ? "Tudo certo! Exercício resolvido." : "Ainda não. " + certos + " de " + r.testes.length + " conferências passaram."));
      var lista = criar("ul", "pratica-testes");
      r.testes.forEach(function (t) {
        var li = criar("li", t.certo ? "certo" : "errado");
        li.appendChild(criar("span", "", (t.certo ? "✓ " : "✗ ") + t.nome));
        if (!t.certo && t.detalhe) li.appendChild(criar("span", "pratica-detalhe", t.detalhe));
        lista.appendChild(li);
      });
      partes.push(lista);
    }
    if (r.saida) partes.push(criar("pre", "pratica-texto", r.saida));
    (r.tabelas || []).forEach(function (t) {
      if (t.titulo) partes.push(criar("p", "pratica-nota", t.titulo));
      partes.push(t.titulo && !t.linhas.length ? criar("p", "pratica-vazia", "Ela existe, mas ainda não tem linhas.") : mostrarTabela(t));
    });
    if (r.erro) {
      partes.push(criar("pre", "pratica-texto pratica-erro", r.erro.texto));
      if (r.erro.dica) partes.push(criar("p", "pratica-dica", "💡 " + r.erro.dica));
    }
    if (!partes.length) partes.push(criar("p", "pratica-vazia", r.tabelas ? "O código rodou sem erro, mas não pediu dados. Para ver uma tabela, escreva no fim: SELECT * FROM nome_da_tabela;" : "O programa rodou e não mostrou nada. Use print() para ver um valor."));
    alvo.replaceChildren.apply(alvo, partes);
  }

  // Tab recua, Enter mantém o recuo. Esc e depois Tab saem do editor pelo teclado.
  function teclas(campo, linguagem) {
    var livre = false;
    function inserir(texto) {
      // execCommand mantém o Ctrl+Z funcionando; setRangeText é a reserva.
      if (!document.execCommand("insertText", false, texto)) {
        campo.setRangeText(texto, campo.selectionStart, campo.selectionEnd, "end");
        campo.dispatchEvent(new Event("input"));
      }
    }
    campo.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { livre = true; return; }
      if (e.isComposing) return;
      var inicio = campo.value.lastIndexOf("\n", campo.selectionStart - 1) + 1;
      var linha = campo.value.slice(inicio, campo.selectionStart);
      if (e.key === "Tab" && !livre) {
        e.preventDefault();
        if (e.shiftKey) {
          var sobra = campo.value.slice(inicio).match(/^ {1,4}/);
          if (sobra) {
            var fim = campo.selectionStart;
            campo.setSelectionRange(inicio, inicio + sobra[0].length);
            document.execCommand("delete");
            campo.setSelectionRange(Math.max(inicio, fim - sobra[0].length), Math.max(inicio, fim - sobra[0].length));
          }
        } else inserir("    ".slice(linha.length % 4));
      } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        var recuo = linha.match(/^ */)[0] + (linguagem === "python" && /:\s*(#.*)?$/.test(linha) ? "    " : "");
        if (recuo) {
          e.preventDefault();
          inserir("\n" + recuo);
        }
      }
      if (e.key !== "Shift") livre = false;
    });
  }

  var ocupado = false;

  // Monta o editor no lugar do bloco de código. "exercicio" só existe na prática.
  function editor(bloco, opcoes) {
    var linguagem = opcoes.linguagem, motor = linguagem === "python" ? python : sql;
    var original = bloco.querySelector("code").textContent.replace(/\n+$/, "");
    var rascunho = opcoes.id && lerChave(CHAVE_RASCUNHOS)[opcoes.id];

    var caixa = criar("div", "editor");
    var campo = criar("textarea", "editor-codigo");
    campo.value = rascunho || original;
    campo.spellcheck = false;
    campo.wrap = "off";
    campo.setAttribute("autocapitalize", "off");
    campo.setAttribute("autocomplete", "off");
    campo.setAttribute("autocorrect", "off");
    campo.setAttribute("aria-label", (linguagem === "python" ? "Código Python" : "Consulta SQL") + (opcoes.titulo ? ": " + opcoes.titulo : "") + ". Para sair com o teclado, aperte Esc e depois Tab.");

    var rotulo = criar("label", "editor-entradas", "Entradas do input(), uma por linha");
    var entradas = criar("textarea");
    entradas.rows = 2;
    entradas.spellcheck = false;
    rotulo.appendChild(entradas);

    var botoes = criar("div", "editor-botoes"), saida = criar("div", "editor-saida");
    saida.setAttribute("role", "status");

    function botao(texto, principal, acao) {
      var b = criar("button", "md-button" + (principal ? " md-button--primary" : ""), texto);
      b.type = "button";
      b.addEventListener("click", acao);
      botoes.appendChild(b);
      return b;
    }

    function ajustar() {
      // A caixa tem a altura do texto: nem linha sobrando, nem rolagem para baixo.
      campo.rows = 1;
      campo.style.height = "auto";
      campo.style.height = campo.scrollHeight + campo.offsetHeight - campo.clientHeight + "px";
      rotulo.hidden = linguagem !== "python" || !/\binput\s*\(/.test(campo.value);
    }

    function executar(conferindo) {
      if (ocupado) return;
      ocupado = true;
      var acabou = false, motivo = "";
      var demora, aviso = criar("p", "pratica-vazia", motor.pronto ? "Rodando…" : motor.tamanho);
      saida.replaceChildren(aviso);
      parar.hidden = false;
      var desistir, interrompido = new Promise(function (_, nao) { desistir = nao; });
      parar.onclick = function () { motivo = "parar"; desistir(new Error("parar")); };

      Promise.race([interrompido, motor.ligar().then(function () {
        if (acabou) return null;
        aviso.textContent = "Rodando…";
        demora = setTimeout(function () { motivo = "demora"; desistir(new Error("demora")); }, 20000);
        var linhas = entradas.value.replace(/\n$/, "");
        return Promise.resolve(conferindo ? exercicioDe(opcoes.id) : null).then(function (exercicio) {
          return motor.rodar(campo.value, linhas ? linhas.split("\n") : [], exercicio);
        });
      })]).then(function (r) {
        mostrarResposta(saida, r);
        if (conferindo && r.testes.length && r.testes.every(function (t) { return t.certo; })) {
          document.dispatchEvent(new CustomEvent("atalaia:pratica", { detail: opcoes.id }));
        }
      }).catch(function () {
        motor.desligar();
        saida.replaceChildren(criar("p", "pratica-dica", motivo === "demora"
          ? "Parei depois de 20 segundos. Pode haver uma repetição que nunca termina: confira se algo muda a cada volta do while."
          : motivo === "parar" ? "Parado."
          : "Não consegui carregar o " + (linguagem === "python" ? "Python" : "DuckDB") + ". Confira a internet e tente de novo."));
      }).finally(function () {
        acabou = true;
        clearTimeout(demora);
        parar.hidden = true;
        ocupado = false;
      });
    }

    botao("Rodar", !opcoes.id, function () { executar(false); });
    if (opcoes.id) botao("Conferir", true, function () { executar(true); });
    botao("Recomeçar", false, function () {
      campo.value = original;
      if (opcoes.id) guardarRascunho(opcoes.id, null);
      saida.replaceChildren();
      ajustar();
      campo.focus();
    });
    var parar = botao("Parar", false, null);
    parar.hidden = true;

    campo.addEventListener("input", function () {
      ajustar();
      if (opcoes.id) guardarRascunho(opcoes.id, campo.value === original ? null : campo.value);
    });
    campo.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); executar(Boolean(opcoes.id)); }
    });
    teclas(campo, linguagem);
    // Girar o celular ou carregar a fonte muda a altura das linhas.
    window.addEventListener("resize", ajustar);
    if (document.fonts) document.fonts.ready.then(ajustar);
    caixa.append(campo, rotulo, botoes, saida);
    return { caixa: caixa, campo: campo, ajustar: ajustar, rodar: function () { executar(false); } };
  }

  var exercicios;
  function exercicioDe(id) {
    exercicios = exercicios || buscar(BASE + "assets/pratica.json" + VERSAO, "json").catch(function (erro) { exercicios = null; throw erro; });
    return exercicios.then(function (todos) { return todos[id]; });
  }

  function marcar(bloco) {
    if (bloco.querySelector(".pratica-feito")) return;
    bloco.prepend(criar("p", "pratica-feito", "✓ Você já resolveu este exercício"));
  }

  blocos.forEach(function (bloco) {
    if (bloco.classList.contains("pratica")) {
      var codigo = bloco.querySelector(".highlight");
      var e = editor(codigo, { linguagem: bloco.dataset.linguagem, id: bloco.dataset.id, titulo: bloco.dataset.titulo });
      codigo.replaceWith(e.caixa);
      e.ajustar();
      if (lerChave("atalaia-progresso")[bloco.dataset.id]) marcar(bloco);
      document.addEventListener("atalaia:pratica", function (evento) { if (evento.detail === bloco.dataset.id) marcar(bloco); });
      return;
    }
    // Exemplo da aula: continua colorido até a pessoa querer mexer nele.
    var barra = criar("p", "rodar-barra"), b = criar("button", "", "▶ Editar e rodar");
    b.type = "button";
    b.addEventListener("click", function () {
      var e = editor(bloco, { linguagem: bloco.classList.contains("em-sql") ? "sql" : "python" });
      bloco.replaceWith(e.caixa);
      e.ajustar();
      barra.remove();
      e.campo.focus({ preventScroll: true });
      e.rodar();
    });
    barra.appendChild(b);
    bloco.after(barra);
  });
})();
