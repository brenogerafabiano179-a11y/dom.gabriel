import type { Product } from "@/types/catalog";

/**
 * Produtos reais, levantados dos destaques do Instagram @usedomgabriell (dez/2026).
 * Preço `null` = a loja ainda não divulgou o valor → a vitrine mostra "Consulte o valor".
 * Fotos: prints dos stories, em /public/images/products/.
 */
const IMG = "/images/products";
const ROUPAS = ["P", "M", "G", "GG"];
const CALCADOS = ["38", "39", "40", "41", "42", "43", "44"];

export const products: Product[] = [
  // ───────────── CAMISAS ─────────────
  {
    id: "p01", slug: "camiseta-basica-mormaii", name: "Camiseta Básica Mormaii", brand: "Mormaii",
    categoryId: "camisas", price: 79.9, images: [`${IMG}/mormaii-basica.jpg`], sizes: ROUPAS,
    colors: ["Branca", "Salmão"], featured: true, active: true, createdAt: "2026-06-20",
    description: "Básica de algodão com etiqueta Mormaii bordada no peito. Peça coringa para o dia a dia.",
  },
  {
    id: "p02", slug: "camiseta-mormaii-estampada", name: "Camiseta Mormaii Estampada", brand: "Mormaii",
    categoryId: "camisas", price: 99.9, priceTo: 114.9, images: [`${IMG}/mormaii-estampada.jpg`], sizes: ROUPAS,
    colors: ["Preta", "Marinho", "Mescla"], featured: true, active: true, createdAt: "2026-03-15",
    description: "Linha estampada Mormaii. O valor varia conforme a estampa: de R$ 99,90 a R$ 114,90.",
  },
  {
    id: "p03", slug: "t-shirt-elemento-zero", name: "T-shirt Elemento Zero", brand: "Elemento Zero",
    categoryId: "camisas", price: 89.99, promotionalPrice: 76.66, images: [`${IMG}/elemento-zero-marrom.jpg`],
    sizes: ROUPAS, colors: ["Marrom", "Preta", "Branca", "Verde militar"], featured: true, active: true,
    createdAt: "2026-06-01", description: "Estampa geométrica frontal com o brasão da marca. Caimento moderno.",
  },
  {
    id: "p04", slug: "t-shirt-elemento-zero-amarela", name: "T-shirt Elemento Zero Estampa Costas", brand: "Elemento Zero",
    categoryId: "camisas", price: 89.99, promotionalPrice: 76.66, images: [`${IMG}/elemento-zero-amarela.jpg`],
    sizes: ROUPAS, colors: ["Amarela"], featured: false, active: true, createdAt: "2026-06-01",
    description: "Logo discreto no peito e ilustração em traço nas costas.",
  },
  {
    id: "p05", slug: "camiseta-basica-ogochi", name: "Camiseta Básica Ogochi", brand: "Ogochi",
    categoryId: "camisas", price: 79.99, cashPriceOverride: 75.0, images: [`${IMG}/ogochi-basica.jpg`],
    sizes: ROUPAS, colors: ["Laranja", "Verde", "Marinho"], featured: true, active: true, createdAt: "2026-08-20",
    description: "Básica Ogochi com gola contrastante. R$ 75,00 à vista ou R$ 79,99 a prazo.",
  },
  {
    id: "p06", slug: "camiseta-estonada", name: "Camiseta Estonada",
    categoryId: "camisas", price: 89.99, images: [`${IMG}/camiseta-estonada.jpg`], sizes: ["P"],
    featured: false, active: true, createdAt: "2026-09-25",
    description: "Lavagem estonada com toque macio e visual levemente envelhecido.",
  },
  {
    id: "p07", slug: "camiseta-sundek", name: "Camiseta Sundek", brand: "Sundek",
    categoryId: "camisas", price: 99.99, images: [`${IMG}/sundek-basica.jpg`], sizes: ROUPAS,
    colors: ["Off-white mesclado"], featured: false, active: true, createdAt: "2026-10-10",
    description: "Malha mesclada com patch de couro no peito.",
  },
  {
    id: "p08", slug: "camisa-dry-fit-brasil", name: "Camisa Dry Fit Brasil",
    categoryId: "camisas", price: 49.99, images: [`${IMG}/dry-fit-brasil.jpg`], sizes: ["M", "G", "GG"],
    colors: ["Branca"], featured: true, active: true, createdAt: "2026-10-25",
    description: "Tecido respirável, leve e confortável. Estampa Brasil no peito. Tamanhos M ao GG.",
  },
  {
    id: "p09", slug: "camisa-floral-manga-curta", name: "Camisa Floral Manga Curta",
    categoryId: "camisas", price: null, images: [`${IMG}/camisa-floral.jpg`], sizes: ROUPAS,
    featured: false, active: true, createdAt: "2026-03-01",
    description: "Camisa de botão com estampa floral em tom claro. Ideal para dias quentes.",
  },

  // ───────────── REGATAS ─────────────
  {
    id: "p10", slug: "regata-texturizada", name: "Regata Texturizada",
    categoryId: "regatas", price: 99.99, images: [`${IMG}/regata-texturizada.jpg`], sizes: ROUPAS,
    colors: ["Off-white"], featured: true, active: true, createdAt: "2026-10-20",
    description: "Malha texturizada listrada com patch de couro no peito.",
  },

  // ───────────── POLO ─────────────
  {
    id: "p11", slug: "polo-listrada", name: "Polo Listrada",
    categoryId: "polo", price: null, images: [`${IMG}/polo-listrada.jpg`], sizes: ROUPAS,
    featured: true, active: true, createdAt: "2026-02-01",
    description: "Polo em piquet com listras em azul-marinho, bege e verde.",
  },
  {
    id: "p12", slug: "polo-lisa", name: "Polo Lisa",
    categoryId: "polo", price: null, images: [`${IMG}/polo-lisa.jpg`], sizes: ROUPAS,
    colors: ["Grafite"], featured: false, active: true, createdAt: "2026-02-01",
    description: "Polo lisa com textura discreta e acabamento na gola e nas mangas.",
  },
  {
    id: "p13", slug: "polo-dom", name: "Polo DOM", brand: "DOM · Marca própria",
    categoryId: "polo", price: null, images: [`${IMG}/polo-dom.jpg`], sizes: ROUPAS,
    colors: ["Branca", "Bege", "Vermelha", "Marrom", "Preta"], featured: true, active: true, createdAt: "2026-02-10",
    description: "A polo da casa. Marca própria Dom Gabriel, em várias cores.",
  },

  // ───────────── SOCIAL ─────────────
  {
    id: "p14", slug: "camisa-social-paco", name: "Camisa Social Paco", brand: "Paco",
    categoryId: "social", price: 349.99, images: [`${IMG}/social-paco.jpg`], sizes: ROUPAS,
    colors: ["Off-white listrada"], featured: true, active: true, createdAt: "2026-06-05",
    description: "Camisa social de manga longa com listras finas. Elegância para qualquer ocasião.",
  },

  // ───────────── BERMUDAS ─────────────
  {
    id: "p15", slug: "bermuda-linho-bege", name: "Bermuda de Linho Bege",
    categoryId: "bermudas", price: 149.99, images: [`${IMG}/bermuda-linho-bege.jpg`], sizes: ROUPAS,
    featured: true, active: true, createdAt: "2026-10-15",
    description: "Linho com cordão em algodão cru e etiqueta de couro.",
  },
  {
    id: "p16", slug: "bermuda-linho-azul", name: "Bermuda de Linho Azul",
    categoryId: "bermudas", price: 149.99, images: [`${IMG}/bermuda-linho-azul.jpg`], sizes: ROUPAS,
    featured: true, active: true, createdAt: "2026-10-15",
    description: "Linho azul com cordão em algodão cru e etiqueta de couro.",
  },
  {
    id: "p17", slug: "bermuda-linho-branca", name: "Bermuda de Linho Branca",
    categoryId: "bermudas", price: 149.99, images: [`${IMG}/bermuda-linho-branca.jpg`], sizes: ROUPAS,
    featured: false, active: true, createdAt: "2026-10-15",
    description: "Linho claro, fresco e versátil.",
  },
  {
    id: "p18", slug: "bermuda-estampada-floral", name: "Bermuda Estampada Floral",
    categoryId: "bermudas", price: 149.99, images: [`${IMG}/bermuda-floral.jpg`], sizes: ROUPAS,
    featured: false, active: true, createdAt: "2026-10-15",
    description: "Estampa de folhagens sobre fundo verde-sálvia.",
  },
  {
    id: "p19", slug: "short-linho", name: "Short Linho",
    categoryId: "bermudas", price: 129.99, images: [`${IMG}/short-linho.jpg`], sizes: ROUPAS,
    colors: ["Off-white", "Rosa", "Cinza"], featured: false, active: true, createdAt: "2026-06-15",
    description: "Novidade da coleção. Linho leve com cós elástico.",
  },
  {
    id: "p20", slug: "bermuda-brim-dom", name: "Bermuda Brim DOM", brand: "DOM · Marca própria",
    categoryId: "bermudas", price: 135.99, images: [`${IMG}/bermuda-brim-dom.jpg`], sizes: ["40"],
    colors: ["Azul claro"], featured: false, active: true, createdAt: "2026-09-20",
    description: "Bermuda de brim com botão personalizado DOM.",
  },

  // ───────────── CALÇADOS ─────────────
  {
    id: "p21", slug: "tenis-casual-branco", name: "Tênis Casual Branco",
    categoryId: "calcados", price: null, images: [`${IMG}/tenis-branco.jpg`], sizes: CALCADOS,
    featured: true, active: true, createdAt: "2026-01-20",
    description: "Tênis branco com solado alto e detalhes em camurça.",
  },
  {
    id: "p22", slug: "tenis-casual-preto", name: "Tênis Casual Preto",
    categoryId: "calcados", price: null, images: [`${IMG}/tenis-preto.jpg`], sizes: CALCADOS,
    featured: false, active: true, createdAt: "2026-01-20",
    description: "Tênis preto com solado branco. Combina com tudo.",
  },
  {
    id: "p23", slug: "sapatenis-marrom", name: "Sapatênis Marrom",
    categoryId: "calcados", price: null, images: [`${IMG}/sapatenis-marrom.jpg`], sizes: CALCADOS,
    featured: false, active: true, createdAt: "2026-01-20",
    description: "Couro marrom com solado creme. Do casual ao arrumado.",
  },

  // ───────────── CHINELOS ─────────────
  {
    id: "p24", slug: "chinelo-colcci", name: "Chinelo Colcci", brand: "Colcci",
    categoryId: "chinelos", price: null, images: [`${IMG}/chinelo-colcci.jpg`],
    sizes: ["37/38", "39/40", "41/42", "43/44"], featured: false, active: true, createdAt: "2026-03-25",
    description: "Chinelo Colcci com palmilha estampada.",
  },

  // ───────────── ACESSÓRIOS ─────────────
  {
    id: "p25", slug: "carteira-polo-sul-marrom", name: "Carteira de Couro Marrom", brand: "Polo Sul",
    categoryId: "acessorios", price: null, images: [`${IMG}/carteira-marrom.jpg`], sizes: [],
    featured: false, active: true, createdAt: "2026-02-05",
    description: "Carteira de couro com fecho, da Polo Sul Acessórios em Couro.",
  },
  {
    id: "p26", slug: "carteira-polo-sul-preta", name: "Carteira de Couro Preta", brand: "Polo Sul",
    categoryId: "acessorios", price: null, images: [`${IMG}/carteira-preta.jpg`], sizes: [],
    featured: false, active: true, createdAt: "2026-02-05",
    description: "Carteira slim de couro preto.",
  },
];
