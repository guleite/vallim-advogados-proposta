/* Vallim Advogados — interações */
(() => {
  'use strict';

  const WHATSAPP = '5561981395000'; // (61) 98139-5000
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  root.classList.add('js');

  /* ------------------------------------------------------------
     Azulejos — motivos derivados do monograma VA
     (diagonal grossa e fina do V/A, disco do logo, meio-círculo)
     ------------------------------------------------------------ */
  const C = { p: '#0F2E3D', n: '#0A1F2A', t: '#998675', a: '#CDBFAE', c: '#F2F1EE' };

  const MOTIFS = [
    // triângulo: metade da peça (a diagonal do V)
    (b, f) => `<rect width="100" height="100" fill="${b}"/><polygon points="0,0 0,100 100,100" fill="${f}"/>`,
    // quarto de círculo: o disco do logo
    (b, f) => `<rect width="100" height="100" fill="${b}"/><path d="M0,0H100A100,100 0 0 1 0,100Z" fill="${f}"/>`,
    // faixa diagonal grossa: a haste do V
    (b, f) => `<rect width="100" height="100" fill="${b}"/><polygon points="0,0 34,0 100,66 100,100 66,100 0,34" fill="${f}"/>`,
    // meio-círculo: a cúpula do Congresso
    (b, f) => `<rect width="100" height="100" fill="${b}"/><path d="M0,100A50,50 0 0 1 100,100Z" fill="${f}"/>`,
    // faixa fina: a haste fina do A + canto
    (b, f, x) => `<rect width="100" height="100" fill="${b}"/><polygon points="86,0 100,0 100,14 14,100 0,100 0,86" fill="${f}"/><polygon points="100,62 100,100 62,100" fill="${x}"/>`,
    // anéis concêntricos a partir do canto
    (b, f, x) => `<rect width="100" height="100" fill="${b}"/><path d="M0,0H100A100,100 0 0 1 0,100Z" fill="${f}"/><path d="M0,0H56A56,56 0 0 1 0,56Z" fill="${x}"/>`,
  ];
  const WEIGHTS = [3, 3, 2, 2, 2, 1];
  const PALETTES = [
    [C.c, C.p, C.t], [C.p, C.t, C.c], [C.c, C.t, C.p], [C.t, C.p, C.c],
    [C.p, C.c, C.t], [C.a, C.p, C.c], [C.p, C.a, C.n], [C.c, C.p, C.a],
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pickWeighted = () => {
    const total = WEIGHTS.reduce((s, w) => s + w, 0);
    let r = Math.random() * total;
    for (let i = 0; i < WEIGHTS.length; i++) { if ((r -= WEIGHTS[i]) < 0) return i; }
    return 0;
  };

  function makeTile(motif, palette) {
    const el = document.createElement('div');
    el.className = 'tile';
    const m = motif ?? pickWeighted();
    const [b, f, x] = palette ?? pick(PALETTES);
    el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${MOTIFS[m](b, f, x)}</svg>`;
    el._rot = 90 * Math.floor(Math.random() * 4);
    el.style.setProperty('--r', el._rot + 'deg');
    return el;
  }

  function turn(tile, dir = 1) {
    if (!tile || tile._busy) return;
    tile._busy = true;
    tile._rot += 90 * dir;
    tile.style.setProperty('--r', tile._rot + 'deg');
    setTimeout(() => { tile._busy = false; }, 650);
  }

  /* ---------- Painel do herói ---------- */
  const wallBox = $('[data-wall]');
  const wall = $('[data-wall-grid]');
  let wallSig = '';

  function buildWall(animate) {
    if (!wall) return;
    const w = wallBox.clientWidth, h = wallBox.clientHeight;
    const cols = w < 520 ? 6 : w < 800 ? 6 : 7;
    const size = w / cols;
    const rows = Math.max(5, Math.ceil(h / size) + 1);
    const sig = cols + 'x' + rows;
    if (sig === wallSig) return;
    wallSig = sig;

    wall.style.setProperty('--cols', cols);
    wall.style.setProperty('--tile', size + 'px');
    wall.innerHTML = '';

    // posição do monograma (2×2), ligeiramente acima do centro
    const mc = Math.floor(cols / 2);           // coluna inicial (1-indexada)
    const mr = Math.max(2, Math.floor(Math.min(rows, Math.ceil(h / size)) / 2) - 0);
    const covered = (c, r) => c >= mc && c <= mc + 1 && r >= mr && r <= mr + 1;

    const frag = document.createDocumentFragment();
    const cx = mc + .5, cy = mr + .5;
    let placedMark = false;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        if (covered(c, r)) {
          if (!placedMark) {
            const mark = document.createElement('div');
            mark.className = 'tile tile--mark';
            mark.style.setProperty('--mc', mc);
            mark.style.setProperty('--mr', mr);
            mark.innerHTML = '<svg class="monogram" viewBox="0 0 120 120"><use href="#va-mark"/></svg>';
            frag.appendChild(mark);
            placedMark = true;
          }
          continue;
        }
        const t = makeTile();
        t.style.gridColumn = c; t.style.gridRow = r;
        const dist = Math.hypot(c - cx, r - cy);
        t.style.setProperty('--d', Math.round(dist * 110 + Math.random() * 140) + 'ms');
        frag.appendChild(t);
      }
    }
    wall.appendChild(frag);

    if (animate && !reduced) {
      wall.classList.add('is-pre');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        wall.classList.add('is-building');
        wall.classList.remove('is-pre');
        setTimeout(() => wall.classList.remove('is-building'), 2600);
      }));
    }
  }

  if (wall) {
    buildWall(true);
    let rz;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => buildWall(false), 200); });

    // o cursor gira as peças
    wall.addEventListener('pointerover', (e) => {
      const t = e.target.closest('.tile:not(.tile--mark)');
      if (t) turn(t, e.movementX < 0 ? -1 : 1);
    });
    // no toque, um toque gira a peça
    wall.addEventListener('click', (e) => turn(e.target.closest('.tile:not(.tile--mark)')));

    // parede viva: de tempos em tempos uma peça gira sozinha
    if (!reduced) {
      let wallVisible = true;
      new IntersectionObserver(([en]) => { wallVisible = en.isIntersecting; }).observe(wallBox);
      setInterval(() => {
        if (!wallVisible || document.hidden) return;
        const tiles = $$('.tile:not(.tile--mark)', wall);
        turn(pick(tiles), Math.random() > .5 ? 1 : -1);
      }, 1600);
    }
  }

  /* ---------- Coluna de azulejos ao lado do retrato ---------- */
  const mini = $('[data-mini-wall]');
  if (mini) {
    for (let i = 0; i < 6; i++) mini.appendChild(makeTile(null, pick(PALETTES)));
    mini.addEventListener('pointerover', (e) => turn(e.target.closest('.tile')));
  }

  /* ---------- Faixa de azulejos do fechamento ---------- */
  const ribbon = $('[data-ribbon]');
  function buildRibbon() {
    if (!ribbon) return;
    const cols = window.innerWidth < 600 ? 8 : window.innerWidth < 1000 ? 12 : 16;
    if (ribbon._cols === cols) return;
    ribbon._cols = cols;
    ribbon.style.setProperty('--cols', cols);
    ribbon.innerHTML = '';
    for (let i = 0; i < cols; i++) ribbon.appendChild(makeTile());
  }
  buildRibbon();
  window.addEventListener('resize', buildRibbon);
  ribbon?.addEventListener('pointerover', (e) => turn(e.target.closest('.tile')));

  /* ------------------------------------------------------------
     Intro orquestrada
     ------------------------------------------------------------ */
  const ready = () => requestAnimationFrame(() => root.classList.add('is-loaded'));
  if (document.fonts?.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(ready);
  } else { ready(); }

  /* ------------------------------------------------------------
     Header + botão flutuante
     ------------------------------------------------------------ */
  const header = $('[data-header]');
  const fab = $('[data-fab]');
  const hero = $('.hero');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    fab.classList.toggle('is-visible', y > (hero?.offsetHeight ?? 600) * .6);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // menu mobile
  const toggle = $('[data-menu-toggle]');
  const nav = $('#menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a, button', nav).forEach(el => el.addEventListener('click', () => setMenu(false)));

  /* ------------------------------------------------------------
     Parallax suave na faixa de Brasília
     ------------------------------------------------------------ */
  // A foto tem 160% da altura da faixa (sobra 30% em cima e embaixo).
  // Ao entrar na tela ela está deslocada para baixo (aparece o céu);
  // ao sair, para cima (aparece o espelho d'água). Interpolação suave.
  const par = $$('[data-parallax]').map(el => ({ el, cur: null }));
  if (par.length && !reduced) {
    const RANGE = .28; // fração da altura da faixa (menor que a sobra de 30%)
    let running = false;
    const target = (item) => {
      const box = item.el.parentElement.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.min(1, Math.max(0, (vh - box.top) / (vh + box.height))); // 0 entrando → 1 saindo
      return (0.5 - t) * 2 * RANGE * box.height;
    };
    const loop = () => {
      let moving = false;
      par.forEach(item => {
        const goal = target(item);
        item.cur = item.cur === null ? goal : item.cur + (goal - item.cur) * .12;
        if (Math.abs(goal - item.cur) > .3) moving = true; else item.cur = goal;
        item.el.style.transform = `translate3d(0, ${item.cur.toFixed(1)}px, 0)`;
      });
      running = moving;
      if (moving) requestAnimationFrame(loop);
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    kick();
  }

  /* ------------------------------------------------------------
     Áreas de atuação — acordeão + imagem que acompanha
     ------------------------------------------------------------ */
  const areas = $$('.area');
  const visual = $('[data-area-visual]');
  const vImgs = visual ? $$('img', visual) : [];
  const vCap = $('[data-area-caption]');
  let vIndex = 0;
  let currentSrc = vImgs[0]?.getAttribute('src');

  // pré-carrega as imagens das áreas
  areas.forEach(a => { const i = new Image(); i.src = a.dataset.img; });

  // imagem e legenda de quando nenhuma área está aberta
  const defaultVisual = { src: currentSrc, caption: vCap?.textContent ?? '' };

  function showVisual(src, caption) {
    if (!visual) return;
    vCap.textContent = caption;
    if (src === currentSrc) return;
    currentSrc = src;
    const next = vImgs[(vIndex + 1) % 2];
    const cur = vImgs[vIndex];
    next.src = src;
    cur.classList.remove('is-current');
    // força reflow para a cortina reiniciar
    void next.offsetWidth;
    next.classList.add('is-current');
    vIndex = (vIndex + 1) % 2;
  }

  // tudo começa fechado; o clique abre a área e troca a foto,
  // um segundo clique na mesma área fecha e volta à foto inicial
  areas.forEach(area => {
    const head = $('.area__head', area);
    head.addEventListener('click', () => {
      const willOpen = !area.classList.contains('is-open');
      areas.forEach(a => {
        const open = willOpen && a === area;
        a.classList.toggle('is-open', open);
        $('.area__head', a).setAttribute('aria-expanded', String(open));
      });
      if (willOpen) showVisual(area.dataset.img, $('.area__name', area).textContent);
      else showVisual(defaultVisual.src, defaultVisual.caption);
    });
  });

  /* ------------------------------------------------------------
     Empresa Blindada — as quatro peças se alinham e formam o disco
     ------------------------------------------------------------ */
  const shield = $('[data-shield]');
  if (shield) {
    const quads = $$('.quad', shield);
    const target = [0, 90, 270, 180]; // TL, TR, BL, BR (ordem do grid)
    const scramble = [180, -90, 90, 270];
    quads.forEach((q, i) => q.style.setProperty('--qr', (target[i] + (reduced ? 0 : scramble[i])) + 'deg'));

    const assemble = () => {
      quads.forEach((q, i) => setTimeout(() => q.style.setProperty('--qr', target[i] + 'deg'), reduced ? 0 : i * 160));
      shield.classList.add('is-assembled');
    };
    new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { assemble(); obs.disconnect(); } });
    }, { threshold: .35 }).observe($('.shield__mark', shield));

    // pilar em foco acende a peça correspondente
    $$('[data-pillar]', shield).forEach(li => {
      const q = quads[+li.dataset.pillar];
      li.addEventListener('pointerenter', () => q.classList.add('is-hot'));
      li.addEventListener('pointerleave', () => q.classList.remove('is-hot'));
    });
  }

  /* ------------------------------------------------------------
     Método — trilho que se completa
     ------------------------------------------------------------ */
  const method = $('[data-method]');
  if (method) {
    new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { method.classList.add('is-in'); obs.disconnect(); } });
    }, { threshold: .3 }).observe(method);
  }

  /* ------------------------------------------------------------
     Formulário de qualificação → WhatsApp
     ------------------------------------------------------------ */
  const dialog = $('[data-lead]');
  const form = $('[data-lead-form]');
  const steps = $$('.lead__step', form);
  const progress = $$('.lead__progress span', form);
  const label = $('[data-step-label]', form);
  const btnNext = $('[data-lead-next]', form);
  const btnBack = $('[data-lead-back]', form);
  const navBar = $('[data-lead-nav]', form);
  const waLink = $('[data-wa-link]', form);
  const TOTAL = 4;
  let step = 1;
  let lastTrigger = null;
  let presetArea = false;

  function showStep(n) {
    step = n;
    steps.forEach(s => s.classList.toggle('is-active', s.dataset.step === String(n)));
    progress.forEach((p, i) => p.classList.toggle('is-done', n === 'done' || i < n));
    if (n === 'done') {
      label.textContent = 'Pronto';
      navBar.hidden = true;
      $('[data-step="done"]', form).focus();
      return;
    }
    navBar.hidden = false;
    label.textContent = `Etapa ${n} de ${TOTAL}`;
    btnBack.disabled = n === 1;
    btnNext.textContent = n === TOTAL ? 'Abrir conversa no WhatsApp' : 'Continuar';
    btnNext.hidden = n < TOTAL && !value(stepField(n)); // nas etapas de escolha, avança ao clicar
    const first = $('input:checked', steps[n - 1]) || $('input, textarea', steps[n - 1]);
    if (n === TOTAL) setTimeout(() => first?.focus(), 60);
  }

  const stepField = (n) => ({ 1: 'perfil', 2: 'area', 3: 'urgencia' })[n];
  const value = (name) => {
    if (!name) return '';
    const el = form.elements[name];
    return (el?.value ?? '').trim();
  };

  function validateFinal() {
    let ok = true;
    ['nome', 'cidade'].forEach(name => {
      const field = form.elements[name].closest('.field');
      const bad = value(name).length < 2;
      field.classList.toggle('has-error', bad);
      form.elements[name].setAttribute('aria-invalid', String(bad));
      if (bad && ok) { form.elements[name].focus(); ok = false; }
    });
    return ok;
  }

  function buildMessage() {
    const lines = [
      'Olá, Vallim Advogados! Vim pelo site e gostaria de atendimento.',
      '',
      `*Nome:* ${value('nome')}`,
      `*Cidade:* ${value('cidade')}`,
      `*Perfil:* ${value('perfil')}`,
      `*Assunto:* ${value('area')}`,
      `*Urgência:* ${value('urgencia')}`,
    ];
    const resumo = value('resumo');
    if (resumo) lines.push(`*Resumo:* ${resumo}`);
    return lines.join('\n');
  }

  function submit() {
    if (!validateFinal()) return;
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(buildMessage())}`;
    waLink.href = url;

    // gancho para Google Tag Manager / Meta Pixel
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'lead_whatsapp',
      lead_perfil: value('perfil'),
      lead_area: value('area'),
      lead_urgencia: value('urgencia'),
    });

    window.open(url, '_blank', 'noopener');
    showStep('done');
  }

  // escolher uma opção avança sozinho
  form.addEventListener('change', (e) => {
    if (e.target.type !== 'radio') return;
    const n = +e.target.closest('[data-step]').dataset.step;
    btnNext.hidden = false;
    // se o assunto já veio marcado pelo botão clicado, pula a etapa 2
    const next = (n === 1 && presetArea) ? 3 : n + 1;
    setTimeout(() => { if (step === n && n < TOTAL) showStep(next); }, reduced ? 0 : 280);
  });

  btnNext.addEventListener('click', () => {
    if (step === TOTAL) return submit();
    if (!value(stepField(step))) return;
    showStep(step + 1);
  });
  btnBack.addEventListener('click', () => { if (step > 1) showStep(step - 1); });
  form.addEventListener('submit', (e) => { e.preventDefault(); if (step === TOTAL) submit(); });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && step === TOTAL && e.target.tagName === 'INPUT') { e.preventDefault(); submit(); }
  });
  ['nome', 'cidade'].forEach(name => form.elements[name].addEventListener('input', (e) => {
    if (e.target.value.trim().length >= 2) e.target.closest('.field').classList.remove('has-error');
  }));

  function setRadio(name, val) {
    if (!val) return false;
    const input = $$(`input[name="${name}"]`, form).find(i => i.value === val);
    if (input) { input.checked = true; return true; }
    return false;
  }

  function openLead(trigger) {
    lastTrigger = trigger;
    form.reset();
    $$('.field', form).forEach(f => f.classList.remove('has-error'));
    // pré-seleção vinda do botão (ex.: "Conversar sobre o meu imóvel")
    const hasProfile = setRadio('perfil', trigger?.dataset.profile);
    const hasArea = setRadio('area', trigger?.dataset.area);
    presetArea = hasArea;
    showStep(hasProfile && hasArea ? 3 : 1);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  }

  function closeLead() {
    dialog.close?.();
    dialog.removeAttribute('open');
  }
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    lastTrigger?.focus?.();
  });

  $$('[data-open-lead]').forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openLead(btn); }));
  $('[data-lead-close]').addEventListener('click', closeLead);

  // refazer: limpa tudo e volta para a primeira etapa
  $('[data-lead-restart]').addEventListener('click', () => {
    form.reset();
    presetArea = false;
    $$('.field', form).forEach(f => f.classList.remove('has-error'));
    showStep(1);
    $('.lead__step.is-active input', form)?.focus();
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeLead(); }); // clique fora

  /* ------------------------------------------------------------ */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
