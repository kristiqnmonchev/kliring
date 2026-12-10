/* Клиринг — версия 2: взаимодействия */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Шапка и мобилно меню
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Сменяща се дума в заглавието
  var rot = document.querySelector('.rot');
  if (rot && !reduce) {
    var words = (rot.getAttribute('data-words') || '').split('|');
    var inner = rot.querySelector('span');
    var wi = 0;
    if (words.length > 1 && inner) {
      setInterval(function () {
        rot.style.width = rot.offsetWidth + 'px';
        rot.classList.add('out');
        setTimeout(function () {
          var old = rot.offsetWidth;
          wi = (wi + 1) % words.length;
          inner.textContent = words[wi];
          rot.classList.remove('out');
          rot.classList.add('pre');
          rot.style.width = 'auto';
          var w = rot.offsetWidth;
          rot.style.width = old + 'px';
          void rot.offsetWidth;
          rot.style.width = w + 'px';
          rot.classList.remove('pre');
        }, 380);
      }, 2600);
    }
  }

  // Карусел с услуги
  document.querySelectorAll('[data-carousel]').forEach(function (sec) {
    var track = sec.querySelector('.car-track');
    var btns = sec.querySelectorAll('.round-btn');
    var bar = sec.querySelector('.car-bar i');
    if (!track) return;
    function step() {
      var card = track.querySelector('.scard');
      return card ? card.offsetWidth + 18 : 300;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.width = (20 + p * 80) + '%';
      if (btns[0]) btns[0].disabled = track.scrollLeft < 4;
      if (btns[1]) btns[1].disabled = track.scrollLeft > max - 4;
    }
    if (btns[0]) btns[0].addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (btns[1]) btns[1].addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    var down = false, startX = 0, startL = 0, moved = false;
    track.addEventListener('mousedown', function (e) { down = true; moved = false; startX = e.pageX; startL = track.scrollLeft; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('drag'); }
      if (moved) track.scrollLeft = startL - dx;
    });
    window.addEventListener('mouseup', function () {
      if (!down) return;
      down = false;
      setTimeout(function () { track.classList.remove('drag'); }, 0);
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  // Избор на отрасъл
  document.querySelectorAll('[data-picker]').forEach(function (box) {
    var picks = [].slice.call(box.querySelectorAll('.pick'));
    var panels = [].slice.call(box.querySelectorAll('.pick-panel'));
    function select(i) {
      picks.forEach(function (p, k) { p.classList.toggle('on', k === i); p.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      panels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    }
    picks.forEach(function (p, i) { p.addEventListener('click', function () { select(i); }); });
  });

  // Табове с автоматично превъртане
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('.tab'));
    var panels = [].slice.call(box.querySelectorAll('.panel'));
    var cur = 0, timer = null, visible = false;
    function show(i) {
      cur = i;
      tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      panels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    }
    function start() {
      if (reduce || timer || !visible) return;
      box.classList.add('auto');
      timer = setInterval(function () { show((cur + 1) % tabs.length); }, 7000);
    }
    function stop() { box.classList.remove('auto'); clearInterval(timer); timer = null; }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { stop(); show(i); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: .3 }).observe(box);
    }
  });

  // Поява при скрол
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Контактна форма: отваря имейл клиента с попълненото запитване
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var body = [
        'Име: ' + (f.get('name') || ''),
        'Дружество: ' + (f.get('company') || ''),
        'Имейл: ' + (f.get('email') || ''),
        'Телефон: ' + (f.get('phone') || ''),
        'Услуга: ' + (f.get('service') || ''),
        'Предпочитан офис: ' + (f.get('office') || '—'),
        '',
        f.get('message') || ''
      ].join('\n');
      window.location.href = 'mailto:' + form.getAttribute('data-to') +
        '?subject=' + encodeURIComponent('Запитване от сайта – ' + (f.get('company') || f.get('name') || '')) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();
