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
    requiresOwnerReview: true,
    copy: {
      pt: {
        description: "Quem somos e porque criámos esta revista de casamentos com ferramentas gratuitas.",
        sections: [
          { paragraphs: ["Somos uma revista digital de casamentos que junta inspiração editorial, informação prática sobre custos e ferramentas gratuitas de planeamento."] },
          { heading: "O que nos distingue", paragraphs: ["Escrevemos com base em conhecimento prático do funcionamento de espaços, catering e organização de eventos. Quando apresentamos números, explicamos de onde vêm ou indicamos claramente que são estimativas.", `Apresentação do editor e experiência profissional: ${OWNER.pt}`] },
        ],
      },
      en: {
        description: "Who we are and why we built this wedding magazine with free planning tools.",
        sections: [
          { paragraphs: ["We are a digital wedding magazine combining editorial inspiration, practical cost information and free planning tools."] },
          { heading: "What makes us different", paragraphs: ["We write from practical knowledge of how venues, catering and event organisation work. When we show figures, we explain where they come from or clearly label them as estimates.", `Editor introduction and professional background: ${OWNER.en}`] },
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
        description: "Como planeamos, escrevemos, verificamos e atualizamos os nossos artigos.",
        sections: [
          { heading: "Rigor", paragraphs: ["Citamos as fontes que usamos. Não inventamos estatísticas, testemunhos ou experiências. Quando um valor é uma estimativa ou um exemplo, dizemo-lo."] },
          { heading: "Atualizações", paragraphs: ["Cada artigo indica a data de publicação e a data da última atualização relevante. Revemos periodicamente os artigos sobre custos e legislação."] },
          { heading: "Uso de inteligência artificial", paragraphs: ["Podemos usar ferramentas de IA como apoio à redação e tradução. Todo o conteúdo é revisto e aprovado por uma pessoa antes de ser publicado, e a responsabilidade editorial é sempre nossa."] },
          { heading: "Correções", paragraphs: ["Se encontrar um erro, contacte-nos. Corrigimos e, quando relevante, indicamos a correção no artigo."] },
        ],
      },
      en: {
        description: "How we plan, write, check and update our articles.",
        sections: [
          { heading: "Accuracy", paragraphs: ["We cite the sources we use. We never invent statistics, testimonials or experiences. When a figure is an estimate or an example, we say so."] },
          { heading: "Updates", paragraphs: ["Every article shows its publication date and the date of its last meaningful update. We periodically review articles about costs and legislation."] },
          { heading: "Use of artificial intelligence", paragraphs: ["We may use AI tools to assist with drafting and translation. All content is reviewed and approved by a person before publication, and editorial responsibility always remains ours."] },
          { heading: "Corrections", paragraphs: ["If you spot an error, please contact us. We correct it and, where relevant, note the correction in the article."] },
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
