/**
 * Tool registry and server-rendered explanatory content.
 *
 * Adding a tool = add its key to `toolKeys` (routes.ts), its slugs, an entry
 * here, and a client component in `components/tools/registry.tsx`.
 */
import type { Lang } from "@/i18n/config";
import type { CategoryKey, ToolKey } from "@/i18n/routes";

export interface ToolCopy {
  title: string;
  shortTitle: string;
  metaDescription: string;
  intro: string;
  howItWorks: string[];
  assumptions: string[];
}

export interface ToolDefinition {
  key: ToolKey;
  phase: 1 | 2;
  relatedCategories: CategoryKey[];
  copy: Record<Lang, ToolCopy>;
}

export const tools: Record<ToolKey, ToolDefinition> = {
  budget: {
    key: "budget",
    phase: 1,
    relatedCategories: ["planning"],
    copy: {
      pt: {
        title: "Calculadora de orçamento de casamento",
        shortTitle: "Orçamento",
        metaDescription:
          "Distribua o orçamento do casamento por categorias, veja custos fixos e variáveis, custo por convidado e margem de imprevistos. Gratuito e sem registo.",
        intro:
          "Indique o orçamento total e o número de convidados para obter uma proposta de distribuição por categorias. Todos os valores são editáveis: ajuste cada categoria à sua realidade e às propostas que receber.",
        howItWorks: [
          "Primeiro reservamos a margem para imprevistos que escolher (por exemplo, 10%). O restante é o orçamento a distribuir.",
          "Cada categoria recebe uma percentagem desse valor. Pode alterar a percentagem ou escrever diretamente o montante.",
          "As categorias marcadas como variáveis (por exemplo, catering e bebidas) dependem do número de convidados; as fixas não.",
          "O custo por convidado divide o total planeado (incluindo a margem para imprevistos) pelo número de convidados.",
        ],
        assumptions: [
          "As percentagens iniciais são um modelo editorial de partida, escolhido pela nossa equipa. Não são médias do setor nem dados de estudos.",
          "Os preços variam muito por região, época do ano, dia da semana e fornecedor. Use propostas reais sempre que as tiver.",
          "A calculadora não inclui automaticamente IVA, taxas de serviço ou deslocações — confirme o que cada proposta inclui.",
        ],
      },
      en: {
        title: "Wedding budget calculator",
        shortTitle: "Budget",
        metaDescription:
          "Split your wedding budget by category, see fixed and variable costs, cost per guest and a contingency reserve. Free, no sign-up.",
        intro:
          "Enter your total budget and guest count to get a starting split by category. Every value is editable, so you can adjust each line to your situation and to the quotes you receive.",
        howItWorks: [
          "First, the contingency percentage you choose (for example 10%) is set aside. The rest is the budget to allocate.",
          "Each category receives a percentage of that amount. You can change the percentage or type the amount directly.",
          "Categories marked as variable (such as catering and drinks) depend on the number of guests; fixed ones do not.",
          "Cost per guest divides the total planned spend (including the contingency reserve) by the number of guests.",
        ],
        assumptions: [
          "The starting percentages are an editorial template chosen by our team. They are not industry averages or survey data.",
          "Prices vary widely by country, region, season, day of the week and supplier. Use real quotes whenever you have them.",
          "Taxes, service charges and travel are not added automatically — check what each quote includes. Choose the market that applies to you (Portugal, UK, US or other).",
        ],
      },
    },
  },
  costPerGuest: {
    key: "costPerGuest",
    phase: 1,
    relatedCategories: ["planning"],
    copy: {
      pt: {
        title: "Calculadora de custo por convidado",
        shortTitle: "Custo por convidado",
        metaDescription:
          "Calcule o custo real por convidado do casamento, separando menus, custos fixos, taxa de serviço e IVA, sem contar nada duas vezes.",
        intro:
          "Some os menus de adultos e crianças aos custos fixos (espaço, animação, decoração, fotografia) e veja quanto custa, na prática, cada convidado.",
        howItWorks: [
          "Custos variáveis = adultos × menu de adulto + crianças × menu infantil.",
          "Custos fixos = espaço + animação + decoração + fotografia + outros custos.",
          "A taxa de serviço, se existir, aplica-se apenas aos menus.",
          "Se os preços já incluem IVA, escolha “incluído” e nada é somado. Se não incluem, o IVA é somado uma única vez ao subtotal.",
          "Custo por convidado = total ÷ (adultos + crianças).",
        ],
        assumptions: [
          "Crianças contam como convidados no custo médio. Bebés sem menu podem ser excluídos do número de crianças.",
          "Confirme com cada fornecedor se o preço indicado já inclui IVA (em Portugal, a taxa normal é aplicada a muitos serviços, mas há exceções).",
          "Fornecedores (fotógrafo, músicos) que também comem devem ser incluídos nos menus, se pagar por eles.",
        ],
      },
      en: {
        title: "Wedding cost per guest calculator",
        shortTitle: "Cost per guest",
        metaDescription:
          "Work out the real cost per wedding guest, separating menus, fixed costs, service charge and tax without double-counting.",
        intro:
          "Combine adult and child menus with fixed costs (venue, entertainment, decoration, photography) to see what each guest actually costs.",
        howItWorks: [
          "Variable costs = adults × adult menu + children × child menu.",
          "Fixed costs = venue + entertainment + decoration + photography + other costs.",
          "A service charge, if any, applies to menus only.",
          "If prices already include tax (VAT/sales tax), choose “included” and nothing is added. Otherwise tax is added once to the subtotal.",
          "Cost per guest = total ÷ (adults + children).",
        ],
        assumptions: [
          "Children count as guests in the average. Infants without a meal can be left out of the child count.",
          "Check with each supplier whether quoted prices include tax — practice differs between Portugal, the UK and the US.",
          "Suppliers who also eat (photographer, musicians) should be included in the menu count if you pay for their meals.",
        ],
      },
    },
  },
  drinks: {
    key: "drinks",
    phase: 1,
    relatedCategories: ["planning"],
    copy: {
      pt: {
        title: "Calculadora de bebidas para casamento",
        shortTitle: "Bebidas",
        metaDescription:
          "Estime o stock de vinho, cerveja, espumante, bebidas espirituosas, água e refrigerantes para o casamento, em garrafas e caixas.",
        intro:
          "Uma estimativa de stock para o serviço de bebidas: quantas garrafas e caixas ter disponíveis. Todos os pressupostos são editáveis.",
        howItWorks: [
          "Bebidas alcoólicas: número de pessoas que consomem álcool × (doses na primeira hora + doses por hora adicional × horas restantes).",
          "O total é dividido entre vinho, cerveja e bebidas espirituosas segundo as preferências que indicar.",
          "Espumante para o brinde: uma taça por pessoa que consome álcool, se ativar a opção.",
          "Refrigerantes cobrem quem não bebe álcool e as crianças, mais os acompanhamentos (mixers) das bebidas espirituosas.",
          "Água: litros por convidado por hora × duração. Por fim aplica-se a margem de stock e arredonda-se para garrafas e caixas inteiras.",
        ],
        assumptions: [
          "Isto é uma estimativa de stock para catering, não uma recomendação de consumo individual.",
          "Os valores por defeito são pontos de partida editáveis. Confirme com o catering ou o espaço, que conhecem o seu público e a política de devolução de garrafas fechadas.",
          "Sirva com responsabilidade: garanta sempre água e alternativas sem álcool, e transporte seguro para os convidados.",
        ],
      },
      en: {
        title: "Wedding drinks calculator",
        shortTitle: "Drinks",
        metaDescription:
          "Estimate wedding stock for wine, beer, sparkling wine, spirits, water and soft drinks, in bottles and cases.",
        intro:
          "A catering stock estimate: how many bottles and cases to have available. Every assumption can be edited.",
        howItWorks: [
          "Alcoholic drinks: guests who drink alcohol × (servings in the first hour + servings per additional hour × remaining hours).",
          "The total is split between wine, beer and spirits according to the preferences you set.",
          "Sparkling wine for the toast: one glass per guest who drinks alcohol, if enabled.",
          "Soft drinks cover non-drinking adults and children, plus mixers for spirits.",
          "Water: litres per guest per hour × duration. A stock contingency is then added and quantities are rounded up to whole bottles and cases.",
        ],
        assumptions: [
          "This is a catering stock estimate, not a recommendation for individual alcohol consumption.",
          "Default values are editable starting points. Check with your caterer or venue, who know your crowd and whether unopened bottles can be returned.",
          "Serve responsibly: always provide water and alcohol-free options, and safe transport for guests. Legal drinking ages and licensing rules differ by country.",
        ],
      },
    },
  },
  gift: {
    key: "gift",
    phase: 1,
    relatedCategories: ["lifestyle", "planning"],
    copy: {
      pt: {
        title: "Calculadora do valor da prenda de casamento",
        shortTitle: "Valor da prenda",
        metaDescription:
          "Uma referência indicativa para o valor da prenda de casamento, tendo em conta a relação com os noivos, o seu orçamento e as despesas de viagem.",
        intro:
          "Uma ajuda para pensar num valor confortável para si. É apenas uma referência: ninguém é obrigado a oferecer dinheiro, nem a “pagar o prato”.",
        howItWorks: [
          "Partimos de um intervalo de referência editorial para o contexto e a relação que escolher.",
          "Cada pessoa adicional que vai consigo acrescenta 80% desse intervalo.",
          "Se tiver despesas de viagem ou alojamento para ir ao casamento, o intervalo pode baixar até metade desse valor (nunca abaixo de metade do mínimo).",
          "Se indicar o seu orçamento pessoal, o intervalo nunca o ultrapassa.",
        ],
        assumptions: [
          "Os intervalos são referências editoriais ilustrativas, não resultados de estudos nem uma norma social.",
          "Os costumes variam entre famílias, regiões e países. Na dúvida, ofereça o que lhe for confortável.",
          "Uma prenda da lista, um presente feito por si ou a sua ajuda no dia são alternativas igualmente válidas.",
        ],
      },
      en: {
        title: "Wedding gift amount calculator",
        shortTitle: "Gift amount",
        metaDescription:
          "An indicative wedding gift range based on your relationship with the couple, your budget and travel costs. Never an obligation.",
        intro:
          "A tool to help you think about an amount you are comfortable with. It is only a reference: no guest is obliged to give money or to “cover their plate”.",
        howItWorks: [
          "We start from an editorial reference range for the context and relationship you select.",
          "Each additional person attending with you adds 80% of that range.",
          "If you are paying for travel or accommodation to attend, the range can drop by up to half of that amount (never below half of the minimum).",
          "If you enter a personal budget, the range never exceeds it.",
        ],
        assumptions: [
          "The ranges are illustrative editorial references, not survey results or a social rule.",
          "Customs vary between families, regions and countries (Portugal, UK and US ranges are shown in local currency).",
          "A registry gift, something handmade or helping on the day are equally valid alternatives.",
        ],
      },
    },
  },
  checklist: {
    key: "checklist",
    phase: 1,
    relatedCategories: ["planning"],
    copy: {
      pt: {
        title: "Checklist de casamento personalizada",
        shortTitle: "Checklist",
        metaDescription:
          "Gere uma checklist de casamento organizada pelo tempo que falta, adaptada ao tipo de casamento e ao número de convidados. Gratuita e sem registo.",
        intro:
          "Indique a data e o tipo de casamento para obter uma lista de tarefas organizada pelo tempo que falta. Pode marcar tarefas, editar textos e imprimir.",
        howItWorks: [
          "Cada tarefa tem um momento ideal para estar concluída, em meses antes do casamento.",
          "Tarefas cujo momento ideal já passou aparecem primeiro, em “Pôr em dia agora”, por ordem de prioridade — útil para noivados com menos de 12 meses.",
          "As restantes são agrupadas por período: mais de 12 meses, 9–12, 6–9, 3–6, 1–3 meses, último mês e última semana.",
          "O progresso fica guardado apenas neste navegador.",
        ],
        assumptions: [
          "Os prazos são orientações gerais. Espaços e fornecedores muito procurados podem exigir reserva mais cedo.",
          "Os requisitos legais (conservatória, cerimónias religiosas, casamentos no estrangeiro) devem ser confirmados junto das entidades competentes.",
          "Se limpar os dados do navegador ou mudar de dispositivo, o progresso perde-se. Exporte ou imprima para guardar.",
        ],
      },
      en: {
        title: "Personalised wedding checklist",
        shortTitle: "Checklist",
        metaDescription:
          "Generate a wedding checklist grouped by time remaining, tailored to your wedding type and guest count. Free, no sign-up.",
        intro:
          "Enter your date and wedding type to get a task list grouped by the time you have left. You can tick tasks, edit them and print the list.",
        howItWorks: [
          "Each task has an ideal completion point, in months before the wedding.",
          "Tasks whose ideal point has passed come first, under “Catch up now” — useful for engagements shorter than 12 months.",
          "The rest are grouped by period: 12+ months, 9–12, 6–9, 3–6, 1–3 months, the final month and the final week.",
          "Your progress is saved only in this browser.",
        ],
        assumptions: [
          "Timings are general guidance. Popular venues and suppliers may need booking earlier.",
          "Legal requirements (civil registration, religious ceremonies, marrying abroad) must be confirmed with the relevant authorities in your country.",
          "If you clear browser data or switch devices, progress is lost. Export or print to keep a copy.",
        ],
      },
    },
  },
  timeline: {
    key: "timeline",
    phase: 1,
    relatedCategories: ["planning", "realWeddings"],
    copy: {
      pt: {
        title: "Gerador de cronograma do dia do casamento",
        shortTitle: "Cronograma do dia",
        metaDescription:
          "Crie o cronograma do dia do casamento — cerimónia, cocktail, fotografias, refeição e festa — e detete sobreposições e horários impossíveis.",
        intro:
          "Indique a hora da cerimónia e a duração de cada momento para gerar um cronograma editável, com alertas para sobreposições e atrasos face à hora de fim.",
        howItWorks: [
          "Os momentos são encadeados por ordem: cerimónia, deslocação, cocktail, refeição e animação.",
          "As fotografias dos noivos decorrem em paralelo com o cocktail; se demorarem mais do que o cocktail, recebe um alerta.",
          "Uma hora de fim anterior à hora da cerimónia é interpretada como a madrugada seguinte.",
          "Depois de gerar, pode alterar horas e durações; o cronograma deteta sobreposições automaticamente.",
        ],
        assumptions: [
          "Inclua margens realistas para deslocações, trânsito e transições entre momentos.",
          "Confirme horários-limite de música e ruído com o espaço e a regulamentação local.",
        ],
      },
      en: {
        title: "Wedding day timeline generator",
        shortTitle: "Day timeline",
        metaDescription:
          "Build your wedding day timeline — ceremony, drinks reception, photos, meal and party — and catch overlaps and impossible schedules.",
        intro:
          "Enter the ceremony time and how long each part lasts to generate an editable timeline, with warnings for overlaps and for running past your finish time.",
        howItWorks: [
          "Parts of the day are chained in order: ceremony, travel, drinks reception, meal and entertainment.",
          "Couple photos run alongside the drinks reception; if they take longer than the reception, you get a warning.",
          "A finish time earlier than the ceremony start is treated as the early hours of the next day.",
          "After generating, you can change times and durations; overlaps are detected automatically.",
        ],
        assumptions: [
          "Allow realistic buffers for travel, traffic and transitions.",
          "Check music and noise curfews with your venue and local regulations.",
        ],
      },
    },
  },
};

export function toolList(): ToolDefinition[] {
  return Object.values(tools);
}
