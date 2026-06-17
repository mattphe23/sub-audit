import { Plus, Upload } from 'lucide-react';
import { ButtonLink } from '@/components/button-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SubcontractorsList } from '@/components/subcontractors-list';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import type { SubcontractorWithStatus } from '@/lib/types';

export default async function SubcontractorsPage() {
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  const { data: subcontractors } = await supabase
    .from('subcontractors')
    .select('*, compliance_statuses(*)')
    .eq('company_id', company!.id)
    .order('name');

  const subs = (subcontractors ?? []) as SubcontractorWithStatus[];

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Subcontractors</h1>
          <p className="text-sm text-slate-500">{subs.length} total</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <ButtonLink href="/subcontractors/import" variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </ButtonLink>
          <ButtonLink href="/subcontractors/new">
            <Plus className="mr-2 h-4 w-4" />
            Add subcontractor
          </ButtonLink>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Subcontractor list</CardTitle>
          <p className="text-sm text-slate-500">
            Filter by compliance status. Use Copy Request Link to send upload links manually during
            the pilot.
          </p>
        </CardHeader>
        <CardContent>
          {subs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">No subcontractors yet.</p>
              <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
                <ButtonLink href="/subcontractors/new">Add your first subcontractor</ButtonLink>
                <ButtonLink href="/subcontractors/import" variant="outline">
                  Import from CSV
                </ButtonLink>
              </div>
            </div>
          ) : (
            <SubcontractorsList subcontractors={subs} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
