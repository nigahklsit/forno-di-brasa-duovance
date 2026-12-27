import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VITRINE, porId } from '../data.js';
import { precoPizza, brl } from '../preco.js';
import { useLoja, src } from '../loja.jsx';
import { Icone } from './base.jsx';
gsap.registerPlugin(ScrollTrigger);

const curto = { crudo: 'Crudo', burrata: 'Burrata' };
const PASSOS = [
  { h: 'A massa descansa 48 horas', p: 'A fermentação é lenta, na geladeira. A massa cresce aos poucos, fica leve e forma uma borda cheia de bolhas.' },
  { h: 'O fogo termina em 90 segundos', p: 'A lenha leva a pedra a cerca de 450 °C. É daí que vêm as manchas escuras da borda.' },
  { h: 'Oito fatias, até dois sabores', p: 'A pizza grande tem 35 cm. Peça de um sabor só ou divida ao meio.', acao: true },
];

function Nome({ txt }) {
  const r = useRef(null);
  useLayoutEffect(() => {
    if (document.documentElement.dataset.modo === 'leve') return;
    const t = gsap.fromTo(r.current.children, { yPercent: 70, opacity: 0, rotateX: -60 }, { yPercent: 0, opacity: 1, rotateX: 0, duration: 1, stagger: .035, ease: 'power3.out' }); return () => t.kill();
  }, [txt]);
  return <div ref={r} className="nome" style={{ '--n': txt.length }} aria-hidden="true">{[...txt].map((c, i) => <span key={txt + i}>{c === ' ' ? '\u00a0' : c}</span>)}</div>;
}

export default function Palco() {
  const { leve, abre, levePorOra } = useLoja();
  const [i, setI] = useState(0), [pronto, setPronto] = useState(false);
  const sec = useRef(null), cv = useRef(null), fg = useRef(null), cena = useRef(null), forno = useRef(null), img = useRef(null), passos = useRef([]), ui = useRef(null), nome = useRef(null), dir = useRef(1), idx = useRef(0);
  const s = VITRINE[i], p = porId[s.id]; idx.current = i;
  const vai = (n, d) => { const k = (n + VITRINE.length) % VITRINE.length; dir.current = d ?? (k > i ? 1 : -1); setI(k); };

  // cena 3D: carregada depois da primeira pintura
  useEffect(() => {
    if (leve) { setPronto(false); return; } let morto = false;
    const liga = async () => {
      try {
        const [{ criaForno }, { criaCena }] = await Promise.all([import('../three/forno.js'), import('../three/cena.js')]); if (morto) return;
        const celular = matchMedia('(pointer: coarse)').matches;
        forno.current = criaForno(fg.current, celular ? .4 : .5);
        const c = cena.current = criaCena(cv.current, { base: './', sabores: VITRINE, forte: !celular && (navigator.hardwareConcurrency || 8) >= 6 });
        window.__cena = c; c.lento(() => { if (!morto) levePorOra(); });
        await c.sabor(idx.current); if (morto) return; setPronto(true); setTimeout(() => !morto && c.preve(), 1200);
        const pr = ScrollTrigger.getAll().find(t => t.trigger === sec.current)?.progress; if (pr) { c.progresso(pr * 3); forno.current?.progresso(pr * 3); }
      } catch (e) { console.warn('3D indisponível, usando a versão leve.', e); if (!morto) levePorOra(); }
    };
    const id = (window.requestIdleCallback || (f => setTimeout(f, 200)))(liga, { timeout: 900 });
    const io = new IntersectionObserver(([e]) => { const v = e.isIntersecting && !document.hidden; cena.current?.ativo(v); forno.current?.ativo(v); }); io.observe(sec.current);
    const vis = () => { const b = sec.current.getBoundingClientRect(), v = !document.hidden && b.bottom > 0 && b.top < innerHeight; cena.current?.ativo(v); forno.current?.ativo(v); }; document.addEventListener('visibilitychange', vis);
    return () => { morto = true; (window.cancelIdleCallback || clearTimeout)(id); io.disconnect(); document.removeEventListener('visibilitychange', vis); cena.current?.destroi(); forno.current?.destroi(); cena.current = forno.current = null; };
  }, [leve]);

  useEffect(() => {
    if (cena.current) { cena.current.sabor(i, dir.current); if (forno.current) { const o = { v: 1 }; gsap.timeline().to(o, { v: 1.7, duration: .45, ease: 'power2.in', onUpdate: () => forno.current?.sopro(o.v) }).to(o, { v: 1, duration: 1.1, ease: 'power2.out', onUpdate: () => forno.current?.sopro(o.v) }); } }
  }, [i]);

  // rolagem
  useEffect(() => {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const poe = q => {
      const x = q * 3; cena.current?.progresso(x); forno.current?.progresso(x);
      const h = Math.max(0, 1 - x / .45); ui.current.style.opacity = h; ui.current.style.visibility = h < .02 ? 'hidden' : ''; ui.current.style.transform = `translateY(${(1 - h) * -40}px)`;
      nome.current.style.opacity = h; nome.current.style.transform = `translateY(${-x * 34}vh)`;
      passos.current.forEach((el, n) => { const d = x - (n + 1), o = Math.max(0, 1 - Math.max(0, Math.abs(n === 2 && d > 0 ? 0 : d) - .2) / .26); el.style.opacity = o; el.style.visibility = o < .02 ? 'hidden' : 'visible'; el.style.transform = `translateY(${calmo ? 0 : d * -70}px)`; });
      if (img.current) { const largo = innerWidth / innerHeight > .85, k = calmo ? (x > .45 ? 1 : 0) : Math.min(1, x), sx = largo ? k * 50 : 0, sy = largo ? k * -8 : k * -16;
        img.current.style.transform = `translate(${sx}%, ${sy}%) rotateX(${46 - k * (calmo ? 0 : 30)}deg) rotate(${calmo ? 0 : x * 42}deg)`; }
      sec.current.style.setProperty('--fecha', Math.min(1, Math.max(0, (x - .1) / .75)));
    };
    const t = ScrollTrigger.create({ trigger: sec.current, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => poe(s.progress), onRefresh: s => poe(s.progress) });
    poe(t.progress); return () => t.kill();
  }, [leve, i]);

  // arrastar para trocar de sabor
  const toque = useRef(null);
  const baixa = e => { if (e.target.closest('button,a')) return; toque.current = [e.clientX, e.clientY]; };
  const solta = e => { if (!toque.current) return; const dx = e.clientX - toque.current[0], dy = e.clientY - toque.current[1]; toque.current = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) vai(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };

  return <section className={`palco ${pronto ? 'pronto' : ''}`} ref={sec} id="inicio" aria-label="Abertura">
    <div className="fixo" onPointerDown={baixa} onPointerUp={solta} onPointerCancel={() => { toque.current = null; }}>
      <picture className="boca-foto"><source media="(max-aspect-ratio: 17/20)" srcSet="./img/forno-alto.webp" /><img src="./img/forno-largo.webp" alt="" fetchPriority="high" /></picture>
      {!leve && <canvas className="boca" ref={fg} aria-hidden="true" />}
      <div ref={nome} className="nome-caixa"><Nome txt={curto[s.id] || p.nome} /></div>
      {leve ? <div className="pizza-leve" aria-hidden="true"><img key={s.id} ref={img} src={src(`d-${s.id}`)} alt="" width="800" height="800" fetchPriority="high" /></div>
        : <canvas className="pizza3d" ref={cv} aria-hidden="true" />}
      <h1 className="so-leitor">Forno di Brasa, pizzaria artesanal com forno a lenha</h1>
      <div className="abre-ui" ref={ui}>
        <div className="chamada">
          <p className="oferta">Pizza artesanal no forno a lenha, para retirar ou receber em casa.</p>
          <p className="desc" aria-live="polite"><span className="so-leitor">{p.nome}. </span>{p.desc}</p>
          <div className="botoes"><button className="bt cheio" onClick={() => abre(s.id)}>Pedir esta pizza</button><a className="bt" href="#cardapio">Ver cardápio</a></div>
        </div>
        <div className="sabores" role="group" aria-label="Trocar o sabor em destaque">
          <button className="seta" onClick={() => vai(i - 1, -1)} aria-label="Sabor anterior"><Icone n="esq" /></button>
          <ul>{VITRINE.map((x, n) => <li key={x.id}><button aria-pressed={n === i} onClick={() => n !== i && vai(n)}><span>{porId[x.id].nome}</span><small>{brl(precoPizza(x.id, 'G'))}</small></button></li>)}</ul>
          <button className="seta" onClick={() => vai(i + 1, 1)} aria-label="Próximo sabor"><Icone n="dir" /></button>
        </div>
      </div>
      {PASSOS.map((x, n) => <div className={`passo p${n}`} key={n} ref={el => { passos.current[n] = el; }}><h2>{x.h}</h2><p>{x.p}</p>{x.acao && <a className="bt cheio" href="#meio-a-meio">Montar meio a meio</a>}</div>)}
    </div>
  </section>;
}
