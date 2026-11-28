/**
 * Personalised Wedding Checklist — task generation.
 *
 * Each task has an ideal "done by" point expressed in months before the
 * wedding. Tasks whose ideal point has already passed are grouped under
 * "catch up now" so short engagements (under 12 months) still get a complete,
 * ordered plan instead of silently dropping tasks.
 */
import { z } from "zod";

export const weddingTypes = ["civil", "religious", "symbolic", "destination"] as const;
export type WeddingType = (typeof weddingTypes)[number];

export const guestSizes = ["small", "medium", "large"] as const; // <50, 50–150, >150
export type GuestSize = (typeof guestSizes)[number];

export const progressLevels = ["starting", "venueBooked", "keyVendorsBooked"] as const;
export type ProgressLevel = (typeof progressLevels)[number];

export const checklistCategories = [
  "essentials",
  "legal",
  "venueCatering",
  "vendors",
  "guests",
  "attire",
  "details",
  "finalWeek",
] as const;
export type ChecklistCategory = (typeof checklistCategories)[number];

export interface ChecklistTaskTemplate {
  id: string;
  category: ChecklistCategory;
  /** Ideal completion point, in months before the wedding (fractions allowed). */
  dueMonthsBefore: number;
  label: { pt: string; en: string };
  onlyFor?: WeddingType[];
  minGuestSize?: GuestSize;
  /** Marked complete automatically for this progress level and above. */
  doneAtProgress?: ProgressLevel;
}

export const taskTemplates: ChecklistTaskTemplate[] = [
  { id: "budget", category: "essentials", dueMonthsBefore: 12, label: { pt: "Definir o orçamento total e quem contribui", en: "Set the total budget and who contributes" }, doneAtProgress: "venueBooked" },
  { id: "guest-estimate", category: "guests", dueMonthsBefore: 12, label: { pt: "Fazer uma estimativa do número de convidados", en: "Estimate the number of guests" }, doneAtProgress: "venueBooked" },
  { id: "date", category: "essentials", dueMonthsBefore: 12, label: { pt: "Escolher a data e alternativas", en: "Choose the date and alternatives" }, doneAtProgress: "venueBooked" },
  { id: "planner", category: "vendors", dueMonthsBefore: 11, label: { pt: "Decidir se contratam um wedding planner", en: "Decide whether to hire a wedding planner" }, minGuestSize: "medium" },
  { id: "venue", category: "venueCatering", dueMonthsBefore: 11, label: { pt: "Visitar e reservar o espaço", en: "Visit and book the venue" }, doneAtProgress: "venueBooked" },
  { id: "destination-travel", category: "essentials", dueMonthsBefore: 10, label: { pt: "Confirmar viagens, alojamento e requisitos de entrada para o destino", en: "Confirm travel, accommodation and entry requirements for the destination" }, onlyFor: ["destination"] },
  { id: "ceremony-booking", category: "legal", dueMonthsBefore: 10, label: { pt: "Marcar a cerimónia religiosa e confirmar requisitos", en: "Book the religious ceremony and confirm requirements" }, onlyFor: ["religious"] },
  { id: "celebrant", category: "vendors", dueMonthsBefore: 9, label: { pt: "Escolher o celebrante da cerimónia simbólica", en: "Choose the celebrant for the symbolic ceremony" }, onlyFor: ["symbolic"] },
  { id: "catering", category: "venueCatering", dueMonthsBefore: 10, label: { pt: "Contratar o catering e pedir propostas detalhadas", en: "Book catering and request detailed quotes" }, doneAtProgress: "keyVendorsBooked" },
  { id: "photographer", category: "vendors", dueMonthsBefore: 10, label: { pt: "Reservar fotógrafo e videógrafo", en: "Book photographer and videographer" }, doneAtProgress: "keyVendorsBooked" },
  { id: "save-the-date", category: "guests", dueMonthsBefore: 8, label: { pt: "Enviar save the date", en: "Send save-the-dates" } },
  { id: "music", category: "vendors", dueMonthsBefore: 8, label: { pt: "Reservar música e animação", en: "Book music and entertainment" }, doneAtProgress: "keyVendorsBooked" },
  { id: "attire", category: "attire", dueMonthsBefore: 8, label: { pt: "Escolher e encomendar os trajes dos noivos", en: "Choose and order wedding attire" } },
  { id: "accommodation-block", category: "guests", dueMonthsBefore: 7, label: { pt: "Reservar alojamento para convidados de fora", en: "Reserve accommodation for out-of-town guests" }, minGuestSize: "medium" },
  { id: "florist", category: "vendors", dueMonthsBefore: 6, label: { pt: "Contratar florista e decoração", en: "Book florist and decoration" } },
  { id: "honeymoon", category: "essentials", dueMonthsBefore: 6, label: { pt: "Planear e reservar a lua de mel", en: "Plan and book the honeymoon" } },
  { id: "invitations", category: "guests", dueMonthsBefore: 4, label: { pt: "Encomendar e enviar os convites", en: "Order and send invitations" } },
  { id: "civil-process", category: "legal", dueMonthsBefore: 4, label: { pt: "Iniciar o processo preliminar de casamento na conservatória", en: "Start the civil marriage paperwork with the registry" }, onlyFor: ["civil", "religious"] },
  { id: "destination-legal", category: "legal", dueMonthsBefore: 5, label: { pt: "Confirmar a documentação legal exigida no país do casamento", en: "Confirm the legal documents required in the wedding country" }, onlyFor: ["destination"] },
  { id: "rings", category: "attire", dueMonthsBefore: 3, label: { pt: "Escolher as alianças", en: "Choose the wedding rings" } },
  { id: "menu-tasting", category: "venueCatering", dueMonthsBefore: 3, label: { pt: "Fazer a prova de menu e escolher as bebidas", en: "Attend the menu tasting and choose drinks" } },
  { id: "transport", category: "details", dueMonthsBefore: 3, label: { pt: "Organizar o transporte", en: "Arrange transport" } },
  { id: "beauty-trial", category: "attire", dueMonthsBefore: 2, label: { pt: "Fazer a prova de cabelo e maquilhagem", en: "Book the hair and make-up trial" } },
  { id: "timeline", category: "details", dueMonthsBefore: 2, label: { pt: "Preparar o cronograma do dia", en: "Prepare the wedding-day timeline" } },
  { id: "rsvp-chase", category: "guests", dueMonthsBefore: 1.5, label: { pt: "Confirmar presenças em falta", en: "Follow up on missing replies" } },
  { id: "seating", category: "guests", dueMonthsBefore: 1, label: { pt: "Fazer o plano de mesas", en: "Finalise the seating plan" } },
  { id: "final-numbers", category: "venueCatering", dueMonthsBefore: 0.75, label: { pt: "Enviar números finais ao espaço e catering", en: "Send final numbers to venue and caterer" } },
  { id: "vendor-confirm", category: "finalWeek", dueMonthsBefore: 0.25, label: { pt: "Confirmar horários com todos os fornecedores", en: "Confirm timings with every supplier" } },
  { id: "payments", category: "finalWeek", dueMonthsBefore: 0.25, label: { pt: "Preparar pagamentos finais", en: "Prepare final payments" } },
  { id: "emergency-kit", category: "finalWeek", dueMonthsBefore: 0.1, label: { pt: "Preparar o kit de emergência", en: "Pack the emergency kit" } },
];

export const checklistInputSchema = z.object({
  weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weddingType: z.enum(weddingTypes),
  guestSize: z.enum(guestSizes),
  progress: z.enum(progressLevels),
});
export type ChecklistInput = z.infer<typeof checklistInputSchema>;

export type ChecklistGroupKey =
  | "catchUp"
  | "12plus"
  | "9to12"
  | "6to9"
  | "3to6"
  | "1to3"
  | "lastMonth"
  | "lastWeek";

export interface ChecklistTask {
  id: string;
  category: ChecklistCategory;
  label: string;
  dueDate: string;
  done: boolean;
}

export interface ChecklistGroup {
  key: ChecklistGroupKey;
  tasks: ChecklistTask[];
}

export type ChecklistResult =
  | { ok: true; monthsRemaining: number; groups: ChecklistGroup[] }
  | { ok: false; error: "dateInPast" | "invalidDate" };

const groupOrder: ChecklistGroupKey[] = ["catchUp", "12plus", "9to12", "6to9", "3to6", "1to3", "lastMonth", "lastWeek"];

const sizeRank: Record<GuestSize, number> = { small: 0, medium: 1, large: 2 };
const progressRank: Record<ProgressLevel, number> = { starting: 0, venueBooked: 1, keyVendorsBooked: 2 };

function parseDate(value: string): Date | undefined {
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return undefined;
  return date;
}

const DAY_MS = 86_400_000;
const MONTH_DAYS = 30.4375;

function bucket(dueMonthsBefore: number): ChecklistGroupKey {
  if (dueMonthsBefore >= 12) return "12plus";
  if (dueMonthsBefore >= 9) return "9to12";
  if (dueMonthsBefore >= 6) return "6to9";
  if (dueMonthsBefore >= 3) return "3to6";
  if (dueMonthsBefore >= 1) return "1to3";
  if (dueMonthsBefore > 0.25) return "lastMonth";
  return "lastWeek";
}

export function generateChecklist(input: ChecklistInput, lang: "pt" | "en", today: Date): ChecklistResult {
  const wedding = parseDate(input.weddingDate);
  if (!wedding) return { ok: false, error: "invalidDate" };
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const daysRemaining = Math.round((wedding.getTime() - todayUtc) / DAY_MS);
  if (daysRemaining < 0) return { ok: false, error: "dateInPast" };
  const monthsRemaining = daysRemaining / MONTH_DAYS;

  const groups = new Map<ChecklistGroupKey, ChecklistTask[]>();
  for (const t of taskTemplates) {
    if (t.onlyFor && !t.onlyFor.includes(input.weddingType)) continue;
    if (t.minGuestSize && sizeRank[input.guestSize] < sizeRank[t.minGuestSize]) continue;

    const dueTime = wedding.getTime() - Math.round(t.dueMonthsBefore * MONTH_DAYS) * DAY_MS;
    const overdue = dueTime < todayUtc;
    const key: ChecklistGroupKey = overdue ? "catchUp" : bucket(t.dueMonthsBefore);
    const done = t.doneAtProgress !== undefined && progressRank[input.progress] >= progressRank[t.doneAtProgress];

    const list = groups.get(key) ?? [];
    list.push({
      id: t.id,
      category: t.category,
      label: t.label[lang],
      dueDate: new Date(dueTime).toISOString().slice(0, 10),
      done,
    });
    groups.set(key, list);
  }

  return {
    ok: true,
    monthsRemaining: Math.round(monthsRemaining * 10) / 10,
    groups: groupOrder
      .filter((k) => groups.has(k))
      .map((k) => ({ key: k, tasks: groups.get(k)! })),
  };
}
