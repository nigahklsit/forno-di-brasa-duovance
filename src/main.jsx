import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LojaProvider, useLoja } from './loja.jsx';
import { totais } from './preco.js';
import Palco from './ui/Palco.jsx';
import { Ingredientes, Cardapio, MeioAMeio, Entrega, Duvidas, Final } from './ui/Secoes.jsx';
import Produto from './ui/Produto.jsx';
import Carrinho from './ui/Carrinho.jsx';
import { Icone, Aviso } from './ui/base.jsx';

const LINKS = [['#cardapio', 'Cardápio'], ['#meio-a-meio', 'Meio a meio'], ['#entrega', 'Entrega'], ['#duvidas', 'Dúvidas']];
function Topo() {
  const { itens, setGaveta, modo } = useLoja(), t = totais(itens, modo), [ab, setAb] = useState(false), [rolou, setRolou] = useState(false);
  useEffect(() => { const f = () => setRolou(scrollY > innerHeight * .75); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { if (!ab) return; const k = e => { if (e.key === 'Escape') setAb(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [ab]);
  return <header className={`topo ${rolou || ab ? 'solido' : ''}`}><a className="marca-n" href="#inicio">Forno di Brasa</a>
    <nav id="nav" className={ab ? 'aberto' : ''} aria-label="Principal">{LINKS.map(([h, n]) => <a key={h} href={h} onClick={() => setAb(false)}>{n}</a>)}</nav>
    <button className="sacola" data-sacola onClick={() => setGaveta(true)} aria-label={`Abrir carrinho, ${t.qtd} ${t.qtd === 1 ? 'item' : 'itens'}`}><Icone n="sacola" /><span>Carrinho</span>{t.qtd > 0 && <b key={t.qtd}>{t.qtd}</b>}</button>
    <button className="ham" aria-expanded={ab} aria-controls="nav" aria-label={ab ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAb(!ab)}><Icone n={ab ? 'x' : 'menu'} /></button></header>;
}
function Rodape() {
  const { leve, setLeve } = useLoja();
  return <footer className="rodape"><p className="rn">Forno di Brasa</p><div><p>Site demonstrativo criado pela <b>Duovance Digital</b>. A pizzaria, os preços e os prazos são fictícios.</p><p><a href="./creditos.html">Créditos das fotos</a></p></div>
    <button className="chave" role="switch" aria-checked={leve} onClick={() => setLeve(!leve)}><i />Modo leve, com menos animações</button></footer>;
}
const AvisoGeral = () => { const { gaveta } = useLoja(); return gaveta ? null : <Aviso />; };

function App() {
  const { leve } = useLoja();
  useEffect(() => { const r = () => ScrollTrigger.refresh(); document.fonts?.ready.then(r); addEventListener('load', r); return () => removeEventListener('load', r); }, [leve]);
  return <><a className="pular" href="#cardapio">Ir para o cardápio</a><Topo /><main><Palco /><Ingredientes /><Cardapio /><MeioAMeio /><Entrega /><Duvidas /><Final /></main><Rodape /><Produto /><Carrinho /><AvisoGeral /></>;
}
createRoot(document.getElementById('app')).render(<LojaProvider><App /></LojaProvider>);
