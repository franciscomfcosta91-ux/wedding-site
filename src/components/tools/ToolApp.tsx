import dynamic from "next/dynamic";
import type { Lang } from "@/i18n/config";
import type { ToolKey } from "@/i18n/routes";
import { HydrationGate } from "./HydrationGate";

/** Each tool is a separately code-split client component. */
const apps = {
  budget: dynamic(() => import("./BudgetCalculator")),
  costPerGuest: dynamic(() => import("./CostPerGuestCalculator")),
  drinks: dynamic(() => import("./DrinksCalculator")),
  gift: dynamic(() => import("./GiftCalculator")),
  checklist: dynamic(() => import("./ChecklistTool")),
  timeline: dynamic(() => import("./TimelineTool")),
} satisfies Record<ToolKey, unknown>;

export function ToolApp({ toolKey, lang }: { toolKey: ToolKey; lang: Lang }) {
  const App = apps[toolKey];
  return (
    <HydrationGate>
      <App lang={lang} />
    </HydrationGate>
  );
}
