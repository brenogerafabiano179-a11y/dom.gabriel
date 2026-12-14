# Dom Gabriel — Vitrine Online

Vitrine digital da Dom Gabriel | Moda Masculina (São Gabriel da Palha — ES).
Desenvolvido por Growthfy Tech.

## Rodar
npm install
npm run dev        # http://localhost:3000
npm run build && npm start

Exportar estático (sem servidor): STATIC_EXPORT=1 npm run build → pasta out/

## Painel administrativo
- Endereço: /admin (primeiro acesso cria o administrador principal)
- Hoje em MODO DEMONSTRAÇÃO: dados salvos no navegador (IndexedDB). Ver docs/ATIVAR-BANCO-DE-DADOS.md
- Guia da equipe: docs/MANUAL-DA-EQUIPE.md
- Banco pronto para produção: supabase/schema.sql

## Onde editar
- src/config/store.ts  → nome, slogan, WhatsApp (⚠️ número provisório), Instagram, desconto, parcelas
- src/data/products.ts → produtos (preço null = "Consulte o valor")
- src/data/categories.ts / src/data/promotions.ts
- public/images/products/ → fotos
- public/brand/logo-dom-gabriel.png → trocar pela logo original em alta

## Links compartilháveis
- Categoria: /#bermudas  ou  /categoria/bermudas
- Produto:   /?produto=bermuda-linho-bege

## Regras de preço (src/lib/pricing.ts)
À vista = preço aplicável × 0,90 (exceto produtos com preço à vista próprio, ex.: Ogochi R$ 75,00).
Parcelado = preço aplicável ÷ 3, sem acumular o desconto.
