// Guarda as semanas concluídas no navegador e desenha as barras de progresso.
(function () {
  "use strict";

  var CHAVE = "atalaia-progresso";
  // Endereço do site, calculado a partir deste próprio arquivo.
  var BASE = document.currentScript.src.replace(/assets\/js\/progresso\.js.*$/, "");

  function ler() {
    try {
      var dados = JSON.parse(localStorage.getItem(CHAVE));
      return dados && typeof dados === "object" && !Array.isArray(dados) ? dados : {};
    } catch (erro) {
      return {};
    }
  }

  function gravar(dados) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados));
      return true;
    } catch (erro) {
      return false;
    }
  }

  function hoje() {
    var d = new Date();
    var dois = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate());
  }

  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  // Um item pode valer 1 ou 2 semanas (ex.: "Semanas 91 e 92").
  function contar(semanas, feitas) {
    var total = 0, prontas = 0;
    semanas.forEach(function (s) {
      var peso = s.fim - s.inicio + 1;
      total += peso;
      if (feitas[s.id]) prontas += peso;
    });
    return { total: total, prontas: prontas };
  }

  function barra(conta, rotulo) {
    var caixa = criar("div", "barra");
    var trilho = criar("div", "barra-trilho");
    trilho.setAttribute("role", "progressbar");
    trilho.setAttribute("aria-valuemin", "0");
    trilho.setAttribute("aria-valuemax", conta.total);
    trilho.setAttribute("aria-valuenow", conta.prontas);
    trilho.setAttribute("aria-label", rotulo);
    var cheio = criar("div", "barra-cheia");
    cheio.style.width = (100 * conta.prontas) / conta.total + "%";
    trilho.appendChild(cheio);
    caixa.appendChild(trilho);
    caixa.appendChild(criar("span", "barra-texto", conta.prontas + " de " + conta.total + " semanas"));
    return caixa;
  }

  function desenhar(trilhas) {
    var feitas = ler();
    var todas = trilhas.reduce(function (l, t) { return l.concat(t.semanas); }, []);

    document.querySelectorAll(".barra-geral").forEach(function (alvo) {
      alvo.replaceChildren(barra(contar(todas, feitas), "Progresso total"));
    });

    document.querySelectorAll(".barra-trilha").forEach(function (alvo) {
      var t = trilhas.find(function (x) { return x.codigo === alvo.dataset.trilha; });
      if (t) alvo.replaceChildren(barra(contar(t.semanas, feitas), "Progresso da trilha " + t.codigo));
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
        linha.appendChild(barra(contar(t.semanas, feitas), "Progresso da trilha " + t.codigo));
        var lista = criar("ul", "quadros");
        t.semanas.forEach(function (s) {
          var item = criar("li");
          var link = criar("a", feitas[s.id] ? "feita" : "", s.inicio === s.fim ? String(s.inicio) : s.inicio + "–" + s.fim);
          link.href = BASE + s.url;
          link.title = s.rotulo + ": " + s.tema;
          link.setAttribute("aria-label", s.rotulo + ": " + s.tema + (feitas[s.id] ? " (concluída)" : ""));
          item.appendChild(link);
          lista.appendChild(item);
        });
        linha.appendChild(lista);
        return linha;
      }));
      document.getElementById("copia-texto").value = JSON.stringify(feitas);
    }
  }

  function botaoDaSemana(trilhas) {
    document.querySelectorAll(".concluir").forEach(function (alvo) {
      var id = alvo.dataset.semana;
      var botao = criar("button", "md-button");
      var aviso = criar("span", "concluir-aviso");
      aviso.setAttribute("role", "status");
      botao.type = "button";

      function atualizar() {
        var data = ler()[id];
        alvo.classList.toggle("feita", Boolean(data));
        botao.textContent = data ? "Desmarcar" : "Marcar como concluída";
        aviso.textContent = data
          ? "Concluída em " + String(data).split("-").reverse().join("/") + "."
          : "Publicou o projeto e escreveu no diário?";
      }

      botao.addEventListener("click", function () {
        var dados = ler();
        if (dados[id]) delete dados[id];
        else dados[id] = hoje();
        if (gravar(dados)) {
          atualizar();
          desenhar(trilhas);
        } else {
          aviso.textContent = "Este navegador não deixou salvar. Confira se a navegação está privada.";
        }
      });

      alvo.append(aviso, botao);
      atualizar();
    });
  }

  function copiaDeSeguranca(trilhas) {
    var texto = document.getElementById("copia-texto");
    if (!texto) return;
    var aviso = document.getElementById("copia-aviso");
    var conhecidas = {};
    trilhas.forEach(function (t) { t.semanas.forEach(function (s) { conhecidas[s.id] = true; }); });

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
        if (conhecidas[id] && /^\d{4}-\d{2}-\d{2}$/.test(dados[id])) limpos[id] = dados[id];
      });
      gravar(limpos);
      desenhar(trilhas);
      aviso.textContent = "Restaurado: " + Object.keys(limpos).length + " páginas concluídas.";
    });
  }

  fetch(BASE + "assets/trilhas.json")
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then(function (trilhas) {
      botaoDaSemana(trilhas);
      desenhar(trilhas);
      copiaDeSeguranca(trilhas);
    })
    .catch(function () {
      var painel = document.getElementById("painel-progresso");
      if (painel) painel.textContent = "Não foi possível carregar o progresso. Recarregue a página.";
    });
})();
