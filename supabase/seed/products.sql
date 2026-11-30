-- Initial digital product catalogue (6 products, PT + EN), all DRAFTS.
-- No prices, no checkout URLs: products may only be published once the
-- real file exists and is on sale. Descriptions must be adjusted to match
-- the actual files before publication. Safe to run more than once.

create or replace function pg_temp.seed_product(
  p_order int, p_category product_category, p_tools text[], pt jsonb, en jsonb
) returns void language plpgsql as $$
declare g uuid;
begin
  if exists (select 1 from products where lang = 'pt' and slug = pt->>'slug') then return; end if;
  insert into translation_groups default values returning id into g;
  insert into products (translation_group_id, lang, slug, title, excerpt, category, file_format, features, included_files, benefits,
    compatibility, instructions, faqs, supported_languages, display_order, related_tool_keys, status)
  select g, l.lang::site_lang, d->>'slug', d->>'title', d->>'excerpt', p_category, d->>'format', d->'features', d->'files', d->'benefits',
    d->>'compatibility', d->>'instructions', d->'faqs', array[l.lang], p_order, p_tools, 'draft'
  from (values ('pt', pt), ('en', en)) as l(lang, d);
end;
$$;

select pg_temp.seed_product(1, 'budget_spreadsheet', array['budget','costPerGuest'],
 '{"slug":"planeador-orcamento-casamento","title":"Planeador de orçamento de casamento","excerpt":"Folha de cálculo para planear, acompanhar e comparar o orçamento do casamento por categoria.","format":"Google Sheets e Excel (.xlsx)",
   "features":["Orçamento por categoria com percentagens editáveis","Registo de valores orçamentados, propostas e valores pagos","Custo por convidado calculado automaticamente","Controlo de sinais e pagamentos pendentes"],
   "files":["Planeador de orçamento (.xlsx)","Ligação para cópia no Google Sheets","Guia rápido em PDF"],
   "benefits":["Ver num só lugar quanto está comprometido e quanto falta pagar","Comparar propostas de fornecedores com o orçamento"],
   "compatibility":"Microsoft Excel 2016 ou posterior, Google Sheets (gratuito) ou Numbers. Recomendado em computador.",
   "instructions":"1. Faça uma cópia do ficheiro.\n2. Indique o orçamento total e o número de convidados.\n3. Ajuste as categorias e registe cada proposta e pagamento.",
   "faqs":[{"question":"Preciso do Excel?","answer":"Não. Pode usar o Google Sheets gratuitamente."},{"question":"Os valores de referência são médias do setor?","answer":"Não. São um ponto de partida editável; substitua-os pelas suas propostas reais."}]}',
 '{"slug":"wedding-budget-planner","title":"Wedding Budget Planner","excerpt":"A spreadsheet to plan, track and compare your wedding budget by category.","format":"Google Sheets and Excel (.xlsx)",
   "features":["Budget by category with editable percentages","Track budgeted, quoted and paid amounts","Automatic cost per guest","Deposit and outstanding payment tracking"],
   "files":["Budget planner (.xlsx)","Google Sheets copy link","Quick-start guide (PDF)"],
   "benefits":["See what is committed and what is still to pay in one place","Compare supplier quotes against your budget"],
   "compatibility":"Microsoft Excel 2016 or later, Google Sheets (free) or Numbers. Best used on a computer.",
   "instructions":"1. Make a copy of the file.\n2. Enter your total budget and guest count.\n3. Adjust categories and record each quote and payment.",
   "faqs":[{"question":"Do I need Excel?","answer":"No. Google Sheets works for free."},{"question":"Are the reference values industry averages?","answer":"No. They are an editable starting point; replace them with your real quotes."}]}');

select pg_temp.seed_product(2, 'planning_checklist', array['checklist'],
 '{"slug":"checklist-completa-casamento","title":"Checklist completa de casamento","excerpt":"Checklist imprimível e editável, organizada por meses até ao dia do casamento.","format":"PDF imprimível e Google Sheets",
   "features":["Tarefas organizadas por período","Versões para planeamento de 12 e de 6 meses","Espaço para notas e prazos de fornecedores"],
   "files":["Checklist (PDF A4)","Checklist editável (Google Sheets)"],
   "benefits":["Saber o que fazer a seguir, mesmo com pouco tempo","Partilhar tarefas com o parceiro ou a família"],
   "compatibility":"Qualquer leitor de PDF. Versão editável no Google Sheets.",
   "instructions":"Imprima o PDF ou faça uma cópia da versão editável e comece pelo período correspondente à sua data.",
   "faqs":[{"question":"Serve para um casamento em menos de 12 meses?","answer":"Sim, inclui uma versão condensada de 6 meses."}]}',
 '{"slug":"ultimate-wedding-checklist","title":"Ultimate Wedding Checklist","excerpt":"A printable, editable checklist organised month by month up to the wedding day.","format":"Printable PDF and Google Sheets",
   "features":["Tasks grouped by time period","12-month and 6-month planning versions","Space for notes and supplier deadlines"],
   "files":["Checklist (PDF, A4 and US Letter)","Editable checklist (Google Sheets)"],
   "benefits":["Always know what to do next, even on a short timeline","Share tasks with your partner or family"],
   "compatibility":"Any PDF reader. Editable version in Google Sheets.",
   "instructions":"Print the PDF or copy the editable version and start from the period that matches your date.",
   "faqs":[{"question":"Does it work for weddings less than 12 months away?","answer":"Yes, it includes a condensed 6-month version."}]}');

select pg_temp.seed_product(3, 'guest_list_spreadsheet', array['costPerGuest'],
 '{"slug":"lista-convidados-plano-mesas","title":"Lista de convidados e plano de mesas","excerpt":"Folha de cálculo para gerir convidados, respostas, menus e distribuição por mesas.","format":"Google Sheets e Excel (.xlsx)",
   "features":["Grupos de convidados e contagem automática","Registo de respostas e restrições alimentares","Atribuição de mesas com controlo de capacidade"],
   "files":["Lista de convidados e mesas (.xlsx)","Ligação para cópia no Google Sheets"],
   "benefits":["Enviar números finais corretos ao espaço e ao catering","Evitar convidados sem mesa ou mesas sobrelotadas"],
   "compatibility":"Excel 2016 ou posterior, ou Google Sheets.",
   "instructions":"Introduza os convidados, marque as respostas e atribua cada pessoa a uma mesa. Os totais atualizam-se sozinhos.",
   "faqs":[{"question":"Os dados dos meus convidados ficam convosco?","answer":"Não. O ficheiro fica no seu computador ou na sua conta Google."}]}',
 '{"slug":"guest-list-seating-planner","title":"Guest List & Seating Planner","excerpt":"A spreadsheet to manage guests, replies, meal choices and table assignments.","format":"Google Sheets and Excel (.xlsx)",
   "features":["Guest groups with automatic counts","Replies and dietary requirements","Table assignment with capacity checks"],
   "files":["Guest list and seating planner (.xlsx)","Google Sheets copy link"],
   "benefits":["Send accurate final numbers to your venue and caterer","Avoid unassigned guests or overfilled tables"],
   "compatibility":"Excel 2016 or later, or Google Sheets.",
   "instructions":"Enter your guests, record replies and assign each person to a table. Totals update automatically.",
   "faqs":[{"question":"Do you see my guest data?","answer":"No. The file stays on your computer or in your own Google account."}]}');

select pg_temp.seed_product(4, 'invitation_template', array[]::text[],
 '{"slug":"modelos-convite-casamento","title":"Pack de modelos de convite de casamento","excerpt":"Modelos de convite editáveis para personalizar e imprimir em casa ou numa gráfica.","format":"Canva e PDF",
   "features":["Convite, save the date e cartão de informações","Textos e cores editáveis","Formatos prontos para impressão"],
   "files":["Ligações para os modelos no Canva","Guia de impressão (PDF)"],
   "benefits":["Convites coerentes com o estilo do casamento sem contratar design"],
   "compatibility":"Conta gratuita do Canva. Verifique a licença de cada tipo de letra antes da impressão comercial.",
   "instructions":"Abra a ligação, personalize o texto e exporte em PDF para impressão.",
   "faqs":[{"question":"Posso alterar as cores?","answer":"Sim, todos os elementos são editáveis no Canva."}]}',
 '{"slug":"wedding-invitation-template-pack","title":"Wedding Invitation Template Pack","excerpt":"Editable invitation templates to personalise and print at home or with a printer.","format":"Canva and PDF",
   "features":["Invitation, save-the-date and details card","Editable text and colours","Print-ready sizes"],
   "files":["Canva template links","Printing guide (PDF)"],
   "benefits":["Invitations that match your wedding style without hiring a designer"],
   "compatibility":"Free Canva account. Check each font licence before commercial printing.",
   "instructions":"Open the link, personalise the text and export as PDF for printing.",
   "faqs":[{"question":"Can I change the colours?","answer":"Yes, every element is editable in Canva."}]}');

select pg_temp.seed_product(5, 'day_timeline', array['timeline'],
 '{"slug":"cronograma-dia-casamento","title":"Cronograma do dia do casamento","excerpt":"Modelo para planear o dia hora a hora e partilhar com fornecedores e família.","format":"Google Sheets e PDF",
   "features":["Cronograma hora a hora","Contactos e responsáveis por momento","Versão para fornecedores e versão para convidados"],
   "files":["Cronograma editável (Google Sheets)","Modelo em PDF"],
   "benefits":["Todos sabem onde estar e quando","Menos perguntas no próprio dia"],
   "compatibility":"Google Sheets ou qualquer leitor de PDF.",
   "instructions":"Comece pela hora da cerimónia e ajuste as durações; partilhe a versão de fornecedores na semana anterior.",
   "faqs":[{"question":"Substitui o gerador de cronograma gratuito?","answer":"Não. A ferramenta gratuita está completa; o modelo é uma versão para partilhar e imprimir."}]}',
 '{"slug":"wedding-day-timeline-template","title":"Wedding Day Timeline","excerpt":"A template to plan the day hour by hour and share it with suppliers and family.","format":"Google Sheets and PDF",
   "features":["Hour-by-hour schedule","Contacts and owners for each moment","Supplier and guest versions"],
   "files":["Editable timeline (Google Sheets)","PDF template"],
   "benefits":["Everyone knows where to be and when","Fewer questions on the day"],
   "compatibility":"Google Sheets or any PDF reader.",
   "instructions":"Start from the ceremony time, adjust durations and share the supplier version the week before.",
   "faqs":[{"question":"Does it replace the free timeline generator?","answer":"No. The free tool is complete; this template is a shareable, printable version."}]}');

select pg_temp.seed_product(6, 'planning_bundle', array['budget','checklist','timeline'],
 '{"slug":"pack-completo-planeamento-casamento","title":"Pack completo de planeamento de casamento","excerpt":"Os modelos de orçamento, checklist, convidados e cronograma num só pack.","format":"Google Sheets, Excel, Canva e PDF",
   "features":["Planeador de orçamento","Checklist completa","Lista de convidados e plano de mesas","Cronograma do dia"],
   "files":["Todos os ficheiros dos produtos individuais incluídos"],
   "benefits":["Um sistema coerente para todo o planeamento"],
   "compatibility":"Ver requisitos de cada produto incluído.",
   "instructions":"Comece pelo orçamento e pela checklist; use a lista de convidados quando enviar os convites.",
   "faqs":[{"question":"Inclui o pack de convites?","answer":"Confirme o conteúdo final do pack antes de publicar esta página."}]}',
 '{"slug":"ultimate-wedding-planning-bundle","title":"Ultimate Wedding Planning Bundle","excerpt":"The budget, checklist, guest list and timeline templates in one bundle.","format":"Google Sheets, Excel, Canva and PDF",
   "features":["Budget planner","Ultimate checklist","Guest list and seating planner","Wedding day timeline"],
   "files":["All files from the individual products"],
   "benefits":["One consistent system for the whole planning process"],
   "compatibility":"See the requirements of each included product.",
   "instructions":"Start with the budget and checklist; use the guest list when you send invitations.",
   "faqs":[{"question":"Does it include the invitation pack?","answer":"Confirm the final bundle contents before publishing this page."}]}');
