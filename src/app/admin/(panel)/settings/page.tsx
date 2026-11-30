import { requireAdmin } from "@/lib/auth/dal";
import { parseSettings } from "@/lib/settings/schema";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const instant = false;

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("data, updated_at").eq("id", 1).maybeSingle();
  return (
    <>
      <PageHeader title="Definições" description="Publicidade, consentimento, analítica, verificações, crawlers e identificação legal. Tudo o que está aqui é público por natureza — nunca coloque chaves secretas." />
      <SettingsForm initial={parseSettings(data?.data)} />
    </>
  );
}
