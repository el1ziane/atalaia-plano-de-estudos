// Guarda o que foi concluído no navegador e mostra quanto falta do plano.
(function () {
  "use strict";

  var CHAVE = "atalaia-progresso";
  var CHAVE_RITMO = "atalaia-ritmo";
  var CHAVE_NUVEM = "atalaia-nuvem"; // última cópia lida do GitHub, quando ligado
  var CHAVE_CARTOES = "atalaia-flashcards"; // cartões que a pessoa já sabe
  var CHAVE_FICHAS = "atalaia-fichas"; // histórico de cada cartão: nível-acertos-erros-dia
  var REPO = "el1ziane/atalaia-plano-de-estudos";
  var LIMITE_ENDERECO = 6000; // acima disso, o GitHub recusa o endereço
  var SEMANAS_POR_MES = 365.25 / 12 / 7;
  var FOLGA = 1.2; // o plano reserva 20% de semanas de folga
  // Endereço do site, calculado a partir deste próprio arquivo.
  var BASE = document.currentScript.src.replace(/assets\/js\/progresso\.js.*$/, "");

  // Quem já começou vê o painel "Hoje" no lugar da capa; esconder já evita o pisca.
  if (document.getElementById("hoje") && Object.keys(lerChave(CHAVE)).length) {
    document.querySelector(".capa").hidden = true;
  }

  function lerChave(chave) {
    try {
      var dados = JSON.parse(localStorage.getItem(chave));
      return dados && typeof dados === "object" && !Array.isArray(dados) ? dados : {};
    } catch (erro) {
      return {};
    }
  }

  function gravarChave(chave, dados) {
    try {
      localStorage.setItem(chave, JSON.stringify(dados));
      return true;
    } catch (erro) {
      return false;
    }
  }

  function ler() { return lerChave(CHAVE); }
  function gravar(dados) { return gravarChave(CHAVE, dados); }

  function ritmo() {
    var r = lerChave(CHAVE_RITMO);
    var horas = Number(r.horas);
    return { horas: horas >= 1 && horas <= 60 ? horas : 10, opcionais: r.opcionais !== false };
  }

  // ---------- Cópia no GitHub ----------
  // O site não tem senha nenhuma: ele abre uma issue preenchida, e uma action
  // do repositório grava as marcações na branch "progresso".

  function nuvem() {
    var n = lerChave(CHAVE_NUVEM);
    return { ligada: n.ligada === true, salvo: n.salvo || {} };
  }

  // Semana concluída vale por todos os seus itens, então só ela é enviada.
  function compactar(dados) {
    var saida = {};
    Object.keys(dados).forEach(function (id) {
      var semana = id.split(":")[0];
      if (id === semana || !dados[semana]) saida[id] = dados[id];
    });
    return saida;
  }

  // Tudo o que vai para o GitHub em um objeto só: as marcações e os flashcards.
  function estado() {
    var tudo = compactar(ler());
    Object.keys(lerChave(CHAVE_CARTOES)).forEach(function (id) { tudo["cartao:" + id] = "1"; });
    var fichas = lerChave(CHAVE_FICHAS);
    Object.keys(fichas).forEach(function (id) { tudo["ficha:" + id] = fichas[id]; });
    return tudo;
  }

  // O caminho de volta: separa os flashcards das marcações e guarda cada um no seu lugar.
  function guardarEstado(tudo) {
    var marcas = {}, cartoes = {}, fichas = {};
    Object.keys(tudo).forEach(function (id) {
      if (id.startsWith("cartao:")) cartoes[id.slice(7)] = 1;
      else if (id.startsWith("ficha:")) fichas[id.slice(6)] = tudo[id];
      else marcas[id] = tudo[id];
    });
    gravarChave(CHAVE_CARTOES, cartoes);
    gravarChave(CHAVE_FICHAS, fichas);
    return gravar(marcas);
  }

  function pendencias() {
    var meu = estado(), salvo = nuvem().salvo, mudou = [];
    Object.keys(salvo).forEach(function (id) { if (!meu[id]) mudou.push({ sinal: "-", id: id }); });
    Object.keys(meu).forEach(function (id) {
      if (meu[id] !== salvo[id]) mudou.push({ sinal: "+", id: id, valor: meu[id] });
    });
    return mudou;
  }

  // Os flashcards e as fichas vão 20 por linha, para caberem centenas em um envio.
  function linhasDaIssue() {
    var linhas = [], cartoes = { "+": [], "-": [] }, fichas = [];
    pendencias().forEach(function (m) {
      if (m.id.startsWith("cartao:")) cartoes[m.sinal].push(m.id.slice(7));
      else if (m.id.startsWith("ficha:") && m.valor) fichas.push(m.id.slice(6) + "-" + m.valor);
      else linhas.push(m.sinal + " " + m.id + (m.valor ? " " + m.valor : ""));
    });
    ["-", "+"].forEach(function (sinal) {
      while (cartoes[sinal].length) linhas.push(sinal + " cartoes " + cartoes[sinal].splice(0, 20).join("."));
    });
    while (fichas.length) linhas.push("+ fichas " + fichas.splice(0, 20).join("."));
    return linhas;
  }

  function enderecoDaIssue(titulo) {
    var base = "https://github.com/" + REPO + "/issues/new?title=" + encodeURIComponent("Progresso: " + titulo) + "&body=";
    var corpo = "";
    linhasDaIssue().some(function (linha) {
      var maior = corpo + encodeURIComponent(linha + "\n");
      if (base.length + maior.length > LIMITE_ENDERECO) return true; // o resto vai no próximo envio
      corpo = maior;
      return false;
    });
    return base + corpo;
  }

  function salvarNoGitHub(titulo) {
    gravarChave(CHAVE_NUVEM, { ligada: true, salvo: nuvem().salvo });
    window.open(enderecoDaIssue(titulo), "_blank", "noopener");
  }

  // Junta a cópia do GitHub com a deste navegador. O que mudou aqui desde a
  // última leitura vence; o resto segue o GitHub.
  function lerDoGitHub() {
    return fetch("https://raw.githubusercontent.com/" + REPO + "/progresso/progresso.json", { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (remoto) {
        var antes = nuvem().salvo, meu = estado(), junto = {};
        Object.keys(Object.assign({}, remoto, meu)).forEach(function (id) {
          var valor = meu[id] !== antes[id] ? meu[id] : remoto[id];
          if (valor) junto[id] = valor;
        });
        gravarChave(CHAVE_NUVEM, { ligada: true, salvo: remoto });
        guardarEstado(junto);
      });
  }

  function hoje() {
    var d = new Date();
    var dois = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate());
  }

  // Anota que houve estudo hoje, para o painel "Hoje" contar os dias da semana.
  function marcarDia(dados) {
    dados["dia:" + hoje()] = "1";
    return dados;
  }

  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  // Soma os minutos do que já foi feito. Semana concluída vale por inteiro.
  function contar(semanas, feitas) {
    var total = 0, prontos = 0, semanasTotal = 0, semanasProntas = 0;
    semanas.forEach(function (s) {
      var peso = s.fim - s.inicio + 1;
      semanasTotal += peso;
      if (feitas[s.id]) semanasProntas += peso;
      Object.keys(s.itens).forEach(function (id) {
        total += s.itens[id];
        if (feitas[s.id] || feitas[id]) prontos += s.itens[id];
      });
    });
    return { total: total, prontos: prontos, semanas: semanasTotal, semanasProntas: semanasProntas };
  }

  // ---------- Revisão espaçada ----------
  // Um tópico concluído volta depois de 2, 7, 21 e 60 dias. Se a pessoa
  // esqueceu, ele volta para a primeira etapa.
  var INTERVALOS = [2, 7, 21, 60];
  var POR_SESSAO = 10;

  function somarDias(data, dias) {
    var p = data.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + dias));
    return d.toISOString().slice(0, 10);
  }

  // Tópicos concluídos que ainda têm revisão marcada, do mais antigo ao mais novo.
  function revisoes(trilhas, feitas) {
    var lista = [];
    trilhas.forEach(function (t) {
      t.semanas.forEach(function (s) {
        s.topicos.forEach(function (item) {
          var feito = feitas[item] || feitas[s.id];
          if (!feito) return;
          var guardado = String(feitas["revisao:" + item] || feito + ":0").split(":");
          var etapa = Number(guardado[1]);
          if (etapa < INTERVALOS.length) lista.push({ item: item, etapa: etapa, quando: somarDias(guardado[0], INTERVALOS[etapa]) });
        });
      });
    });
    return lista.sort(function (a, b) { return a.quando < b.quando ? -1 : a.quando > b.quando ? 1 : 0; });
  }

  function paraHoje(lista) {
    var dia = hoje();
    return lista.filter(function (r) { return r.quando <= dia; });
  }

  // Texto do plano com `código`, sem interpretar HTML.
  function comCodigo(tag, texto) {
    var e = criar(tag);
    texto.split("`").forEach(function (parte, i) {
      e.appendChild(i % 2 ? criar("code", "", parte) : document.createTextNode(parte));
    });
    return e;
  }

  function dataCurta(data) { return data.split("-").reverse().join("/"); }

  function paginaDeRevisao(trilhas) {
    var alvo = document.getElementById("painel-revisao");
    if (!alvo) return Promise.resolve();
    return fetch(BASE + "assets/revisao.json").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (cartoes) {
      var respondidas = 0;

      function responder(r, lembrou) {
        var dados = ler();
        dados["revisao:" + r.item] = hoje() + ":" + (lembrou ? r.etapa + 1 : 0);
        gravar(marcarDia(dados));
        respondidas += 1;
        desenhar(trilhas);
        mostrarNuvem();
        proxima();
      }

      function fim(lista) {
        var texto = respondidas ? "Pronto por hoje: " + plural(respondidas, "revisão feita", "revisões feitas") + "." : "Nada para revisar hoje.";
        texto += lista.length ? " A próxima é em " + dataCurta(lista[0].quando) + "." : " Os tópicos aparecem aqui 2 dias depois de você marcá-los como concluídos.";
        alvo.replaceChildren(criar("p", "", texto));
      }

      function proxima(continuar) {
        var lista = revisoes(trilhas, ler()), vencidas = paraHoje(lista);
        if (!vencidas.length) return fim(lista);
        if (respondidas && respondidas % POR_SESSAO === 0 && !continuar) {
          var mais = criar("button", "md-button", "Continuar");
          mais.type = "button";
          mais.addEventListener("click", function () { proxima(true); });
          alvo.replaceChildren(
            criar("p", "", "Você já fez " + respondidas + ". " + (vencidas.length === 1 ? "Falta 1, que pode" : "Faltam " + vencidas.length + ", que podem") + " esperar até amanhã."), mais);
          return;
        }
        var r = vencidas[0], c = cartoes[r.item];
        var cartao = criar("div", "cartao");
        cartao.appendChild(criar("p", "cartao-nota", "Semana " + c.semana + ", revisão " + (r.etapa + 1) + " de " + INTERVALOS.length + ". " + (vencidas.length === 1 ? "É a última de hoje." : "Restam " + vencidas.length + " hoje.")));
        cartao.appendChild(comCodigo("h2", c.topico));
        cartao.appendChild(comCodigo("p", c.pergunta || "Explique este tópico em voz alta, com um exemplo, sem consultar nada."));
        var ver = criar("button", "md-button md-button--primary", c.resposta ? "Ver a resposta" : "Já expliquei");
        ver.type = "button";
        cartao.appendChild(ver);
        ver.addEventListener("click", function () {
          ver.remove();
          var resposta = criar("div", "cartao-resposta");
          resposta.setAttribute("tabindex", "-1");
          resposta.appendChild(comCodigo("p", c.resposta || "Confira na página da semana se faltou algo importante."));
          var link = criar("a", "", "Rever a semana " + c.semana);
          link.href = BASE + c.url;
          resposta.appendChild(link);
          cartao.appendChild(resposta);
          var botoes = criar("p", "cartao-botoes");
          [["Lembrei", true, " md-button--primary"], ["Esqueci", false, ""]].forEach(function (b) {
            var botao = criar("button", "md-button" + b[2], b[0]);
            botao.type = "button";
            botao.addEventListener("click", function () { responder(r, b[1]); });
            botoes.appendChild(botao);
          });
          cartao.appendChild(botoes);
          resposta.focus();
        });
        alvo.replaceChildren(cartao);
      }

      proxima();
    }).catch(function () { alvo.textContent = "Não foi possível carregar a revisão. Recarregue a página."; });
  }

  // ---------- Flashcards ----------
  // Cada semana concluída libera um baralho.
  var POR_MISTURA = 20;

  function embaralhar(lista) {
    var l = lista.slice();
    for (var i = l.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = l[i];
      l[i] = l[j];
      l[j] = x;
    }
    return l;
  }

  function botaoDe(texto, principal, acao) {
    var b = criar("button", "md-button" + (principal ? " md-button--primary" : ""), texto);
    b.type = "button";
    b.addEventListener("click", acao);
    return b;
  }

  // ---------- Desempenho nos flashcards ----------
  // Cada cartão tem um nível: errar volta a 0; acertar sobe 1, no máximo uma
  // vez por dia. Com 3, o acerto se repetiu em dias diferentes: está firme.
  var FIRME = 3;
  var ESTADOS = [
    { id: "firme", nome: "Firmes" },
    { id: "melhorando", nome: "Melhorando" },
    { id: "dificil", nome: "Difíceis" },
    { id: "novo", nome: "Ainda não vistos" }
  ];

  function ficha(id, fichas, sei) {
    var p = String(fichas[id] || "").match(/^(\d)-(\d+)-(\d+)-(\d{4}-\d{2}-\d{2})$/);
    if (p) return { nivel: Number(p[1]), acertos: Number(p[2]), erros: Number(p[3]), dia: p[4] };
    // Cartão acertado antes de existir a ficha.
    return sei[id] ? { nivel: 1, acertos: 1, erros: 0, dia: "" } : null;
  }

  function anotarResposta(id, sabe, dados, jaSabia) {
    var fichas = lerChave(CHAVE_FICHAS);
    var antes = {};
    antes[id] = jaSabia;
    var f = ficha(id, fichas, antes) || { nivel: 0, acertos: 0, erros: 0, dia: "" };
    if (!sabe) f.nivel = 0;
    else if (f.dia !== hoje() || !f.nivel) f.nivel = Math.min(FIRME, f.nivel + 1);
    f[sabe ? "acertos" : "erros"] = Math.min(999, f[sabe ? "acertos" : "erros"] + 1);
    fichas[id] = [f.nivel, f.acertos, f.erros, hoje()].join("-");
    gravarChave(CHAVE_FICHAS, fichas);
    var chave = "treino:" + hoje(), conta = String(dados[chave] || "0-0").split("-").map(Number);
    dados[chave] = Math.min(9999, conta[0] + (sabe ? 1 : 0)) + "-" + Math.min(9999, conta[1] + 1);
    return dados;
  }

  function estadoDoCartao(f) {
    return !f ? "novo" : f.nivel >= FIRME ? "firme" : f.nivel ? "melhorando" : "dificil";
  }

  function comDica(alvo, linhas) {
    alvo.tabIndex = 0;
    alvo.classList.add("com-dica");
    var dica = criar("span", "dica-grafico");
    linhas.forEach(function (l) {
      var linha = criar("span");
      linha.append(criar("strong", "", String(l[0])), document.createTextNode(" " + l[1]));
      dica.appendChild(linha);
    });
    dica.setAttribute("aria-hidden", "true");
    alvo.appendChild(dica);
  }

  function tabelaDe(cabecas, linhas) {
    var detalhes = criar("details", "grafico-tabela"), caixa = criar("div", "pratica-tabela");
    detalhes.appendChild(criar("summary", "", "Ver em números"));
    var tabela = criar("table"), topo = criar("tr");
    cabecas.forEach(function (c) { topo.appendChild(criar("th", "", c)); });
    tabela.appendChild(criar("thead")).appendChild(topo);
    var corpo = tabela.appendChild(criar("tbody"));
    linhas.forEach(function (l) {
      var tr = criar("tr");
      l.forEach(function (v) { tr.appendChild(criar("td", "", String(v))); });
      corpo.appendChild(tr);
    });
    caixa.appendChild(tabela);
    detalhes.appendChild(caixa);
    return detalhes;
  }

  function desempenho(secao, trilhas, abertas, baralhos, estudar) {
    var alvo = document.getElementById("painel-desempenho");
    var fichas = lerChave(CHAVE_FICHAS), sei = lerChave(CHAVE_CARTOES), dificeis = [];

    // Até 10 semanas, cada uma é um assunto; depois disso, o gráfico junta por trilha.
    var grupos = abertas.length <= 10
      ? abertas.map(function (s) { return { nome: s.tema, semanas: [s] }; })
      : trilhas.map(function (t) {
        return { nome: t.codigo + ": " + t.nome, semanas: t.semanas.filter(function (s) { return abertas.indexOf(s) >= 0; }) };
      }).filter(function (g) { return g.semanas.length; });

    grupos.forEach(function (g) {
      g.conta = { firme: 0, melhorando: 0, dificil: 0, novo: 0 };
      g.total = 0;
      g.semanas.forEach(function (s) {
        baralhos[s.id].forEach(function (c) {
          var estado = estadoDoCartao(ficha(c.id, fichas, sei));
          g.conta[estado] += 1;
          g.total += 1;
          if (estado === "dificil") dificeis.push(c);
        });
      });
      g.vistos = g.total - g.conta.novo;
      // Afinidade: de 0 (tudo difícil) a 1 (tudo firme), só com os cartões já vistos.
      g.afinidade = g.vistos ? (g.conta.firme + g.conta.melhorando / 2) / g.vistos : -1;
    });
    grupos.sort(function (a, b) { return b.afinidade - a.afinidade; });

    var vistos = grupos.reduce(function (n, g) { return n + g.vistos; }, 0);
    if (!vistos) {
      alvo.replaceChildren(criar("p", "", "Estude um baralho e o gráfico aparece aqui."));
      return;
    }

    var partes = [];
    var medidos = grupos.filter(function (g) { return g.vistos >= 3; });
    if (medidos.length > 1 && medidos[0].afinidade > medidos[medidos.length - 1].afinidade) {
      var frase = criar("p");
      frase.append("Você vai melhor em ", criar("strong", "", medidos[0].nome), ". Vale insistir em ", criar("strong", "", medidos[medidos.length - 1].nome), ".");
      partes.push(frase);
    }

    partes.push(criar("h3", "", "Por assunto"));
    var legenda = criar("ul", "grafico-legenda");
    ESTADOS.forEach(function (e) {
      var li = criar("li", "", e.nome);
      li.prepend(criar("span", "cor-" + e.id));
      legenda.appendChild(li);
    });
    var lista = criar("ul", "grafico-assuntos");
    grupos.forEach(function (g) {
      var li = criar("li"), faixa = criar("span", "grafico-faixa");
      li.appendChild(criar("span", "grafico-nome", g.nome));
      ESTADOS.forEach(function (e) {
        if (!g.conta[e.id]) return;
        var parte = criar("span", "cor-" + e.id);
        parte.style.flexGrow = g.conta[e.id];
        faixa.appendChild(parte);
      });
      li.appendChild(faixa);
      li.setAttribute("aria-label", g.nome + ": " + ESTADOS.map(function (e) { return e.nome.toLowerCase() + " " + g.conta[e.id]; }).join(", "));
      comDica(li, ESTADOS.map(function (e) { return [g.conta[e.id], e.nome.toLowerCase()]; }));
      lista.appendChild(li);
    });
    partes.push(legenda, lista, tabelaDe(["Assunto"].concat(ESTADOS.map(function (e) { return e.nome; })),
      grupos.map(function (g) { return [g.nome].concat(ESTADOS.map(function (e) { return g.conta[e.id]; })); })));

    if (dificeis.length) {
      partes.push(botaoDe("Treinar " + plural(dificeis.length, "cartão difícil", "cartões difíceis"), true, function () {
        estudar("Cartões difíceis", dificeis);
        document.getElementById("painel-flashcards").scrollIntoView({ block: "center" });
      }));
    }

    partes.push(criar("h3", "", "Acertos de primeira, por dia"));
    var dados = ler();
    var dias = Object.keys(dados).filter(function (id) { return id.startsWith("treino:"); }).sort().slice(-14).map(function (id) {
      var p = dados[id].split("-").map(Number);
      return { dia: dataCurta(id.slice(7)).slice(0, 5), certos: p[0], total: p[1], taxa: Math.round((100 * p[0]) / p[1]) };
    });
    if (dias.length < 2) {
      partes.push(criar("p", "", "Com dois dias de treino, você vê aqui se está melhorando."));
    } else {
      var colunas = criar("ul", "grafico-dias");
      dias.forEach(function (d, i) {
        var li = criar("li"), coluna = criar("span", "grafico-coluna");
        coluna.style.height = d.taxa + "%";
        // Um número só, no dia mais recente; os outros aparecem ao passar o mouse.
        if (i === dias.length - 1) coluna.appendChild(criar("span", "grafico-valor", d.taxa + "%"));
        var area = criar("span", "grafico-area");
        area.appendChild(coluna);
        li.append(area, criar("span", "grafico-dia", d.dia));
        li.setAttribute("aria-label", d.dia + ": " + d.taxa + "%, " + d.certos + " de " + d.total);
        comDica(li, [[d.taxa + "%", "em " + d.dia], [d.certos, "de " + plural(d.total, "cartão", "cartões")]]);
        colunas.appendChild(li);
      });
      partes.push(colunas, tabelaDe(["Dia", "Acertos", "Cartões", "Taxa"], dias.map(function (d) { return [d.dia, d.certos, d.total, d.taxa + "%"]; })));
    }
    alvo.replaceChildren.apply(alvo, partes);
  }

  var listarBaralhos = function () {}; // trocada quando a página de flashcards abre

  function paginaDeFlashcards(trilhas) {
    var alvo = document.getElementById("painel-flashcards");
    if (!alvo) return Promise.resolve();
    return fetch(BASE + "assets/flashcards.json").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (baralhos) {
      var semanas = trilhas.reduce(function (l, t) { return l.concat(t.semanas); }, [])
        .filter(function (s) { return baralhos[s.id]; });

      function faltam(cartoes) {
        var sei = lerChave(CHAVE_CARTOES);
        return cartoes.filter(function (c) { return !sei[c.id]; });
      }

      function mostrarDesempenho(visivel) {
        var secao = document.getElementById("desempenho");
        if (!secao) return;
        var abertas = semanas.filter(function (s) { return ler()[s.id]; });
        secao.hidden = !visivel || !abertas.length;
        if (!secao.hidden) desempenho(secao, trilhas, abertas, baralhos, estudar);
      }

      function lista() {
        var feitas = ler();
        mostrarDesempenho(true);
        var abertas = semanas.filter(function (s) { return feitas[s.id]; });
        var partes = [];
        if (!abertas.length) {
          partes.push(criar("p", "", "Nenhum baralho liberado ainda. Marque uma semana inteira como concluída e o baralho dela aparece aqui."));
          partes.push(botaoDe("Experimentar 5 cartões da semana 1", true, function () {
            estudar("Amostra da semana 1", baralhos[semanas[0].id].slice(0, 5), true);
          }));
          alvo.replaceChildren.apply(alvo, partes);
          return;
        }
        if (abertas.length > 1) {
          partes.push(botaoDe("Misturar todas as semanas", true, function () {
            var todos = abertas.reduce(function (l, s) { return l.concat(baralhos[s.id]); }, []);
            var novos = embaralhar(faltam(todos)), vistos = embaralhar(todos).filter(function (c) { return novos.indexOf(c) < 0; });
            estudar("Todas as semanas", novos.concat(vistos).slice(0, POR_MISTURA));
          }));
        }
        var ul = criar("ul", "baralhos");
        abertas.slice().reverse().forEach(function (s) {
          var todos = baralhos[s.id], resta = faltam(todos), li = criar("li");
          li.appendChild(criar("strong", "", s.rotulo + ": " + s.tema));
          li.appendChild(criar("span", "baralho-conta", "Você sabe " + (todos.length - resta.length) + " de " + todos.length));
          var botoes = criar("span", "baralho-botoes");
          if (resta.length && resta.length < todos.length) {
            botoes.appendChild(botaoDe("Só os que faltam", true, function () { estudar(s.rotulo, resta); }));
          }
          botoes.appendChild(botaoDe("Estudar todos", !resta.length || resta.length === todos.length, function () { estudar(s.rotulo, todos); }));
          li.appendChild(botoes);
          ul.appendChild(li);
        });
        partes.push(ul);
        alvo.replaceChildren.apply(alvo, partes);
      }

      // Cartão errado volta para o fim da fila, até a pessoa acertar todos.
      function estudar(nome, cartoes, amostra) {
        var fila = embaralhar(cartoes), total = fila.length, deInicio = 0, errados = {};
        mostrarDesempenho(false);

        function responder(c, sabe) {
          var jaErrou = errados[c.id];
          fila.shift();
          if (!sabe) { errados[c.id] = true; fila.push(c); }
          else if (!errados[c.id]) deInicio += 1;
          if (!amostra) {
            var sei = lerChave(CHAVE_CARTOES), jaSabia = sei[c.id];
            if (sabe && !errados[c.id]) sei[c.id] = 1; else delete sei[c.id];
            gravarChave(CHAVE_CARTOES, sei);
            // Só a primeira resposta da rodada mede a memória; as outras são treino.
            gravar(marcarDia(jaErrou ? ler() : anotarResposta(c.id, sabe, ler(), jaSabia)));
            mostrarNuvem();
          }
          mostrar();
        }

        function mostrar() {
          if (!fila.length) {
            var fim = criar("p", "", "Fim do baralho. Você acertou " + deInicio + " de " + total + " na primeira tentativa.");
            fim.setAttribute("tabindex", "-1");
            var acoes = criar("p", "cartao-botoes");
            acoes.append(botaoDe("Voltar aos baralhos", true, lista), botaoDe("De novo", false, function () { estudar(nome, cartoes, amostra); }));
            alvo.replaceChildren(fim, acoes);
            fim.focus();
            return;
          }
          var c = fila[0], virado = false;
          var nota = criar("p", "cartao-nota", nome + ". " + (fila.length === 1 ? "Falta 1 cartão." : "Faltam " + fila.length + " cartões."));
          var cartao = criar("button", "flashcard");
          cartao.type = "button";
          cartao.appendChild(criar("span", "flashcard-lado", "Pergunta"));
          cartao.appendChild(comCodigo("span", c.p));
          cartao.appendChild(criar("span", "flashcard-dica", "Toque para virar"));
          var botoes = criar("p", "cartao-botoes");
          var sair = botaoDe("Sair", false, lista);
          botoes.appendChild(sair);
          cartao.addEventListener("click", function () {
            if (virado) return;
            virado = true;
            var verso = criar("div", "flashcard virado");
            verso.setAttribute("tabindex", "-1");
            verso.appendChild(criar("span", "flashcard-lado", "Resposta"));
            verso.appendChild(comCodigo("span", c.r));
            verso.appendChild(comCodigo("span", c.p)).className = "flashcard-dica";
            cartao.replaceWith(verso);
            botoes.replaceChildren(
              botaoDe("Eu sabia", true, function () { responder(c, true); }),
              botaoDe("Ainda não", false, function () { responder(c, false); }), sair);
            verso.focus();
          });
          alvo.replaceChildren(nota, cartao, botoes);
          cartao.focus({ preventScroll: true });
        }

        mostrar();
      }

      listarBaralhos = lista;
      // O link da semana concluída abre direto no baralho dela.
      var pedida = semanas.find(function (s) { return "#" + s.id === location.hash; });
      if (pedida && ler()[pedida.id]) estudar(pedida.rotulo, baralhos[pedida.id]);
      else lista();
    }).catch(function () { alvo.textContent = "Não foi possível carregar os flashcards. Recarregue a página."; });
  }

  function numero(n) { return n.toLocaleString("pt-BR"); }

  function plural(n, um, varios) { return numero(n) + " " + (n === 1 ? um : varios); }

  function tempoRestante(minutos, horasPorSemana) {
    var semanas = (minutos / 60 / horasPorSemana) * FOLGA;
    var meses = semanas / SEMANAS_POR_MES;
    if (semanas < 8) return "cerca de " + plural(Math.max(1, Math.ceil(semanas)), "semana", "semanas");
    var inteiros = Math.ceil(meses);
    if (inteiros < 24) return "cerca de " + inteiros + " meses";
    var anos = Math.floor(inteiros / 12), resto = inteiros % 12;
    return "cerca de " + inteiros + " meses (" + anos + " anos" + (resto ? " e " + plural(resto, "mês", "meses") : "") + ")";
  }

  function previsao(minutos, horasPorSemana) {
    var d = new Date();
    d.setDate(d.getDate() + Math.ceil((minutos / 60 / horasPorSemana) * FOLGA * 7));
    return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }

  function porcento(conta) {
    var p = conta.total ? (100 * conta.prontos) / conta.total : 0;
    if (conta.prontos) p = Math.max(p, 0.1);
    // Uma casa decimal: no começo, 1% leva quase duas semanas para aparecer.
    return (conta.prontos < conta.total ? Math.min(p, 99.9) : 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
  }

  function barra(conta, rotulo, texto) {
    var caixa = criar("div", "barra");
    var trilho = criar("div", "barra-trilho");
    trilho.setAttribute("role", "progressbar");
    trilho.setAttribute("aria-valuemin", "0");
    trilho.setAttribute("aria-valuemax", "100");
    trilho.setAttribute("aria-valuenow", Math.floor((100 * conta.prontos) / (conta.total || 1)));
    trilho.setAttribute("aria-label", rotulo);
    var cheio = criar("div", "barra-cheia");
    cheio.style.width = (100 * conta.prontos) / (conta.total || 1) + "%";
    trilho.appendChild(cheio);
    caixa.appendChild(trilho);
    caixa.appendChild(criar("span", "barra-texto", texto));
    return caixa;
  }

  function horas(minutos) {
    var h = minutos / 60;
    return h.toLocaleString("pt-BR", { maximumFractionDigits: h < 10 ? 1 : 0 }) + " h";
  }

  function semanasDoPlano(trilhas) {
    var comOpcionais = ritmo().opcionais;
    return trilhas.reduce(function (l, t) {
      return t.opcional && !comOpcionais ? l : l.concat(t.semanas);
    }, []);
  }

  function resumo(alvo, trilhas, feitas) {
    var r = ritmo();
    var conta = contar(semanasDoPlano(trilhas), feitas);
    var falta = conta.total - conta.prontos;
    var partes = [barra(conta, "Progresso total", porcento(conta) + " do plano")];
    var linha = criar("p", "resumo-linha");
    if (falta > 0) {
      linha.appendChild(criar("span", "", "Faltam " + horas(falta) + ", " + tempoRestante(falta, r.horas) + " com 20% de folga"));
      linha.appendChild(criar("span", "", "Previsão: " + previsao(falta, r.horas)));
      var link = criar("a", "", "No ritmo de " + numero(r.horas) + " h por semana");
      link.href = BASE + "progresso/#ritmo";
      linha.appendChild(link);
    } else {
      linha.appendChild(criar("span", "", "Plano concluído. Parabéns!"));
    }
    var vencidas = paraHoje(revisoes(trilhas, feitas)).length;
    if (vencidas) {
      var revisar = criar("a", "", plural(vencidas, "tópico", "tópicos") + " para revisar hoje");
      revisar.href = BASE + "revisao/";
      linha.appendChild(revisar);
    }
    partes.push(linha);
    alvo.replaceChildren.apply(alvo, partes);
  }

  function desenhar(trilhas) {
    var feitas = ler();
    var todas = semanasDoPlano(trilhas);

    document.querySelectorAll(".barra-geral").forEach(function (alvo) { resumo(alvo, trilhas, feitas); });

    document.querySelectorAll(".barra-trilha").forEach(function (alvo) {
      var t = trilhas.find(function (x) { return x.codigo === alvo.dataset.trilha; });
      if (!t) return;
      var c = contar(t.semanas, feitas);
      alvo.replaceChildren(barra(c, "Progresso da trilha " + t.codigo, horas(c.prontos) + " de " + horas(c.total) + " nesta trilha"));
    });

    document.querySelectorAll(".feito").forEach(function (caixa) {
      caixa.checked = Boolean(feitas[caixa.dataset.item] || feitas[caixa.dataset.item.split(":")[0]]);
    });

    // Na capa, o botão principal leva à próxima semana ainda não concluída.
    var continuar = document.querySelector("[data-continuar]");
    if (continuar && Object.keys(feitas).length) {
      var proxima = todas.find(function (s) { return !feitas[s.id]; });
      if (proxima) {
        continuar.href = BASE + proxima.url;
        continuar.textContent = "Continuar: " + proxima.rotulo.toLowerCase();
      }
    }

    var painel = document.getElementById("painel-progresso");
    if (painel) {
      painel.replaceChildren.apply(painel, trilhas.map(function (t) {
        var linha = criar("section", "trilha-linha");
        var titulo = criar("h2", "", t.codigo + ": " + t.nome);
        titulo.id = t.codigo.toLowerCase();
        linha.appendChild(titulo);
        var c = contar(t.semanas, feitas);
        linha.appendChild(barra(c, "Progresso da trilha " + t.codigo, horas(c.prontos) + " de " + horas(c.total)));
        var lista = criar("ul", "quadros");
        t.semanas.forEach(function (s) {
          var item = criar("li");
          var parte = contar([s], feitas);
          var estado = feitas[s.id] ? "feita" : parte.prontos ? "comecada" : "";
          var link = criar("a", estado, s.inicio === s.fim ? String(s.inicio) : s.inicio + "–" + s.fim);
          link.href = BASE + s.url;
          link.title = s.rotulo + ": " + s.tema;
          link.setAttribute("aria-label", s.rotulo + ": " + s.tema + (estado === "feita" ? " (concluída)" : estado ? " (começada)" : ""));
          item.appendChild(link);
          lista.appendChild(item);
        });
        linha.appendChild(lista);
        return linha;
      }));
      document.getElementById("copia-texto").value = JSON.stringify(estado());
    }
  }

  // ---------- Painel "Hoje", na capa ----------

  function diasDaSemana(feitas) {
    var estudados = {}, d = new Date();
    Object.keys(feitas).forEach(function (id) {
      if (id.startsWith("dia:")) estudados[id.slice(4)] = true;
      else estudados[String(feitas[id]).slice(0, 10)] = true; // marcações feitas antes de existir o "dia:"
    });
    var segunda = somarDias(hoje(), -((d.getDay() + 6) % 7));
    return ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map(function (nome, i) {
      var dia = somarDias(segunda, i);
      return { nome: nome, feito: Boolean(estudados[dia]), hoje: dia === hoje() };
    });
  }

  function painelHoje(trilhas) {
    var alvo = document.getElementById("hoje");
    var feitas = ler();
    if (!alvo || !Object.keys(feitas).length) return Promise.resolve();
    var semana = semanasDoPlano(trilhas).find(function (s) { return !feitas[s.id]; });
    var detalhes = !semana ? Promise.resolve(null) : fetch(BASE + "assets/semanas/" + semana.id + ".json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    return detalhes.then(function (d) {
      var partes = [criar("h1", "", "Hoje")];
      var passos = criar("ol", "hoje-passos");

      function passo(titulo, texto, botao) {
        var li = criar("li");
        li.appendChild(criar("strong", "", titulo));
        li.appendChild(comCodigo("span", texto));
        if (botao) {
          var a = criar("a", "md-button" + (passos.children.length ? "" : " md-button--primary"), botao[0]);
          a.href = BASE + botao[1];
          li.appendChild(a);
        }
        passos.appendChild(li);
      }

      var marcadas = revisoes(trilhas, feitas), vencidas = paraHoje(marcadas).length;
      if (vencidas) passo("Revisar", plural(vencidas, "tópico espera", "tópicos esperam") + " por você hoje.", ["Começar a revisão", "revisao/"]);

      if (semana) {
        var conta = contar([semana], feitas), inicio = criar("p", "hoje-semana");
        inicio.appendChild(document.createTextNode("Você está na "));
        var link = criar("a", "", semana.rotulo.toLowerCase() + ": " + semana.tema);
        link.href = BASE + semana.url;
        inicio.appendChild(link);
        partes.push(inicio, barra(conta, "Progresso da " + semana.rotulo.toLowerCase(), horas(conta.prontos) + " de " + horas(conta.total)));
        var proximo = d && d.itens.find(function (i) { return !feitas[i.id]; });
        if (proximo) passo(proximo.tipo, proximo.texto, ["Continuar", semana.url + "#item-" + proximo.id.split(":")[1]]);
        else passo("Continuar", semana.tema, ["Abrir a semana", semana.url]);
        var praticas = d ? d.praticas : [];
        var faltam = praticas.filter(function (id) { return !feitas[id]; }).length;
        if (faltam) passo("Praticar no navegador", "Você acertou " + (praticas.length - faltam) + " de " + plural(praticas.length, "exercício", "exercícios") + " desta semana.", ["Praticar", d.aula + "#pratique"]);
      } else {
        partes.push(criar("p", "", "Você concluiu todas as semanas do plano. Parabéns!"));
      }
      if (passos.children.length) partes.push(passos);
      if (!vencidas && marcadas.length) partes.push(criar("p", "hoje-nota", "Sem revisões hoje. A próxima é em " + dataCurta(marcadas[0].quando) + "."));

      var dias = diasDaSemana(feitas), total = dias.filter(function (x) { return x.feito; }).length;
      var rodape = criar("div", "hoje-dias"), lista = criar("ul");
      rodape.appendChild(criar("p", "", total ? "Você estudou " + plural(total, "dia", "dias") + " nesta semana." : "Nenhum dia de estudo nesta semana ainda."));
      dias.forEach(function (x) {
        var li = criar("li", (x.feito ? "feito-no-dia" : "") + (x.hoje ? " dia-de-hoje" : ""), x.nome);
        li.setAttribute("aria-label", x.nome + (x.hoje ? " (hoje)" : "") + (x.feito ? ": estudou" : ": sem registro"));
        lista.appendChild(li);
      });
      rodape.appendChild(lista);
      partes.push(rodape);

      alvo.replaceChildren.apply(alvo, partes);
      alvo.hidden = false;
      var capa = document.querySelector(".capa");
      if (capa) capa.hidden = true;
    });
  }

  // Em toda página sem barra própria, mostra o resumo no topo.
  function resumoNoTopo() {
    if (document.querySelector(".barra-geral")) return;
    var conteudo = document.querySelector(".md-content__inner");
    if (conteudo && document.querySelector(".md-content__inner > h1")) {
      conteudo.prepend(criar("div", "barra-geral resumo-topo"));
    }
  }

  // Pergunta antes de marcar. Chama responder("github" | "aqui" | "").
  function confirmar(pergunta, detalhe, responder) {
    var janela = criar("dialog", "confirmar md-typeset");
    var titulo = criar("h2", "", pergunta);
    titulo.id = "confirmar-titulo";
    janela.setAttribute("aria-labelledby", titulo.id);
    janela.appendChild(titulo);
    janela.appendChild(criar("p", "", detalhe));
    janela.appendChild(criar("p", "confirmar-nota", "Ao salvar, o GitHub abre com o texto pronto e você clica em Create. Só vale para a conta dona do repositório, e o progresso salvo é público. O que ficar para depois vai junto no próximo envio."));
    var botoes = criar("div", "confirmar-botoes");
    [["github", "Marcar e salvar no GitHub", "md-button md-button--primary"],
     ["aqui", "Marcar e salvar depois", "md-button"],
     ["", "Ainda não", "md-button"]].forEach(function (b) {
      var botao = criar("button", b[2], b[1]);
      botao.type = "button";
      // A resposta sai no próprio clique, para o navegador não bloquear a nova aba.
      botao.addEventListener("click", function () { janela.close(); responder(b[0]); });
      botoes.appendChild(botao);
    });
    janela.appendChild(botoes);
    janela.addEventListener("close", function () { janela.remove(); });
    janela.addEventListener("cancel", function () { responder(""); }); // tecla Esc
    document.body.appendChild(janela);
    janela.showModal();
  }

  function paginaDaSemana(trilhas) {
    var alvo = document.querySelector(".concluir");
    if (!alvo) return;
    var id = alvo.dataset.semana;
    var semana = trilhas.reduce(function (l, t) { return l.concat(t.semanas); }, [])
      .find(function (s) { return s.id === id; });
    if (!semana) return;
    var ids = Object.keys(semana.itens);
    var botao = criar("button", "md-button");
    var aviso = criar("span", "concluir-aviso");
    aviso.setAttribute("role", "status");
    botao.type = "button";

    function atualizar() {
      var dados = ler(), data = dados[id], c = contar([semana], dados);
      alvo.classList.toggle("feita", Boolean(data));
      botao.textContent = data ? "Desmarcar a semana" : "Marcar tudo como concluído";
      aviso.textContent = data
        ? "Semana concluída em " + String(data).split("-").reverse().join("/") + "."
        : c.prontos
          ? "Nesta semana: " + horas(c.prontos) + " de " + horas(c.total) + "."
          : "Marque cada item acima conforme terminar.";
      cartoes.hidden = !data;
    }

    function perguntar(pergunta, detalhe, titulo, dados) {
      confirmar(pergunta, detalhe, function (escolha) {
        if (!escolha) {
          salvar(ler()); // devolve as caixas ao que estava guardado
          return;
        }
        salvar(dados);
        if (escolha === "github") salvarNoGitHub(titulo);
      });
    }

    function salvar(dados) {
      var deu = gravar(dados);
      desenhar(trilhas);
      atualizar();
      if (!deu) aviso.textContent = "Este navegador não deixou salvar. Confira se a navegação está privada.";
    }

    botao.addEventListener("click", function () {
      var dados = ler();
      if (dados[id]) {
        delete dados[id];
        ids.forEach(function (i) { delete dados[i]; delete dados["revisao:" + i]; });
        salvar(dados);
      } else {
        dados[id] = hoje();
        marcarDia(dados);
        ids.forEach(function (i) { dados[i] = dados[i] || dados[id]; });
        perguntar("Concluir a " + semana.rotulo.toLowerCase() + "?",
          "Todos os tópicos, os exercícios e o projeto ficam marcados.",
          semana.rotulo + " concluída", dados);
      }
    });

    document.querySelectorAll(".feito").forEach(function (caixa) {
      caixa.addEventListener("change", function () {
        var dados = ler(), item = caixa.dataset.item;
        if (caixa.checked) {
          dados[item] = hoje();
          marcarDia(dados);
          var fechou = ids.every(function (i) { return dados[i]; });
          if (fechou) dados[id] = hoje();
          perguntar("Você concluiu este item?",
            caixa.parentElement.textContent.trim() + (fechou ? " (é o último: a semana fica concluída)" : ""),
            fechou ? semana.rotulo + " concluída" : "item da " + semana.rotulo.toLowerCase(), dados);
          return;
        } else {
          // Semana marcada antes de existirem itens: preserva os outros.
          if (dados[id]) ids.forEach(function (i) { dados[i] = dados[i] || dados[id]; });
          delete dados[id];
          delete dados[item];
          delete dados["revisao:" + item];
        }
        salvar(dados);
      });
    });

    var cartoes = criar("a", "concluir-cartoes", "Estudar os flashcards desta semana");
    cartoes.href = BASE + "flashcards/#" + id;
    alvo.append(aviso, cartoes, botao);
    atualizar();
  }

  function ajusteDoRitmo(trilhas) {
    var campo = document.getElementById("ritmo-horas");
    if (!campo) return;
    var opcionais = document.getElementById("ritmo-opcionais");
    campo.value = ritmo().horas;
    opcionais.checked = ritmo().opcionais;
    function mudar() {
      gravarChave(CHAVE_RITMO, { horas: Number(campo.value), opcionais: opcionais.checked });
      desenhar(trilhas);
    }
    campo.addEventListener("input", mudar);
    campo.addEventListener("blur", function () { campo.value = ritmo().horas; });
    opcionais.addEventListener("change", mudar);
  }

  var mostrarNuvem = function () {}; // trocada quando a página tem o painel

  function painelDoGitHub(trilhas) {
    var aviso = document.getElementById("nuvem-aviso");
    if (!aviso) return;
    var salvar = document.getElementById("nuvem-salvar"), carregar = document.getElementById("nuvem-ler");
    mostrarNuvem = mostrar;

    function mostrar(texto) {
      var n = pendencias().length;
      aviso.textContent = texto || (!nuvem().ligada
        ? "A cópia no GitHub está desligada neste navegador."
        : n ? "Há " + plural(n, "mudança", "mudanças") + " ainda não salvas no GitHub." : "Tudo salvo no GitHub.");
      salvar.disabled = !n;
    }

    salvar.addEventListener("click", function () {
      salvarNoGitHub("marcações de " + hoje().split("-").reverse().join("/"));
      mostrar("Envie a issue no GitHub. Em até 5 minutos o progresso aparece como salvo.");
    });
    if (carregar) carregar.addEventListener("click", function () {
      lerDoGitHub().then(function () { desenhar(trilhas); listarBaralhos(); mostrar(); }, function () {
        mostrar("Não foi possível ler o GitHub agora. Nada foi alterado.");
      });
    });
    mostrar();
  }

  // Flashcards, exercícios da prática e dias de estudo, com o formato do valor.
  var EXTRAS = [
    [/^cartao:[0-9a-f]{8}$/, /^1$/],
    [/^ficha:[0-9a-f]{8}$/, /^[0-3]-\d{1,3}-\d{1,3}-\d{4}-\d{2}-\d{2}$/],
    [/^treino:\d{4}-\d{2}-\d{2}$/, /^\d{1,4}-[1-9]\d{0,3}$/],
    [/^dia:\d{4}-\d{2}-\d{2}$/, /^1$/],
    [/^pratica:semanas?-\d{3}(-\d{3})?:[0-9a-f]{8}$/, /^\d{4}-\d{2}-\d{2}$/]
  ];

  function copiaDeSeguranca(trilhas) {
    var texto = document.getElementById("copia-texto");
    if (!texto) return;
    var aviso = document.getElementById("copia-aviso");
    var conhecidas = {};
    trilhas.forEach(function (t) {
      t.semanas.forEach(function (s) {
        conhecidas[s.id] = true;
        Object.keys(s.itens).forEach(function (i) { conhecidas[i] = conhecidas["revisao:" + i] = true; });
      });
    });

    document.getElementById("copia-copiar").addEventListener("click", function () {
      texto.select();
      navigator.clipboard.writeText(texto.value).then(
        function () { aviso.textContent = "Copiado."; },
        function () { aviso.textContent = "Texto selecionado. Use Ctrl+C para copiar."; }
      );
    });

    document.getElementById("copia-restaurar").addEventListener("click", function () {
      var dados;
      try { dados = JSON.parse(texto.value); } catch (erro) { dados = null; }
      if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        aviso.textContent = "Esse texto não parece uma cópia do progresso. Nada foi alterado.";
        return;
      }
      var limpos = {};
      Object.keys(dados).forEach(function (id) {
        var formato = id.startsWith("revisao:") ? /^\d{4}-\d{2}-\d{2}:[0-4]$/ : /^\d{4}-\d{2}-\d{2}$/;
        if (conhecidas[id] ? formato.test(dados[id]) : EXTRAS.some(function (e) { return e[0].test(id) && e[1].test(dados[id]); })) limpos[id] = dados[id];
      });
      // Cópia antiga, sem flashcards ou sem fichas: mantém o que está neste navegador.
      var daqui = estado();
      ["cartao:", "ficha:"].forEach(function (tipo) {
        var doTipo = function (id) { return id.startsWith(tipo); };
        if (Object.keys(limpos).some(doTipo)) return;
        Object.keys(daqui).filter(doTipo).forEach(function (id) { limpos[id] = daqui[id]; });
      });
      guardarEstado(limpos);
      desenhar(trilhas);
      aviso.textContent = "Restaurado: " + plural(Object.keys(limpos).length, "item", "itens") + ".";
    });
  }

  // A prática (pratica.js) avisa quando um exercício passa na correção.
  document.addEventListener("atalaia:pratica", function (evento) {
    var dados = ler(), id = evento.detail;
    dados[id] = dados[id] || hoje();
    gravar(marcarDia(dados));
  });

  fetch(BASE + "assets/trilhas.json")
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then(function (trilhas) {
      if (!nuvem().ligada) return trilhas;
      // Sem internet ou com o GitHub fora do ar, segue com o que está aqui.
      return lerDoGitHub().catch(function () {}).then(function () { return trilhas; });
    })
    .then(function (trilhas) {
      resumoNoTopo();
      paginaDaSemana(trilhas);
      ajusteDoRitmo(trilhas);
      desenhar(trilhas);
      copiaDeSeguranca(trilhas);
      painelDoGitHub(trilhas);
      return Promise.all([painelHoje(trilhas), paginaDeRevisao(trilhas), paginaDeFlashcards(trilhas)]);
    })
    .catch(function () {
      var capa = document.querySelector(".capa");
      if (capa) capa.hidden = false;
      var painel = document.getElementById("painel-progresso");
      if (painel) painel.textContent = "Não foi possível carregar o progresso. Recarregue a página.";
    });
})();
