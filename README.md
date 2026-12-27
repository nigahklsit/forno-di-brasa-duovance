# Forno di Brasa

Site demonstrativo da Duovance Digital. React, Three.js e GSAP, sem servidor e sem serviços pagos.

## Publicar no Netlify

- **Sem instalar nada:** abra app.netlify.com/projects/forno-di-brasa-duovance, entre em Deploys e arraste a pasta `dist`.
- **Pelo GitHub:** envie o projeto e conecte o repositório. O `netlify.toml` já define comando e pasta.

## Trabalhar no projeto

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # confere preços e imagens
npm run build   # gera a pasta dist
```

Requer Node 22 ou mais novo.

## Onde mudar

- `src/data.js`: produtos, preços, adicionais, combos e taxa de entrega.
- `src/data.js`, campo `whatsapp`: vazio na demonstração. Com um número (só dígitos, com 55 e DDD), o botão final passa a abrir o WhatsApp. Ajuste também os textos que dizem "simulação" em `src/ui/Carrinho.jsx`.
- `src/estilo.css`: cores e tipografia, no início do arquivo.
- `index.html`: a página pede para não aparecer no Google (`noindex`). Remova a linha se quiser que apareça.

## Modos

O site escolhe sozinho entre a versão 3D e a leve. Para testar: `?modo=completo` ou `?modo=leve`.

As origens e licenças das imagens estão em `public/creditos.html`.
