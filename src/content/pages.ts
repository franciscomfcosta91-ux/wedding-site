/**
 * Static page copy. Legal and business pages are DRAFTS: they are marked
 * `requiresOwnerReview` and render a visible review banner until the owner
 * replaces the placeholders with real, verified business information.
 * No legal entity, tax number or address is invented here.
 */
import type { Lang } from "@/i18n/config";
import type { PageKey } from "@/i18n/routes";

export interface PageSection {
  heading?: string;
  paragraphs: string[];
}

export interface PageCopy {
  description: string;
  sections: PageSection[];
}

export interface StaticPage {
  requiresOwnerReview: boolean;
  noindex?: boolean;
  copy: Record<Lang, PageCopy>;
}

const OWNER = {
  pt: "[A preencher pelo proprietário]",
  en: "[To be completed by the owner]",
};

export const staticPages: Record<Exclude<PageKey, "search">, StaticPage> = {
  about: {
    requiresOwnerReview: false,
    copy: {
      pt: {
        description: "A Ivory Gazette é uma revista digital independente sobre casamentos, moda, tendências, celebridades, decoração, viagens e celebrações.",
        sections: [
          { paragraphs: ["A Ivory Gazette é uma revista digital independente dedicada ao universo dos casamentos, moda, tendências, celebridades, decoração, viagens e celebrações.", "Entre histórias inspiradoras, tendências contemporâneas, guias de planeamento e ferramentas práticas, a Ivory Gazette reúne ideias e conhecimento sobre tudo o que merece ser celebrado."] },
          { heading: "O que publicamos", paragraphs: ["Casamentos de celebridades e da realeza contados com contexto e factos confirmados; moda nupcial, estilo do noivo e dos convidados; tendências e inspiração para decoração; histórias reais partilhadas com autorização; guias de planeamento e orçamento; viagens e lua de mel; e ferramentas gratuitas que funcionam no seu navegador."] },
          { heading: "Quem escreve", paragraphs: ["Os conteúdos são assinados pela Redação Ivory Gazette. O trabalho editorial apoia-se em experiência profissional real no setor dos casamentos e eventos em Portugal, sem identificar clientes, eventos privados ou negócios concretos. Não apresentamos uma equipa que não existe nem credenciais que não possam ser verificadas."] },
          { heading: "Como nos financiamos", paragraphs: ["Publicidade identificada, links de afiliados (por exemplo, Amazon e Booking.com) sempre assinalados e a venda de recursos digitais através de uma plataforma externa. As relações comerciais nunca determinam o que recomendamos."] },
        ],
      },
      en: {
        description: "Ivory Gazette is an independent digital magazine exploring weddings, bridal fashion, celebrity celebrations, design, travel and modern romance.",
        sections: [
          { paragraphs: ["Ivory Gazette is an independent digital magazine exploring the world of weddings, bridal fashion, celebrity celebrations, design, travel and modern romance.", "From inspiring celebrations and emerging trends to practical planning guides and useful tools, Ivory Gazette brings together the stories, ideas and knowledge behind everything worth celebrating."] },
          { heading: "What we publish", paragraphs: ["Celebrity and royal weddings told with context and confirmed facts; bridal, groom and guest fashion; trends and decor inspiration; real weddings shared with permission; planning and budget guides; travel and honeymoons; and free tools that run in your browser."] },
          { heading: "Who writes", paragraphs: ["Content is signed by Ivory Gazette Editorial. Our editorial work draws on genuine professional experience in the wedding and events industry in Portugal, without identifying clients, private events or specific businesses. We do not present a team that does not exist or credentials that cannot be verified."] },
          { heading: "How we are funded", paragraphs: ["Labelled advertising, clearly disclosed affiliate links (for example Amazon and Booking.com) and digital resources sold through an external platform. Commercial relationships never decide what we recommend."] },
        ],
      },
    },
  },
  contact: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Como contactar a equipa editorial.",
        sections: [{ paragraphs: ["Para sugestões editoriais, correções ou questões sobre a privacidade, contacte-nos por email.", "Não aceitamos pagamentos em troca de avaliações positivas."] }],
      },
      en: {
        description: "How to contact the editorial team.",
        sections: [{ paragraphs: ["For editorial suggestions, corrections or privacy questions, please contact us by email.", "We do not accept payment in exchange for positive reviews."] }],
      },
    },
  },
  editorialPolicy: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Como a Ivory Gazette pesquisa, verifica, escreve, ilustra e corrige os seus conteúdos.",
        sections: [
          { heading: "Autoria institucional", paragraphs: ["Os artigos são assinados pela Redação Ivory Gazette, a identidade editorial da revista. A autoria institucional não substitui a identificação legal do responsável pelo site, que consta das páginas legais."] },
          { heading: "Pesquisa e verificação", paragraphs: ["Usamos fontes primárias sempre que possível: comunicados e declarações oficiais, entrevistas autorizadas, anúncios de designers, informação oficial de espaços e entidades públicas. Citamos as fontes relevantes no fim de cada artigo.", "Em casamentos de celebridades e da realeza distinguimos o que está confirmado do que é especulação, e não publicamos rumores como notícia nem detalhes privados invasivos."] },
          { heading: "Notícia, análise e opinião", paragraphs: ["Indicamos o tipo de cada artigo (notícia, reportagem, guia, tendência, opinião…). Previsões e opiniões são apresentadas como tal. Em artigos sobre tendências separamos o que já é observável do que é uma previsão editorial."] },
          { heading: "Preços, leis e informação prática", paragraphs: ["Indicamos o mercado e o período a que os preços se referem e distinguimos preços verificados, intervalos estimados e exemplos ilustrativos. Informação legal ou administrativa identifica a jurisdição, as fontes oficiais e a data de revisão, e não constitui aconselhamento jurídico."] },
          { heading: "Imagens", paragraphs: ["Usamos fotografias próprias, licenciadas ou expressamente autorizadas, sempre com crédito. Imagens geradas por IA são usadas apenas como ilustração conceptual, identificadas como tal, e nunca para representar pessoas reais, casamentos reais ou produtos reais."] },
          { heading: "Ferramentas de IA", paragraphs: ["Podemos usar ferramentas de IA como apoio à pesquisa, redação e tradução. Todo o conteúdo é revisto e aprovado antes de ser publicado, e a responsabilidade editorial é sempre nossa. Não publicamos conteúdo gerado automaticamente sem revisão."] },
          { heading: "Relações comerciais", paragraphs: ["Links de afiliados e publicidade são identificados. Se recomendarmos um negócio com o qual exista uma relação comercial ou pessoal, isso é divulgado junto da recomendação. Não aceitamos pagamento em troca de opiniões favoráveis."] },
          { heading: "Correções", paragraphs: ["Corrigimos erros confirmados e assinalamos atualizações relevantes. Veja a política de correções."] },
        ],
      },
      en: {
        description: "How Ivory Gazette researches, verifies, writes, illustrates and corrects its content.",
        sections: [
          { heading: "Institutional authorship", paragraphs: ["Articles are signed by Ivory Gazette Editorial, the magazine's editorial identity. Institutional authorship does not replace the legal identification of the site's operator, which appears on the legal pages."] },
          { heading: "Research and verification", paragraphs: ["We use primary sources whenever possible: official announcements and statements, authorised interviews, designer announcements, official venue information and public bodies. Relevant sources are listed at the end of each article.", "In celebrity and royal wedding coverage we separate what is confirmed from speculation, and we do not publish rumours as news or invasive private details."] },
          { heading: "News, analysis and opinion", paragraphs: ["Each article shows its type (news, feature, guide, trend report, opinion…). Forecasts and opinions are presented as such. Trend articles separate what is already observable from editorial predictions."] },
          { heading: "Prices, laws and practical information", paragraphs: ["We state the market and period prices refer to, and distinguish verified prices, estimated ranges and illustrative examples. Legal or administrative information names the jurisdiction, official sources and review date, and is not legal advice."] },
          { heading: "Images", paragraphs: ["We use our own, licensed or expressly authorised photographs, always credited. AI-generated images are used only as conceptual illustrations, labelled as such, and never to depict real people, real weddings or real products."] },
          { heading: "AI tools", paragraphs: ["We may use AI tools to assist with research, drafting and translation. All content is reviewed and approved before publication, and editorial responsibility remains ours. We do not publish automatically generated content without review."] },
          { heading: "Commercial relationships", paragraphs: ["Affiliate links and advertising are labelled. If we recommend a business with which there is a commercial or personal relationship, we disclose it next to the recommendation. We do not accept payment for favourable coverage."] },
          { heading: "Corrections", paragraphs: ["We correct confirmed errors and flag meaningful updates. See our corrections policy."] },
        ],
      },
    },
  },
  howWeReview: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Como escolhemos e recomendamos produtos, espaços e serviços.",
        sections: [
          { paragraphs: ["Recomendamos produtos e serviços com base em critérios editoriais: utilidade, qualidade, relação preço-qualidade e adequação ao contexto do casamento.", "Só dizemos que testámos um produto quando o testámos de facto. Quando a recomendação se baseia em pesquisa, especificações ou opiniões publicadas, indicamo-lo.", "Se tivermos uma relação comercial ou pessoal com um espaço ou fornecedor recomendado (incluindo espaços geridos pelo proprietário deste site), divulgamos essa relação de forma clara junto da recomendação."] },
        ],
      },
      en: {
        description: "How we choose and recommend products, venues and services.",
        sections: [
          { paragraphs: ["We recommend products and services based on editorial criteria: usefulness, quality, value for money and suitability for a wedding.", "We only say we tested a product when we actually did. When a recommendation is based on research, specifications or published opinions, we say so.", "If we have a commercial or personal relationship with a recommended venue or supplier (including venues run by the owner of this site), we disclose it clearly next to the recommendation."] },
        ],
      },
    },
  },
  affiliateDisclosure: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Informação sobre os links de afiliados usados neste site.",
        sections: [
          { paragraphs: ["Alguns artigos contêm links de afiliados, por exemplo para a Amazon ou o Booking.com. Se comprar ou reservar através desses links, podemos receber uma comissão, sem custo adicional para si.", "Os links de afiliados são identificados junto das recomendações. As comissões não determinam as nossas escolhas editoriais.", "Não apresentamos preços em tempo real: confirme sempre o preço e as condições no site do vendedor.", `Declaração obrigatória do Programa de Associados da Amazon aplicável: ${OWNER.pt}`] },
        ],
      },
      en: {
        description: "Information about the affiliate links used on this website.",
        sections: [
          { paragraphs: ["Some articles contain affiliate links, for example to Amazon or Booking.com. If you buy or book through those links, we may earn a commission at no extra cost to you.", "Affiliate links are labelled next to recommendations. Commissions do not determine our editorial choices.", "We do not show live prices: always check the price and terms on the seller's website.", `Mandatory statement for the applicable Amazon Associates programme: ${OWNER.en}`] },
        ],
      },
    },
  },
  advertisingDisclosure: {
    requiresOwnerReview: true,
    copy: {
      pt: { description: "Como funciona a publicidade neste site.", sections: [{ paragraphs: ["Este site pode apresentar anúncios automáticos fornecidos pelo Google AdSense. Os anúncios são identificados e não influenciam o conteúdo editorial.", "Os anúncios personalizados só são apresentados com o seu consentimento, de acordo com a política de cookies."] }] },
      en: { description: "How advertising works on this website.", sections: [{ paragraphs: ["This website may show automated ads provided by Google AdSense. Ads are labelled and do not influence editorial content.", "Personalised ads are only shown with your consent, as described in the cookie policy."] }] },
    },
  },
  privacy: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Como tratamos dados pessoais, de acordo com o RGPD.",
        sections: [
          { heading: "Responsável pelo tratamento", paragraphs: [OWNER.pt] },
          { heading: "Ferramentas", paragraphs: ["As ferramentas gratuitas funcionam no seu navegador. Os dados que introduz (por exemplo, nomes de convidados) ficam guardados apenas no seu dispositivo e não são enviados para os nossos servidores nem para terceiros."] },
          { heading: "Dados recolhidos", paragraphs: [`Descrição dos dados, finalidades, bases legais, prazos de conservação e subcontratantes: ${OWNER.pt}`] },
          { heading: "Os seus direitos", paragraphs: ["Pode exercer os direitos de acesso, retificação, apagamento, limitação, portabilidade e oposição, e apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD)."] },
        ],
      },
      en: {
        description: "How we handle personal data under the GDPR.",
        sections: [
          { heading: "Data controller", paragraphs: [OWNER.en] },
          { heading: "Tools", paragraphs: ["The free tools run in your browser. The data you enter (such as guest names) is stored only on your device and is not sent to our servers or to third parties."] },
          { heading: "Data collected", paragraphs: [`Description of data, purposes, legal bases, retention periods and processors: ${OWNER.en}`] },
          { heading: "Your rights", paragraphs: ["You can exercise your rights of access, rectification, erasure, restriction, portability and objection, and lodge a complaint with the Portuguese data protection authority (CNPD) or your local supervisory authority."] },
        ],
      },
    },
  },
  cookies: {
    requiresOwnerReview: true,
    copy: {
      pt: { description: "Que cookies e tecnologias semelhantes utilizamos.", sections: [{ paragraphs: ["Cookies e armazenamento estritamente necessários: usados para o funcionamento do site e para guardar localmente o progresso das ferramentas.", "Cookies de análise e de publicidade só são ativados depois do seu consentimento.", `Lista detalhada de cookies e fornecedores: ${OWNER.pt}`] }] },
      en: { description: "Which cookies and similar technologies we use.", sections: [{ paragraphs: ["Strictly necessary cookies and storage: used to run the site and to save tool progress locally.", "Analytics and advertising cookies are only enabled after your consent.", `Detailed list of cookies and providers: ${OWNER.en}`] }] },
    },
  },
  terms: {
    requiresOwnerReview: true,
    copy: {
      pt: { description: "Condições de utilização do site e das ferramentas.", sections: [{ paragraphs: ["O conteúdo tem fins informativos. As ferramentas fornecem estimativas e não substituem aconselhamento profissional, jurídico ou financeiro.", `Identificação do titular do site, lei aplicável e restantes condições: ${OWNER.pt}`] }] },
      en: { description: "Terms for using the website and tools.", sections: [{ paragraphs: ["Content is provided for information purposes. Tools provide estimates and are not a substitute for professional, legal or financial advice.", `Website owner details, governing law and remaining terms: ${OWNER.en}`] }] },
    },
  },
  digitalProductsInfo: {
    requiresOwnerReview: true,
    copy: {
      pt: { description: "Como funcionam a compra e a entrega dos produtos digitais.", sections: [{ paragraphs: ["Os produtos digitais são vendidos através de uma plataforma de pagamento externa. O pagamento, a faturação e a entrega do ficheiro são processados por essa plataforma.", `Política de reembolso e informação sobre o direito de livre resolução em conteúdos digitais: ${OWNER.pt}`] }] },
      en: { description: "How buying and receiving digital products works.", sections: [{ paragraphs: ["Digital products are sold through an external payment platform, which processes payment, invoicing and file delivery.", `Refund policy and information on cancellation rights for digital content: ${OWNER.en}`] }] },
    },
  },
  corrections: {
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Como corrigimos erros e assinalamos atualizações relevantes.",
        sections: [
          { paragraphs: ["Se encontrar um erro factual, um preço desatualizado ou uma informação legal incorreta, contacte-nos indicando o endereço do artigo.", "Corrigimos os erros confirmados assim que possível. Quando a correção altera o sentido do conteúdo, atualizamos a data de “Atualizado” e, quando relevante, descrevemos a correção no próprio artigo.", "Não removemos correções de forma silenciosa nem alteramos datas sem uma atualização real do conteúdo."] },
        ],
      },
      en: {
        description: "How we correct errors and flag meaningful updates.",
        sections: [
          { paragraphs: ["If you spot a factual error, an outdated price or incorrect legal information, contact us with the article's address.", "We correct confirmed errors as soon as possible. When a correction changes the meaning of the content, we update the “Updated” date and, where relevant, describe the correction in the article.", "We never silently remove corrections or change dates without a genuine content update."] },
        ],
      },
    },
  },
  toolMethodology: {
    requiresOwnerReview: false,
    copy: {
      pt: {
        description: "Como funcionam as nossas ferramentas gratuitas, que pressupostos usam e quais os seus limites.",
        sections: [
          { paragraphs: ["Cada ferramenta explica, na sua página, a fórmula usada, os pressupostos e as limitações. Os valores por defeito são pontos de partida editáveis, não médias do setor, salvo quando indicamos uma fonte.", "Os cálculos são feitos no seu navegador. Não enviamos para os nossos servidores, nem para ferramentas de análise, os nomes ou outros dados que introduzir.", "Os resultados são estimativas. Confirme sempre valores, prazos e requisitos legais com fornecedores e entidades oficiais."] },
        ],
      },
      en: {
        description: "How our free tools work, the assumptions they use and their limits.",
        sections: [
          { paragraphs: ["Each tool explains, on its own page, the formula used, its assumptions and its limitations. Default values are editable starting points, not industry averages, unless we cite a source.", "Calculations run in your browser. Names and other data you enter are never sent to our servers or to analytics tools.", "Results are estimates. Always confirm prices, timings and legal requirements with suppliers and official bodies."] },
        ],
      },
    },
  },
};
