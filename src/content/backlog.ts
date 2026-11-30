/**
 * Initial editorial backlog (topic clusters). Keyword suggestions are
 * editorial hypotheses — NO search volumes, difficulty or competition data
 * are included. Real research data can be imported later in the admin.
 */
import type { CategoryKey, ToolKey } from "@/i18n/routes";

type Intent = "informational" | "commercial" | "transactional" | "navigational";
type Monetization = "adsense" | "amazon" | "booking" | "product" | "tool";

interface Topic {
  cluster: CategoryKey;
  priority: 1 | 2 | 3 | 4 | 5;
  intent: Intent;
  tools: ToolKey[];
  monetization: Monetization[];
  sources: string;
  /** Omit a language when the topic does not fit that market. */
  pt?: { title: string; kw: string; secondary: string[]; market: string };
  en?: { title: string; kw: string; secondary: string[]; market: string };
  related?: string[];
}

const PRICES = "Propostas reais de fornecedores (com data e região), experiência operacional do autor identificada como tal; nunca médias inventadas.";
const LEGAL_PT = "Instituto dos Registos e do Notariado (IRN), justiça.gov.pt, Código do Registo Civil — com data de revisão.";
const LEGAL_INT = "IRN (Portugal), gov.uk / embaixadas e consulados relevantes — indicar jurisdição e data de revisão.";
const TRAVEL = "Fontes oficiais de turismo e entrada (visitportugal.com, autoridades de fronteira); informação de alojamento sem preços em tempo real.";

export const backlogTopics: Topic[] = [
  // Wedding costs
  { cluster: "costs", priority: 1, intent: "informational", tools: ["budget", "costPerGuest"], monetization: ["adsense", "product", "tool"], sources: PRICES,
    pt: { title: "Quanto custa um casamento em Portugal?", kw: "quanto custa um casamento", secondary: ["preço casamento portugal", "custo médio casamento"], market: "PT" },
    en: { title: "How much does a wedding cost?", kw: "how much does a wedding cost", secondary: ["average wedding cost uk", "wedding cost breakdown"], market: "UK, US" } },
  { cluster: "costs", priority: 1, intent: "informational", tools: ["costPerGuest", "budget"], monetization: ["adsense", "tool"], sources: PRICES,
    pt: { title: "Quanto custa um casamento para 100 convidados", kw: "casamento 100 convidados preço", secondary: ["orçamento casamento 100 pessoas"], market: "PT" },
    en: { title: "Wedding cost for 100 guests", kw: "wedding cost for 100 guests", secondary: ["100 guest wedding budget"], market: "UK, US" } },
  { cluster: "costs", priority: 2, intent: "informational", tools: ["costPerGuest", "budget"], monetization: ["adsense", "tool"], sources: PRICES,
    pt: { title: "Quanto custa um casamento para 50 convidados", kw: "casamento 50 convidados preço", secondary: ["casamento pequeno orçamento"], market: "PT" },
    en: { title: "Wedding cost for 50 guests", kw: "wedding cost for 50 guests", secondary: ["small wedding budget"], market: "UK, US" } },
  { cluster: "costs", priority: 2, intent: "informational", tools: ["costPerGuest", "budget"], monetization: ["adsense", "tool"], sources: PRICES,
    pt: { title: "Quanto custa um casamento para 150 convidados", kw: "casamento 150 convidados preço", secondary: ["orçamento casamento grande"], market: "PT" },
    en: { title: "Wedding cost for 150 guests", kw: "wedding cost for 150 guests", secondary: ["large wedding budget"], market: "UK, US" } },
  { cluster: "costs", priority: 1, intent: "informational", tools: ["budget"], monetization: ["adsense", "product"], sources: PRICES,
    pt: { title: "Custos escondidos de um casamento", kw: "custos escondidos casamento", secondary: ["despesas casamento esquecidas", "taxas extra casamento"], market: "PT" },
    en: { title: "Hidden wedding costs", kw: "hidden wedding costs", secondary: ["unexpected wedding expenses"], market: "UK, US" } },
  { cluster: "costs", priority: 1, intent: "informational", tools: ["budget"], monetization: ["product", "adsense", "tool"], sources: PRICES,
    pt: { title: "Como distribuir o orçamento do casamento", kw: "distribuição orçamento casamento", secondary: ["percentagens orçamento casamento"], market: "PT" },
    en: { title: "Wedding budget breakdown", kw: "wedding budget breakdown", secondary: ["wedding budget percentages"], market: "UK, US" } },
  { cluster: "costs", priority: 2, intent: "informational", tools: ["budget"], monetization: ["adsense", "amazon", "product"], sources: PRICES,
    pt: { title: "Como fazer um casamento económico", kw: "casamento económico", secondary: ["poupar no casamento", "casamento barato ideias"], market: "PT" },
    en: { title: "How to plan a wedding on a budget", kw: "wedding on a budget", secondary: ["cheap wedding ideas", "save money wedding"], market: "UK, US" } },
  { cluster: "costs", priority: 1, intent: "informational", tools: ["gift"], monetization: ["adsense", "tool"], sources: "Sem estatísticas inventadas; explicar costumes regionais e assumir que são referências editoriais.",
    pt: { title: "Quanto dar de prenda num casamento", kw: "quanto dar casamento", secondary: ["valor prenda casamento", "quanto dar casamento 2026"], market: "PT" },
    en: { title: "How much money to give as a wedding gift", kw: "how much to give for a wedding gift", secondary: ["wedding gift amount uk", "wedding cash gift etiquette"], market: "UK, US" } },
  { cluster: "costs", priority: 2, intent: "informational", tools: ["costPerGuest"], monetization: ["adsense"], sources: PRICES,
    pt: { title: "Preços de quintas para casamento: o que está incluído", kw: "preço quinta casamento", secondary: ["aluguer espaço casamento preço"], market: "PT" },
    en: { title: "Wedding venue pricing explained", kw: "wedding venue prices", secondary: ["what is included in venue hire"], market: "UK, US, PT destination" } },
  { cluster: "costs", priority: 2, intent: "informational", tools: ["costPerGuest", "drinks"], monetization: ["adsense", "tool"], sources: PRICES,
    pt: { title: "Preço do catering de casamento explicado", kw: "preço catering casamento", secondary: ["preço por pessoa casamento", "menu casamento preço"], market: "PT" },
    en: { title: "Wedding catering costs explained", kw: "wedding catering cost per person", secondary: ["wedding food cost"], market: "UK, US" } },
  { cluster: "costs", priority: 3, intent: "informational", tools: ["budget"], monetization: ["adsense"], sources: PRICES,
    pt: { title: "Quanto custa um fotógrafo de casamento", kw: "preço fotógrafo casamento", secondary: ["fotografia casamento orçamento"], market: "PT" },
    en: { title: "How much does a wedding photographer cost", kw: "wedding photographer cost", secondary: ["wedding photography prices uk"], market: "UK, US" } },
  { cluster: "costs", priority: 3, intent: "informational", tools: ["budget"], monetization: ["adsense", "amazon"], sources: PRICES,
    pt: { title: "Quanto custa o vestido de noiva", kw: "preço vestido de noiva", secondary: ["vestido noiva orçamento"], market: "PT" },
    en: { title: "How much does a wedding dress cost", kw: "wedding dress cost", secondary: ["average wedding dress price"], market: "UK, US" } },
  { cluster: "costs", priority: 3, intent: "informational", tools: ["costPerGuest"], monetization: ["adsense"], sources: "Regras fiscais oficiais (Portal das Finanças) — rever com contabilista.",
    pt: { title: "IVA e taxas nos orçamentos de casamento", kw: "iva casamento orçamento", secondary: ["taxa de serviço casamento"], market: "PT" } },

  // Planning
  { cluster: "planning", priority: 1, intent: "informational", tools: ["checklist"], monetization: ["product", "adsense", "tool"], sources: "Experiência operacional do autor; requisitos legais com fontes oficiais.",
    pt: { title: "Checklist completa para planear o casamento", kw: "checklist casamento", secondary: ["lista de tarefas casamento", "planear casamento passo a passo"], market: "PT" },
    en: { title: "Ultimate wedding planning checklist", kw: "wedding planning checklist", secondary: ["wedding to do list", "wedding checklist printable"], market: "UK, US" } },
  { cluster: "planning", priority: 1, intent: "informational", tools: ["checklist"], monetization: ["product", "adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Como planear um casamento em 12 meses", kw: "planear casamento 12 meses", secondary: ["cronograma planeamento casamento"], market: "PT" },
    en: { title: "How to plan a wedding in 12 months", kw: "12 month wedding planning timeline", secondary: ["wedding planning timeline"], market: "UK, US" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: ["checklist"], monetization: ["product", "adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Como planear um casamento em 6 meses", kw: "casamento em 6 meses", secondary: ["casamento pouco tempo"], market: "PT" },
    en: { title: "How to plan a wedding in 6 months", kw: "plan a wedding in 6 months", secondary: ["short engagement wedding planning"], market: "UK, US" } },
  { cluster: "planning", priority: 1, intent: "informational", tools: ["timeline"], monetization: ["product", "tool", "adsense"], sources: "Experiência operacional do autor (horários reais de serviço).",
    pt: { title: "Cronograma do dia do casamento", kw: "cronograma dia do casamento", secondary: ["horário casamento", "programa do casamento"], market: "PT" },
    en: { title: "Wedding day timeline", kw: "wedding day timeline", secondary: ["wedding schedule template"], market: "UK, US" } },
  { cluster: "planning", priority: 1, intent: "informational", tools: ["costPerGuest"], monetization: ["product", "adsense"], sources: "Experiência operacional do autor em espaços.",
    pt: { title: "Perguntas a fazer antes de reservar o espaço do casamento", kw: "perguntas espaço casamento", secondary: ["visitar quinta casamento perguntas"], market: "PT" },
    en: { title: "Questions to ask a wedding venue", kw: "questions to ask wedding venue", secondary: ["wedding venue checklist"], market: "UK, US" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: ["costPerGuest"], monetization: ["adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Como escolher o espaço do casamento", kw: "escolher espaço casamento", secondary: ["quinta ou hotel casamento"], market: "PT" },
    en: { title: "How to choose a wedding venue", kw: "how to choose a wedding venue", secondary: ["wedding venue tips"], market: "UK, US" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: [], monetization: ["product", "adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Como fazer o plano de mesas do casamento", kw: "plano de mesas casamento", secondary: ["distribuição mesas casamento"], market: "PT" },
    en: { title: "How to create a wedding seating plan", kw: "wedding seating plan", secondary: ["wedding seating chart tips"], market: "UK, US" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: ["checklist"], monetization: ["adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Erros comuns no planeamento do casamento", kw: "erros planeamento casamento", secondary: ["erros a evitar casamento"], market: "PT" },
    en: { title: "Common wedding planning mistakes", kw: "wedding planning mistakes", secondary: ["wedding regrets"], market: "UK, US" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: ["costPerGuest"], monetization: ["product", "adsense"], sources: "Experiência operacional do autor.",
    pt: { title: "Como fazer a lista de convidados", kw: "lista de convidados casamento", secondary: ["quem convidar casamento"], market: "PT" },
    en: { title: "How to build a wedding guest list", kw: "wedding guest list", secondary: ["how to cut wedding guest list"], market: "UK, US" } },
  { cluster: "planning", priority: 3, intent: "commercial", tools: ["checklist"], monetization: ["amazon", "adsense"], sources: "Recomendações com base em pesquisa, identificadas como tal.",
    pt: { title: "Kit de emergência para o dia do casamento", kw: "kit emergência casamento", secondary: ["kit sobrevivência noiva"], market: "PT" },
    en: { title: "Wedding emergency kit checklist", kw: "wedding emergency kit", secondary: ["bridal emergency kit list"], market: "UK, US" } },
  { cluster: "planning", priority: 1, intent: "informational", tools: ["checklist"], monetization: ["adsense"], sources: LEGAL_PT,
    pt: { title: "Documentos para casar pelo civil em Portugal", kw: "documentos casamento civil", secondary: ["processo preliminar casamento", "casar conservatória"], market: "PT" } },
  { cluster: "planning", priority: 2, intent: "informational", tools: ["checklist"], monetization: ["adsense"], sources: "Fontes oficiais da Igreja/paróquia; rever data.",
    pt: { title: "Casamento católico: documentos e preparação", kw: "casamento pela igreja documentos", secondary: ["CPM curso preparação matrimónio"], market: "PT" } },
  { cluster: "planning", priority: 3, intent: "informational", tools: ["timeline"], monetization: ["adsense"], sources: "Experiência do autor.",
    pt: { title: "Como escolher a data do casamento", kw: "melhor data para casar", secondary: ["casar ao sábado ou sexta"], market: "PT" },
    en: { title: "How to choose your wedding date", kw: "how to choose a wedding date", secondary: ["best month to get married"], market: "UK, US" } },
  { cluster: "planning", priority: 3, intent: "informational", tools: [], monetization: ["adsense"], sources: "Experiência do autor.",
    pt: { title: "Wedding planner: vale a pena contratar?", kw: "wedding planner vale a pena", secondary: ["preço wedding planner"], market: "PT" },
    en: { title: "Do you need a wedding planner?", kw: "do i need a wedding planner", secondary: ["wedding planner vs coordinator"], market: "UK, US" } },
  { cluster: "planning", priority: 3, intent: "informational", tools: [], monetization: ["product", "adsense"], sources: "Exemplos de redação originais.",
    pt: { title: "Como escrever o convite de casamento", kw: "texto convite casamento", secondary: ["frases convite casamento"], market: "PT" },
    en: { title: "Wedding invitation wording guide", kw: "wedding invitation wording", secondary: ["wedding invitation examples"], market: "UK, US" } },

  // Food & entertainment
  { cluster: "food", priority: 2, intent: "informational", tools: ["costPerGuest"], monetization: ["adsense"], sources: "Experiência operacional em catering.",
    pt: { title: "Como escolher o menu do casamento", kw: "menu casamento", secondary: ["ementa casamento", "prova de menu casamento"], market: "PT" },
    en: { title: "How to choose a wedding menu", kw: "wedding menu ideas", secondary: ["wedding food tasting"], market: "UK, US" } },
  { cluster: "food", priority: 1, intent: "informational", tools: ["drinks"], monetization: ["tool", "adsense"], sources: "Pressupostos editáveis da calculadora; serviço responsável.",
    pt: { title: "Quantas bebidas comprar para um casamento", kw: "quantas bebidas casamento", secondary: ["quantas garrafas vinho casamento"], market: "PT" },
    en: { title: "How much alcohol to buy for a wedding", kw: "how much alcohol for a wedding", secondary: ["how much wine for wedding"], market: "UK, US" } },
  { cluster: "food", priority: 2, intent: "informational", tools: ["drinks"], monetization: ["adsense"], sources: "Experiência operacional; regras de licenciamento locais.",
    pt: { title: "Open bar no casamento: guia prático", kw: "open bar casamento", secondary: ["bar aberto casamento preço"], market: "PT" },
    en: { title: "Wedding open bar guide", kw: "wedding open bar", secondary: ["open bar vs cash bar"], market: "UK, US" } },
  { cluster: "food", priority: 3, intent: "informational", tools: [], monetization: ["adsense", "amazon"], sources: "Experiência e fornecedores consultados.",
    pt: { title: "Como escolher o bolo de casamento", kw: "bolo de casamento", secondary: ["quantas fatias bolo casamento"], market: "PT" },
    en: { title: "How to choose a wedding cake", kw: "wedding cake guide", secondary: ["wedding cake servings"], market: "UK, US" } },
  { cluster: "food", priority: 3, intent: "informational", tools: ["costPerGuest"], monetization: ["adsense"], sources: "Experiência operacional em buffets.",
    pt: { title: "Buffet de casamento: como planear quantidades", kw: "buffet casamento", secondary: ["quantidades buffet por pessoa"], market: "PT" },
    en: { title: "Wedding buffet planning guide", kw: "wedding buffet", secondary: ["buffet food quantities"], market: "UK, US" } },
  { cluster: "food", priority: 4, intent: "informational", tools: ["drinks"], monetization: ["amazon", "adsense"], sources: "Receitas originais testadas.",
    pt: { title: "Ideias de cocktails para casamento", kw: "cocktails casamento", secondary: ["cocktail assinatura casamento"], market: "PT" },
    en: { title: "Wedding cocktail ideas", kw: "wedding cocktail ideas", secondary: ["signature wedding cocktails"], market: "UK, US" } },
  { cluster: "food", priority: 3, intent: "informational", tools: ["timeline"], monetization: ["adsense"], sources: "Experiência do autor.",
    pt: { title: "Música no casamento: cerimónia, jantar e festa", kw: "música casamento", secondary: ["dj ou banda casamento"], market: "PT" },
    en: { title: "Wedding reception music guide", kw: "wedding reception music", secondary: ["dj vs band wedding"], market: "UK, US" } },
  { cluster: "food", priority: 4, intent: "informational", tools: ["timeline"], monetization: ["adsense"], sources: "Experiência do autor.",
    pt: { title: "Ideias de animação para casamento", kw: "animação casamento", secondary: ["entretenimento convidados casamento"], market: "PT" },
    en: { title: "Wedding entertainment ideas", kw: "wedding entertainment ideas", secondary: ["wedding guest activities"], market: "UK, US" } },

  // Inspiration
  { cluster: "inspiration", priority: 3, intent: "informational", tools: [], monetization: ["adsense", "amazon"], sources: "Observação editorial e fotografias autorizadas.",
    pt: { title: "Tendências de casamento", kw: "tendências casamento", secondary: ["tendências decoração casamento"], market: "PT" },
    en: { title: "Wedding trends", kw: "wedding trends", secondary: ["wedding decor trends"], market: "International" } },
  { cluster: "inspiration", priority: 2, intent: "informational", tools: [], monetization: ["adsense", "amazon"], sources: "Paletas originais.",
    pt: { title: "Paletas de cores para casamento", kw: "cores casamento", secondary: ["paleta de cores casamento"], market: "PT" },
    en: { title: "Wedding colour palettes", kw: "wedding color palettes", secondary: ["wedding colour schemes"], market: "International" } },
  { cluster: "inspiration", priority: 3, intent: "informational", tools: [], monetization: ["adsense", "amazon"], sources: "Fotografias autorizadas.",
    pt: { title: "Ideias para um casamento minimalista", kw: "casamento minimalista", secondary: ["decoração casamento simples"], market: "PT" },
    en: { title: "Minimalist wedding ideas", kw: "minimalist wedding", secondary: ["simple wedding decor"], market: "International" } },
  { cluster: "inspiration", priority: 2, intent: "commercial", tools: ["budget"], monetization: ["amazon", "adsense"], sources: "Recomendações identificadas como pesquisa ou experiência.",
    pt: { title: "Decoração de casamento económica", kw: "decoração casamento barata", secondary: ["decoração casamento diy"], market: "PT" },
    en: { title: "Affordable wedding decoration ideas", kw: "cheap wedding decorations", secondary: ["diy wedding decor"], market: "UK, US" } },
  { cluster: "inspiration", priority: 3, intent: "commercial", tools: [], monetization: ["amazon", "adsense"], sources: "Fotografias autorizadas.",
    pt: { title: "Ideias de decoração de mesa para casamento", kw: "decoração mesas casamento", secondary: ["centros de mesa casamento"], market: "PT" },
    en: { title: "Wedding table decoration ideas", kw: "wedding table decorations", secondary: ["wedding centrepieces"], market: "International" } },
  { cluster: "inspiration", priority: 3, intent: "informational", tools: ["timeline"], monetization: ["adsense", "amazon"], sources: "Experiência operacional (planos B para chuva).",
    pt: { title: "Ideias para casamento ao ar livre", kw: "casamento ao ar livre", secondary: ["casamento exterior plano b chuva"], market: "PT" },
    en: { title: "Outdoor wedding ideas", kw: "outdoor wedding ideas", secondary: ["outdoor wedding rain plan"], market: "International" } },
  { cluster: "inspiration", priority: 4, intent: "informational", tools: [], monetization: ["adsense", "amazon"], sources: "Fotografias autorizadas.",
    pt: { title: "Ideias para casamento de inverno", kw: "casamento inverno", secondary: ["decoração casamento inverno"], market: "PT" },
    en: { title: "Winter wedding ideas", kw: "winter wedding ideas", secondary: ["winter wedding decor"], market: "UK, US" } },
  { cluster: "inspiration", priority: 4, intent: "commercial", tools: [], monetization: ["amazon", "adsense"], sources: "Recomendações identificadas.",
    pt: { title: "Iluminação para casamento", kw: "iluminação casamento", secondary: ["luzes decoração casamento"], market: "PT" },
    en: { title: "Wedding lighting ideas", kw: "wedding lighting ideas", secondary: ["fairy lights wedding"], market: "International" } },
  { cluster: "inspiration", priority: 3, intent: "commercial", tools: [], monetization: ["amazon", "adsense"], sources: "Recomendações identificadas.",
    pt: { title: "Lembranças de casamento para convidados", kw: "lembranças casamento", secondary: ["ofertas convidados casamento"], market: "PT" },
    en: { title: "Wedding favour ideas", kw: "wedding favor ideas", secondary: ["wedding guest gifts"], market: "UK, US" } },
  { cluster: "inspiration", priority: 4, intent: "commercial", tools: [], monetization: ["amazon", "product"], sources: "Exemplos originais.",
    pt: { title: "Placas de boas-vindas para casamento", kw: "placa boas vindas casamento", secondary: ["sinalética casamento"], market: "PT" },
    en: { title: "Wedding welcome sign ideas", kw: "wedding welcome sign", secondary: ["wedding signage ideas"], market: "International" } },

  // Fashion & beauty
  { cluster: "fashion", priority: 2, intent: "informational", tools: [], monetization: ["amazon", "adsense"], sources: "Etiqueta por país identificada.",
    pt: { title: "O que vestir num casamento (convidados)", kw: "o que vestir casamento", secondary: ["dress code casamento"], market: "PT" },
    en: { title: "Wedding guest outfit guide", kw: "what to wear to a wedding", secondary: ["wedding guest dress code"], market: "UK, US" } },
  { cluster: "fashion", priority: 3, intent: "informational", tools: [], monetization: ["adsense"], sources: "Ilustrações/fotografias autorizadas.",
    pt: { title: "Estilos de vestido de noiva explicados", kw: "tipos de vestido de noiva", secondary: ["silhuetas vestido noiva"], market: "PT" },
    en: { title: "Wedding dress styles explained", kw: "wedding dress styles", secondary: ["wedding dress silhouettes"], market: "International" } },
  { cluster: "fashion", priority: 3, intent: "informational", tools: [], monetization: ["amazon", "adsense"], sources: "Pesquisa identificada.",
    pt: { title: "Guia do fato do noivo", kw: "fato noivo", secondary: ["fato noivo alugar ou comprar"], market: "PT" },
    en: { title: "Groom suit guide", kw: "groom suit guide", secondary: ["wedding suit hire vs buy"], market: "UK, US" } },
  { cluster: "fashion", priority: 3, intent: "commercial", tools: [], monetization: ["amazon"], sources: "Recomendações identificadas como pesquisa.",
    pt: { title: "Prendas para as madrinhas", kw: "prendas madrinhas casamento", secondary: ["lembrança damas de honor"], market: "PT" },
    en: { title: "Bridesmaid gift ideas", kw: "bridesmaid gift ideas", secondary: ["bridesmaid proposal gifts"], market: "UK, US" } },
  { cluster: "fashion", priority: 4, intent: "commercial", tools: [], monetization: ["amazon"], sources: "Recomendações identificadas como pesquisa.",
    pt: { title: "Prendas para os padrinhos", kw: "prendas padrinhos casamento", secondary: [], market: "PT" },
    en: { title: "Groomsmen gift ideas", kw: "groomsmen gift ideas", secondary: ["best man gift"], market: "UK, US" } },
  { cluster: "fashion", priority: 4, intent: "commercial", tools: ["checklist"], monetization: ["amazon", "product"], sources: "Experiência do autor.",
    pt: { title: "Checklist de acessórios para o casamento", kw: "acessórios noiva checklist", secondary: [], market: "PT" },
    en: { title: "Wedding accessories checklist", kw: "wedding accessories checklist", secondary: ["bridal accessories list"], market: "UK, US" } },
  { cluster: "fashion", priority: 4, intent: "informational", tools: ["timeline"], monetization: ["adsense"], sources: "Profissionais consultados (identificados).",
    pt: { title: "Cabelo e maquilhagem: prova e horários", kw: "maquilhagem noiva prova", secondary: ["horário cabeleireiro noiva"], market: "PT" },
    en: { title: "Bridal hair and make-up timeline", kw: "bridal makeup trial", secondary: ["wedding hair and makeup schedule"], market: "UK, US" } },

  // Venues & destinations
  { cluster: "venues", priority: 1, intent: "informational", tools: ["checklist"], monetization: ["booking", "adsense"], sources: LEGAL_INT,
    pt: { title: "Casar em Portugal sendo estrangeiro", kw: "estrangeiros casar em portugal", secondary: ["casamento estrangeiro conservatória"], market: "PT" },
    en: { title: "Getting married in Portugal", kw: "getting married in portugal", secondary: ["portugal wedding legal requirements", "destination wedding portugal"], market: "UK, US, International" } },
  { cluster: "venues", priority: 1, intent: "informational", tools: ["budget", "costPerGuest"], monetization: ["booking", "adsense", "product"], sources: PRICES,
    en: { title: "Portugal destination wedding costs", kw: "portugal destination wedding cost", secondary: ["wedding in portugal price"], market: "UK, US" } },
  { cluster: "venues", priority: 1, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Melhores regiões de Portugal para casar", kw: "onde casar em portugal", secondary: ["regiões casamento portugal"], market: "PT" },
    en: { title: "Best regions in Portugal for weddings", kw: "best places to get married in portugal", secondary: ["portugal wedding regions"], market: "UK, US, International" } },
  { cluster: "venues", priority: 2, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Casar em Lisboa: guia", kw: "casamento lisboa", secondary: ["espaços casamento lisboa"], market: "PT" },
    en: { title: "Lisbon wedding guide", kw: "lisbon wedding", secondary: ["wedding venues lisbon"], market: "UK, US, International" } },
  { cluster: "venues", priority: 2, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Casar no Algarve: guia", kw: "casamento algarve", secondary: ["casamento praia algarve"], market: "PT" },
    en: { title: "Algarve wedding guide", kw: "algarve wedding", secondary: ["beach wedding algarve"], market: "UK, US, International" } },
  { cluster: "venues", priority: 2, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Casar em Sintra: guia", kw: "casamento sintra", secondary: ["quintas sintra casamento"], market: "PT" },
    en: { title: "Sintra wedding guide", kw: "sintra wedding", secondary: ["sintra wedding venues"], market: "UK, US, International" } },
  { cluster: "venues", priority: 3, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Casar no Douro: guia", kw: "casamento douro", secondary: ["quinta douro casamento"], market: "PT" },
    en: { title: "Douro Valley wedding guide", kw: "douro valley wedding", secondary: [], market: "UK, US, International" } },
  { cluster: "venues", priority: 2, intent: "informational", tools: ["checklist", "budget"], monetization: ["product", "booking"], sources: "Experiência operacional + fontes oficiais de viagem.",
    pt: { title: "Checklist para casamento de destino", kw: "casamento destino checklist", secondary: [], market: "PT" },
    en: { title: "Destination wedding planning checklist", kw: "destination wedding checklist", secondary: ["destination wedding planning"], market: "UK, US" } },
  { cluster: "venues", priority: 2, intent: "informational", tools: ["checklist"], monetization: ["booking", "adsense"], sources: LEGAL_INT,
    pt: { title: "Como planear um casamento no estrangeiro", kw: "casar no estrangeiro", secondary: ["casamento fora de portugal"], market: "PT" },
    en: { title: "How to plan a wedding abroad", kw: "how to plan a wedding abroad", secondary: ["getting married abroad uk"], market: "UK, US" } },
  { cluster: "venues", priority: 3, intent: "informational", tools: ["costPerGuest"], monetization: ["booking", "adsense"], sources: "Experiência operacional.",
    pt: { title: "Quinta, hotel ou restaurante: qual escolher", kw: "quinta ou hotel casamento", secondary: [], market: "PT" } },
  { cluster: "venues", priority: 3, intent: "informational", tools: ["costPerGuest"], monetization: ["booking"], sources: "Experiência operacional.",
    en: { title: "Hotel weddings in Portugal: what to expect", kw: "hotel wedding portugal", secondary: [], market: "UK, US" } },
  { cluster: "venues", priority: 3, intent: "informational", tools: ["checklist"], monetization: ["booking", "adsense"], sources: TRAVEL,
    en: { title: "Guest travel and accommodation for a Portugal wedding", kw: "portugal wedding guest accommodation", secondary: [], market: "UK, US" } },

  // Honeymoon
  { cluster: "honeymoon", priority: 2, intent: "commercial", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Melhores destinos de lua de mel", kw: "destinos lua de mel", secondary: ["melhores destinos lua de mel"], market: "PT" },
    en: { title: "Best honeymoon destinations", kw: "best honeymoon destinations", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 2, intent: "commercial", tools: ["budget"], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Destinos de lua de mel baratos", kw: "lua de mel barata", secondary: ["lua de mel económica"], market: "PT" },
    en: { title: "Affordable honeymoon destinations", kw: "cheap honeymoon destinations", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 3, intent: "commercial", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Destinos de lua de mel por mês", kw: "lua de mel por mês", secondary: [], market: "PT" },
    en: { title: "Best honeymoon destinations by month", kw: "honeymoon destinations by month", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 3, intent: "commercial", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Lua de mel na Europa", kw: "lua de mel europa", secondary: [], market: "PT" },
    en: { title: "European honeymoon destinations", kw: "europe honeymoon destinations", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 3, intent: "informational", tools: ["checklist"], monetization: ["product", "amazon"], sources: TRAVEL,
    pt: { title: "Checklist para planear a lua de mel", kw: "planear lua de mel", secondary: [], market: "PT" },
    en: { title: "Honeymoon planning checklist", kw: "honeymoon planning checklist", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 4, intent: "commercial", tools: [], monetization: ["amazon"], sources: "Recomendações identificadas.",
    pt: { title: "O que levar na mala da lua de mel", kw: "mala lua de mel", secondary: [], market: "PT" },
    en: { title: "Honeymoon packing list", kw: "honeymoon packing list", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 4, intent: "commercial", tools: [], monetization: ["booking"], sources: TRAVEL,
    pt: { title: "Ideias de lua de mel de luxo", kw: "lua de mel luxo", secondary: [], market: "PT" },
    en: { title: "Luxury honeymoon ideas", kw: "luxury honeymoon", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 4, intent: "commercial", tools: [], monetization: ["booking"], sources: TRAVEL,
    pt: { title: "Lua de mel com tudo incluído", kw: "lua de mel tudo incluído", secondary: [], market: "PT" },
    en: { title: "All-inclusive honeymoon guide", kw: "all inclusive honeymoon", secondary: [], market: "UK, US" } },
  { cluster: "honeymoon", priority: 4, intent: "informational", tools: [], monetization: ["booking"], sources: TRAVEL,
    en: { title: "Honeymoon in Portugal: itinerary ideas", kw: "honeymoon in portugal", secondary: ["portugal honeymoon itinerary"], market: "UK, US" } },
  { cluster: "honeymoon", priority: 5, intent: "informational", tools: [], monetization: ["booking", "adsense"], sources: TRAVEL,
    pt: { title: "Minilua de mel: ideias perto de casa", kw: "minilua de mel", secondary: [], market: "PT" },
    en: { title: "Mini-moon ideas", kw: "minimoon ideas", secondary: [], market: "UK, US" } },
];

export interface BacklogRow {
  title: string;
  lang: "pt" | "en";
  market: string;
  search_intent: Intent;
  primary_keyword: string;
  secondary_keywords: string[];
  cluster: CategoryKey;
  related_articles: string[];
  related_tools: string[];
  monetization: string[];
  required_sources: string;
  priority: number;
}

export function backlogRows(): BacklogRow[] {
  return backlogTopics.flatMap((t) =>
    (["pt", "en"] as const).flatMap((lang) => {
      const v = t[lang];
      if (!v) return [];
      return [{
        title: v.title,
        lang,
        market: v.market,
        search_intent: t.intent,
        primary_keyword: v.kw,
        secondary_keywords: v.secondary,
        cluster: t.cluster,
        related_articles: t.related ?? [],
        related_tools: t.tools,
        monetization: t.monetization,
        required_sources: t.sources,
        priority: t.priority,
      }];
    }),
  );
}
