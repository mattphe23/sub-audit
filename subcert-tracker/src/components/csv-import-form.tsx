'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CSV_TEMPLATE, parseSubcontractorCsv } from '@/lib/csv-import';
import { importSubcontractors } from '@/app/actions/subcontractors';
import type { CsvImportRow } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function CsvImportForm() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof parseSubcontractorCsv> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      setText(content);
      setPreview(parseSubcontractorCsv(content));
      setError(null);
      setSuccess(null);
    };
    reader.readAsText(file);
  }

  function handleParseText() {
    setPreview(parseSubcontractorCsv(text));
    setError(null);
    setSuccess(null);
  }

  function downloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subcontractors-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    if (!preview || preview.headerErrors.length > 0) return;

    const validRows = preview.preview.filter((row) => row.errors.length === 0);
    if (validRows.length === 0) {
      setError('No valid rows to import. Fix errors in the preview first.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const rows: CsvImportRow[] = validRows.map(
      ({ legal_business_name, contact_name, email, phone, trade, dba_name, notes }) => ({
        legal_business_name,
        contact_name,
        email,
        phone,
        trade,
        dba_name,
        notes,
      })
    );

    const result = await importSubcontractors(rows);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSuccess(`Imported ${result.imported} subcontractor${result.imported === 1 ? '' : 's'}.`);
    setLoading(false);
    router.push('/subcontractors');
    router.refresh();
  }

  const validCount = preview?.preview.filter((r) => r.errors.length === 0).length ?? 0;
  const errorCount = preview?.preview.filter((r) => r.errors.length > 0).length ?? 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Import subcontractors from CSV</CardTitle>
          <p className="text-sm text-slate-500">
            Required columns: legal_business_name, contact_name, email, phone, trade. Optional:
            dba_name, notes.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="outline" onClick={downloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Download template
            </Button>
            <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-muted">
              <Upload className="mr-2 h-4 w-4" />
              Upload CSV
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />
            </label>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Or paste CSV content here..."
            rows={6}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm"
          />

          <Button type="button" variant="outline" onClick={handleParseText} disabled={!text.trim()}>
            Preview import
          </Button>
        </CardContent>
      </Card>

      {preview && preview.headerErrors.length > 0 && (
        <Card className="border-red-200">
          <CardContent className="pt-6">
            <p className="mb-2 text-sm font-medium text-red-700">CSV header errors</p>
            <ul className="list-inside list-disc text-sm text-red-600">
              {preview.headerErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {preview && preview.headerErrors.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Import preview</CardTitle>
            <p className="text-sm text-slate-500">
              {validCount} valid row{validCount === 1 ? '' : 's'}
              {errorCount > 0 ? ` · ${errorCount} with errors` : ''}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Legal name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Trade</TableHead>
                    <TableHead>Validation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.preview.map((row) => (
                    <TableRow key={row.rowNumber} className={row.errors.length ? 'bg-red-50' : ''}>
                      <TableCell>{row.rowNumber}</TableCell>
                      <TableCell>{row.legal_business_name || '—'}</TableCell>
                      <TableCell>{row.contact_name || '—'}</TableCell>
                      <TableCell>{row.email || '—'}</TableCell>
                      <TableCell>{row.phone || '—'}</TableCell>
                      <TableCell>{row.trade || '—'}</TableCell>
                      <TableCell className="text-xs">
                        {row.errors.length ? (
                          <span className="text-red-600">{row.errors.join('; ')}</span>
                        ) : (
                          <span className="text-emerald-600">OK</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-emerald-600">{success}</p>}

            <Button
              type="button"
              onClick={handleImport}
              disabled={loading || validCount === 0}
            >
              {loading ? 'Importing...' : `Import ${validCount} subcontractor${validCount === 1 ? '' : 's'}`}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
