// Demonstração: deixe vazio para simular. Para uso real, coloque o número com DDI e DDD (ex.: 5511999999999).
const WHATSAPP = '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

function perto(el, fn) { new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '900px' }).observe(el); }

function vendo(el, fn, th = .3, alvo = el) { new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(alvo); }

// menu
const topo = $('#topo'), nav = $('#menu'), abre = $('.abre');
const menu = v => { nav.classList.toggle('ab', v); topo.classList.toggle('ab', v); abre.setAttribute('aria-expanded', v); abre.textContent = v ? 'Fechar' : 'Menu'; };
abre.onclick = () => menu(!nav.classList.contains('ab'));
nav.onclick = e => e.target.matches('a') && menu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ab')) { menu(false); abre.focus(); } });

// antes e depois
const cena = $('#cena'), corte = $('#corte');
let mexeu = false;
const suj = $('.sujo', cena), sujI = $('img', suj), fio = $('.fio', cena);
const abrir = v => { suj.style.transform = fio.style.transform = `translate3d(${v}%,0,0)`; sujI.style.transform = `translate3d(${-v}%,0,0)`; };
corte.value = 0; abrir(0);
corte.addEventListener('input', () => { mexeu = true; abrir(+corte.value); });
corte.addEventListener('pointerdown', () => { mexeu = true; });
vendo(cena, () => {
  const fim = innerWidth < innerHeight ? 56 : 58;
  if (calmo) { corte.value = fim; return abrir(fim); }
  const t0 = performance.now() + 250;
  const f = t => { if (mexeu) return; const k = Math.min(1, Math.max(0, (t - t0) / 2000)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; corte.value = fim * e; abrir(fim * e); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}, .45);

// quadros: baixa e decodifica fora da linha principal, para a rolagem nao travar
const quadro = async u => { const b = await (await fetch(u)).blob(); if (self.createImageBitmap) try { return await createImageBitmap(b); } catch {} const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; };
const fila = async (l, n, fn) => { const q = [...l]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()).catch(() => {}); })); };
const fraco = (navigator.deviceMemory || 8) <= 3 || navigator.connection?.saveData;

// abertura: luzes acendem ao carregar (quadros 0 a 13) e a camera anda na rolagem (13 a 41)
{
  const c = $('#abre'), x = c.getContext('2d', { alpha: false }), pal = $('.palco'), bs = $$('[data-b]', pal), ACESO = 13, FIM = 41;
  const pe = innerWidth <= innerHeight, L = pe ? 'm' : 'd', P = pe ? 2 : 1, G = fraco ? 2 : 1, fs = {}; c.width = pe ? 540 : 1280; c.height = pe ? 960 : 720; c.style.visibility = 'hidden';
  let atual = ACESO, luz = calmo ? ACESO : 0, t0 = 0, roda = 0, na = -1, H = 1, vis = true, ops = [1, 0, 0];
  const mede = () => { H = Math.max(1, pal.offsetHeight - innerHeight); };
  const perto = v => { let m = -1, d = 99; for (const k in fs) { const e = Math.abs(k - v); if (e < d) { d = e; m = +k; } } return m; };
  const desenha = v => { const k = perto(v); if (k < 0 || k === na) return; x.drawImage(fs[k], 0, 0, c.width, c.height); if (na < 0) c.style.visibility = ''; na = k; };
  const faixa = (p, a, b, d, e) => Math.min(1, Math.max(0, Math.min((p - a) / (b - a), (e - p) / (e - d))));
  const opa = (i, v) => { v = Math.round(v * 50) / 50; if (v === ops[i]) return; ops[i] = v; bs[i].style.opacity = v; if (!i) bs[0].inert = v < .3; };
  const passo = t => {
    roda = 0; const p = calmo ? 0 : Math.min(1, Math.max(0, scrollY / H));
    if (t0 && luz < ACESO) luz = p > .02 ? ACESO : Math.min(ACESO, (t - t0) / 1700 * ACESO);
    if (luz < ACESO) { if (t0) { desenha(luz); pede(); } return; }
    const alvo = ACESO + (FIM - ACESO) * Math.min(1, p / .92); atual += (alvo - atual) * .3; if (Math.abs(alvo - atual) < .2) atual = alvo;
    desenha(Math.round(atual)); opa(0, 1 - faixa(p, .06, .2, 2, 3)); opa(1, faixa(p, .28, .38, .56, .64)); opa(2, faixa(p, .7, .8, 2, 3));
    if (atual !== alvo) pede();
  };
  const pede = () => { if (vis && !roda) roda = requestAnimationFrame(passo); };
  const pega = async i => { fs[i] = await quadro(`abre/${L}${String(i).padStart(2, '0')}.webp`); };
  (async () => {
    mede(); if (calmo) { await pega(ACESO); return pede(); }
    const a = []; for (let i = ACESO; i >= 0; i -= P) a.unshift(i);
    if (scrollY < H * .02) { await fila(a, 4, pega); t0 = performance.now(); pede(); await new Promise(r => setTimeout(r, 1900)); for (const k of a) if (k < ACESO) { fs[k]?.close?.(); delete fs[k]; } } else await pega(ACESO);
    luz = ACESO; const o = []; for (const g of [8, 4, 2, 1]) if (g >= G) for (let i = ACESO + g; i <= FIM; i += g) if (!o.includes(i)) o.push(i);
    await fila(o, 3, async i => { await pega(i); }); na = -1; pede();
  })().catch(() => {});
  new IntersectionObserver(e => { vis = e[0].isIntersecting; pede(); }).observe(pal);
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', () => { mede(); pede(); });
}

// titulos entram ao aparecer
$$('main section:not(.palco) h2').forEach(e => { e.classList.add('rv'); vendo(e, () => e.classList.add('vi'), .2, e.parentElement); });

// polir com o dedo: a pintura polida fica embaixo e o dedo apaga a camada riscada
{
  const c = $('#lousa'), x = c.getContext('2d'), n = $('#polir-n'), b = $('#polir-tudo'), pol = $('#polida'), pq = innerWidth <= 860;
  const W = c.width = pq ? 864 : 1440, H = c.height = pq ? 600 : 1000, z = W / 1440, GX = 36, GY = 25, feitas = new Uint8Array(GX * GY);
  let antes = null, feito = false, ult = null, cx = null, val = -1;
  // pincel pronto, para nao criar degrade a cada toque
  const pin = document.createElement('canvas'); pin.width = pin.height = 128; { const q = pin.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
  const cobre = () => { x.globalCompositeOperation = 'source-over'; if (antes) x.drawImage(antes, 0, 0, W, H); x.globalCompositeOperation = 'destination-out'; feitas.fill(0); };
  const passa = (px, py, r) => { x.drawImage(pin, px - r, py - r, 2 * r, 2 * r); const q = r * .6, sx = W / GX, sy = H / GY; for (let j = Math.max(0, Math.floor((py - q) / sy)); j <= Math.min(GY - 1, (py + q) / sy); j++) for (let i = Math.max(0, Math.floor((px - q) / sx)); i <= Math.min(GX - 1, (px + q) / sx); i++) feitas[j * GX + i] = 1; };
  const mede = () => { const q = c.getBoundingClientRect(), s = Math.max(q.width / W, q.height / H); cx = { l: q.left + (q.width - W * s) / 2, t: q.top + (q.height - H * s) / 2, s, r: Math.max(110 * z, 46 / s), vx: Math.max(0, (W - q.width / s) / 2), vy: Math.max(0, (H - q.height / s) / 2) }; };
  const diz = v => { if (v !== val) { val = v; n.textContent = v + '% polido'; } };
  const quanto = () => { let s = 0, k = 0; for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const X = (i + .5) * W / GX, Y = (j + .5) * H / GY; if (X < cx.vx || X > W - cx.vx || Y < cx.vy || Y > H - cx.vy) continue; k++; s += feitas[j * GX + i]; } return s / k; };
  const tudo = () => { feito = true; ult = null; const t0 = performance.now(), f = t => { if (!feito) return; const k = calmo ? 1 : Math.min(1, Math.max(0, (t - t0) / 900)); for (let i = 0; i < 8; i++) passa(k * W * 1.15, H * i / 7, 200 * z); if (k < 1) requestAnimationFrame(f); else x.clearRect(0, 0, W, H), x.globalCompositeOperation = 'source-over', x.clearRect(0, 0, W, H); }; requestAnimationFrame(f); diz(100); b.textContent = 'Voltar os riscos'; };
  b.onclick = () => { if (!antes) return; if (!feito) return tudo(); feito = false; cobre(); diz(0); b.textContent = 'Polir tudo'; };
  let pts = [], ra = 0, cont = 0;
  const pinta = () => { ra = 0; if (feito) { pts = []; return; } for (const e of pts) { if (!e) { ult = null; continue; } const p = { x: (e[0] - cx.l) / cx.s, y: (e[1] - cx.t) / cx.s }; if (ult) { const d = Math.hypot(p.x - ult.x, p.y - ult.y), q = Math.min(40, Math.ceil(d / (cx.r / 2.5))); for (let i = 1; i <= q; i++) passa(ult.x + (p.x - ult.x) * i / q, ult.y + (p.y - ult.y) * i / q, cx.r); } else passa(p.x, p.y, cx.r); ult = p; } pts = []; if (++cont % 5 === 0) { const v = quanto(); diz(Math.round(v * 100)); if (v > .85) tudo(); } };
  const move = e => { if (feito || !antes || !(e.buttons || e.pointerType === 'mouse')) return; if (!cx || !pts.length) mede(); pts.push([e.clientX, e.clientY]); ra ||= requestAnimationFrame(pinta); };
  c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(k, () => { pts.push(null); ra ||= requestAnimationFrame(pinta); });
  diz(0);
  perto(c, async () => { const s = pq ? '-p' : ''; pol.src = `img/risco-0${s}.webp`; const [k] = await Promise.all([quadro(`img/risco-1${s}.webp`), pol.decode().catch(() => {})]); antes = k; cobre(); for (const [u, v] of [[.3, .32], [.37, .36], [.44, .38], [.51, .37]]) passa(W * u, H * v, 170 * z); feitas.fill(0); });
}

if (matchMedia('(hover:hover) and (pointer:fine)').matches) $('#t-polir').textContent = 'Passe o mouse e tire os riscos';

// cores
{
  const T = { preto: 'O preto brilha mais que qualquer outra cor e também denuncia cada risco. Costuma pedir polimento em mais de uma etapa.', vermelho: 'No vermelho os riscos aparecem claros sob a luz. O sol também tira a cor com o tempo, por isso a proteção ajuda.', prata: 'O prata disfarça bem os riscos finos. O problema mais comum é a pintura ficar opaca e áspera.', branco: 'No branco o risco quase some. O que incomoda são pontos de ferrugem e manchas amareladas.' };
  const N = { preto: 'preta', vermelho: 'vermelha', prata: 'prata', branco: 'branca' }, bs = $$('.amostras button');
  const cor = k => { for (const v of [1, 0]) { const i = $('#cor-' + v); i.src = `img/cor-${k}-${v}.webp`; i.alt = `Pintura ${N[k]} ${v ? 'com riscos circulares' : 'depois do polimento'}`; } $('#cor-t').textContent = T[k]; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.cor === k)); };
  $('#cor-t').textContent = T.preto; bs.forEach(b => b.onclick = () => cor(b.dataset.cor));
}

// servicos
{
  const a = $$('.serv-l article'), v = $$('.serv-v img'); a[0].classList.add('on');
  if (innerWidth > 860) perto($('.servicos'), () => v.forEach(i => { i.decoding = 'async'; i.src = i.dataset.g; }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = a.indexOf(e.target); a.forEach((x, k) => x.classList.toggle('on', k === i)); v.forEach((x, k) => x.classList.toggle('on', k === i)); } }), { rootMargin: '-45% 0px -45%' });
  a.forEach(x => io.observe(x));
}

// giro
{
  const c = $('#giro-c'), x = c.getContext('2d', { alpha: false }), pq = innerWidth <= 860, r = $('#giro-r'), g = $('#giro'), t = $('#giro-t'), bs = $$('.lados button'), N = 36, fs = [];
  const T = ['Faróis amarelados, marcas de inseto e pontos onde pedra bateu.', 'Portas e para-lamas: riscos finos, marcas de estacionamento e barro atrás das rodas.', 'Tampa e para-choque: riscos de bagagem e manchas de escapamento.', 'O outro lado, com a mesma luz, para comparar o brilho das duas laterais.'];
  c.width = pq ? 640 : 1000; c.height = pq ? 320 : 500; x.fillStyle = '#ced0cf'; x.fillRect(0, 0, c.width, c.height);
  let q = 0, anim = 0, toque = false, na = -1;
  const lado = i => i === 35 || i <= 8 ? 0 : i <= 16 ? 1 : i <= 26 ? 2 : 3;
  const mostra = v => { q = ((v % N) + N) % N; const i = Math.round(q) % N, f = fs[i]; if (f && i !== na) { x.drawImage(f, 0, 0, c.width, c.height); na = i; } if (+r.value !== i) r.value = i; const l = lado(i); if (t.dataset.l !== '' + l) { t.dataset.l = l; t.textContent = T[l]; r.setAttribute('aria-valuetext', bs[l].textContent); bs.forEach((b, k) => b.setAttribute('aria-pressed', k === l)); } };
  const vai = d => { cancelAnimationFrame(anim); const a = q; let k = ((d - a) % N + N) % N; if (k > N / 2) k -= N; if (calmo) return mostra(d); const t0 = performance.now(), dur = 300 + Math.abs(k) * 60; const f = n => { const p = Math.min(1, (n - t0) / dur), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; mostra(a + k * e); if (p < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  bs.forEach(b => b.onclick = () => { toque = true; vai(+b.dataset.q); });
  let p0 = null, q0 = 0, larg = 1;
  r.addEventListener('pointerdown', e => { toque = true; cancelAnimationFrame(anim); p0 = e.clientX; q0 = q; larg = Math.min(g.clientWidth, 1100); r.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); r.focus({ preventScroll: true }); });
  for (const k of ['pointerup', 'pointercancel']) r.addEventListener(k, () => { p0 = null; });
  r.addEventListener('input', () => { if (p0 === null) mostra(+r.value); else r.value = Math.round(q) % N; });
  mostra(0);
  let mx = null; r.addEventListener('pointermove', e => { if (p0 === null) return; if (mx === null) requestAnimationFrame(() => { if (p0 !== null) mostra(q0 + (mx - p0) / larg * N * .8); mx = null; }); mx = e.clientX; });
  perto(g, async () => { const o = []; for (const s of [6, 3, 1]) for (let i = 0; i < N; i += s) if (!o.includes(i)) o.push(i); await fila(o, 3, async i => { fs[i] = await quadro(`giro/${pq ? 'm' : 'd'}${String(i).padStart(2, '0')}.webp`); if (i === Math.round(q) % N) mostra(q); }); if (!toque && !calmo) vendo(g, () => { if (!toque) vai(12); }, .6); });
}

// prazo
{
  const D = [['Dia 1', [['8h', 1, 'Vistoria', '#0c3527'], ['9h', 3, 'Lavagem e descontaminação', '#14513b'], ['12h', 1, 'Pausa', '#cfd3d0', 'var(--sub)'], ['13h', 5, 'Polimento de corte', '#06120e']]], ['Dia 2', [['8h', 3, 'Refino do brilho', '#14513b'], ['11h', 1, 'Limpeza', '#0c3527'], ['12h', 1, 'Pausa', '#cfd3d0', 'var(--sub)'], ['13h', 2, 'Vitrificação', '#d9974f', '#160d04'], ['15h', 2, 'Secagem', '#b9762f', '#120a02'], ['17h', 1, 'Entrega', '#06120e']]]];
  $('#dias').innerHTML = D.map(([d, e]) => `<div class="dia"><h3>${d}</h3><ol>${e.map(([h, n, t, c, x], i) => `<li style="--i:${i};--h:${n};grid-column:span ${n * 2};--et:${c}${x ? `;--ct:${x}` : ''}"><time>${h}</time><b>${t}</b></li>`).join('')}</ol></div>`).join('');
  $$('.dia').forEach(d => vendo(d, () => d.classList.add('vi'), .25));
}

// pedido
{
  const Q = [['suj', 'Só está sujo', 'sujeira'], ['ris', 'Riscos finos'], ['bri', 'Pintura sem brilho'], ['pro', 'Quero proteger a pintura', 'proteção da pintura'], ['int', 'Manchas ou cheiro por dentro'], ['far', 'Farol amarelado']];
  const P = [['Pequeno', 'hatch ou sedã compacto', .85], ['Médio', 'sedã ou SUV compacto', 1], ['Grande', 'SUV ou picape', 1.3]];
  const S = { lav: ['Lavagem técnica', 3], pol: ['Polimento', 8], vit: ['Vitrificação', 5], int: ['Higienização interna', 7], far: ['Restauração de faróis', 3] };
  const dias = []; for (let d = new Date(), i = 0; dias.length < 5; i++) { d.setDate(d.getDate() + 1); if (d.getDay() && !['1/1', '25/12'].includes(d.getDate() + '/' + (d.getMonth() + 1))) dias.push(d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })); }
  const curto = s => { const [a, b] = s.split(', '); return a.replace('-feira', '').replace(/^./, c => c.toUpperCase()) + ', ' + b.replace(' de ', ' de '); };
  const op = (t, n, v, l, c) => `<label><input type="${t}" name="${n}" value="${v}"${c ? ' checked' : ''}>${l}</label>`;
  $('#ops-q').innerHTML = Q.map(([v, l]) => op('checkbox', 'q', v, l)).join('');
  $('#ops-p').innerHTML = P.map(([v, l], i) => op('radio', 'porte', i, `${v}, ${l}`, i === 1)).join('');
  $('#ops-d').innerHTML = dias.map((v, i) => op('radio', 'dia', i, curto(v), !i)).join('');
  const form = $('#form'), zap = $('#zap'), prev = $('#previsao');
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);
  const calc = () => {
    const f = new FormData(form), q = f.getAll('q'), tem = k => q.includes(k), s = [];
    if (tem('ris') || tem('bri')) s.push('pol'); if (tem('pro')) s.push('vit'); if (tem('int')) s.push('int'); if (tem('far')) s.push('far'); if (tem('suj') && !s.includes('pol') && !s.includes('vit')) s.unshift('lav');
    const po = P[+f.get('porte')], h = s.reduce((a, k) => a + S[k][1] + 0, 0) * po[2] + ((s.includes('pol') || s.includes('vit')) ? 3 : 0);
    const nome = f.get('nome').trim(), carro = f.get('carro').trim(), dia = curto(dias[+f.get('dia')]);
    return { q, s, nome, carro, h, msg: `Olá!${nome ? ` Sou ${nome}.` : ''} Quero agendar uma avaliação.\n\nCarro: ${carro || 'modelo'} (${po[0].toLowerCase()})\nQuero resolver: ${q.length ? lista(q.map(k => (z => (z[2] || z[1]).toLowerCase())(Q.find(z => z[0] === k)))) : 'a escolher'}${s.length ? `\nServiço sugerido: ${lista(s.map(k => S[k][0].toLowerCase()))}` : ''}\nDia: ${dia}` };
  };
  const erro = (id, v, campo) => { $(id).hidden = !v; campo?.setAttribute('aria-invalid', !!v); };
  const ver = () => { const d = calc(); zap.textContent = d.msg; const n = Math.ceil(d.h / 9); prev.textContent = !d.s.length ? 'Marque o que quer resolver para ver a previsão.' : (d.h <= 5 ? 'Previsão: pronto no mesmo dia.' : `Previsão: ${n} ${n > 1 ? 'dias' : 'dia'} no estúdio.`) + (d.s.includes('pol') || d.s.includes('vit') ? ' Já inclui a lavagem.' : ''); if (d.q.length) erro('#e-q', 0); if (d.nome) erro('#e-n', 0, form.nome); if (d.carro) erro('#e-c', 0, form.carro); return d; };
  form.addEventListener('input', ver); ver();
  const dlg = $('#ok');
  form.addEventListener('submit', e => {
    e.preventDefault(); const d = ver(); erro('#e-q', !d.q.length); erro('#e-n', !d.nome, form.nome); erro('#e-c', !d.carro, form.carro);
    const alvo = !d.q.length ? $('#ops-q input') : !d.nome ? form.nome : !d.carro ? form.carro : null; if (alvo) return alvo.focus();
    if (WHATSAPP) return void open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(d.msg)}`, '_blank', 'noopener');
    $('#zap2').textContent = d.msg; $('#copiar').textContent = 'Copiar mensagem'; dlg.showModal();
  });
  $('#fechar').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  $('#copiar').onclick = async e => { try { await navigator.clipboard.writeText($('#zap2').textContent); e.target.textContent = 'Mensagem copiada'; } catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#zap2')); s.removeAllRanges(); s.addRange(r); e.target.textContent = 'Texto selecionado'; } };
}

// cabecalho claro depois da abertura
new IntersectionObserver(e => topo.classList.toggle('f', !e[0].isIntersecting && e[0].boundingClientRect.top < 0), { rootMargin: '-80px 0px 0px' }).observe($('.palco'));
