import { SubcontractorForm } from '@/components/subcontractor-form';

export default function NewSubcontractorPage() {
  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Add subcontractor</h1>
        <p className="text-sm text-slate-500">
          Enter subcontractor details to start tracking their insurance compliance.
        </p>
      </div>
      <SubcontractorForm />
    </div>
  );
}
