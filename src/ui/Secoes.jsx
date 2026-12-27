import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CATEGORIAS, PIZZAS, PRODUTOS, LOJA, TAMANHOS, porId } from '../data.js';
import { brl, precoPizza, precoUnitario } from '../preco.js';
import { useLoja, novoItem, src } from '../loja.jsx';
import { Disco, Icone, Opcoes, Preco, rotTam, voa } from './base.jsx';

const foto = [
  { img: 'g-molho', t: 'Molho de tomate', p: 'Tomate pelado, azeite e sal. Vai cru para a massa e cozinha no forno.', v: -60 },
  { img: 'g-mussarela', t: 'Mussarela de búfala', p: 'Rasgada à mão e escorrida antes de entrar, para não molhar o centro.', v: -150 },
  { img: 'g-cogumelos', t: 'Cogumelos frescos', p: 'Fatiados grossos e salteados na frigideira de ferro.', v: 40 },
  { img: 'g-parmesao', t: 'Parmesão curado', p: 'Em lascas, por cima da pizza pronta.', v: -90 },
];
export function Ingredientes() {
  const r = useRef(null), { leve } = useLoja();
  useEffect(() => {
    if (leve) return; const c = gsap.context(() => {
      gsap.utils.toArray('figure').forEach(f => { const v = +f.dataset.v * (innerWidth < 760 ? .35 : 1);
        gsap.fromTo(f, { y: -v }, { y: v, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: .6 } });
        gsap.fromTo(f.querySelector('img'), { scale: 1.22, yPercent: -5 }, { scale: 1.05, yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    }, r); return () => c.revert();
  }, [leve]);
  return <section className="ingredientes creme" ref={r} aria-labelledby="t-ing">
    <h2 id="t-ing">O que vai por cima</h2>
    {foto.map((f, i) => <figure key={f.img} className={`g${i}`} data-v={f.v}><div className="arco"><img src={src(f.img)} alt={f.t} loading="lazy" width="1100" height="1375" /></div><figcaption><b>{f.t}</b><span>{f.p}</span></figcaption></figure>)}
  </section>;
}

function Item({ p }) {
  const { abre, add } = useLoja(), r = useRef(null);
  const abrir = () => abre(p.id);
  const direto = () => { voa(r.current.querySelector('img')); add(novoItem(p.id)); };
  const pr = p.pizza ? precoPizza(p.id, 'P') : p.preco;
  return <li ref={r} className={`item ${p.combo ? 'combo' : p.pizza ? 'pz' : 'ft'}`}>
    <div className="foto" onClick={p.pizza || p.combo ? abrir : direto}>{p.pizza ? <img className="giravel" src={src(p.img)} alt={`Pizza ${p.nome}`} loading="lazy" width="800" height="800" />
      : p.combo ? <><img className="giravel c1" src={src(p.img)} alt="" loading="lazy" width="800" height="800" /><span className={p.img2[0] === 'd' ? 'c2 giravel' : 'c2 arco'}><img src={src(p.img2)} alt="" loading="lazy" width="800" height="800" /></span></>
        : <div className="arco"><img src={src(p.img)} alt={p.nome} loading="lazy" width="720" height="900" /></div>}</div>
    <div className="txt"><h3>{p.nome}</h3><p>{p.desc}</p><div className="pe"><span className="preco">{p.pizza && <small>a partir de </small>}{brl(pr)}</span>
      {p.pizza || p.combo ? <button className="bt" onClick={abrir} aria-label={`${p.combo ? 'Montar' : 'Escolher'} ${p.nome}`}>{p.combo ? 'Montar combo' : 'Escolher'}</button> : <button className="bt" onClick={direto} aria-label={`Adicionar ${p.nome}`}>Adicionar</button>}</div></div>
  </li>;
}
export function Cardapio() {
  const [cat, setCat] = useState('tradicionais'), [vista, setVista] = useState('tradicionais'), { leve } = useLoja();
  const abas = useRef(null), marca = useRef(null), lista = useRef(null), prim = useRef(true);
  const move = () => { const b = abas.current?.querySelector('[aria-selected=true]'); if (b) Object.assign(marca.current.style, { transform: `translateX(${b.offsetLeft}px)`, width: b.offsetWidth + 'px' }); };
  useLayoutEffect(() => { move(); const b = abas.current.querySelector('[aria-selected=true]'), a = abas.current; if (!prim.current) a.scrollTo({ left: b.offsetLeft - a.clientWidth / 2 + b.offsetWidth / 2, behavior: leve ? 'auto' : 'smooth' }); }, [cat]);
  useEffect(() => { const ro = new ResizeObserver(move); ro.observe(abas.current); document.fonts?.ready.then(move); return () => ro.disconnect(); }, []);
  const troca = id => {
    if (id === cat) return; setCat(id); prim.current = false;
    if (leve) return setVista(id);
    gsap.killTweensOf(lista.current.children); gsap.to(lista.current.children, { y: -26, opacity: 0, duration: .22, stagger: .025, ease: 'power2.in', onComplete: () => setVista(id) });
  };
  useLayoutEffect(() => {
    if (leve || prim.current) return; const l = lista.current;
    gsap.fromTo(l.children, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .75, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.fromTo(l.querySelectorAll('.pz .foto, .combo .foto'), { rotation: -48, scale: .72 }, { rotation: 0, scale: 1, duration: 1, stagger: .06, ease: 'power3.out', clearProps: 'transform' });
    gsap.fromTo(l.querySelectorAll('.ft .arco'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .9, stagger: .06, ease: 'power3.inOut', clearProps: 'clipPath' });
    ScrollTrigger.refresh();
  }, [vista]);
  useEffect(() => { const f = e => { const c = e.detail; if (c) troca(c); }; addEventListener('categoria', f); return () => removeEventListener('categoria', f); });
  const tecla = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = CATEGORIAS[(CATEGORIAS.findIndex(c => c.id === cat) + d + CATEGORIAS.length) % CATEGORIAS.length].id; troca(n); abas.current.querySelector(`#aba-${n}`).focus(); };
  return <section className="cardapio" id="cardapio" aria-labelledby="t-card">
    <h2 id="t-card">Cardápio</h2>
    <div className="abas-fixas"><div className="abas" role="tablist" aria-label="Categorias" ref={abas} onKeyDown={tecla}><i ref={marca} className="marca" />
      {CATEGORIAS.map(c => <button key={c.id} id={`aba-${c.id}`} role="tab" aria-selected={c.id === cat} aria-controls="painel" tabIndex={c.id === cat ? 0 : -1} onClick={() => troca(c.id)}>{c.nome}</button>)}</div></div>
    <div id="painel" role="tabpanel" aria-labelledby={`aba-${cat}`}><p className="nota">{CATEGORIAS.find(c => c.id === vista).nota}</p>
      <ul className={`lista l-${vista}`} ref={lista}>{PRODUTOS.filter(p => p.cat === vista).map(p => <Item key={p.id} p={p} />)}</ul></div>
  </section>;
}

export function MeioAMeio() {
  const { add, abre } = useLoja(), [a, setA] = useState('casa'), [b, setB] = useState('burrata'), [tam, setTam] = useState('G'), r = useRef(null);
  const it = novoItem(a, { meia: a === b ? null : b, tam });
  const Lado = ({ v, set, lado }) => <fieldset className="lado-esc"><legend>Metade {lado}</legend><div>{PIZZAS.map(p => <label key={p.id} className={v === p.id ? 'sel' : ''}><input type="radio" name={`meio-${lado}`} checked={v === p.id} onChange={() => set(p.id)} /><img src={src(`m-${p.id}`)} alt="" width="120" height="120" loading="lazy" /><span>{p.nome}</span></label>)}</div></fieldset>;
  return <section className="meio" id="meio-a-meio" aria-labelledby="t-meio" ref={r}>
    <div className="meio-topo"><h2 id="t-meio">Meio a meio</h2><p>Escolha um sabor para cada lado. O preço é a média dos dois.</p></div>
    {Lado({ v: a, set: setA, lado: 'esquerda' })}
    <div className="meio-pizza"><Disco a={a} b={a === b ? null : b} tam={tam} /></div>
    {Lado({ v: b, set: setB, lado: 'direita' })}
    <div className="meio-pe"><Opcoes legenda="Tamanho" nome="meio-tam" lista={TAMANHOS} valor={tam} set={setTam} render={rotTam} className="tam" />
      <div className="fecha"><p className="total"><Preco v={precoUnitario(it)} /></p><button className="bt escuro" onClick={() => { voa(r.current.querySelector('.m-a')); add(it); }}>Adicionar ao carrinho</button><button className="bt" onClick={() => abre(a, { item: it })}>Borda e adicionais</button></div></div>
  </section>;
}

export function Entrega() {
  const { modo, setModo } = useLoja();
  const L = { delivery: { h: 'Receber em casa', t: '40 a 60 minutos', x: [`Taxa de ${brl(LOJA.taxaEntrega)}`, `Grátis em pedidos a partir de ${brl(LOJA.freteGratisAcima)}`, 'Atendemos até 6 km do forno'] }, retirada: { h: 'Retirar no balcão', t: '20 a 30 minutos', x: ['Sem taxa', 'Aviso quando a pizza sair do forno', 'Vagas para embarque na porta'] } };
  return <section className="entrega creme" id="entrega" aria-labelledby="t-ent">
    <h2 id="t-ent">Entrega e retirada</h2>
    <div className="modos">{Object.entries(L).map(([k, v]) => <button key={k} className={modo === k ? 'sel' : ''} aria-pressed={modo === k} onClick={() => setModo(k)}><span className="mh">{v.h}</span><span className="mt">{v.t}</span>{v.x.map(s => <span className="mx" key={s}>{s}</span>)}<span className="me">{modo === k ? 'Selecionado para o seu pedido' : 'Usar no meu pedido'}</span></button>)}</div>
    <dl className="horas"><div><dt>Terça a quinta</dt><dd>18h às 23h</dd></div><div><dt>Sexta e sábado</dt><dd>18h à meia-noite</dd></div><div><dt>Domingo</dt><dd>18h às 23h</dd></div><div><dt>Segunda</dt><dd>Fechado</dd></div></dl>
  </section>;
}

const FAQ = [
  ['Posso pedir dois sabores?', 'Sim, em qualquer tamanho. O valor é a média dos dois sabores, sem taxa a mais.'],
  ['A pizza chega quente?', 'Ela sai do forno direto para a caixa e viaja em bolsa térmica. Se quiser reaquecer, use uma frigideira tampada por três minutos.'],
  ['Tem opção sem carne?', 'Margherita, Napolitana, Bufalina e Burrata e Rúcula não levam carne.'],
  ['Como funciona a borda recheada?', 'Você escolhe o recheio ao montar a pizza. Há requeijão cremoso e cheddar.'],
  ['O pedido deste site é real?', 'Não. Este é um site demonstrativo da Duovance Digital. O final do pedido simula a conversa no WhatsApp e nada é enviado.'],
];
export const Duvidas = () => <section className="duvidas" id="duvidas" aria-labelledby="t-duv"><h2 id="t-duv">Dúvidas</h2><div>{FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}<Icone n="mais" /></summary><p>{a}</p></details>)}</div></section>;

export function Final() {
  const r = useRef(null), { leve, itens, setGaveta } = useLoja();
  useEffect(() => { if (leve) return; const c = gsap.context(() => { gsap.fromTo('.nasce img', { yPercent: 34, rotation: -60 }, { yPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: r.current, start: 'top 90%', end: 'bottom bottom', scrub: .5 } }); }, r); return () => c.revert(); }, [leve]);
  return <section className="final" ref={r}><picture><source media="(max-aspect-ratio: 17/20)" srcSet="./img/forno-alto.webp" /><img className="chama" src="./img/forno-largo.webp" alt="" loading="lazy" /></picture>
    <div className="final-t"><h2>Qual vai ser a de hoje?</h2>{itens.length ? <button className="bt cheio" onClick={() => setGaveta(true)}>Finalizar meu pedido</button> : <a className="bt cheio" href="#cardapio">Escolher minha pizza</a>}</div>
    <div className="nasce"><img src={src('d-margherita')} alt="" loading="lazy" width="800" height="800" /></div></section>;
}
