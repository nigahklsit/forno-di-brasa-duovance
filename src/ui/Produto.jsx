import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ADICIONAIS, BORDAS, PIZZAS, TAMANHOS, porId } from '../data.js';
import { brl, precoPizza, precoUnitario, titulo } from '../preco.js';
import { useLoja, novoItem, opcoes, src } from '../loja.jsx';
import { Disco, Icone, Opcoes, Preco, Quantidade, rotTam, useDialogo, voa } from './base.jsx';

export default function Produto() {
  const { produto } = useLoja();
  return produto ? <Janela key={produto.id} {...produto} /> : null;
}
function Janela({ id, item }) {
  const { fecha, add } = useLoja(), p = porId[id];
  const [it, setIt] = useState(() => item ? { ...item } : novoItem(id)), muda = x => setIt(o => ({ ...o, ...x }));
  const [dois, setDois] = useState(!!it.meia), vis = useRef(null);
  const { ref, sair, props } = useDialogo(true, fecha,
    el => { gsap.timeline().fromTo(el, { '--fundo': 0 }, { '--fundo': 1, duration: .4 }, 0).fromTo(el.firstChild, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', clearProps: 'transform' }, 0).fromTo(el.querySelector('.vis > *'), { rotation: -80, scale: .6 }, { rotation: 0, scale: 1, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }, .05).fromTo(el.querySelectorAll('.anima > *'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, clearProps: 'transform,opacity' }, .2); },
    el => gsap.timeline().to(el.firstChild, { y: 60, opacity: 0, duration: .25, ease: 'power2.in' }, 0).to(el, { '--fundo': 0, duration: .25 }, 0));
  const un = precoUnitario(it), bordas = BORDAS.filter(b => !b.tipo || b.tipo === p.tipo), adic = ADICIONAIS.filter(a => a.tipo === p.tipo);
  const outros = useMemo(() => PIZZAS.filter(x => x.id !== id), [id]);
  const envia = e => { e.preventDefault(); voa(vis.current.querySelector('img')); add({ ...it, obs: it.obs?.trim() || (p.pizza ? '' : undefined) }); sair(); };
  return <dialog ref={ref} className="janela" aria-labelledby="t-prod" {...props}><form onSubmit={envia}>
    <button type="button" className="fechar" onClick={sair} aria-label="Fechar"><Icone n="x" /></button>
    <div className="vis" ref={vis}>{p.pizza ? <Disco a={it.id} b={it.meia} tam={it.tam} eager /> : <div className="vis-combo">{p.escolhas.map(e => porId[it.esc[e.id]]).filter(x => x.pizza).map(x => <img key={x.id} src={src(x.img)} alt={`Pizza ${x.nome}`} width="800" height="800" />)}</div>}</div>
    <div className="corpo"><div className="anima">
      <header><h2 id="t-prod">{titulo(it)}</h2><p>{it.meia ? 'Dois sabores na mesma pizza. O preço é a média dos dois.' : p.desc}</p></header>
      {p.pizza && <>
        <Opcoes legenda="Tamanho" nome="tam" lista={TAMANHOS} valor={it.tam} set={v => muda({ tam: v })} render={rotTam} className="tam" />
        <fieldset className="opcoes"><legend>Sabores</legend><div className="linha dois"><label className={!dois ? 'sel' : ''}><input type="radio" name="dois" checked={!dois} onChange={() => { setDois(false); muda({ meia: null }); }} /><span>Inteira</span></label><label className={dois ? 'sel' : ''}><input type="radio" name="dois" checked={dois} onChange={() => { setDois(true); muda({ meia: it.meia || outros.find(x => x.tipo === p.tipo).id }); }} /><span>Meio a meio</span></label></div>
          {dois && <label className="campo"><span>Segundo sabor</span><select value={it.meia || ''} onChange={e => muda({ meia: e.target.value })}>{outros.map(x => <option key={x.id} value={x.id}>{x.nome}, {brl(precoPizza(x.id, it.tam))} inteira</option>)}</select></label>}</fieldset>
        <Opcoes legenda="Borda" nome="borda" lista={bordas} valor={it.borda} set={v => muda({ borda: v })} render={o => <><b>{o.nome}</b><small>{o.preco ? `+ ${brl(o.preco)}` : 'incluída'}</small></>} />
        <fieldset className="opcoes adic"><legend>Adicionais</legend><div>{adic.map(a => { const on = it.adic.includes(a.id); return <label key={a.id} className={on ? 'sel' : ''}><input type="checkbox" checked={on} onChange={() => muda({ adic: on ? it.adic.filter(x => x !== a.id) : [...it.adic, a.id] })} /><img src={src(a.img)} alt="" width="120" height="120" loading="lazy" /><span><b>{a.nome}</b><small>+ {brl(a.preco)}</small></span></label>; })}</div></fieldset>
        <label className="campo"><span>Observação (opcional)</span><input value={it.obs} maxLength={120} onChange={e => muda({ obs: e.target.value })} placeholder="Ex.: sem manjericão" /></label>
      </>}
      {p.combo && p.escolhas.map(e => <label className="campo" key={e.id}><span>{e.nome}</span><select value={it.esc[e.id]} onChange={x => muda({ esc: { ...it.esc, [e.id]: x.target.value } })}>{opcoes(e).map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>)}
    </div></div>
    <div className="barra"><Quantidade v={it.qtd} set={v => muda({ qtd: v })} nome={p.nome} /><button className="bt cheio" type="submit"><span>Adicionar</span><b><Preco v={Math.round(un * it.qtd * 100) / 100} /></b></button></div>
  </form></dialog>;
}
