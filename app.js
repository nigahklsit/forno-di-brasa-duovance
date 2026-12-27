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
const abrir = v => cena.style.setProperty('--c', (100 - v) + '%');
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

// abertura: luzes acendem ao carregar (quadros 0 a 13) e a camera anda na rolagem (13 a 41)
{
  const c = $('#abre'), x = c.getContext('2d'), pal = $('.palco'), bs = $$('[data-b]', pal), ACESO = 13, N = 42;
  const pe = innerWidth <= innerHeight, L = pe ? 'm' : 'd', fs = []; c.width = pe ? 720 : 1600; c.height = pe ? 1280 : 900;
  let atual = -1, alvo = 0, luz = calmo ? ACESO : 0, t0 = 0, roda = 0, des = -1;
  const bom = i => { for (let k = i; k >= 0; k--) if (fs[k]?.ok) return fs[k]; };
  const desenha = v => { if (Math.abs(v - des) < .004) return; const a = Math.floor(v), f = bom(a); if (!f) return; x.globalAlpha = 1; x.drawImage(f, 0, 0, c.width, c.height); const g = fs[a + 1]; if (v - a > .02 && g?.ok) { x.globalAlpha = v - a; x.drawImage(g, 0, 0, c.width, c.height); } des = v; };
  const prog = () => { const h = pal.offsetHeight - innerHeight; return h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0; };
  const faixa = (p, a, b, d, e) => Math.min(1, Math.max(0, Math.min((p - a) / (b - a), (e - p) / (e - d))));
  const quadro = t => {
    roda = 0; const p = calmo ? 0 : prog();
    if (t0 && luz < ACESO) luz = Math.min(ACESO, (t - t0) / 1900 * ACESO); if (p > .02) luz = ACESO;
    alvo = luz < ACESO ? luz : Math.round(ACESO + (N - 1 - ACESO) * Math.min(1, p / .92)); atual = atual < 0 || luz < ACESO ? alvo : atual + (alvo - atual) * .18; if (Math.abs(alvo - atual) < .01) atual = alvo;
    desenha(atual); bs[0].style.setProperty('--o', 1 - faixa(p, .06, .2, 2, 3)); bs[0].inert = p > .15; bs[1].style.setProperty('--o', faixa(p, .28, .38, .56, .64)); bs[2].style.setProperty('--o', faixa(p, .7, .8, 2, 3));
    if (atual !== alvo || (t0 && luz < ACESO)) pede();
  };
  const pede = () => { roda ||= requestAnimationFrame(quadro); };
  const pega = i => new Promise(r => { const f = fs[i] = new Image(); f.onload = () => { f.ok = true; des = -1; pede(); r(); }; f.onerror = r; f.src = `abre/${L}${String(i).padStart(2, '0')}.webp`; });
  const faz = async l => { for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(pega)); };
  (async () => { if (calmo) return pega(ACESO); await faz([...Array(ACESO + 1).keys()]); t0 = performance.now(); pede(); await faz([20, 27, 34, 41]); await faz([...Array(N).keys()].filter(i => i > ACESO && ![20, 27, 34, 41].includes(i))); })();
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede);
}

// titulos entram ao aparecer
$$('main section:not(.palco) h2').forEach(e => { e.classList.add('rv'); vendo(e, () => e.classList.add('vi'), .2, e.parentElement); });

// polir com o dedo
{
  const c = $('#lousa'), x = c.getContext('2d'), n = $('#polir-n'), b = $('#polir-tudo');
  const mk = document.createElement('canvas'), m = mk.getContext('2d', { willReadFrequently: true }), tp = document.createElement('canvas'), t = tp.getContext('2d');
  const W = c.width, H = c.height; mk.width = tp.width = W; mk.height = tp.height = H;
  const antes = new Image(), depois = new Image(); let feito = false, ult = null, pede = 0;
  const pinta = () => { pede = 0; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(depois, 0, 0, W, H); t.globalCompositeOperation = 'destination-in'; t.drawImage(mk, 0, 0); x.drawImage(antes, 0, 0, W, H); x.drawImage(tp, 0, 0); };
  const ag = () => { pede ||= requestAnimationFrame(pinta); };
  const passa = (px, py, r) => { const g = m.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = g; m.fillRect(px - r, py - r, 2 * r, 2 * r); };
  const pos = e => { const q = c.getBoundingClientRect(), s = Math.max(q.width / W, q.height / H); return { x: (e.clientX - q.left - (q.width - W * s) / 2) / s, y: (e.clientY - q.top - (q.height - H * s) / 2) / s, r: Math.max(110, 46 / s), vx: Math.max(0, (W - q.width / s) / 2), vy: Math.max(0, (H - q.height / s) / 2) }; };
  const quanto = p => { const d = m.getImageData(p.vx, p.vy, W - 2 * p.vx, H - 2 * p.vy).data; let s = 0, k = 0; for (let i = 3; i < d.length; i += 4 * 97) { s += d[i] > 150; k++; } return s / k; };
  const tudo = () => { feito = true; const t0 = performance.now(), f = t => { const k = calmo ? 1 : Math.min(1, (t - t0) / 1100); for (let i = 0; i < 14; i++) passa(k * W * 1.15, H * i / 13, 190); if (k >= 1) { m.fillStyle = '#000'; m.fillRect(0, 0, W, H); } pinta(); if (k < 1 && feito) requestAnimationFrame(f); }; requestAnimationFrame(f); n.textContent = '100% polido'; b.textContent = 'Voltar os riscos'; };
  b.onclick = () => { if (!feito) return tudo(); feito = false; m.clearRect(0, 0, W, H); ag(); n.textContent = '0% polido'; b.textContent = 'Polir tudo'; };
  let cont = 0;
  const move = e => { if (feito || !(e.buttons || e.pointerType === 'mouse')) return; const p = pos(e); if (ult) { const d = Math.hypot(p.x - ult.x, p.y - ult.y), q = Math.ceil(d / (p.r / 3)); for (let i = 1; i <= q; i++) passa(ult.x + (p.x - ult.x) * i / q, ult.y + (p.y - ult.y) * i / q, p.r); } else passa(p.x, p.y, p.r); ult = p; ag(); if (++cont % 6 === 0) { const v = quanto(p); n.textContent = Math.round(v * 100) + '% polido'; if (v > .82) tudo(); } };
  c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(k, () => { ult = null; });
  const carrega = () => { antes.src = 'img/risco-1.webp'; depois.src = 'img/risco-0.webp'; Promise.all([antes.decode(), depois.decode()]).then(() => { passa(W * .3, H * .32, 170); passa(W * .37, H * .36, 170); passa(W * .44, H * .38, 170); passa(W * .51, H * .37, 170); pinta(); }).catch(() => {}); };
  perto(c, carrega);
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
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = a.indexOf(e.target); a.forEach((x, k) => x.classList.toggle('on', k === i)); v.forEach((x, k) => x.classList.toggle('on', k === i)); } }), { rootMargin: '-45% 0px -45%' });
  a.forEach(x => io.observe(x));
}

// giro
{
  const c = $('#giro-c'), x = c.getContext('2d'), r = $('#giro-r'), g = $('#giro'), t = $('#giro-t'), bs = $$('.lados button'), N = 36, fs = [];
  const T = ['Faróis amarelados, marcas de inseto e pontos onde pedra bateu.', 'Portas e para-lamas: riscos finos, marcas de estacionamento e barro atrás das rodas.', 'Tampa e para-choque: riscos de bagagem e manchas de escapamento.', 'O outro lado, com a mesma luz, para comparar o brilho das duas laterais.'];
  let q = 0, anim = 0, toque = false;
  const lado = i => i === 35 || i <= 8 ? 0 : i <= 16 ? 1 : i <= 26 ? 2 : 3;
  const mostra = v => { q = ((v % N) + N) % N; const i = Math.round(q) % N, f = fs[i]; if (f?.complete && f.naturalWidth) x.drawImage(f, 0, 0, c.width, c.height); r.value = i; r.setAttribute('aria-valuetext', bs[lado(i)].textContent); const l = lado(i); if (t.dataset.l !== '' + l) { t.dataset.l = l; t.textContent = T[l]; bs.forEach((b, k) => b.setAttribute('aria-pressed', k === l)); } };
  const vai = d => { cancelAnimationFrame(anim); const a = q; let k = ((d - a) % N + N) % N; if (k > N / 2) k -= N; if (calmo) return mostra(d); const t0 = performance.now(), dur = 300 + Math.abs(k) * 60; const f = n => { const p = Math.min(1, (n - t0) / dur), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; mostra(a + k * e); if (p < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  bs.forEach(b => b.onclick = () => { toque = true; vai(+b.dataset.q); });
  let p0 = null, q0 = 0;
  r.addEventListener('pointerdown', e => { toque = true; cancelAnimationFrame(anim); p0 = e.clientX; q0 = q; r.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); r.focus({ preventScroll: true }); });
  r.addEventListener('pointermove', e => { if (p0 !== null) mostra(q0 + (e.clientX - p0) / Math.min(g.clientWidth, 1100) * N * .8); });
  for (const k of ['pointerup', 'pointercancel']) r.addEventListener(k, () => { p0 = null; });
  r.addEventListener('input', () => { if (p0 === null) mostra(+r.value); else r.value = Math.round(q) % N; });
  mostra(0);
  perto(g, () => { let ok = 0; for (let i = 0; i < N; i++) { const f = fs[i] = new Image(); f.onload = () => { if (i === Math.round(q) % N) mostra(q); if (++ok === N && !toque && !calmo) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (!toque) vai(12); } }, { threshold: .6 }).observe(g); }; f.src = `giro/${String(i).padStart(2, '0')}.webp`; } });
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

// rolagem
{
  const go = $('.gotas'); let p = 0;
  const f = () => { p = 0; topo.classList.toggle('f', scrollY > $('.palco').offsetHeight - 80); if (calmo) return; const q = go.getBoundingClientRect(); if (q.bottom > 0 && q.top < innerHeight) go.style.setProperty('--y', ((q.top + q.height / 2 - innerHeight / 2) / innerHeight * -6).toFixed(2) + '%'); };
  addEventListener('scroll', () => { p ||= requestAnimationFrame(f); }, { passive: true }); f();
}
