// Referências no padrão ABNT (NBR 6023:2018) para a galeria e para cada projeto.
// A data de acesso é a do dia em que a página é consultada.
(function () {
  'use strict';
  var ENDERECO = 'https://maryandrioli.github.io/projetospedagogia2026/';
  var ORGANIZADORA = 'ANDRIOLI, Mary Grace Pereira (org.)';
  var TITULO = 'Galeria de projetos';
  var SUBTITULO = 'Pedagogia IFSP São Roque';
  var PUBLICACAO = 'São Roque: Instituto Federal de São Paulo, 2026';
  var MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
  var SUFIXOS = ['junior', 'júnior', 'jr.', 'filho', 'filha', 'neto', 'neta', 'sobrinho', 'sobrinha'];

  function acesso() {
    var d = new Date();
    return 'Acesso em: ' + d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear() + '.';
  }

  // "Ana Beatriz Oliveira de Souza" -> "SOUZA, Ana Beatriz Oliveira de"
  // "Emmerson José Ferreira Pinto Junior" -> "PINTO JUNIOR, Emmerson José Ferreira"
  function entrada(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return '';
    if (partes.length === 1) return partes[0].toLocaleUpperCase('pt-BR');
    var i = partes.length - 1;
    if (SUFIXOS.indexOf(partes[i].toLowerCase()) > -1 && i > 1) i--;
    var sobrenome = partes.slice(i).join(' ').toLocaleUpperCase('pt-BR');
    return sobrenome + ', ' + partes.slice(0, i).join(' ');
  }

  function autores(lista) {
    var nomes = [];
    (lista || []).forEach(function (item) {
      String(item).split(/\s*[,;]\s*|\s+e\s+/).forEach(function (n) { if (n.trim()) nomes.push(n.trim()); });
    });
    return nomes.map(entrada).filter(Boolean).join('; ');
  }

  function titulo(t) { return String(t || '').trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, ''); }

  // Devolve { html, texto } para exibir (com negrito) e para copiar.
  function obra(endereco) {
    return {
      html: ORGANIZADORA + '. <strong>' + TITULO + '</strong>: ' + SUBTITULO + '. ' + PUBLICACAO + '. Disponível em: ' + endereco + '. ' + acesso(),
      texto: ORGANIZADORA + '. ' + TITULO + ': ' + SUBTITULO + '. ' + PUBLICACAO + '. Disponível em: ' + endereco + '. ' + acesso()
    };
  }

  function escapar(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  window.citarGaleria = function () { return obra(ENDERECO); };

  window.citarProjeto = function (p) {
    var endereco = ENDERECO + String(p.turma || '').toLowerCase() + '.html#' + p.id;
    var o = obra(endereco);
    var a = autores(p.integrantes);
    var inicio = (a ? a + '. ' : '') + titulo(p.nome) + '. In: ';
    return { html: escapar(inicio) + o.html, texto: inicio + o.texto };
  };

  window.botaoCopiar = function (texto) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'botao-copiar';
    b.textContent = 'Copiar referência';
    b.addEventListener('click', function () {
      var ok = function () { b.textContent = 'Referência copiada'; setTimeout(function () { b.textContent = 'Copiar referência'; }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, function () {});
    });
    return b;
  };

  // Bloco "Como citar esta galeria" no rodapé de todas as páginas.
  document.addEventListener('DOMContentLoaded', function () {
    var alvo = document.querySelector('.rodape-principal');
    if (!alvo) return;
    var ref = window.citarGaleria();
    var bloco = document.createElement('div');
    bloco.className = 'citacao';
    var h = document.createElement('h2');
    h.textContent = 'Como citar esta galeria';
    var p = document.createElement('p');
    p.className = 'citacao-texto';
    p.innerHTML = ref.html;
    bloco.appendChild(h);
    bloco.appendChild(p);
    bloco.appendChild(window.botaoCopiar(ref.texto));
    alvo.appendChild(bloco);
  });
})();
