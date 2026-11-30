/** Shared by server data access and client admin forms. */
export const productCategories = [
  "budget_spreadsheet",
  "planning_checklist",
  "guest_list_spreadsheet",
  "seating_template",
  "day_timeline",
  "invitation_template",
  "stationery_template",
  "planning_bundle",
  "destination_guide",
  "supplier_comparison",
] as const;
export type ProductCategory = (typeof productCategories)[number];
