import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";

export const instant = false;

/** Entry from the dashboard: articles are created via the form on the list page. */
export default async function NewArticle() {
  await requireAdmin();
  redirect("/admin/articles");
}
