/* Landing ADN · Dois Meios
   Motion: entradas discretas ao fazer scroll (uma vez), linha do Método 5D,
   CTA fixo em mobile. Tudo desligado com prefers-reduced-motion. */
(function () {
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var root = document.getElementById('raiz') || document.body;

  // breakpoint de mobile alinhado com o CSS (ver global.css)
  var movel = false;
  try { movel = window.matchMedia('(max-width: 760px)').matches; } catch (e) {}

  // vídeos de fundo: hero (<video> nativo) e stand (iframe YouTube).
  // Sem som; pausa com reduced motion. No iframe, o src vem do HTML e só é
  // reescrito quando é diferente — trocar o src recarrega o player, por isso
  // evitamos sempre que seja desnecessário. No <video> basta muted + play().
  ['hero-video', 'loop-video'].forEach(function (id) {
    var v = document.getElementById(id);
    if (!v) return;
    // embeds do YouTube (iframe)
    if (v.tagName === 'IFRAME') {
      var idYt = (movel && v.getAttribute('data-yt-mobile')) || v.getAttribute('data-yt');
      var src = null;
      if (idYt) {
        src = 'https://www.youtube-nocookie.com/embed/' + idYt +
          '?autoplay=' + (reduce ? 0 : 1) + '&mute=1&loop=1&playlist=' + idYt +
          '&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3' +
          '&disablekb=1&fs=0&cc_load_policy=0&enablejsapi=1';
      } else if (reduce && v.src.indexOf('autoplay=1') > -1) {
        src = v.src.replace('autoplay=1', 'autoplay=0');
      }
      if (src && v.getAttribute('src') !== src) v.setAttribute('src', src);
      return;
    }
    // iOS em poupança de energia bloqueia o autoplay: escondemos o vídeo e
    // ficamos com o poster de fundo do hero (ver .hero.sem-video no CSS).
    var semVideo = function () {
      if (id === 'hero-video' && v.parentNode) { v.pause(); v.parentNode.classList.add('sem-video'); }
    };
    v.muted = true;
    if (reduce) { v.pause(); v.removeAttribute('autoplay'); semVideo(); return; }
    var p = v.play(); if (p && p.catch) p.catch(semVideo);
  });

  // contador REC do hero
  var tc = document.getElementById('timecode');
  if (tc && !reduce) {
    var s = 0;
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    setInterval(function () {
      s++;
      tc.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    }, 1000);
  }

  // só um vídeo com controlos a tocar de cada vez
  var vids = document.querySelectorAll('video[controls]');
  vids.forEach(function (v) {
    v.addEventListener('play', function () {
      vids.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    });
  });

  if (!('IntersectionObserver' in window)) return;

  // entradas ao fazer scroll
  if (!reduce) {
    var els = root.querySelectorAll('[data-rv],[data-rv-grupo]');
    var vh = window.innerHeight || 800;
    var pend = [];
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('in'); else pend.push(el);
    });
    root.classList.add('rv-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    pend.forEach(function (el) { io.observe(el); });
  }

  // CTA fixo em mobile: depois do hero, nunca por cima do contacto nem do rodapé
  var bar = document.querySelector('.cta-movel');
  var hero = root.querySelector('section');
  if (bar && hero) {
    var vis = {};
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { vis[en.target.id || 'hero'] = en.isIntersecting; });
      bar.classList.toggle('ver', !vis.hero && !vis.contacto && !vis.rodape);
    }, { threshold: 0 });
    [hero, document.getElementById('contacto'), document.getElementById('rodape')].forEach(function (a) { if (a) io2.observe(a); });
  }

  // legendas automáticas do YouTube: forçar desligadas via postMessage
  function semLegendas(iframe) {
    if (!iframe || !iframe.contentWindow) return;
    var enviar = function (func, args) {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: func, args: args || [] }),
          '*'
        );
      } catch (e) {}
    };
    enviar('unloadModule', ['captions']);
    enviar('setOption', ['captions', 'track', {}]);
  }
  function prepararLegendas(iframe) {
    var tentar = function () { semLegendas(iframe); };
    iframe.addEventListener('load', function () {
      tentar();
      setTimeout(tentar, 400);
      setTimeout(tentar, 1200);
      setTimeout(tentar, 2500);
    });
    tentar();
    setTimeout(tentar, 600);
  }

  // fachada de vídeo: troca a miniatura pelo iframe do YouTube só ao clicar
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.yt-facade');
    if (!f) return;
    var id = f.getAttribute('data-yt');
    if (!id) return;
    var fill = f.classList.contains('yt-facade--fill');
    var iframe = document.createElement('iframe');
    iframe.className = fill ? 'yt-embed yt-embed--fill' : 'yt-embed';
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=0&enablejsapi=1';
    iframe.title = f.getAttribute('data-title') || 'Vídeo';
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    iframe.setAttribute('allowfullscreen', '');
    f.replaceWith(iframe);
    prepararLegendas(iframe);
  });

  // vídeos de fundo do YouTube já presentes no HTML (o hero agora é <video> nativo)
  document.querySelectorAll('#hero-video, #loop-video').forEach(function (v) {
    if (v.tagName === 'IFRAME') prepararLegendas(v);
  });

  // tracking: cliques nos CTAs (ligar quando o Pixel e o GA4 estiverem instalados)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cta]');
    if (!a) return;
    var tipo = a.getAttribute('data-cta');
    if (window.gtag) window.gtag('event', 'cta_' + tipo, { link_url: a.href });
    if (window.fbq) window.fbq('trackCustom', 'CTA_' + tipo);
  });

  // formulário de contacto: envia sem recarregar a página e mostra a confirmação aqui
  var form = document.querySelector('.formulario');
  if (form) {
    var estado = form.querySelector('.formulario-estado');
    var botao = form.querySelector('.formulario-enviar');
    var avisar = function (msg, ok) {
      if (!estado) return;
      estado.textContent = msg;
      estado.hidden = false;
      estado.classList.toggle('erro', !ok);
    };
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return; // sem fetch, deixa o browser submeter normalmente
      e.preventDefault();
      if (botao) botao.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'X-Requested-With': 'fetch' } })
        .then(function (r) { return r.ok ? r.json() : { success: false }; })
        .then(function (data) {
          if (data && data.success) {
            form.reset();
            avisar('Obrigado! Recebemos o seu pedido de contacto e entraremos em contacto muito em breve.', true);
          } else {
            avisar('Não foi possível enviar o pedido. Por favor, tente novamente.', false);
          }
        })
        .catch(function () {
          avisar('Não foi possível enviar o pedido. Por favor, tente novamente.', false);
        })
        .then(function () { if (botao) botao.disabled = false; });
    });
  }
})();
