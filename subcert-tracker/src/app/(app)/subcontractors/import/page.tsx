import { CsvImportForm } from '@/components/csv-import-form';

export default function ImportSubcontractorsPage() {
  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Import subcontractors</h1>
        <p className="text-sm text-slate-500">
          Bulk upload your subcontractor list for the pilot. Review and fix errors before importing.
        </p>
      </div>
      <CsvImportForm />
    </div>
  );
}
