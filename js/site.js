/* Duovance Digital: interações da página. A cena 3D fica em cena.js. */
{
  // Preencha com DDI + DDD + número (só dígitos) para o pedido ir pelo WhatsApp em vez do Direct.
  const WHATSAPP = '';

  const raiz = document.documentElement;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const celular = matchMedia('(max-width: 820px)').matches;
  const economia = !!navigator.connection?.saveData;
  const fraco = economia || (navigator.deviceMemory || 8) <= 2;

  /* ---------- conteúdo repetido ---------- */
  const SERVICOS = [
    ['Sites', 'um site', 'Um endereço da sua marca, com serviços e contatos, para o cliente encontrar você no Google.',
      `<rect class="s-l s-e" x="40" y="22" width="320" height="190" rx="12"/><path class="s-l" d="M40 54H360" opacity=".4"/><circle class="s-f" cx="60" cy="38" r="5"/><circle class="s-b" cx="78" cy="38" r="5" opacity=".4"/>
       <rect class="s-b a1" x="66" y="80" width="150" height="16" rx="4"/><rect class="s-b a1 b" x="66" y="106" width="104" height="16" rx="4"/><rect class="a1 c" x="66" y="138" width="130" height="7" rx="3" fill="#5b7cc4"/>
       <g class="a-pul"><rect class="s-f" x="66" y="162" width="92" height="30" rx="6"/></g><rect class="s-f a2 b" x="244" y="80" width="92" height="112" rx="8" opacity=".8"/>
       <g class="a-cur"><path d="M132 178l8 30 7-11 13-2z" fill="#fff" stroke="#000" stroke-width="2"/></g>`],
    ['Catálogos e cardápios digitais', 'um catálogo ou cardápio digital', 'O cliente vê produtos e preços, escolhe as opções e finaliza o pedido no WhatsApp.',
      [0, 1, 2, 3, 4, 5].map(i => `<g class="a2 ${['', 'b', 'c', 'b', 'c', 'd'][i]}"><rect class="s-l s-e" x="${62 + i % 3 * 96}" y="${20 + (i / 3 | 0) * 102}" width="84" height="90" rx="9"/><rect x="${70 + i % 3 * 96}" y="${28 + (i / 3 | 0) * 102}" width="68" height="44" rx="5" fill="${i == 1 || i == 3 ? '#0050fb' : '#1b3478'}"/><rect class="s-b" x="${70 + i % 3 * 96}" y="${80 + (i / 3 | 0) * 102}" width="${[44, 30, 52, 36, 48, 28][i]}" height="7" rx="3"/></g>`).join('') +
      `<g class="a-pul"><circle cx="246" cy="28" r="17" fill="#fff"/><path d="M238 28l6 6 10-11" fill="none" stroke="#0050fb" stroke-width="4"/></g>`],
    ['Automações', 'automação de atendimento', 'Responde preços e horários por você e chama a sua equipe quando precisa de uma pessoa.',
      `<g class="a2"><path class="s-l s-e" d="M52 26H210a12 12 0 0 1 12 12V72a12 12 0 0 1-12 12H72L52 98Z"/><rect class="s-b" x="72" y="44" width="110" height="8" rx="4"/><rect x="72" y="60" width="70" height="8" rx="4" fill="#5b7cc4"/></g>
       <g class="a2 c"><path class="s-f" d="M348 108H176a12 12 0 0 0-12 12v52a12 12 0 0 0 12 12H328l20 14Z"/><g fill="#fff"><circle class="a-pt" cx="226" cy="147" r="8"/><circle class="a-pt b" cx="256" cy="147" r="8"/><circle class="a-pt c" cx="286" cy="147" r="8"/></g></g>
       <g class="a-pul"><circle class="s-l s-e" cx="100" cy="150" r="32"/><path class="s-l" d="M100 130v20l13 9"/></g>`],
    ['Artes profissionais', 'artes profissionais', 'Um padrão bonito em cada publicação, para a sua marca ser reconhecida e lembrada.',
      `<path class="s-l" d="M60 176L118 34M340 40L282 188" stroke-width="1.500" opacity=".55"/><path class="s-l s-a a-tr" d="M60 176C118 34 282 188 340 40" stroke-width="6"/>
       <g class="s-f"><rect x="50" y="166" width="20" height="20" rx="3"/><rect x="330" y="30" width="20" height="20" rx="3"/></g><circle class="s-b" cx="118" cy="34" r="8"/><circle class="s-b" cx="282" cy="188" r="8"/>
       <g class="a-pul"><path d="M194 92l26 34-7 26h-38l-7-26z" transform="rotate(180 194 122)" fill="#fff"/><circle cx="194" cy="118" r="5" fill="#0050fb"/></g>`],
    ['Conteúdo para redes sociais', 'conteúdo para redes sociais', 'Vídeos curtos e publicações que mostram produtos, explicam serviços e apresentam você a gente nova.',
      `<g clip-path="url(#jan)"><g class="a-fil">${[0, 1, 2].map(i => `<rect x="${156 + i * 96}" y="22" width="88" height="176" rx="10" fill="${['#0050fb', '#fff', '#1b3478'][i]}"/><path d="M${190 + i * 96} 92v36l30-18z" fill="${['#fff', '#0050fb', '#fff'][i]}"/>`).join('')}</g></g><clipPath id="jan"><rect x="150" y="14" width="100" height="192" rx="16"/></clipPath>
       <rect class="s-l" x="150" y="14" width="100" height="192" rx="16"/><g class="a2 b"><path class="s-f" d="M300 74c0-22 34-22 34 2 0-24 34-24 34-2 0 24-34 42-34 42s-34-18-34-42z" transform="translate(-16 0)"/></g>
       <g class="a2 c"><path class="s-l" d="M44 116h62a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H72l-18 14v-14h-10a10 10 0 0 1-10-10v-26a10 10 0 0 1 10-10z"/></g>`],
    ['Fotos para restaurantes', 'fotos para restaurante', 'O cliente vê o capricho do seu prato e sente vontade de pedir.',
      `<circle class="s-l s-e" cx="200" cy="110" r="92"/><circle cx="200" cy="110" r="78" fill="#0050fb"/><clipPath id="lente"><circle cx="200" cy="110" r="78"/></clipPath><g clip-path="url(#lente)">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a} 200 110)"><path class="a-ab" style="transform-origin:278px 110px" d="M278 110 A78 78 0 0 0 239 42.500 L206 76 Z" fill="#0a1430" stroke="#5b93ff" stroke-width="2"/></g>`).join('')}</g><circle class="s-l" cx="200" cy="110" r="78"/><g class="a-fl"><path d="M312 8l8 30 30 8-30 8-8 30-8-30-30-8 30-8z" fill="#fff"/></g>`]
  ];
  const LARGOS = [0, 3, 4];
  $('#cards').innerHTML = SERVICOS.map(([t, , d, svg], i) => `<article class="card${LARGOS.includes(i) ? ' lg' : ''}" style="--i:${i}"><svg class="cena-s" viewBox="0 0 400 220" aria-hidden="true">${svg}</svg><h3>${t}</h3><p>${d}</p><button class="pega" type="button" data-s="${i}" aria-pressed="false">Quero no orçamento</button></article>`).join('');
  $('#chips').innerHTML = SERVICOS.map(([t], i) => `<label class="chip"><input type="checkbox" id="s${i}" value="${i}"><span>${t}</span></label>`).join('');

  const IG = 'https://www.instagram.com/duovance.ag/';
  const POSTS = [
    [['r', 1, 'Vídeo: quantas vendas você perdeu hoje?'], ['p', 1, 'Projeto conceito North District, catálogo de roupas'], ['r', 3, 'Vídeo: cardápio digital no lugar do PDF'], ['p', 4, 'Projeto conceito Forja Burger, cardápio digital'], ['p', 5, 'Simulação de atendimento automático']],
    [['p', 3, 'Projeto conceito Vanta Garage, site de estética automotiva'], ['r', 2, 'Vídeo: e se o Instagram sumisse amanhã?'], ['p', 2, 'Projeto conceito Café Âmbar, arte para redes sociais'], ['r', 4, 'Vídeo: teste agora, chame a sua loja'], ['p', 1, 'Projeto conceito North District, catálogo de roupas']]
  ];
  const post = ([t, n, alt], copia) => {
    const img = `midia/${t === 'r' ? 'reel' : 'post'}-${n}.webp`;
    const meio = t === 'r' && !copia && !fraco
      ? `<video muted loop playsinline preload="none" poster="${img}" data-src="midia/reel-${n}.mp4" aria-hidden="true"></video>`
      : `<img src="${img}" alt="" loading="lazy" decoding="async" width="360" height="640">`;
    return `<a class="post" href="${IG}" target="_blank" rel="noopener" ${copia ? 'tabindex="-1" aria-hidden="true"' : `aria-label="${alt}. Ver no Instagram"`}>${meio}</a>`;
  };
  $('#mural').innerHTML = POSTS.map(f => `<div class="fila">${f.map(p => post(p)).join('')}${f.map(p => post(p, 1)).join('')}</div>`).join('');
  $('#ano').textContent = new Date().getFullYear();

  /* ---------- orçamento ---------- */
  const enviar = $('#enviar'), nota = $('#nota'), negocio = $('#negocio');
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);
  let mensagem = '';
  function atualiza() {
    const s = $$('#chips input:checked').map(c => SERVICOS[c.value][1]);
    const n = negocio.value.trim();
    mensagem = `Olá, Duovance! Quero um orçamento${s.length ? ' para ' + lista(s) : ''}.${n ? ` Meu negócio: ${n}.` : ''}`;
    $('#msg').textContent = mensagem;
    if (WHATSAPP) enviar.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    $$('.pega').forEach(b => {
      const on = $('#s' + b.dataset.s).checked;
      if (b.getAttribute('aria-pressed') === String(on)) return;
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'No orçamento' : 'Quero no orçamento';
      b.closest('.card').classList.toggle('sel', on);
    });
  }
  if (WHATSAPP) { $('#enviar-t').textContent = 'Enviar pelo WhatsApp'; nota.textContent = 'O WhatsApp abre com a mensagem pronta.'; }
  $('#pedido').addEventListener('input', atualiza);
  $('#pedido').addEventListener('submit', e => { e.preventDefault(); enviar.click(); });
  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('.pega'); if (!b) return;
    const c = $('#s' + b.dataset.s); c.checked = !c.checked; atualiza();
  });
  enviar.addEventListener('click', () => {
    if (WHATSAPP) return;
    const falhou = () => { nota.textContent = 'Não deu para copiar. Selecione a mensagem acima e cole no Direct.'; };
    try { navigator.clipboard.writeText(mensagem).then(() => { nota.textContent = 'Mensagem copiada. Cole no Direct e envie.'; }, falhou); } catch { falhou(); }
  });
  atualiza();

  /* ---------- menu ---------- */
  const menu = $('#menu'), mbt = $('#menu-bt');
  const abreMenu = v => { menu.classList.toggle('aberto', v); mbt.setAttribute('aria-expanded', v); raiz.style.overflowY = v ? 'hidden' : ''; };
  mbt.addEventListener('click', () => abreMenu(!menu.classList.contains('aberto')));
  menu.addEventListener('click', e => e.target.closest('a') && abreMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abreMenu(false); mbt.focus(); } });
  let antes = 0;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - antes) < 8) return;
    $('#topo').classList.toggle('sobe', y > antes && y > innerHeight && !menu.classList.contains('aberto')); antes = y;
  }, { passive: true });

  /* ---------- comparação ---------- */
  const comp = $('#comp'), corte = $('#corte'); let tocou = calmo;
  const poe = v => { comp.style.setProperty('--c', v); corte.value = v; };
  corte.addEventListener('input', () => { tocou = true; comp.style.setProperty('--c', corte.value); });
  corte.addEventListener('pointerdown', () => { tocou = true; });
  if (calmo) poe(50);

  /* ---------- vídeos e ícones só rodam quando aparecem ---------- */
  const vista = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    if (v.tagName !== 'VIDEO') return v.classList.toggle('on', on);
    if (!on || calmo || economia) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  }), { rootMargin: '80px' });
  $$('video,.card').forEach(v => vista.observe(v));
  /* no modo de pouca energia o iPhone só libera vídeo depois de um toque */
  addEventListener('touchend', () => $$('video').forEach(v => { const q = v.getBoundingClientRect(); if (v.src && v.paused && q.bottom > 0 && q.top < innerHeight && !calmo) v.play().catch(() => {}); }), { passive: true });

  /* ---------- luz, inclinação e botões ---------- */
  const ponto = window.DV = { x: 0, y: 0, hero: 0, fim: 0, giro: 0 };
  const luz = $('#luz'); let lx = innerWidth * .5, ly = innerHeight * .4, ax = lx, ay = ly, ultimo = -9e9;
  const mira = e => { ax = e.clientX; ay = e.clientY; ultimo = performance.now(); };
  addEventListener('pointermove', mira, { passive: true });
  addEventListener('pointerdown', mira, { passive: true });
  addEventListener('touchmove', e => mira(e.touches[0]), { passive: true });
  function brilho(t) {
    if (!mouse && t - ultimo > 1400) { ax = innerWidth * (.5 + .38 * Math.sin(t / 2600)); ay = innerHeight * (.42 + .26 * Math.cos(t / 3400)); }
    lx += (ax - lx) * .07; ly += (ay - ly) * .07;
    luz.style.transform = `translate3d(${lx}px,${ly}px,0)`;
    ponto.x = lx / innerWidth * 2 - 1; ponto.y = 1 - ly / innerHeight * 2;
    requestAnimationFrame(brilho);
  }
  if (!calmo) requestAnimationFrame(brilho);

  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('.bt'); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px');
    if (mouse && !calmo) b.firstElementChild.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px,${(e.clientY - r.top - r.height / 2) * .22}px)`;
  }, { passive: true });
  $$('.bt').forEach(b => b.addEventListener('pointerleave', () => { b.firstElementChild.style.transform = ''; }));
  if (!calmo) $$('.card').forEach(c => {
    const solta = () => ['--rx', '--ry', '--px', '--py'].forEach(p => c.style.removeProperty(p));
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, s = c.style;
      s.setProperty('--mx', x * 100 + '%'); s.setProperty('--my', y * 100 + '%');
      if (!mouse) return;
      s.setProperty('--ry', (x - .5) * 13 + 'deg'); s.setProperty('--rx', (.5 - y) * 11 + 'deg');
      s.setProperty('--px', x * 2 - 1); s.setProperty('--py', y * 2 - 1);
    }, { passive: true });
    c.addEventListener('pointerleave', solta);
  });

  /* ---------- abertura ---------- */
  const inicio = () => { raiz.classList.add('pronto', 'pousou'); ponto.pousou = 1; $('.hero .tit').classList.add('viu'); };
  if (!window.gsap || calmo) { inicio(); $$('.tit,.rv').forEach(e => e.classList.add('viu')); }
  else {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (!mouse) ScrollTrigger.defaults({});

    let vista1 = false; try { vista1 = sessionStorage.dv === '1'; sessionStorage.dv = '1'; } catch {}
    const abre = $('#abre'); abre.style.animation = 'none';
    if (vista1 || scrollY > 200) { abre.remove(); inicio(); entraHero(); }
    else {
      const t = gsap.timeline({ onComplete: () => { abre.remove(); raiz.classList.add('pronto'); } });
      t.set('.abre-dv path', { opacity: 1 })
        .fromTo('.p-d1', { x: -900, opacity: 0 }, { x: 0, opacity: 1, duration: .95, ease: 'expo.out' }, .1)
        .fromTo('.p-d2', { x: -340, y: 790, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .95, ease: 'expo.out' }, .2)
        .fromTo('.p-v', { x: 520, y: -900, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .8, ease: 'expo.in' }, .1)
        .fromTo('.abre-corte', { scaleY: 0 }, { scaleY: 1, duration: .22, ease: 'power4.in' }, .74)
        .to('.abre-corte', { opacity: 0, scaleX: 40, duration: .5, ease: 'power2.out' }, .95)
        .fromTo('.abre-dv', { scale: 1.07 }, { scale: 1, duration: .7, ease: 'expo.out' }, .9)
        .to('.abre-nome svg', { y: 0, duration: .75, ease: 'expo.out' }, 1.05)
        .to('.abre-nome', { opacity: 0, duration: .35 }, 2)
        .add(() => { const a = $('.ancora-hero').getBoundingClientRect(), b = $('.abre-dv').getBoundingClientRect();
          gsap.to('.abre-dv', { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width, duration: .85, ease: 'power3.inOut' }); }, 2)
        .to(abre, { backgroundColor: 'rgba(0,0,0,0)', duration: .8, ease: 'power2.inOut' }, 2.1)
        .add(() => { $('.hero .tit').classList.add('viu'); entraHero(); }, 2.35)
        .add(() => { ponto.pousou = 1; raiz.classList.add('pousou'); }, 2.92).to('.abre-dv', { opacity: 0, duration: .18 }, 2.96);
      const pula = () => t.time() < 2 && t.time(2);
      abre.addEventListener('pointerdown', pula); addEventListener('wheel', pula, { once: true, passive: true }); addEventListener('keydown', pula, { once: true });
    }
    function entraHero() {
      gsap.from('.hero-txt p,.hero-txt .acoes', { y: 34, opacity: 0, duration: 1, ease: 'expo.out', stagger: .12, delay: .55 });
    }

    /* títulos e textos */
    $$('.tit,.rv').forEach(e => e.closest('.hero') || ScrollTrigger.create({ trigger: e, start: 'top 86%', once: true, onEnter: () => e.classList.add('viu') }));

    /* a câmera passa pela logo e a frase chega do fundo */
    const h = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .6 }, defaults: { ease: 'none' } });
    h.to(ponto, { hero: 1, duration: 1 }, 0)
      .to('.hero-txt', { yPercent: -24, autoAlpha: 0, duration: .2, ease: 'power1.in' }, .02);
    $$('.frase span').forEach((s, i) => h.fromTo(s, { opacity: 0, scale: .25, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: .2, ease: 'power3.out' }, .2 + i * .13));

    /* o notebook abre, o celular chega */
    $$('[data-proj]').forEach(p => {
      const inv = p.classList.contains('proj-inv') ? -1 : 1, q = s => $(s, p);
      const t = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 95%', end: 'bottom bottom', scrub: .6 }, defaults: { ease: 'none' } });
      t.fromTo(q('.disp'), { rotationX: -34, rotationY: 34 * inv, z: -420 }, { rotationX: -14, rotationY: 9 * inv, z: 0, duration: .55, ease: 'power2.out' }, 0)
        .fromTo(q('.tampa'), { rotationX: -89 }, { rotationX: 8, duration: .36, ease: 'power2.inOut' }, .06)
        .fromTo(q('.fone'), { yPercent: 130, rotation: 22 * inv, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: .3, ease: 'power3.out' }, .36)
        .fromTo(q('.proj-txt'), { opacity: 0, x: celular ? 0 : -50 * inv, y: celular ? 30 : 0 }, { opacity: 1, x: 0, y: 0, duration: .16, ease: 'power2.out' }, .08)
        .to(q('.disp'), { rotationY: -9 * inv, rotationX: -10, duration: .45 }, .55);
    });

    /* comparação anda sozinha até a pessoa tocar */
    const v = { c: 8 };
    gsap.to(v, { c: 72, ease: 'none', onUpdate: () => tocou || poe(v.c), scrollTrigger: { trigger: comp, start: 'top 60%', end: 'bottom 85%', scrub: .5 } });
    gsap.fromTo('.compara .fone', { rotationY: 26, rotationX: 10, transformPerspective: 1100 }, { rotationY: -8, rotationX: 0, ease: 'none', scrollTrigger: { trigger: '.compara', start: 'top bottom', end: 'bottom top', scrub: .6 } });

    /* cartões */
    gsap.utils.toArray('.card').forEach((c, i) => gsap.from(c, { opacity: 0, y: celular ? 60 : 110, z: -220, rotationX: celular ? -18 : 0, transformPerspective: 1000, duration: 1.1, ease: 'expo.out', delay: i % 2 * .1, clearProps: 'all', scrollTrigger: { trigger: c, start: 'top 92%', once: true } }));

    /* faixa azul e mural */
    gsap.fromTo('.insta', { '--ca': '0vw' }, { '--ca': '12vw', ease: 'none', scrollTrigger: { trigger: '.insta', start: 'top bottom', end: 'top 20%', scrub: .5 } });
    const filas = $$('.fila').map((el, i) => ({ el, x: 0, s: i ? 1 : -1, m: 0 }));
    const mede = () => filas.forEach(f => { f.m = f.el.scrollWidth / 2 + parseFloat(getComputedStyle(f.el).gap) / 2; if (f.s > 0 && !f.x) f.x = -f.m * .4; });
    mede(); addEventListener('resize', mede);
    let naTela = false, empurra = 0, segura = false;
    ScrollTrigger.create({ trigger: '.insta', start: 'top bottom', end: 'bottom top', onToggle: s => { naTela = s.isActive; }, onUpdate: s => { empurra = gsap.utils.clamp(-9, 9, s.getVelocity() / 260); } });
    $('#mural').addEventListener('pointerenter', () => { segura = mouse; }); $('#mural').addEventListener('pointerleave', () => { segura = false; });
    let vel = 1;
    gsap.ticker.add((_, dt) => {
      if (!naTela) return;
      empurra *= .94; vel += ((segura ? .15 : 1) - vel) * .06;
      const q = dt / 16.7;
      filas.forEach(f => {
        f.x += f.s * (.65 * vel + Math.abs(empurra)) * q;
        if (f.x <= -f.m) f.x += f.m; if (f.x > 0) f.x -= f.m;
        f.el.style.transform = `translate3d(${f.x}px,0,0) rotateX(${(f.s * 5).toFixed(1)}deg) skewX(${(-empurra * f.s * .7).toFixed(2)}deg)`;
      });
    });

    /* D e V se juntam de novo no fim */
    gsap.fromTo(ponto, { fim: 0 }, { fim: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.fim', start: 'top 80%', end: 'top 5%', scrub: .6 } });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------- cena 3D, depois do primeiro desenho ---------- */
  if (!calmo) requestAnimationFrame(() => setTimeout(() => import('./cena.js').then(m => m.inicia({ celular, fraco })).catch(() => {}), 60));
}
