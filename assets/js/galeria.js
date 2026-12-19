// Galeria de projetos: lê data/projetos.json e monta os cartões da turma indicada em <body data-turma="...">.
// Enquanto a turma não tiver projetos publicados, mostra cartões provisórios com espaços para fotos, vídeo e textos.
(function () {
  'use strict';
  var CFG = window.GALERIA_CONFIG;
  var ORIENTACAO = 'Orientadora: Profa. Mary Grace P. Andrioli';
  var TURMA = document.body.dataset.turma;
  var INFO = CFG.turmas[TURMA];
  var grade = document.getElementById('grade');
  var barra = document.getElementById('filtros');
  var dialogo = document.getElementById('detalhe');
  var conteudo = document.getElementById('detalhe-conteudo');
  var projetos = [];
  var filtroAtual = 'Todos';

  document.getElementById('descricao-turma').textContent = INFO.descricao;
  document.getElementById('pergunta-turma').textContent = INFO.pergunta;

  // ---------- utilidades ----------
  function el(tag, attrs, filhos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'texto') n.textContent = attrs[k];
      else if (k === 'classe') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(typeof f === 'string' ? document.createTextNode(f) : f); });
    return n;
  }
  var ICONES = {
    foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>'
  };
  function provisorio(tipo, rotulo, classeExtra) {
    var d = el('div', { classe: 'provisorio ' + (classeExtra || ''), role: 'img', 'aria-label': rotulo });
    d.innerHTML = '<div>' + ICONES[tipo] + '<span></span></div>';
    d.querySelector('span').textContent = rotulo;
    return d;
  }
  function textoProvisorio() {
    return el('div', { classe: 'texto-provisorio', 'aria-label': 'Texto em preparação' }, [
      el('div', { classe: 'linha-provisoria' }), el('div', { classe: 'linha-provisoria' }), el('div', { classe: 'linha-provisoria curta' })
    ]);
  }
  function linkAvaliacao(nome) {
    return CFG.formularioAvaliacao + '?usp=pp_url&' + CFG.campoProjetoAvaliado + '=' + encodeURIComponent(nome);
  }

  // ---------- cartões ----------
  function cartao(p, indice) {
    var b = el('button', { classe: 'cartao' + (p.provisorio ? ' e-provisorio' : ''), type: 'button', 'aria-haspopup': 'dialog' });
    if (p.capa) b.appendChild(el('img', { classe: 'capa', src: p.capa, alt: '', loading: 'lazy' }));
    else b.appendChild(provisorio('foto', 'Espaço para a imagem de capa'));
    var corpo = el('div', { classe: 'corpo' });
    if (p.tipos && p.tipos.length) corpo.appendChild(el('ul', { classe: 'etiquetas' }, p.tipos.slice(0, 3).map(function (t) { return el('li', { texto: t }); })));
    corpo.appendChild(el('h3', { texto: p.nome }));
    if (p.resumo) corpo.appendChild(el('p', { classe: 'resumo', texto: p.resumo }));
    else corpo.appendChild(textoProvisorio());
    corpo.appendChild(el('p', { classe: 'autoria', texto: p.integrantes && p.integrantes.length ? p.integrantes.join(', ') : 'Integrantes do grupo' }));
    corpo.appendChild(el('p', { classe: 'orientacao', texto: ORIENTACAO }));
    b.appendChild(corpo);
    b.addEventListener('click', function () { abrir(p, b); });
    return b;
  }

  function desenhar() {
    grade.innerHTML = '';
    var lista = projetos.filter(function (p) { return filtroAtual === 'Todos' || (p.tipos || []).indexOf(filtroAtual) > -1; });
    lista.forEach(function (p, i) { grade.appendChild(cartao(p, i)); });
    var cont = document.getElementById('contagem');
    if (cont) cont.textContent = projetos[0] && projetos[0].provisorio ? 'Projetos em preparação' : lista.length + (lista.length === 1 ? ' projeto' : ' projetos');
  }

  function montarFiltros() {
    barra.innerHTML = '';
    var tipos = [];
    projetos.forEach(function (p) { (p.tipos || []).forEach(function (t) { if (tipos.indexOf(t) < 0) tipos.push(t); }); });
    if (tipos.length > 1) {
      ['Todos'].concat(tipos.sort()).forEach(function (t) {
        var f = el('button', { classe: 'filtro', type: 'button', 'aria-pressed': String(t === filtroAtual), texto: t });
        f.addEventListener('click', function () {
          filtroAtual = t;
          barra.querySelectorAll('.filtro').forEach(function (x) { x.setAttribute('aria-pressed', String(x.textContent === t)); });
          desenhar();
        });
        barra.appendChild(f);
      });
    }
    barra.appendChild(el('span', { classe: 'contagem', id: 'contagem' }));
  }

  // ---------- detalhe do projeto ----------
  function secao(titulo, texto) {
    var frag = document.createDocumentFragment();
    frag.appendChild(el('h3', { texto: titulo }));
    frag.appendChild(texto ? el('p', { texto: texto }) : textoProvisorio());
    return frag;
  }
  function embedVideo(v) {
    if (!v || !v.url) return null;
    var src = v.url;
    var yt = src.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    var dr = src.match(/(?:\/d\/|id=)([\w-]{20,})/);
    if (yt) src = 'https://www.youtube-nocookie.com/embed/' + yt[1];
    else if (dr) src = 'https://drive.google.com/file/d/' + dr[1] + '/preview';
    else return el('p', {}, [el('a', { href: v.url, target: '_blank', rel: 'noopener', texto: 'Assistir ao vídeo' })]);
    return el('div', { classe: 'video' }, [el('iframe', { src: src, title: 'Vídeo do projeto', loading: 'lazy', allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '' })]);
  }

  function abrir(p, origem) {
    conteudo.innerHTML = '';
    if (p.capa) conteudo.appendChild(el('img', { classe: 'capa-grande', src: p.capa, alt: 'Imagem de capa do projeto ' + p.nome }));
    else conteudo.appendChild(provisorio('foto', 'Espaço para a imagem de capa', 'capa-grande'));

    var c = el('div', { classe: 'conteudo' });
    c.appendChild(el('span', { classe: 'selo', texto: TURMA + ' · ' + INFO.disciplina, style: 'background:var(--turquesa);color:#fff;display:inline-block;padding:3px 12px;border-radius:999px;font-size:.8rem;font-weight:700' }));
    c.appendChild(el('h2', { id: 'detalhe-titulo', texto: p.nome }));
    c.appendChild(el('p', { classe: 'autoria', texto: p.integrantes && p.integrantes.length ? 'Grupo: ' + p.integrantes.join(', ') : 'Grupo: integrantes a confirmar' }));
    c.appendChild(el('p', { classe: 'orientacao', texto: ORIENTACAO }));
    c.appendChild(p.resumo ? el('p', { classe: 'resumo-grande', texto: p.resumo }) : textoProvisorio());

    var ficha = el('dl', { classe: 'ficha' });
    [['Tipo de produção', (p.tipos || []).join(', ')], ['Público', (p.publico || []).join(', ')], ['Onde pode acontecer', (p.onde || []).join(', ')]].forEach(function (par) {
      ficha.appendChild(el('div', {}, [el('dt', { texto: par[0] }), el('dd', { texto: par[1] || 'A definir' })]));
    });
    c.appendChild(ficha);

    c.appendChild(secao('Pergunta que orientou o projeto', p.pergunta));
    c.appendChild(secao('Como funciona', p.como_funciona));
    c.appendChild(secao('Como a proposta acolhe diferentes crianças', p.acolhimento));
    INFO.especificos.forEach(function (par) { c.appendChild(secao(par[1], (p.especificos || {})[par[0]])); });

    c.appendChild(el('h3', { texto: 'Fotos' }));
    var fotos = el('div', { classe: 'fotos' });
    if (p.fotos && p.fotos.length) {
      p.fotos.forEach(function (f) {
        var legenda = f.legenda || f.alt;
        fotos.appendChild(el('figure', {}, [el('img', { src: f.src, alt: f.alt || f.legenda || '', loading: 'lazy' }), legenda ? el('figcaption', { texto: legenda }) : null]));
      });
    } else {
      for (var i = 1; i <= 3; i++) fotos.appendChild(el('figure', {}, [provisorio('foto', 'Espaço para foto ' + i)]));
    }
    c.appendChild(fotos);

    c.appendChild(el('h3', { texto: 'Vídeo' }));
    c.appendChild(embedVideo(p.video) || provisorio('video', 'Espaço para o vídeo do projeto', 'video'));

    var arquivos = [].concat(
      (p.audios || []).map(function (u, i) { return ['Áudio ' + (i + 1), u]; }),
      (p.anexos || []).map(function (u, i) { return ['Anexo ' + (i + 1), u]; }),
      (p.links || []).map(function (u) { return [u.replace(/^https?:\/\//, '').slice(0, 60), u]; })
    );
    c.appendChild(el('h3', { texto: 'Materiais e links' }));
    if (arquivos.length) {
      c.appendChild(el('ul', { classe: 'lista-arquivos' }, arquivos.map(function (a) {
        return el('li', {}, [el('a', { href: a[1], target: '_blank', rel: 'noopener', texto: a[0] })]);
      })));
    } else {
      c.appendChild(el('p', { classe: 'nota', texto: 'Áudios, anexos (regras, moldes, guias) e links serão publicados aqui.' }));
    }

    c.appendChild(secao('Percurso do grupo', p.percurso));
    c.appendChild(secao('Referências', p.referencias));

    var acoes = el('div', { classe: 'acoes-detalhe' });
    if (!p.provisorio) acoes.appendChild(el('a', { classe: 'botao', href: linkAvaliacao(p.nome), target: '_blank', rel: 'noopener', texto: 'Avaliar este projeto' }));
    acoes.appendChild(el('p', { classe: 'nota', texto: p.licenca ? 'Licença: ' + p.licenca : 'Licença a ser indicada pelo grupo.' }));
    c.appendChild(acoes);

    if (!p.provisorio && window.citarProjeto) {
      var ref = window.citarProjeto(p);
      var cita = el('div', { classe: 'citacao' }, [el('h3', { texto: 'Como citar este projeto' })]);
      var refP = el('p', { classe: 'citacao-texto' });
      refP.innerHTML = ref.html;
      cita.appendChild(refP);
      cita.appendChild(window.botaoCopiar(ref.texto));
      c.appendChild(cita);
    }

    conteudo.appendChild(c);
    dialogo._origem = origem;
    if (typeof dialogo.showModal === 'function') dialogo.showModal(); else dialogo.setAttribute('open', '');
    dialogo.scrollTop = 0;
    if (p.id && history.replaceState) history.replaceState(null, '', '#' + p.id);
  }

  dialogo.querySelector('.fechar').addEventListener('click', function () { dialogo.close(); });
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('close', function () {
    if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (dialogo._origem) dialogo._origem.focus();
  });

  // ---------- dados ----------
  function provisorios() {
    var lista = [];
    for (var i = 1; i <= CFG.cartoesProvisorios; i++) lista.push({ provisorio: true, nome: 'Projeto ' + i + ' em preparação', integrantes: [], tipos: [] });
    return lista;
  }

  fetch('data/projetos.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      projetos = (d.projetos || []).filter(function (p) { return p.turma === TURMA; });
      if (!projetos.length) projetos = provisorios();
      if (d.atualizado_em) document.getElementById('atualizado').textContent = 'Última atualização: ' + new Date(d.atualizado_em).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' }) + '.';
    })
    .catch(function () { projetos = provisorios(); })
    .then(function () {
      montarFiltros();
      desenhar();
      // Endereço com #id do projeto (usado nas referências) abre o projeto diretamente.
      var alvo = decodeURIComponent(location.hash.slice(1));
      var achado = alvo && projetos.filter(function (p) { return p.id === alvo; })[0];
      if (achado) abrir(achado, null);
    });
})();
