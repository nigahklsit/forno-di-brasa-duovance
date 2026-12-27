import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { TAMANHOS, porId } from '../data.js';
import { brl } from '../preco.js';
import { src, useLoja } from '../loja.jsx';

export const Icone = ({ n }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{{
  sacola: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />, mais: <path d="M12 5v14M5 12h14" />, menos: <path d="M5 12h14" />,
  esq: <path d="M15 5l-7 7 7 7" />, dir: <path d="M9 5l7 7-7 7" />, menu: <path d="M4 8h16M4 16h16" />, ok: <path d="M5 13l4 4L19 7" />, lixo: <path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" />,
}[n]}</svg>;

/** Pizza inteira ou em duas metades. A foto já vem recortada em círculo. */
export function Disco({ a, b, tam = 'G', className = '', eager }) {
  const e = { G: 1, M: .87, P: .74 }[tam], ref = useRef(null), antes = useRef([a, b]);
  useEffect(() => {
    const [x, y] = antes.current; antes.current = [a, b]; if ((x === a && y === b) || document.documentElement.dataset.modo === 'leve') return;
    const el = ref.current.querySelectorAll(x !== a ? '.m-a' : '.m-b');
    if (el.length) gsap.fromTo(el, { rotation: x !== a ? -70 : 70, scale: .86 }, { rotation: 0, scale: 1, duration: .8, ease: 'power3.out', overwrite: true });
  }, [a, b]);
  return <div ref={ref} className={`disco ${b ? 'dividido' : ''} ${className}`} style={{ '--e': e }} role="img" aria-label={b ? `Pizza metade ${porId[a].nome}, metade ${porId[b].nome}` : `Pizza ${porId[a].nome}`}>
    <div className="lado la"><img className="m-a" src={src(`d-${a}`)} alt="" width="800" height="800" loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>
    {b && <div className="lado lb"><img className="m-b" src={src(`d-${b}`)} alt="" width="800" height="800" decoding="async" /></div>}
  </div>;
}

/** Valor que corre até o novo preço. */
export function Preco({ v }) {
  const r = useRef(null), o = useRef({ v });
  useEffect(() => { const t = gsap.to(o.current, { v, duration: .45, ease: 'power2.out', onUpdate: () => { if (r.current) r.current.textContent = brl(Math.round(o.current.v * 100) / 100); }, onComplete: () => { if (r.current) r.current.textContent = brl(v); } }); return () => t.kill(); }, [v]);
  return <><span ref={r} aria-hidden="true">{brl(o.current.v)}</span><span className="so-leitor">{brl(v)}</span></>;
}

export function Quantidade({ v, set, nome, min = 1 }) {
  return <div className="qtd" role="group" aria-label={`Quantidade de ${nome}`}>
    <button type="button" onClick={() => set(v - 1)} disabled={v <= min} aria-label={`Diminuir ${nome}`}><Icone n="menos" /></button>
    <output aria-live="polite">{v}</output>
    <button type="button" onClick={() => set(v + 1)} disabled={v >= 20} aria-label={`Aumentar ${nome}`}><Icone n="mais" /></button>
  </div>;
}

export function Opcoes({ legenda, nome, lista, valor, set, render, className = '' }) {
  return <fieldset className={`opcoes ${className}`}><legend>{legenda}</legend><div className="linha">{lista.map(o =>
    <label key={o.id} className={valor === o.id ? 'sel' : ''}><input type="radio" name={nome} value={o.id} checked={valor === o.id} onChange={() => set(o.id)} />{render ? render(o) : <span>{o.nome}</span>}</label>)}</div></fieldset>;
}
export const rotTam = o => <><b>{o.nome}</b><small>{o.cm} cm, {o.fatias} fatias</small></>;
export { TAMANHOS };

/** Dialog nativo (foco preso e Esc) com entrada e saída animadas. */
export function useDialogo(aberto, fechar, entra, sai) {
  const ref = useRef(null), saindo = useRef(false);
  const sair = () => { const el = ref.current; if (!el?.open || saindo.current) return; saindo.current = true; const fim = () => { saindo.current = false; el.close(); fechar(); }; const leve = document.documentElement.dataset.modo === 'leve'; leve ? fim() : sai(el).eventCallback('onComplete', fim); };
  useEffect(() => {
    const el = ref.current; if (!aberto || !el || el.open) return; el.showModal(); document.documentElement.classList.add('travado');
    if (document.documentElement.dataset.modo !== 'leve') entra(el);
    return () => { document.documentElement.classList.remove('travado'); if (el.open) el.close(); };
  }, [aberto]);
  return { ref, sair, props: { onCancel: e => { e.preventDefault(); sair(); }, onClick: e => { if (e.target === ref.current) sair(); } } };
}

/** A pizza escolhida voa até a sacola. */
export function voa(origem) {
  if (document.documentElement.dataset.modo === 'leve' || !origem) return;
  const alvo = [...document.querySelectorAll('[data-sacola]')].find(x => x.offsetParent !== null || getComputedStyle(x).position === 'fixed'); if (!alvo) return;
  const a = origem.getBoundingClientRect(), b = alvo.getBoundingClientRect(); if (!a.width) return;
  const c = document.createElement('img'); c.src = origem.currentSrc || origem.src; c.className = 'voando'; c.alt = '';
  const s = Math.min(a.width, 260); Object.assign(c.style, { width: s + 'px', height: s + 'px', left: a.left + a.width / 2 - s / 2 + 'px', top: a.top + a.height / 2 - s / 2 + 'px' });
  if ('showPopover' in c) c.popover = 'manual'; document.body.append(c); c.showPopover?.();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => { c.remove(); gsap.fromTo(alvo, { scale: 1.18 }, { scale: 1, duration: .5, ease: 'back.out(3)', clearProps: 'transform' }); } })
    .to(c, { x: dx, duration: .75, ease: 'power1.in' }, 0).to(c, { y: dy, duration: .75, ease: 'back.in(1.1)' }, 0).to(c, { scale: .1, rotation: 260, duration: .75, ease: 'power2.in' }, 0);
}

export const Aviso = () => { const { aviso, setAviso } = useLoja(); return <div className="avisos" role="status">{aviso && <div className="aviso" key={aviso.txt}><span>{aviso.txt}</span><button onClick={() => { aviso.fn(); setAviso(null); }}>{aviso.acao}</button></div>}</div>; };
