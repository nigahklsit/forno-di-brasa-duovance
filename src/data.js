// Conteúdo do cardápio. Todos os preços são fictícios (site demonstrativo).
export const LOJA = {
  nome: 'Forno di Brasa',
  // Deixe vazio enquanto for demonstração. Com um número (só dígitos, com DDI),
  // o botão final passa a abrir o WhatsApp de verdade.
  whatsapp: '',
  taxaEntrega: 9.9,
  freteGratisAcima: 150,
};

export const TAMANHOS = [
  { id: 'P', nome: 'Broto', cm: 25, fatias: 4, fator: 0.55 },
  { id: 'M', nome: 'Média', cm: 30, fatias: 6, fator: 0.8 },
  { id: 'G', nome: 'Grande', cm: 35, fatias: 8, fator: 1 },
];

export const BORDAS = [
  { id: 'fina', nome: 'Tradicional', preco: 0 },
  { id: 'requeijao', nome: 'Requeijão cremoso', preco: 14, tipo: 'salgada' },
  { id: 'cheddar', nome: 'Cheddar', preco: 14, tipo: 'salgada' },
];

export const ADICIONAIS = [
  { id: 'mussarela', nome: 'Mussarela de búfala', preco: 12, img: 'i-mussarela', tipo: 'salgada' },
  { id: 'cogumelos', nome: 'Cogumelos', preco: 9, img: 'i-cogumelos', tipo: 'salgada' },
  { id: 'cru', nome: 'Presunto cru', preco: 16, img: 'i-presunto', tipo: 'salgada' },
  { id: 'pepperoni', nome: 'Pepperoni', preco: 11, img: 'i-pepperoni', tipo: 'salgada' },
  { id: 'azeitonas', nome: 'Azeitonas pretas', preco: 6, img: 'i-azeitonas', tipo: 'salgada' },
  { id: 'rucula', nome: 'Rúcula', preco: 6, img: 'i-rucula', tipo: 'salgada' },
  { id: 'parmesao', nome: 'Parmesão em lascas', preco: 10, img: 'i-parmesao', tipo: 'salgada' },
  { id: 'alho', nome: 'Alho assado', preco: 6, img: 'i-alho', tipo: 'salgada' },
  { id: 'pimentao', nome: 'Pimentão na brasa', preco: 8, img: 'i-pimentao', tipo: 'salgada' },
  { id: 'cebola', nome: 'Cebola roxa', preco: 5, img: 'i-cebola', tipo: 'salgada' },
];

export const CATEGORIAS = [
  { id: 'tradicionais', nome: 'Tradicionais', nota: 'Molho de tomate, mussarela e as receitas que todo mundo conhece.' },
  { id: 'especiais', nome: 'Especiais', nota: 'Queijos cremosos, presunto cru e folhas frescas depois do forno.' },
  { id: 'sobremesas', nome: 'Sobremesas', nota: 'Tortas e brownies para fechar a noite.' },
  { id: 'bebidas', nome: 'Bebidas', nota: 'Servidas geladas. Drinks alcoólicos só para maiores de 18 anos.' },
  { id: 'acompanhamentos', nome: 'Acompanhamentos', nota: 'Para abrir a mesa ou fechar a noite.' },
  { id: 'combos', nome: 'Combos', nota: 'Pizza grande e acompanhamentos por um preço fechado.' },
];

const P = (id, cat, nome, desc, preco) => ({ id, cat, nome, desc, preco, tipo: 'salgada', pizza: true, img: `d-${id}` });
export const PIZZAS = [
  P('margherita', 'tradicionais', 'Margherita', 'Molho de tomate, mussarela em lascas e manjericão.', 62),
  P('pepperoni', 'tradicionais', 'Pepperoni', 'Pepperoni, mussarela, pimentão e ervas.', 69),
  P('napolitana', 'tradicionais', 'Napolitana', 'Mussarela, tomate em cubos e orégano.', 64),
  P('portuguesa', 'tradicionais', 'Portuguesa', 'Ovo, azeitonas pretas, mussarela e orégano.', 72),
  P('casa', 'tradicionais', 'Da Casa', 'Pepperoni, cogumelos, presunto, milho e cebola roxa.', 78),
  P('burrata', 'especiais', 'Burrata e Rúcula', 'Burrata rasgada e rúcula fresca sobre molho de tomate.', 89),
  P('crudo', 'especiais', 'Crudo Picante', 'Presunto cru, pimenta verde, rúcula e manjericão.', 86),
  P('bufalina', 'especiais', 'Bufalina', 'Mussarela de búfala derretida, tomate e manjericão.', 79),
];

const X = (id, cat, nome, desc, preco) => ({ id, cat, nome, desc, preco, img: `f-${id}` });
export const EXTRAS = [
  X('agua', 'bebidas', 'Água com gás', 'Garrafa de 300 ml.', 7),
  X('cola', 'bebidas', 'Cola com limão', 'Lata de 350 ml, copo com gelo e limão.', 9),
  X('spritz', 'bebidas', 'Spritz de laranja', 'Bitter de laranja, espumante e água com gás. Contém álcool.', 32),
  X('limoncello', 'bebidas', 'Spritz de limoncello', 'Limoncello, espumante e hortelã. Contém álcool.', 32),
  X('caipirinha', 'bebidas', 'Caipirinha', 'Cachaça, limão e açúcar. Contém álcool.', 26),
  X('negroni', 'bebidas', 'Negroni', 'Gim, vermute tinto e bitter. Contém álcool.', 34),
  X('salada', 'acompanhamentos', 'Salada Caesar', 'Alface romana, croutons da casa e parmesão.', 34),
  X('batatas', 'acompanhamentos', 'Batatas com parmesão', 'Assadas no forno e cobertas com queijo ralado.', 29),
  X('pao', 'acompanhamentos', 'Pão da casa', 'Fermentação longa, casca grossa e miolo aberto.', 22),
  X('tabua', 'acompanhamentos', 'Tábua de queijo', 'Queijo curado em pedaços com sementes de romã.', 42),
  X('azeitonas', 'acompanhamentos', 'Azeitonas pretas', 'Porção temperada com azeite e ervas.', 18),
  X('merengue', 'sobremesas', 'Torta merengada', 'Creme cítrico e merengue tostado. Fatia.', 24),
  X('caramelo', 'sobremesas', 'Brownie com caramelo', 'Sorvete de creme e calda quente de caramelo.', 28),
  X('frutas', 'sobremesas', 'Torta de frutas vermelhas', 'Massa amanteigada, figo e amora.', 26),
  X('brownie', 'sobremesas', 'Brownie com sorvete', 'Chocolate meio amargo e duas bolas de sorvete.', 27),
];

export const COMBOS = [
  { id: 'c-dois', cat: 'combos', combo: true, nome: 'Noite a dois', desc: '1 pizza grande tradicional e 2 bebidas sem álcool.', preco: 79, img: 'd-margherita', img2: 'f-cola',
    escolhas: [{ id: 'pizza', nome: 'Pizza grande', de: ['tradicionais'] }, { id: 'b1', nome: 'Bebida 1', ids: ['agua', 'cola'] }, { id: 'b2', nome: 'Bebida 2', ids: ['agua', 'cola'] }] },
  { id: 'c-mesa', cat: 'combos', combo: true, nome: 'Mesa cheia', desc: '2 pizzas grandes, uma tradicional e uma especial, e 1 acompanhamento.', preco: 169, img: 'd-casa', img2: 'd-burrata',
    escolhas: [{ id: 'pizza', nome: 'Pizza tradicional', de: ['tradicionais'] }, { id: 'pizza2', nome: 'Pizza especial', de: ['especiais'] }, { id: 'ac', nome: 'Acompanhamento', ids: ['salada', 'batatas', 'pao'] }] },
  { id: 'c-doce', cat: 'combos', combo: true, nome: 'Do salgado ao doce', desc: '1 pizza grande especial e 2 sobremesas.', preco: 119, img: 'd-crudo', img2: 'f-caramelo',
    escolhas: [{ id: 'pizza', nome: 'Pizza especial', de: ['especiais'] }, { id: 's1', nome: 'Sobremesa 1', de: ['sobremesas'] }, { id: 's2', nome: 'Sobremesa 2', de: ['sobremesas'] }] },
];

export const PRODUTOS = [...PIZZAS, ...EXTRAS, ...COMBOS];
export const porId = Object.fromEntries(PRODUTOS.map(p => [p.id, p]));

// Sabores da abertura: textura 3D + ingredientes que flutuam ao redor.
export const VITRINE = [
  { id: 'margherita', flutua: ['tomate', 'manjericao', 'manjericao2', 'tomate', 'manjericao', 'alho'] },
  { id: 'casa', flutua: ['cogumelo', 'tomate', 'salame', 'cogumelo', 'manjericao2', 'tomate'] },
  { id: 'burrata', flutua: ['tomate', 'manjericao2', 'alho', 'tomate', 'manjericao', 'alho'] },
  { id: 'crudo', flutua: ['parmesao', 'manjericao', 'tomate', 'parmesao2', 'manjericao2', 'tomate'] },
  { id: 'bufalina', flutua: ['tomate', 'manjericao', 'alho', 'tomate', 'manjericao2', 'tomate'] },
];
