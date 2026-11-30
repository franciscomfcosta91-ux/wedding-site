/**
 * Ivory Gazette editorial backlog (~250 topics).
 *
 * These are EDITORIAL HYPOTHESES: no search volumes, keyword difficulty or
 * traffic data are included. Real research data can be added later in
 * `docs/BACKLOG.md` or in this file (field `research`).
 *
 * Tuple: [English title, Portuguese title, type, intent, priority 1–5,
 *         lifecycle, tools?, monetisation?, market?]
 * `launch: true` marks the initial launch collection (§22).
 */
import type { CategoryKey, ToolKey } from "@/i18n/routes";
import type { ArticleType } from "@/lib/content/schema";

export type Intent = "informational" | "inspirational" | "commercial" | "news" | "planning" | "fashion" | "destination";
export type Lifecycle = "evergreen" | "trending";
export type Monetisation = "adsense" | "amazon" | "booking" | "product" | "tool";

type Row = [en: string, pt: string, type: ArticleType, intent: Intent, priority: 1 | 2 | 3 | 4 | 5, lifecycle: Lifecycle, tools?: ToolKey[], money?: Monetisation[], market?: string];

interface CategoryDefaults {
  sources: string;
  imagery: string;
  licensing: string;
}

export const categoryDefaults: Record<CategoryKey, CategoryDefaults> = {
  celebrity: {
    sources: "Official announcements and statements, authorised interviews, designer/house announcements, official venue information, established media (cited). Separate confirmed facts from speculation.",
    imagery: "Licensed editorial agency photo or official press image; otherwise licensed contextual imagery or a clearly labelled illustration.",
    licensing: "Never Instagram/Pinterest/competitor/agency images without a licence; never AI images depicting real people or real events.",
  },
  style: {
    sources: "Designer collections and press releases, bridal fashion week coverage, brand product pages (no invented sizes, materials or prices).",
    imagery: "Designer press images with permission, licensed stock, original flat lays.",
    licensing: "No Amazon product photos unless the programme allows it; credit every designer image.",
  },
  trends: {
    sources: "Bridal fashion weeks, designer collections, published industry/trend reports (cited), observed practice in Portugal — always separating observed developments from forecasts.",
    imagery: "Licensed stock, authorised supplier photos, AI conceptual moodboards (labelled).",
    licensing: "Label conceptual/AI images; never present them as real events or real suppliers' work.",
  },
  inspiration: {
    sources: "Owner's styling and event-production experience; supplier credits when authorised photos are used.",
    imagery: "Licensed stock, authorised supplier photos, AI conceptual moodboards (labelled); vertical 2:3 variants for Pinterest.",
    licensing: "Credit suppliers only with permission; label AI imagery.",
  },
  realWeddings: {
    sources: "Couple interview and written consent; authorised supplier credits.",
    imagery: "Photographer licence for editorial/commercial web use plus couple consent; protect guests and children.",
    licensing: "Do not publish without written publication rights; never invent couples.",
  },
  planning: {
    sources: "Real supplier quotes with region and date, official bodies (e.g. IRN for civil marriage in Portugal), owner's operational experience (identified as such).",
    imagery: "Licensed stock, original tables/diagrams, tool screenshots.",
    licensing: "Standard stock licence; no supplier photos without permission.",
  },
  lifestyle: {
    sources: "Cultural and etiquette references (cited), official traditions; present customs as options, not rules.",
    imagery: "Licensed stock.",
    licensing: "Standard stock licence.",
  },
  travel: {
    sources: "Official tourism boards, national weather services, official entry/visa rules (date-stamped); Booking.com links created manually.",
    imagery: "Licensed stock, hotel press images with permission.",
    licensing: "No hotel/Booking.com photos without permission; no invented prices, ratings or availability.",
  },
};

const LAUNCH = new Set<string>([
  "The Most Iconic Royal Wedding Dresses in History",
  "Celebrity Wedding Style: How to Recreate a Luxury Wedding Aesthetic",
  "Iconic Celebrity Wedding Venues Around the World",
  "Wedding Dress Styles: A Complete Guide",
  "Bridal Fashion Trends for 2027",
  "What to Wear to a Wedding as a Guest",
  "Groom Style Guide: Suit or Tuxedo?",
  "Wedding Guest Fashion by Season",
  "Timeless Bridal Accessories",
  "Wedding Trends for 2027",
  "25 Affordable Wedding Decoration Ideas",
  "Elegant Wedding Colour Palettes",
  "Wedding Table Decoration Ideas",
  "Wedding Lighting Ideas",
  "Minimalist Wedding Inspiration",
  "How Much Does a Wedding Cost in Portugal in 2027?",
  "Wedding Cost for 100 Guests",
  "Ultimate Wedding Planning Checklist",
  "Hidden Wedding Costs",
  "Questions to Ask Your Wedding Venue",
  "How to Create a Wedding Day Timeline",
  "How Much Alcohol to Buy for a Wedding",
  "How Much Money to Give as a Wedding Gift",
  "Romantic Marriage Proposal Ideas",
  "Wedding Anniversary Gifts by Year",
  "Wedding Etiquette Every Guest Should Know",
  "Getting Married in Portugal: A Complete Guide",
  "Best Honeymoon Destinations by Month",
  "Romantic Destinations in Europe",
  "How to Plan an Affordable Honeymoon",
]);

const A: Monetisation = "adsense", Z: Monetisation = "amazon", B: Monetisation = "booking", P: Monetisation = "product", T: Monetisation = "tool";

export const topicsByCategory: Record<CategoryKey, Row[]> = {
  // Style & Beauty — 50 (20%)
  style: [
    ["Wedding Dress Styles: A Complete Guide", "Estilos de vestido de noiva: o guia completo", "style", "fashion", 1, "evergreen", [], [A]],
    ["What to Wear to a Wedding as a Guest", "O que vestir num casamento como convidada ou convidado", "style", "fashion", 1, "evergreen", [], [A, Z]],
    ["Groom Style Guide: Suit or Tuxedo?", "Guia de estilo do noivo: fato ou smoking?", "style", "fashion", 1, "evergreen", [], [A, Z]],
    ["Wedding Guest Fashion by Season", "O que vestir num casamento em cada estação", "style", "fashion", 1, "evergreen", [], [A, Z]],
    ["Timeless Bridal Accessories", "Acessórios de noiva intemporais", "roundup", "commercial", 1, "evergreen", [], [Z, A]],
    ["Wedding Dress Necklines Explained", "Decotes de vestido de noiva explicados", "style", "fashion", 2, "evergreen", [], [A]],
    ["Wedding Dress Fabrics: A Practical Guide", "Tecidos para vestido de noiva: guia prático", "reference", "fashion", 2, "evergreen", [], [A]],
    ["Minimalist Wedding Dresses", "Vestidos de noiva minimalistas", "style", "fashion", 2, "evergreen", [], [A]],
    ["Lace Wedding Dresses: Styles and Care", "Vestidos de noiva em renda: estilos e cuidados", "style", "fashion", 3, "evergreen", [], [A]],
    ["Vintage Wedding Dresses: Eras and Silhouettes", "Vestidos de noiva vintage: épocas e silhuetas", "style", "fashion", 3, "evergreen", [], [A]],
    ["Modern Wedding Dress Ideas", "Vestidos de noiva modernos", "style", "fashion", 3, "evergreen", [], [A]],
    ["How to Choose a Wedding Veil", "Como escolher o véu de noiva", "style", "fashion", 2, "evergreen", [], [A, Z]],
    ["Bridal Shoes: Comfort and Style", "Sapatos de noiva: conforto e estilo", "roundup", "commercial", 2, "evergreen", [], [Z, A]],
    ["Bridal Jewellery Guide", "Guia de joias para noivas", "style", "commercial", 2, "evergreen", [], [Z, A]],
    ["Engagement Ring Styles Explained", "Estilos de anel de noivado explicados", "reference", "commercial", 2, "evergreen", [], [A]],
    ["Wedding Band Guide: Metals and Finishes", "Guia de alianças: metais e acabamentos", "reference", "commercial", 3, "evergreen", [], [A]],
    ["Bridal Hairstyles by Neckline", "Penteados de noiva por decote", "style", "fashion", 2, "evergreen", [], [A]],
    ["Bridal Make-up Timeline and Trial", "Maquilhagem de noiva: prova e calendário", "guide", "planning", 3, "evergreen", ["timeline"], [A]],
    ["Skincare Plan Before the Wedding", "Plano de cuidados de pele antes do casamento", "guide", "fashion", 4, "evergreen", [], [Z, A]],
    ["Bridal Fashion Week: How Collections Reach Shops", "Semanas de moda nupcial: das coleções às lojas", "feature", "informational", 4, "evergreen", [], [A]],
    ["Black Tie Dress Code Explained", "Dress code black tie explicado", "reference", "fashion", 2, "evergreen", [], [A, Z]],
    ["Cocktail Attire for Weddings", "Traje cocktail para casamentos", "style", "fashion", 2, "evergreen", [], [A, Z]],
    ["Garden Wedding Outfits", "Looks para casamentos no jardim", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Beach Wedding Outfits", "Looks para casamentos na praia", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Comfortable Wedding Guest Shoes", "Sapatos confortáveis para convidados", "roundup", "commercial", 3, "evergreen", [], [Z, A]],
    ["Wedding Guest Accessories", "Acessórios para convidados de casamento", "roundup", "commercial", 3, "evergreen", [], [Z, A]],
    ["Wedding Guest Suits for Men", "Fatos para convidados de casamento", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Colours to Avoid as a Wedding Guest", "Cores a evitar como convidada", "reference", "fashion", 3, "evergreen", [], [A]],
    ["Summer Wedding Suits", "Fatos de noivo para casamentos de verão", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Winter Wedding Suits", "Fatos de noivo para casamentos de inverno", "style", "fashion", 4, "evergreen", [], [A, Z]],
    ["Groom Suit Colours", "Cores de fato para o noivo", "style", "fashion", 3, "evergreen", [], [A]],
    ["Destination Wedding Outfits", "Looks para casamentos de destino", "style", "fashion", 3, "evergreen", [], [A, Z, B]],
    ["Wedding Shoes for Men", "Sapatos de noivo", "roundup", "commercial", 4, "evergreen", [], [Z]],
    ["Groom Accessories Guide", "Acessórios do noivo", "roundup", "commercial", 3, "evergreen", [], [Z, A]],
    ["Wedding Watches: Classic Choices", "Relógios para o dia do casamento", "roundup", "commercial", 5, "evergreen", [], [Z]],
    ["Cufflinks and Ties: Finishing Touches", "Botões de punho e gravatas: os detalhes finais", "roundup", "commercial", 4, "evergreen", [], [Z]],
    ["Bow Tie or Tie?", "Laço ou gravata?", "style", "fashion", 4, "evergreen", [], [A, Z]],
    ["Groomsmen Styling Ideas", "Ideias de estilo para padrinhos", "style", "fashion", 4, "evergreen", [], [A, Z]],
    ["Bridesmaid Dress Ideas", "Ideias de vestidos para damas de honor", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Mismatched Bridesmaid Dresses", "Damas de honor com vestidos diferentes", "style", "fashion", 4, "evergreen", [], [A]],
    ["Mother of the Bride Outfits", "Looks para a mãe da noiva", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Second Wedding Dresses and Reception Looks", "Segundo vestido e looks para a festa", "style", "fashion", 4, "evergreen", [], [A]],
    ["Civil Ceremony Outfits", "O que vestir num casamento civil", "style", "fashion", 3, "evergreen", [], [A, Z]],
    ["Plus-Size Bridal Style Guide", "Guia de estilo nupcial em tamanhos grandes", "style", "fashion", 3, "evergreen", [], [A]],
    ["Sustainable Bridal Fashion", "Moda nupcial sustentável", "feature", "fashion", 4, "evergreen", [], [A]],
    ["Renting vs Buying a Wedding Dress", "Alugar ou comprar o vestido de noiva", "guide", "planning", 3, "evergreen", ["budget"], [A]],
    ["Wedding Dress Alterations: What to Expect", "Ajustes do vestido de noiva: o que esperar", "guide", "planning", 4, "evergreen", ["checklist"], [A]],
    ["Bridal Hair Accessories", "Acessórios de cabelo para noivas", "roundup", "commercial", 4, "evergreen", [], [Z]],
    ["Wedding Perfume: Choosing a Signature Scent", "Perfume de noiva: escolher uma assinatura", "style", "commercial", 5, "evergreen", [], [Z, A]],
    ["Wedding Nails Ideas", "Ideias de unhas para noivas", "inspiration", "inspirational", 5, "evergreen", [], [A]],
  ],
  // Planning & Budget — 50 (20%)
  planning: [
    ["How Much Does a Wedding Cost in Portugal in 2027?", "Quanto custa um casamento em Portugal em 2027?", "guide", "planning", 1, "evergreen", ["budget", "costPerGuest"], [A, P, T], "Portugal"],
    ["Wedding Cost for 100 Guests", "Quanto custa um casamento para 100 convidados", "guide", "planning", 1, "evergreen", ["costPerGuest", "budget"], [A, T], "Portugal"],
    ["Ultimate Wedding Planning Checklist", "Checklist completa para planear o casamento", "guide", "planning", 1, "evergreen", ["checklist"], [P, A, T]],
    ["Hidden Wedding Costs", "Custos escondidos de um casamento", "guide", "planning", 1, "evergreen", ["budget"], [A, P], "Portugal"],
    ["Questions to Ask Your Wedding Venue", "Perguntas a fazer ao espaço do casamento", "guide", "planning", 1, "evergreen", ["costPerGuest"], [A, P]],
    ["How to Create a Wedding Day Timeline", "Como fazer o cronograma do dia do casamento", "guide", "planning", 1, "evergreen", ["timeline"], [T, P, A]],
    ["How Much Alcohol to Buy for a Wedding", "Quantas bebidas comprar para um casamento", "guide", "planning", 1, "evergreen", ["drinks"], [T, A]],
    ["Wedding Cost for 50 Guests", "Quanto custa um casamento para 50 convidados", "guide", "planning", 2, "evergreen", ["costPerGuest", "budget"], [A, T], "Portugal"],
    ["Wedding Cost for 150 Guests", "Quanto custa um casamento para 150 convidados", "guide", "planning", 2, "evergreen", ["costPerGuest", "budget"], [A, T], "Portugal"],
    ["Wedding Budget Breakdown", "Como distribuir o orçamento do casamento", "guide", "planning", 2, "evergreen", ["budget"], [P, A, T]],
    ["How to Plan a Wedding on a Budget", "Como fazer um casamento económico", "guide", "planning", 2, "evergreen", ["budget"], [A, Z]],
    ["Wedding Venue Pricing Explained", "Preços de espaços para casamento explicados", "guide", "planning", 2, "evergreen", ["costPerGuest"], [A], "Portugal"],
    ["Wedding Catering Costs Explained", "Preço do catering de casamento explicado", "guide", "planning", 2, "evergreen", ["costPerGuest", "drinks"], [A, T], "Portugal"],
    ["How to Plan a Wedding in 12 Months", "Como planear um casamento em 12 meses", "guide", "planning", 2, "evergreen", ["checklist"], [P, A]],
    ["How to Plan a Wedding in 6 Months", "Como planear um casamento em 6 meses", "guide", "planning", 2, "evergreen", ["checklist"], [P, A]],
    ["How to Choose a Wedding Venue", "Como escolher o espaço do casamento", "guide", "planning", 2, "evergreen", [], [A, B]],
    ["How to Create a Wedding Seating Plan", "Como fazer o plano de mesas do casamento", "guide", "planning", 2, "evergreen", [], [P, A]],
    ["How to Build a Wedding Guest List", "Como fazer a lista de convidados", "guide", "planning", 2, "evergreen", [], [P, A]],
    ["Common Wedding Planning Mistakes", "Erros comuns no planeamento do casamento", "feature", "planning", 2, "evergreen", ["checklist"], [A]],
    ["Wedding Emergency Kit Checklist", "Kit de emergência para o dia do casamento", "roundup", "commercial", 2, "evergreen", ["checklist"], [Z, A]],
    ["Civil Marriage in Portugal: Documents and Steps", "Casamento civil em Portugal: documentos e passos", "reference", "planning", 2, "evergreen", ["checklist"], [A], "Portugal"],
    ["Catholic Wedding in Portugal: Requirements", "Casamento católico em Portugal: requisitos", "reference", "planning", 3, "evergreen", ["checklist"], [A], "Portugal"],
    ["Wedding Supplier Contracts: What to Check", "Contratos com fornecedores: o que verificar", "guide", "planning", 2, "evergreen", [], [A, P]],
    ["Wedding Deposits and Payment Schedules", "Sinais e calendário de pagamentos do casamento", "guide", "planning", 3, "evergreen", ["budget"], [A, P]],
    ["How to Choose a Wedding Menu", "Como escolher o menu do casamento", "guide", "planning", 2, "evergreen", ["costPerGuest"], [A]],
    ["Wedding Open Bar Guide", "Open bar no casamento: guia prático", "guide", "planning", 3, "evergreen", ["drinks"], [A, T]],
    ["Wedding Buffet Planning Guide", "Buffet de casamento: como planear", "guide", "planning", 3, "evergreen", ["costPerGuest"], [A]],
    ["How to Choose a Wedding Cake", "Como escolher o bolo de casamento", "guide", "planning", 3, "evergreen", [], [A]],
    ["Wedding Reception Music Guide", "Música no casamento: cerimónia, jantar e festa", "guide", "planning", 3, "evergreen", ["timeline"], [A]],
    ["Wedding Entertainment Ideas", "Ideias de animação para casamento", "inspiration", "inspirational", 3, "evergreen", ["timeline"], [A, Z]],
    ["Do You Need a Wedding Planner?", "Wedding planner: vale a pena contratar?", "guide", "planning", 3, "evergreen", ["budget"], [A]],
    ["How to Choose a Wedding Photographer", "Como escolher o fotógrafo do casamento", "guide", "planning", 3, "evergreen", [], [A]],
    ["How Much Does a Wedding Photographer Cost?", "Quanto custa um fotógrafo de casamento", "guide", "planning", 3, "evergreen", ["budget"], [A], "Portugal"],
    ["Wedding Videographer: Is It Worth It?", "Videógrafo de casamento: vale a pena?", "guide", "planning", 4, "evergreen", ["budget"], [A]],
    ["Wedding Transport Options", "Transporte no casamento: opções", "guide", "planning", 4, "evergreen", ["timeline"], [A]],
    ["Rain Plan for an Outdoor Wedding", "Plano B para chuva num casamento ao ar livre", "guide", "planning", 3, "evergreen", ["timeline"], [A, Z]],
    ["How to Choose Your Wedding Date", "Como escolher a data do casamento", "guide", "planning", 3, "evergreen", ["checklist"], [A]],
    ["Friday or Sunday Weddings: Pros and Cons", "Casar à sexta ou ao domingo: prós e contras", "guide", "planning", 4, "evergreen", ["budget"], [A]],
    ["Wedding Invitation Timeline", "Quando enviar os convites de casamento", "guide", "planning", 3, "evergreen", ["checklist"], [P, A]],
    ["RSVP Follow-up Without Stress", "Como confirmar presenças sem stress", "guide", "planning", 4, "evergreen", [], [P, A]],
    ["Children at Weddings: Practical Options", "Crianças no casamento: opções práticas", "guide", "planning", 4, "evergreen", ["costPerGuest"], [A]],
    ["Wedding Tasting: What to Ask", "Prova de menu: o que perguntar", "guide", "planning", 4, "evergreen", [], [A]],
    ["Final Numbers: What Your Venue Needs and When", "Números finais: o que o espaço precisa e quando", "guide", "planning", 3, "evergreen", ["costPerGuest", "checklist"], [A]],
    ["Wedding Week Checklist", "Checklist da semana do casamento", "guide", "planning", 3, "evergreen", ["checklist"], [P, A]],
    ["VAT and Service Charges in Wedding Quotes", "IVA e taxas de serviço nos orçamentos de casamento", "reference", "planning", 4, "evergreen", ["costPerGuest"], [A], "Portugal"],
    ["Wedding Insurance: Is It Worth It?", "Seguro de casamento: vale a pena?", "guide", "planning", 5, "evergreen", [], [A]],
    ["Small Wedding, Big Impact: Planning an Intimate Wedding", "Casamento pequeno: como planear com impacto", "guide", "planning", 3, "evergreen", ["budget", "costPerGuest"], [A]],
    ["Wedding Logistics for Out-of-Town Guests", "Logística para convidados de fora", "guide", "planning", 4, "evergreen", [], [B, A]],
    ["Wedding Tipping Guide", "Gorjetas no casamento: guia", "reference", "planning", 4, "evergreen", ["budget"], [A], "Portugal, UK, US"],
    ["Wedding Day Roles: Who Does What", "Quem faz o quê no dia do casamento", "guide", "planning", 4, "evergreen", ["timeline"], [A]],
  ],
  // Inspiration & Decor — 32
  inspiration: [
    ["25 Affordable Wedding Decoration Ideas", "25 ideias de decoração de casamento económicas", "inspiration", "inspirational", 1, "evergreen", ["budget"], [Z, A]],
    ["Elegant Wedding Colour Palettes", "Paletas de cores elegantes para casamento", "inspiration", "inspirational", 1, "evergreen", [], [A, Z]],
    ["Wedding Table Decoration Ideas", "Ideias de decoração de mesa para casamento", "inspiration", "inspirational", 1, "evergreen", [], [Z, A]],
    ["Wedding Lighting Ideas", "Ideias de iluminação para casamento", "inspiration", "inspirational", 1, "evergreen", [], [Z, A]],
    ["Minimalist Wedding Inspiration", "Inspiração para um casamento minimalista", "inspiration", "inspirational", 1, "evergreen", [], [A]],
    ["Wedding Centrepiece Ideas", "Ideias de centros de mesa", "inspiration", "inspirational", 2, "evergreen", [], [Z, A]],
    ["Wedding Candle Styling", "Velas na decoração do casamento", "inspiration", "commercial", 3, "evergreen", [], [Z, A]],
    ["Ceremony Decoration Ideas", "Ideias de decoração para a cerimónia", "inspiration", "inspirational", 2, "evergreen", [], [A, Z]],
    ["Outdoor Ceremony Decoration", "Decoração de cerimónias ao ar livre", "inspiration", "inspirational", 2, "evergreen", [], [A, Z]],
    ["Reception Decoration Ideas", "Ideias de decoração para a festa", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Wedding Signage Ideas", "Ideias de sinalética para casamento", "inspiration", "commercial", 3, "evergreen", [], [Z, P]],
    ["Wedding Welcome Sign Ideas", "Placas de boas-vindas para casamento", "inspiration", "commercial", 4, "evergreen", [], [Z, P]],
    ["Wedding Stationery Guide", "Guia de papelaria de casamento", "guide", "inspirational", 3, "evergreen", [], [P, A]],
    ["Wedding Favour Ideas Guests Actually Keep", "Lembranças de casamento que os convidados guardam", "roundup", "commercial", 2, "evergreen", [], [Z, A]],
    ["Wedding Cake Styling Ideas", "Ideias de apresentação do bolo de casamento", "inspiration", "inspirational", 3, "evergreen", [], [A]],
    ["Wedding Furniture and Lounge Areas", "Mobiliário e zonas lounge no casamento", "inspiration", "inspirational", 4, "evergreen", [], [A]],
    ["Luxury Wedding Inspiration", "Inspiração para um casamento de luxo", "inspiration", "inspirational", 3, "evergreen", [], [A, B]],
    ["Vintage Wedding Inspiration", "Inspiração para um casamento vintage", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Mediterranean Wedding Inspiration", "Inspiração para um casamento mediterrânico", "inspiration", "inspirational", 3, "evergreen", [], [A, B]],
    ["European Countryside Wedding Style", "Casamento no campo, ao estilo europeu", "inspiration", "inspirational", 3, "evergreen", [], [A]],
    ["Portuguese Quinta Wedding Styling", "Decorar um casamento numa quinta portuguesa", "inspiration", "inspirational", 2, "evergreen", [], [A], "Portugal"],
    ["Spring Wedding Ideas", "Ideias para casamentos de primavera", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Summer Wedding Ideas", "Ideias para casamentos de verão", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Autumn Wedding Ideas", "Ideias para casamentos de outono", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Winter Wedding Ideas", "Ideias para casamentos de inverno", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
    ["Wedding Flower Guide by Season", "Flores para casamento por estação", "reference", "inspirational", 2, "evergreen", [], [A]],
    ["Dried Flowers at Weddings", "Flores secas no casamento", "inspiration", "inspirational", 4, "evergreen", [], [Z, A]],
    ["Wedding Arch and Backdrop Ideas", "Ideias de arcos e fundos para a cerimónia", "inspiration", "inspirational", 3, "evergreen", [], [A]],
    ["Wedding Guest Book Alternatives", "Alternativas ao livro de honra", "roundup", "commercial", 4, "evergreen", [], [Z]],
    ["Wedding Escort Card and Seating Chart Displays", "Apresentar o plano de mesas aos convidados", "inspiration", "inspirational", 4, "evergreen", [], [P, Z]],
    ["Monochrome White Wedding Styling", "Casamento todo em branco", "inspiration", "inspirational", 4, "evergreen", [], [A]],
    ["Wedding Moodboard: How to Build Yours", "Como criar o moodboard do seu casamento", "guide", "inspirational", 3, "evergreen", [], [P, A]],
  ],
  // Trends — 18 (Inspiration + Trends = 50, 20%)
  trends: [
    ["Wedding Trends for 2027", "Tendências de casamento para 2027", "trend", "inspirational", 1, "trending", [], [A]],
    ["Bridal Fashion Trends for 2027", "Tendências de moda nupcial para 2027", "trend", "fashion", 1, "trending", [], [A]],
    ["Wedding Colour Trends for 2027", "Cores de casamento em tendência para 2027", "trend", "inspirational", 2, "trending", [], [A]],
    ["Wedding Decoration Trends", "Tendências de decoração de casamento", "trend", "inspirational", 2, "trending", [], [A, Z]],
    ["Floral Trends for Weddings", "Tendências florais para casamentos", "trend", "inspirational", 3, "trending", [], [A]],
    ["Wedding Stationery Trends", "Tendências de papelaria de casamento", "trend", "inspirational", 4, "trending", [], [P, A]],
    ["Wedding Cake Trends", "Tendências de bolos de casamento", "trend", "inspirational", 3, "trending", [], [A]],
    ["Wedding Photography Trends", "Tendências de fotografia de casamento", "trend", "inspirational", 4, "trending", [], [A]],
    ["Wedding Entertainment Trends", "Tendências de animação em casamentos", "trend", "inspirational", 4, "trending", [], [A]],
    ["Groom Fashion Trends", "Tendências de moda para noivos", "trend", "fashion", 3, "trending", [], [A, Z]],
    ["Wedding Guest Fashion Trends", "Tendências de moda para convidados", "trend", "fashion", 3, "trending", [], [A, Z]],
    ["Bridal Beauty Trends", "Tendências de beleza para noivas", "trend", "fashion", 4, "trending", [], [A]],
    ["Micro-Weddings: Why Smaller Celebrations Persist", "Micro-casamentos: porque continuam", "trend", "informational", 4, "trending", ["budget"], [A]],
    ["Food and Drink Trends at Weddings", "Tendências de comida e bebida em casamentos", "trend", "inspirational", 3, "trending", ["drinks"], [A]],
    ["Sustainable Wedding Trends", "Tendências de casamentos sustentáveis", "trend", "informational", 4, "trending", [], [A]],
    ["Bridal Fashion Week Highlights (Seasonal Report)", "Destaques das semanas de moda nupcial (relatório)", "trend", "fashion", 2, "trending", [], [A]],
    ["Engagement Ring Trends", "Tendências de anéis de noivado", "trend", "commercial", 3, "trending", [], [A]],
    ["Wedding Venue Trends in Portugal", "Tendências de espaços de casamento em Portugal", "trend", "informational", 3, "trending", [], [A], "Portugal"],
  ],
  // Celebrity & Royal Weddings — 38 (15%)
  celebrity: [
    ["The Most Iconic Royal Wedding Dresses in History", "Os vestidos de noiva reais mais icónicos da história", "celebrity", "informational", 1, "evergreen", [], [A]],
    ["Celebrity Wedding Style: How to Recreate a Luxury Wedding Aesthetic", "Estilo de casamento de celebridades: como recriar a estética", "feature", "inspirational", 1, "evergreen", ["budget"], [A, Z]],
    ["Iconic Celebrity Wedding Venues Around the World", "Espaços icónicos de casamentos de celebridades", "celebrity", "destination", 1, "evergreen", [], [A, B]],
    ["Royal Wedding Traditions Explained", "Tradições dos casamentos reais explicadas", "reference", "informational", 2, "evergreen", [], [A]],
    ["Royal Wedding Tiaras: History and Meaning", "Tiaras nos casamentos reais: história e significado", "celebrity", "informational", 3, "evergreen", [], [A]],
    ["Iconic Celebrity Wedding Dresses", "Vestidos de noiva icónicos de celebridades", "celebrity", "fashion", 2, "evergreen", [], [A]],
    ["Celebrity Engagement Rings That Defined Trends", "Anéis de noivado de celebridades que marcaram tendências", "celebrity", "commercial", 3, "evergreen", [], [A]],
    ["Famous Wedding Venues in Portugal", "Espaços célebres para casar em Portugal", "celebrity", "destination", 2, "evergreen", [], [A, B], "Portugal"],
    ["Portuguese Celebrity Weddings: Confirmed Recent Celebrations", "Casamentos de celebridades portuguesas: celebrações confirmadas", "news", "news", 2, "trending", [], [A], "Portugal"],
    ["International Celebrity Weddings of the Year", "Casamentos de celebridades internacionais do ano", "news", "news", 2, "trending", [], [A]],
    ["Royal Weddings of Europe: A Modern History", "Casamentos reais na Europa: uma história moderna", "feature", "informational", 3, "evergreen", [], [A]],
    ["Royal Wedding Anniversaries This Year", "Aniversários de casamentos reais este ano", "news", "news", 3, "trending", [], [A]],
    ["Wedding Celebrations in History", "Celebrações de casamento na história", "feature", "informational", 4, "evergreen", [], [A]],
    ["Celebrity Bridal Designers to Know", "Designers nupciais escolhidos por celebridades", "celebrity", "fashion", 3, "evergreen", [], [A]],
    ["What Celebrity Weddings Teach About Guest Experience", "O que os casamentos de celebridades ensinam sobre a experiência dos convidados", "feature", "inspirational", 3, "evergreen", [], [A]],
    ["Celebrity Wedding Floral Designs", "Flores em casamentos de celebridades", "celebrity", "inspirational", 4, "evergreen", [], [A]],
    ["Celebrity Wedding Cakes", "Bolos de casamento de celebridades", "celebrity", "inspirational", 4, "evergreen", [], [A]],
    ["Celebrity Second-Look Reception Dresses", "Segundos vestidos de celebridades para a festa", "celebrity", "fashion", 4, "evergreen", [], [A]],
    ["Celebrity Destination Weddings in Europe", "Casamentos de destino de celebridades na Europa", "celebrity", "destination", 3, "evergreen", [], [A, B]],
    ["Celebrity Weddings in Italy", "Casamentos de celebridades em Itália", "celebrity", "destination", 4, "evergreen", [], [A, B]],
    ["Celebrity Weddings in the Mediterranean", "Casamentos de celebridades no Mediterrâneo", "celebrity", "destination", 4, "evergreen", [], [A, B]],
    ["Iconic Wedding Moments in Film", "Casamentos icónicos no cinema", "feature", "informational", 4, "evergreen", [], [A]],
    ["Wedding Fashion Influence of Royal Brides", "A influência das noivas reais na moda", "feature", "fashion", 3, "evergreen", [], [A]],
    ["Royal Wedding Bouquets and Their Symbolism", "Os bouquets das noivas reais e o seu simbolismo", "celebrity", "informational", 4, "evergreen", [], [A]],
    ["Royal Wedding Cakes Through the Decades", "Bolos de casamentos reais ao longo das décadas", "celebrity", "informational", 5, "evergreen", [], [A]],
    ["Grooms' Style at Royal Weddings", "O estilo dos noivos em casamentos reais", "celebrity", "fashion", 4, "evergreen", [], [A]],
    ["Celebrity Engagement Announcements (Confirmed)", "Noivados de celebridades anunciados oficialmente", "news", "news", 2, "trending", [], [A]],
    ["How to Recreate a Royal Wedding Look on a Budget", "Como recriar um look de noiva real com orçamento limitado", "style", "fashion", 3, "evergreen", ["budget"], [A, Z]],
    ["Celebrity Wedding Guest Looks", "Looks de convidados em casamentos de celebridades", "celebrity", "fashion", 3, "trending", [], [A, Z]],
    ["Celebrity Wedding Jewellery", "Joias em casamentos de celebridades", "celebrity", "fashion", 4, "evergreen", [], [A]],
    ["Most Influential Wedding Dresses of the Decade", "Os vestidos de noiva mais influentes da década", "feature", "fashion", 3, "evergreen", [], [A]],
    ["Celebrity Wedding Music Moments", "Momentos musicais em casamentos de celebridades", "celebrity", "informational", 5, "evergreen", [], [A]],
    ["Private Celebrity Weddings: What We Know and What We Don't", "Casamentos privados de celebridades: o que se sabe e o que não", "opinion", "informational", 5, "evergreen", [], [A]],
    ["Royal Wedding Venues in Europe", "Espaços de casamentos reais na Europa", "celebrity", "destination", 4, "evergreen", [], [A, B]],
    ["Celebrity Proposals That Went Viral (Confirmed)", "Pedidos de casamento de celebridades confirmados", "celebrity", "informational", 4, "trending", [], [A]],
    ["Celebrity Vow Renewals", "Renovações de votos de celebridades", "celebrity", "informational", 5, "evergreen", [], [A]],
    ["Monthly Wedding News Roundup", "Resumo mensal de notícias de casamentos", "news", "news", 2, "trending", [], [A]],
    ["Celebrity Wedding Decor Details You Can Adapt", "Detalhes de decoração de celebridades que pode adaptar", "inspiration", "inspirational", 3, "evergreen", [], [A, Z]],
  ],
  // Travel & Honeymoon — 25 (10%)
  travel: [
    ["Getting Married in Portugal: A Complete Guide", "Casar em Portugal: o guia completo", "travel", "destination", 1, "evergreen", ["checklist", "budget"], [B, A], "International couples"],
    ["Best Honeymoon Destinations by Month", "Melhores destinos de lua de mel por mês", "travel", "destination", 1, "evergreen", [], [B, A]],
    ["Romantic Destinations in Europe", "Destinos românticos na Europa", "travel", "destination", 1, "evergreen", [], [B, A]],
    ["How to Plan an Affordable Honeymoon", "Como planear uma lua de mel económica", "guide", "planning", 1, "evergreen", ["budget"], [B, A]],
    ["Best Honeymoon Destinations", "Melhores destinos de lua de mel", "travel", "destination", 2, "evergreen", [], [B, A]],
    ["European Honeymoon Destinations", "Destinos de lua de mel na Europa", "travel", "destination", 2, "evergreen", [], [B, A]],
    ["Luxury Honeymoon Ideas", "Ideias de lua de mel de luxo", "travel", "destination", 3, "evergreen", [], [B]],
    ["Romantic Hotels in Portugal", "Hotéis românticos em Portugal", "roundup", "commercial", 2, "evergreen", [], [B], "Portugal"],
    ["Adults-Only Resorts in Europe", "Resorts só para adultos na Europa", "roundup", "commercial", 3, "evergreen", [], [B]],
    ["Romantic Weekend Escapes in Portugal", "Escapadinhas românticas em Portugal", "travel", "destination", 2, "evergreen", [], [B], "Portugal"],
    ["Honeymoon Packing List", "O que levar na mala da lua de mel", "roundup", "commercial", 3, "evergreen", ["checklist"], [Z, A]],
    ["Honeymoon Planning Checklist", "Checklist para planear a lua de mel", "guide", "planning", 3, "evergreen", ["checklist"], [P, B]],
    ["Portugal Destination Wedding Costs", "Custos de um casamento de destino em Portugal", "guide", "planning", 2, "evergreen", ["budget", "costPerGuest"], [A, B], "International couples"],
    ["Best Regions in Portugal for Weddings", "Melhores regiões de Portugal para casar", "travel", "destination", 2, "evergreen", [], [B, A]],
    ["Lisbon Wedding Guide", "Casar em Lisboa: guia", "travel", "destination", 2, "evergreen", [], [B, A]],
    ["Algarve Wedding Guide", "Casar no Algarve: guia", "travel", "destination", 2, "evergreen", [], [B, A]],
    ["Sintra Wedding Guide", "Casar em Sintra: guia", "travel", "destination", 3, "evergreen", [], [B, A]],
    ["Douro Valley Wedding Guide", "Casar no Douro: guia", "travel", "destination", 3, "evergreen", [], [B, A]],
    ["Wedding Destinations in Italy", "Casar em Itália: destinos", "travel", "destination", 3, "evergreen", [], [B, A]],
    ["Wedding Destinations in Greece", "Casar na Grécia: destinos", "travel", "destination", 4, "evergreen", [], [B, A]],
    ["Wedding Destinations in France", "Casar em França: destinos", "travel", "destination", 4, "evergreen", [], [B, A]],
    ["Wedding Destinations in Spain", "Casar em Espanha: destinos", "travel", "destination", 4, "evergreen", [], [B, A]],
    ["Wedding Guest Accommodation Guide", "Alojamento para convidados de casamento", "guide", "planning", 3, "evergreen", [], [B]],
    ["Anniversary Trips: Romantic Ideas", "Viagens de aniversário: ideias românticas", "travel", "destination", 4, "evergreen", [], [B]],
    ["Mini-Moon Ideas Close to Home", "Minilua de mel: ideias perto de casa", "travel", "destination", 4, "evergreen", [], [B]],
  ],
  // Real Weddings — 25 (10%) — require genuine material and written permissions
  realWeddings: [
    ["Real Wedding Template: How We Tell Real Weddings", "Como contamos casamentos reais (modelo editorial)", "reference", "informational", 2, "evergreen", [], [A]],
    ["A Real Quinta Wedding in Portugal", "Um casamento real numa quinta portuguesa", "realWedding", "inspirational", 2, "evergreen", [], [A], "Portugal"],
    ["A Real Intimate Wedding", "Um casamento intimista real", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Destination Wedding in Portugal", "Um casamento de destino real em Portugal", "realWedding", "destination", 2, "evergreen", [], [A, B]],
    ["A Real Seaside Wedding", "Um casamento real junto ao mar", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Winter Wedding", "Um casamento real de inverno", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Spring Garden Wedding", "Um casamento real num jardim na primavera", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Autumn Vineyard Wedding", "Um casamento real numa vinha no outono", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real City Wedding in Lisbon", "Um casamento real em Lisboa", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Wedding in Porto", "Um casamento real no Porto", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Minimalist Wedding", "Um casamento minimalista real", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Luxury Wedding", "Um casamento de luxo real", "realWedding", "inspirational", 3, "evergreen", [], [A]],
    ["A Real Budget-Friendly Wedding", "Um casamento real com orçamento contido", "realWedding", "planning", 2, "evergreen", ["budget"], [A]],
    ["A Real Multicultural Wedding", "Um casamento multicultural real", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Civil Ceremony Celebration", "Uma celebração real de casamento civil", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Weekend-Long Wedding", "Um casamento real de fim de semana", "realWedding", "inspirational", 4, "evergreen", [], [A, B]],
    ["A Real Countryside Wedding", "Um casamento real no campo", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Vintage-Inspired Wedding", "Um casamento real de inspiração vintage", "realWedding", "inspirational", 5, "evergreen", [], [A]],
    ["A Real Elopement", "Uma fuga romântica real (elopement)", "realWedding", "inspirational", 5, "evergreen", [], [A]],
    ["A Real Vow Renewal", "Uma renovação de votos real", "realWedding", "inspirational", 5, "evergreen", [], [A]],
    ["A Real Wedding with a Unique Concept", "Um casamento real com um conceito único", "realWedding", "inspirational", 4, "evergreen", [], [A]],
    ["A Real Outdoor Wedding with a Rain Plan", "Um casamento real ao ar livre com plano B", "realWedding", "planning", 4, "evergreen", ["timeline"], [A]],
    ["A Real Summer Wedding in the Algarve", "Um casamento real de verão no Algarve", "realWedding", "destination", 3, "evergreen", [], [A, B]],
    ["A Real Wedding in the Douro", "Um casamento real no Douro", "realWedding", "destination", 4, "evergreen", [], [A, B]],
    ["Real Weddings Season Review", "Casamentos reais: balanço da temporada", "feature", "inspirational", 5, "trending", [], [A]],
  ],
  // Love & Lifestyle — 12 (5%)
  lifestyle: [
    ["How Much Money to Give as a Wedding Gift", "Quanto dar de prenda de casamento", "guide", "informational", 1, "evergreen", ["gift"], [T, A]],
    ["Romantic Marriage Proposal Ideas", "Ideias românticas para pedidos de casamento", "inspiration", "inspirational", 1, "evergreen", [], [A, B, Z]],
    ["Wedding Anniversary Gifts by Year", "Presentes de aniversário de casamento por ano", "reference", "commercial", 1, "evergreen", [], [Z, A]],
    ["Wedding Etiquette Every Guest Should Know", "Etiqueta de casamento que todos os convidados devem conhecer", "guide", "informational", 1, "evergreen", ["gift"], [A]],
    ["Engagement Announcement Ideas", "Ideias para anunciar o noivado", "inspiration", "inspirational", 3, "evergreen", [], [A]],
    ["Wedding Traditions in Portugal", "Tradições de casamento em Portugal", "reference", "informational", 2, "evergreen", [], [A], "Portugal"],
    ["Wedding Traditions Around the World", "Tradições de casamento pelo mundo", "feature", "informational", 3, "evergreen", [], [A]],
    ["Wedding Gift Etiquette", "Etiqueta das prendas de casamento", "guide", "informational", 3, "evergreen", ["gift"], [A, Z]],
    ["Wedding Invitation Wording Etiquette", "Etiqueta do texto do convite", "guide", "informational", 3, "evergreen", [], [P, A]],
    ["Bridesmaid Gift Ideas", "Prendas para as damas de honor", "roundup", "commercial", 3, "evergreen", [], [Z]],
    ["Groomsmen Gift Ideas", "Prendas para os padrinhos", "roundup", "commercial", 4, "evergreen", [], [Z]],
    ["Anniversary Celebration Ideas", "Ideias para celebrar o aniversário de casamento", "inspiration", "inspirational", 4, "evergreen", [], [B, A]],
  ],
};

export interface BacklogTopic {
  id: string;
  /** planned = not yet in content/articles; draft/published = see EDITORIAL_STATUS. */
  status: "planned" | "draft" | "published";
  contentKey: string | null;
  category: CategoryKey;
  titleEn: string;
  titlePt: string;
  type: ArticleType;
  intent: Intent;
  priority: number;
  lifecycle: Lifecycle;
  launch: boolean;
  tools: ToolKey[];
  monetisation: Monetisation[];
  market: string;
  sources: string;
  imagery: string;
  licensing: string;
}

/**
 * Topics that already exist in content/articles (English title → folder key).
 * Not automatic: update this map when a draft is added or published.
 */
export const EDITORIAL_STATUS: Record<string, { key: string; status: "draft" | "published"; note?: string }> = {
  "Wedding Dress Styles: A Complete Guide": { key: "wedding-dress-styles", status: "draft", note: "Hero, pin and 7 inline silhouettes integrated; empire illustration and image headings awaiting corrected versions" },
  "Questions to Ask Your Wedding Venue": { key: "questions-to-ask-wedding-venue", status: "draft", note: "Owner review; authorised venue photograph pending" },
  "What to Wear to a Wedding as a Guest": { key: "wedding-guest-what-to-wear", status: "draft", note: "Dossier 01; AI hero (automatic AI label) integrated; pin and affiliate links pending" },
  "Elegant Wedding Colour Palettes": { key: "wedding-colour-palettes", status: "draft", note: "Dossier 002; hero, pin and 6 palette illustrations included" },
  "Groom Style Guide: Suit or Tuxedo?": { key: "groom-suit-or-tuxedo", status: "draft", note: "Dossier 003; hero and pin pending" },
  "The Most Iconic Royal Wedding Dresses in History": { key: "royal-wedding-dresses-history", status: "draft", note: "Dossier 004; licensed images or labelled alternative pending" },
  "Wedding Trends for 2027": { key: "wedding-trends-2027", status: "draft", note: "Dossier 005; proposed homepage lead; hero and pin pending" },
  "Romantic Destinations in Europe": { key: "romantic-destinations-europe", status: "draft", note: "Dossier 006; licensed location photos pending; Booking links when approved" },
};

function slugify(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function backlogTopics(): BacklogTopic[] {
  return (Object.entries(topicsByCategory) as Array<[CategoryKey, Row[]]>).flatMap(([category, rows]) =>
    rows.map(([en, pt, type, intent, priority, lifecycle, tools = [], money = [A], market]) => ({
      id: slugify(en),
      category,
      titleEn: en,
      titlePt: pt,
      type,
      intent,
      priority,
      lifecycle,
      launch: LAUNCH.has(en),
      status: EDITORIAL_STATUS[en]?.status ?? ("planned" as const),
      contentKey: EDITORIAL_STATUS[en]?.key ?? null,
      tools,
      monetisation: money,
      market: market ?? (category === "planning" ? "Portugal (PT version); state the market in EN" : "International"),
      ...categoryDefaults[category],
    })),
  );
}
