---
description: Acompanhe as semanas que você já concluiu.
hide:
  - toc
---

# Meu progresso

Em cada semana, marque a caixa de cada tópico e exercício quando terminar. O tempo que falta parte das horas previstas no plano, divididas pelo seu ritmo, mais 20% de folga para férias, imprevistos e revisões. Exemplo: 1.874 h a 10 h por semana são 188 semanas de estudo (43 meses); com a folga, 52 meses.

<div class="barra-geral"></div>

## Meu ritmo { #ritmo }

<div class="ritmo">
<label>Horas de estudo por semana: <input type="number" id="ritmo-horas" min="1" max="60" step="1" value="10" inputmode="numeric"></label>
<label><input type="checkbox" class="feito-ajuste" id="ritmo-opcionais" checked> Contar as trilhas opcionais (T21 e T22)</label>
</div>

<div id="painel-progresso"><p>Carregando…</p></div>

## Salvar no GitHub { #github }

Ao marcar um tópico, um exercício ou a semana, você pode salvar o progresso no repositório na hora ou deixar para depois. O que ficar para depois vai junto no próximo envio. O GitHub abre com o texto pronto, você clica em **Create**, e uma action grava as marcações na branch `progresso`. A issue se fecha sozinha.

Vão juntos o que você concluiu, as revisões, os flashcards e o desempenho neles, os exercícios da prática que acertou e os dias em que estudou.

Em outro computador ou no celular, clique em **Carregar do GitHub** uma vez. Daí em diante, o site busca o progresso sozinho ao abrir.

<div class="copia">
<p>
<button type="button" class="md-button md-button--primary" id="nuvem-salvar">Salvar no GitHub</button>
<button type="button" class="md-button" id="nuvem-ler">Carregar do GitHub</button>
</p>
<p id="nuvem-aviso" role="status"></p>
</div>

Só funciona com a conta dona do repositório, e o progresso salvo é público. Quer usar o plano com o seu progresso? Use a cópia manual abaixo.

## Cópia manual

Sem o GitHub, o progresso fica guardado **só neste navegador**. Para não perder, copie o texto abaixo e guarde no seu `estudo-diario`. Em outro computador, cole aqui e clique em **Restaurar**.

<div class="copia">
<label for="copia-texto">Cópia do progresso</label>
<textarea id="copia-texto" rows="4" spellcheck="false"></textarea>
<p>
<button type="button" class="md-button" id="copia-copiar">Copiar</button>
<button type="button" class="md-button" id="copia-restaurar">Restaurar</button>
<span id="copia-aviso" role="status"></span>
</p>
</div>
