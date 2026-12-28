// Guarda o que foi concluído no navegador e mostra quanto falta do plano.
(function () {
  "use strict";

  var CHAVE = "atalaia-progresso";
  var CHAVE_RITMO = "atalaia-ritmo";
  var SEMANAS_POR_MES = 365.25 / 12 / 7;
  var FOLGA = 1.2; // o plano reserva 20% de semanas de folga
  // Endereço do site, calculado a partir deste próprio arquivo.
  var BASE = document.currentScript.src.replace(/assets\/js\/progresso\.js.*$/, "");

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
      document.getElementById("copia-texto").value = JSON.stringify(feitas);
    }
  }

  // Em toda página sem barra própria, mostra o resumo no topo.
  function resumoNoTopo() {
    if (document.querySelector(".barra-geral")) return;
    var conteudo = document.querySelector(".md-content__inner");
    if (conteudo && document.querySelector(".md-content__inner > h1")) {
      conteudo.prepend(criar("div", "barra-geral resumo-topo"));
    }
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
        ids.forEach(function (i) { delete dados[i]; });
      } else {
        dados[id] = hoje();
        ids.forEach(function (i) { dados[i] = dados[i] || dados[id]; });
      }
      salvar(dados);
    });

    document.querySelectorAll(".feito").forEach(function (caixa) {
      caixa.addEventListener("change", function () {
        var dados = ler(), item = caixa.dataset.item;
        if (caixa.checked) {
          dados[item] = hoje();
          if (ids.every(function (i) { return dados[i]; })) dados[id] = hoje();
        } else {
          // Semana marcada antes de existirem itens: preserva os outros.
          if (dados[id]) ids.forEach(function (i) { dados[i] = dados[i] || dados[id]; });
          delete dados[id];
          delete dados[item];
        }
        salvar(dados);
      });
    });

    alvo.append(aviso, botao);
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

  function copiaDeSeguranca(trilhas) {
    var texto = document.getElementById("copia-texto");
    if (!texto) return;
    var aviso = document.getElementById("copia-aviso");
    var conhecidas = {};
    trilhas.forEach(function (t) {
      t.semanas.forEach(function (s) {
        conhecidas[s.id] = true;
        Object.keys(s.itens).forEach(function (i) { conhecidas[i] = true; });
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
        if (conhecidas[id] && /^\d{4}-\d{2}-\d{2}$/.test(dados[id])) limpos[id] = dados[id];
      });
      gravar(limpos);
      desenhar(trilhas);
      aviso.textContent = "Restaurado: " + plural(Object.keys(limpos).length, "item", "itens") + ".";
    });
  }

  fetch(BASE + "assets/trilhas.json")
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then(function (trilhas) {
      resumoNoTopo();
      paginaDaSemana(trilhas);
      ajusteDoRitmo(trilhas);
      desenhar(trilhas);
      copiaDeSeguranca(trilhas);
    })
    .catch(function () {
      var painel = document.getElementById("painel-progresso");
      if (painel) painel.textContent = "Não foi possível carregar o progresso. Recarregue a página.";
    });
})();
