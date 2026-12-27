import { TAMANHOS, BORDAS, ADICIONAIS, porId, LOJA } from './data.js';

const c = v => Math.round(v * 100); // trabalha em centavos para não acumular erro
export const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const precoPizza = (id, tam) => Math.round(porId[id].preco * TAMANHOS.find(t => t.id === tam).fator);

/** Preço de uma unidade. Meio a meio cobra a média dos dois sabores. */
export function precoUnitario(it) {
  const p = porId[it.id];
  if (!p.pizza) return p.preco;
  let total = c(precoPizza(it.id, it.tam));
  if (it.meia) total = Math.round((total + c(precoPizza(it.meia, it.tam))) / 2);
  total += c(BORDAS.find(b => b.id === it.borda).preco);
  for (const a of it.adic) total += c(ADICIONAIS.find(x => x.id === a).preco);
  return total / 100;
}

export function totais(itens, modo) {
  const sub = itens.reduce((s, i) => s + c(precoUnitario(i)) * i.qtd, 0);
  const gratis = sub >= c(LOJA.freteGratisAcima);
  const frete = modo === 'delivery' && sub > 0 && !gratis ? c(LOJA.taxaEntrega) : 0;
  return { subtotal: sub / 100, frete: frete / 100, gratis, total: (sub + frete) / 100, qtd: itens.reduce((s, i) => s + i.qtd, 0) };
}

export function descreve(it) {
  const p = porId[it.id], l = [];
  if (p.pizza) {
    const t = TAMANHOS.find(x => x.id === it.tam);
    l.push(`${t.nome}, ${t.cm} cm`);
    if (it.borda !== 'fina') l.push(`Borda: ${BORDAS.find(b => b.id === it.borda).nome.toLowerCase()}`);
    if (it.adic.length) l.push(`Adicionais: ${it.adic.map(a => ADICIONAIS.find(x => x.id === a).nome.toLowerCase()).join(', ')}`);
  }
  if (p.combo) for (const e of p.escolhas) l.push(`${e.nome}: ${porId[it.esc[e.id]].nome}`);
  if (it.obs) l.push(`Obs.: ${it.obs}`);
  return l;
}
export const titulo = it => it.meia ? `Meia ${porId[it.id].nome}, meia ${porId[it.meia].nome}` : porId[it.id].nome;
export const chave = it => JSON.stringify([it.id, it.meia, it.tam, it.borda, [...(it.adic || [])].sort(), it.esc, it.obs]);

export function mensagem(itens, d) {
  const t = totais(itens, d.modo), L = [`*Novo pedido: ${LOJA.nome}*`, ''];
  for (const i of itens) { L.push(`${i.qtd}x ${titulo(i)} (${brl(precoUnitario(i) * i.qtd)})`); for (const x of descreve(i)) L.push(`   ${x}`); }
  L.push('', `Subtotal: ${brl(t.subtotal)}`);
  if (d.modo === 'delivery') L.push(`Entrega: ${t.frete ? brl(t.frete) : 'grátis'}`);
  L.push(`*Total: ${brl(t.total)}*`, '', `Nome: ${d.nome}`);
  L.push(d.modo === 'delivery' ? `Entregar em: ${d.endereco}` : 'Vou retirar no balcão');
  L.push(`Pagamento: ${d.pag}${d.pag === 'Dinheiro' && d.troco ? `, troco para ${d.troco}` : ''}`);
  return L.join('\n');
}
