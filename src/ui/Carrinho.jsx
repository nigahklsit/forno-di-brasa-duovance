import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LOJA, porId } from '../data.js';
import { brl, descreve, mensagem, precoUnitario, titulo, totais } from '../preco.js';
import { useLoja, src } from '../loja.jsx';
import { Aviso, Disco, Icone, Preco, Quantidade, useDialogo } from './base.jsx';

export default function Carrinho() { const { gaveta } = useLoja(); return gaveta ? <Gaveta /> : null; }

const Mini = ({ i }) => { const p = porId[i.id]; return p.pizza ? <Disco a={i.id} b={i.meia} /> : <img className={p.img[0] === 'd' ? '' : 'mini-ft'} src={src(p.img)} alt="" width="120" height="120" />; };

function Gaveta() {
  const { itens, qtd, tira, zera, setGaveta, modo, setModo, setAviso } = useLoja();
  const [et, setEt] = useState('itens'), [d, setD] = useState({ nome: '', endereco: '', pag: 'Pix', troco: '' }), [erro, setErro] = useState({}), [enviado, setEnviado] = useState(0), [copiou, setCopiou] = useState('');
  const pedido = useRef(null), corpo = useRef(null), tit = useRef(null), prim = useRef(true);
  const { ref, sair, props } = useDialogo(true, () => setGaveta(false),
    el => { const g = el.firstChild; gsap.timeline().fromTo(el, { '--fundo': 0 }, { '--fundo': 1, duration: .45 }, 0).fromTo(g, { xPercent: 100, rotateY: -28 }, { xPercent: 0, rotateY: 0, duration: .75, ease: 'power3.out', clearProps: 'transform' }, 0)
      .fromTo(g.querySelectorAll('.li'), { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: .6, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' }, .22).fromTo(g.querySelectorAll('.li .mini'), { rotation: 200, scale: .3 }, { rotation: 0, scale: 1, duration: .9, stagger: .07, ease: 'back.out(1.4)', clearProps: 'transform' }, .22).fromTo(g.querySelectorAll('.resumo'), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .5, clearProps: 'transform,opacity' }, .4); },
    el => gsap.timeline().to(el.firstChild, { xPercent: 100, duration: .35, ease: 'power2.in' }, 0).to(el, { '--fundo': 0, duration: .35 }, 0));
  useEffect(() => setAviso(null), []);
  useEffect(() => { if (prim.current) { prim.current = false; return; } tit.current?.focus(); corpo.current.scrollTop = 0; if (document.documentElement.dataset.modo !== 'leve') gsap.fromTo(corpo.current.children, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .45, stagger: .04, ease: 'power2.out', clearProps: 'transform,opacity' }); }, [et]);
  const t = totais(itens, modo), falta = LOJA.freteGratisAcima - t.subtotal;
  const campo = (k, v) => { setD(o => ({ ...o, [k]: v })); if (erro[k]) setErro(o => ({ ...o, [k]: null })); };
  const revisar = e => { e.preventDefault(); const x = {}; if (d.nome.trim().length < 2) x.nome = 'Escreva seu nome.'; if (modo === 'delivery' && d.endereco.trim().length < 8) x.endereco = 'Escreva rua, número e bairro.'; setErro(x);
    const k = Object.keys(x)[0]; if (k) return e.currentTarget.querySelector(`[name=${k}]`).focus(); pedido.current = mensagem(itens, { ...d, modo }); setEnviado(0); setEt('zap'); };
  const envia = () => { if (LOJA.whatsapp) window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(pedido.current)}`, '_blank', 'noopener'); setEnviado(1); setTimeout(() => setEnviado(2), 1400); };
  useEffect(() => { if (enviado === 2) { corpo.current?.scrollTo({ top: 1e5, behavior: 'smooth' }); zera(); } }, [enviado]);
  const copia = async () => { try { await navigator.clipboard.writeText(pedido.current); setCopiou('Mensagem copiada'); } catch { setCopiou('Não deu para copiar. Selecione o texto da mensagem.'); } };
  const nomes = { itens: 'Seu pedido', dados: 'Entrega e pagamento', zap: 'Envio pelo WhatsApp' };
  return <dialog ref={ref} className="gaveta" aria-labelledby="t-car" {...props}><div className="painel">
    <header>{et !== 'itens' && !enviado && <button className="ic" onClick={() => setEt(et === 'zap' ? 'dados' : 'itens')} aria-label="Voltar"><Icone n="esq" /></button>}<h2 id="t-car" tabIndex={-1} ref={tit}>{nomes[et]}</h2><button className="ic" onClick={sair} aria-label="Fechar carrinho"><Icone n="x" /></button></header>
    <div className="corpo" ref={corpo}>
      {et === 'itens' && (itens.length ? <ul className="itens">{itens.map(i => <li className="li" key={i.uid}><div className="mini"><Mini i={i} /></div><div><h3>{titulo(i)}</h3>{descreve(i).map(l => <p key={l}>{l}</p>)}<div className="ctrl"><Quantidade v={i.qtd} set={v => qtd(i.uid, v)} nome={titulo(i)} /><button className="ic" onClick={() => tira(i)} aria-label={`Remover ${titulo(i)}`}><Icone n="lixo" /></button><b><Preco v={Math.round(precoUnitario(i) * i.qtd * 100) / 100} /></b></div></div></li>)}</ul>
        : <div className="vazio"><p>Seu carrinho está vazio.</p><button className="bt cheio" onClick={() => { sair(); setTimeout(() => document.getElementById('cardapio').scrollIntoView(), 420); }}>Ver cardápio</button></div>)}
      {et === 'dados' && <form id="f-dados" noValidate onSubmit={revisar}>
        <fieldset className="opcoes"><legend>Como você quer receber?</legend><div className="linha dois">{[['delivery', 'Delivery', t.gratis ? 'grátis' : brl(LOJA.taxaEntrega)], ['retirada', 'Retirada', 'sem taxa']].map(([k, n, s]) => <label key={k} className={modo === k ? 'sel' : ''}><input type="radio" name="modo" checked={modo === k} onChange={() => setModo(k)} /><b>{n}</b><small>{s}</small></label>)}</div></fieldset>
        <label className="campo"><span>Nome</span><input name="nome" autoComplete="given-name" value={d.nome} onChange={e => campo('nome', e.target.value)} aria-invalid={!!erro.nome} aria-describedby="e-nome" /><em id="e-nome">{erro.nome}</em></label>
        {modo === 'delivery' && <label className="campo"><span>Endereço</span><input name="endereco" autoComplete="street-address" value={d.endereco} onChange={e => campo('endereco', e.target.value)} placeholder="Rua, número, bairro" aria-invalid={!!erro.endereco} aria-describedby="e-end" /><em id="e-end">{erro.endereco}</em></label>}
        <fieldset className="opcoes"><legend>Pagamento na entrega ou no balcão</legend><div className="linha">{['Pix', 'Cartão', 'Dinheiro'].map(x => <label key={x} className={d.pag === x ? 'sel' : ''}><input type="radio" name="pag" checked={d.pag === x} onChange={() => campo('pag', x)} /><span>{x}</span></label>)}</div></fieldset>
        {d.pag === 'Dinheiro' && <label className="campo"><span>Troco para quanto? (opcional)</span><input inputMode="decimal" value={d.troco} onChange={e => campo('troco', e.target.value)} placeholder="R$ 200" /></label>}
        <p className="miudo">Seus dados ficam só nesta página. Nada é enviado.</p>
      </form>}
      {et === 'zap' && <><p className="faixa">Simulação. Nenhuma mensagem sai deste site.</p><div className="zap" aria-label="Conversa simulada"><div className="zt"><i>F</i><span><b>{LOJA.nome}</b><small>conversa de demonstração</small></span></div>
        <div className="zc"><p className={`bolha sai ${enviado ? 'foi' : 'rasc'}`}>{pedido.current.split('\n').map((l, n) => <React.Fragment key={n}>{l.startsWith('*') ? <b>{l.replace(/\*/g, '')}</b> : l}<br /></React.Fragment>)}<small>{enviado ? 'enviada na simulação' : 'rascunho'}</small></p>
          <div aria-live="polite">{enviado === 1 && <p className="bolha ent dig"><i /><i /><i /><span className="so-leitor">Digitando</span></p>}{enviado === 2 && <p className="bolha ent">Olá, {d.nome.trim()}! Recebemos seu pedido e ele já entrou na fila do forno. {modo === 'delivery' ? 'Chega em 40 a 60 minutos.' : 'Fica pronto em 20 a 30 minutos.'}<br /><small>resposta de exemplo</small></p>}</div></div></div></>}
    </div>
    {et === 'itens' && <Aviso />}
    {(itens.length > 0 || et === 'zap') && <div className="resumo">
      {et !== 'zap' && <><dl><div><dt>Subtotal</dt><dd><Preco v={t.subtotal} /></dd></div><div><dt>{modo === 'delivery' ? 'Entrega' : 'Retirada'}</dt><dd>{t.frete ? <Preco v={t.frete} /> : modo === 'delivery' ? 'grátis' : 'sem taxa'}</dd></div><div className="tt"><dt>Total</dt><dd><Preco v={t.total} /></dd></div></dl>
        {modo === 'delivery' && !t.gratis && <p className="miudo">Faltam {brl(falta)} para a entrega sair grátis.</p>}</>}
      {et === 'itens' && <button className="bt cheio largo" onClick={() => setEt('dados')}>Continuar</button>}
      {et === 'dados' && <button className="bt cheio largo" form="f-dados">Revisar mensagem</button>}
      {et === 'zap' && enviado < 2 && <><button className="bt zapb largo" onClick={envia} disabled={!!enviado}>{LOJA.whatsapp ? 'Enviar no WhatsApp' : 'Simular envio no WhatsApp'}</button><button className="bt largo" onClick={copia}>{copiou || 'Copiar mensagem'}</button></>}
      {et === 'zap' && enviado === 2 && <button className="bt cheio largo" onClick={sair}>Concluir</button>}
    </div>}
  </div></dialog>;
}
