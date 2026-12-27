import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { porId, PRODUTOS } from './data.js';
import { chave, titulo } from './preco.js';

const Ctx = createContext(null);
export const useLoja = () => useContext(Ctx);

const KEY = 'forno-di-brasa:carrinho';
const ler = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(i => porId[i.id] && i.qtd > 0) : []; } catch { return []; } };
const gravar = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* navegação privada: segue sem guardar */ } };

function red(s, a) {
  switch (a.t) {
    case 'add': {
      const k = chave(a.item), i = s.findIndex(x => chave(x) === k);
      return i >= 0 ? s.map((x, n) => n === i ? { ...x, qtd: Math.min(20, x.qtd + a.item.qtd) } : x) : [...s, { ...a.item, uid: a.uid }];
    }
    case 'qtd': return s.map(x => x.uid === a.uid ? { ...x, qtd: Math.min(20, Math.max(1, a.v)) } : x);
    case 'tira': return s.filter(x => x.uid !== a.uid);
    case 'volta': { const n = [...s]; n.splice(a.pos, 0, a.item); return n; }
    case 'zera': return [];
    default: return s;
  }
}

const movimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Aparelho fraco, economia de dados, sem WebGL ou preferência por menos movimento: versão leve. */
export function deveSerLeve() {
  const q = new URLSearchParams(location.search).get('modo'); if (q === 'leve') return true; if (q === 'completo') return false;
  try { const g = localStorage.getItem('forno-di-brasa:modo'); if (g) return g === 'leve'; } catch { /* sem armazenamento */ }
  if (movimento()) return true;
  const n = navigator; if (n.connection?.saveData || /(^|-)2g/.test(n.connection?.effectiveType || '')) return true;
  if ((n.deviceMemory || 8) <= 3 || (n.hardwareConcurrency || 8) <= 3) return true;
  try { const c = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!c) return true; c.getExtension('WEBGL_lose_context')?.loseContext(); } catch { return true; }
  return false;
}

export function LojaProvider({ children }) {
  const [itens, d] = useReducer(red, null, ler);
  const [leve, setLeveS] = useState(deveSerLeve);
  const [produto, setProduto] = useState(null);
  const [gaveta, setGaveta] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [modo, setModo] = useState('delivery');
  const seq = useRef(Date.now());
  useEffect(() => gravar(itens), [itens]);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 6000); return () => clearTimeout(t); }, [aviso]);
  useEffect(() => { document.documentElement.dataset.modo = leve ? 'leve' : 'completo'; }, [leve]);
  const v = useMemo(() => ({
    itens, leve, produto, gaveta, aviso, modo, setModo, setAviso,
    levePorOra: () => setLeveS(true),
    setLeve(x) { setLeveS(x); try { localStorage.setItem('forno-di-brasa:modo', x ? 'leve' : 'completo'); } catch { /* sem armazenamento */ } },
    add(item) { d({ t: 'add', item, uid: ++seq.current }); setAviso({ txt: `${titulo(item)} no carrinho`, acao: 'Abrir carrinho', fn: () => setGaveta(true) }); },
    qtd: (uid, q) => d({ t: 'qtd', uid, v: q }),
    tira(item) { const pos = itens.indexOf(item); d({ t: 'tira', uid: item.uid }); setAviso({ txt: `${titulo(item)}: removido`, acao: 'Desfazer', fn: () => d({ t: 'volta', pos, item }) }); },
    zera: () => d({ t: 'zera' }),
    abre: (id, extra) => setProduto({ id, ...extra }), fecha: () => setProduto(null), setGaveta,
  }), [itens, leve, produto, gaveta, aviso, modo]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export const novoItem = (id, x = {}) => { const p = porId[id]; return p.combo
  ? { id, qtd: 1, esc: Object.fromEntries(p.escolhas.map((e, n) => [e.id, opcoes(e)[Math.min(n > 1 ? 1 : 0, opcoes(e).length - 1)].id])), ...x }
  : p.pizza ? { id, meia: null, tam: 'G', borda: 'fina', adic: [], obs: '', qtd: 1, ...x } : { id, qtd: 1, ...x }; };
export const opcoes = e => e.ids ? e.ids.map(i => porId[i]) : PRODUTOS.filter(p => e.de.includes(p.cat));
export const src = n => `./img/${n}.webp`;
