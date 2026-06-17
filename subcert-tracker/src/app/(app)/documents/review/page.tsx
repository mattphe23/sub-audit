import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DocumentReviewCard } from '@/components/document-review-card';
import { CoverageForm } from '@/components/coverage-form';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';

export default async function DocumentsReviewPage() {
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  const { data: subcontractors } = await supabase
    .from('subcontractors')
    .select('id, name')
    .eq('company_id', company!.id);

  const subMap = new Map((subcontractors ?? []).map((s) => [s.id, s.name]));
  const subIds = [...subMap.keys()];

  const { data: documents } =
    subIds.length > 0
      ? await supabase
          .from('documents')
          .select('*')
          .in('subcontractor_id', subIds)
          .order('uploaded_at', { ascending: false })
      : { data: [] };

  const pending = (documents ?? []).filter((d) => d.review_status === 'pending');
  const reviewed = (documents ?? []).filter((d) => d.review_status !== 'pending');

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Document Review</h1>
        <p className="text-sm text-slate-500">
          Review uploaded COIs and enter coverage details.
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed ({reviewed.length})</TabsTrigger>
          <TabsTrigger value="enter-coverage">Enter coverage</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-3">
          {pending.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-slate-500">
                No documents awaiting review.
              </CardContent>
            </Card>
          ) : (
            pending.map((doc) => (
              <div key={doc.id} className="space-y-2">
                <DocumentReviewCard
                  doc={doc}
                  subcontractorName={subMap.get(doc.subcontractor_id) ?? 'Unknown'}
                />
                <div className="pl-4">
                  <Link
                    href={`/subcontractors/${doc.subcontractor_id}`}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    View subcontractor →
                  </Link>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="space-y-3">
          {reviewed.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-slate-500">
                No reviewed documents yet.
              </CardContent>
            </Card>
          ) : (
            reviewed.map((doc) => (
              <DocumentReviewCard
                key={doc.id}
                doc={doc}
                subcontractorName={subMap.get(doc.subcontractor_id) ?? 'Unknown'}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="enter-coverage">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Manual coverage entry</CardTitle>
              <p className="text-sm text-slate-500">
                Select a subcontractor from their detail page, or use the form below after
                choosing from the subcontractors list.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {(subcontractors ?? []).length === 0 ? (
                <p className="text-sm text-slate-500">Add a subcontractor first.</p>
              ) : (
                (subcontractors ?? []).map((sub) => (
                  <div key={sub.id} className="rounded-md border p-4">
                    <p className="mb-3 font-medium">{sub.name}</p>
                    <CoverageForm subcontractorId={sub.id} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
