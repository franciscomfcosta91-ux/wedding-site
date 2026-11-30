import { requireAdmin } from "@/lib/auth/dal";
import { Card, PageHeader } from "@/components/admin/ui";


export const instant = false;

const csvEntities = ["articles", "products", "affiliate_links", "redirects", "editorial_backlog", "media", "related_articles", "tags"];

export default async function ExportPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Exportar conteúdo" description="Cópias portáteis do conteúdo editorial. Não inclui palavras-passe, chaves de API, registos de IA nem dados de autenticação." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Tudo (JSON)">
          <p className="text-sm text-muted">Artigos, traduções, metadados, fontes, links de afiliados, produtos, redirecionamentos, relações, backlog e metadados de imagens.</p>
          <a className="btn btn-primary mt-4" download href="/admin/export-download?format=json">Descarregar JSON</a>
        </Card>
        <Card title="Artigos (Markdown)">
          <p className="text-sm text-muted">Um ficheiro com todos os artigos em Markdown, com metadados no cabeçalho.</p>
          <a className="btn btn-primary mt-4" download href="/admin/export-download?format=markdown">Descarregar Markdown</a>
        </Card>
        <Card title="Tabelas (CSV)">
          <ul className="space-y-1 text-sm">
            {csvEntities.map((e) => <li key={e}><a className="link" download href={`/admin/export-download?format=csv&entity=${e}`}>{e}.csv</a></li>)}
          </ul>
        </Card>
      </div>
      <p className="mt-6 text-sm text-muted">As imagens propriamente ditas estão no Supabase Storage; veja o guia de cópias de segurança em docs/BACKUP.md.</p>
    </>
  );
}
