import Link from 'next/link';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DocumentReviewCard } from '@/components/document-review-card';
import { CoverageForm } from '@/components/coverage-form';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import type { Document } from '@/lib/types';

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

  const { data: agentReferrals } =
    subIds.length > 0
      ? await supabase
          .from('compliance_requests')
          .select('*')
          .in('subcontractor_id', subIds)
          .not('agent_email', 'is', null)
          .order('agent_referral_at', { ascending: false })
      : { data: [] };

  const docs = (documents ?? []) as Document[];
  const pending = docs.filter((d) => d.review_status === 'pending');
  const reviewed = docs.filter((d) => d.review_status !== 'pending');

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Document Review</h1>
        <p className="text-sm text-slate-500">
          Review uploaded COIs and enter coverage details.
        </p>
      </div>

      {(agentReferrals ?? []).length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-amber-900">Agent referrals (pilot)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(agentReferrals ?? []).map((ref) => (
              <div key={ref.id} className="rounded-md border border-amber-200 bg-white p-3 text-sm">
                <p className="font-medium text-slate-900">
                  {subMap.get(ref.subcontractor_id) ?? 'Subcontractor'}
                </p>
                <p className="text-slate-600">
                  Agent: {[ref.agent_name, ref.agent_email, ref.agent_phone].filter(Boolean).join(' · ')}
                </p>
                {ref.referral_submitter_name && (
                  <p className="text-xs text-slate-500">
                    Referred by {ref.referral_submitter_name}
                    {ref.referral_submitter_email ? ` (${ref.referral_submitter_email})` : ''}
                  </p>
                )}
                {ref.agent_referral_at && (
                  <p className="text-xs text-slate-400">
                    Saved {format(new Date(ref.agent_referral_at), 'MMM d, yyyy h:mm a')}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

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
