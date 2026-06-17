import type { CsvImportPreviewRow, CsvImportRow } from './types';

const REQUIRED_COLUMNS = [
  'legal_business_name',
  'contact_name',
  'email',
  'phone',
  'trade',
] as const;

const OPTIONAL_COLUMNS = ['dba_name', 'notes'] as const;

const ALL_COLUMNS = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS];

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, '_');
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

function validateRow(row: CsvImportRow, rowNumber: number): CsvImportPreviewRow {
  const errors: string[] = [];

  if (!row.legal_business_name?.trim()) errors.push('Legal business name is required');
  if (!row.contact_name?.trim()) errors.push('Contact name is required');
  if (!row.email?.trim()) errors.push('Email is required');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email.trim())) errors.push('Email format is invalid');
  if (!row.phone?.trim()) errors.push('Phone is required');
  if (!row.trade?.trim()) errors.push('Trade is required');

  return { ...row, rowNumber, errors };
}

export function parseSubcontractorCsv(text: string): {
  preview: CsvImportPreviewRow[];
  headerErrors: string[];
} {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { preview: [], headerErrors: ['CSV file is empty'] };
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);
  const headerErrors: string[] = [];

  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      headerErrors.push(`Missing required column: ${col}`);
    }
  }

  const unknownHeaders = headers.filter((h) => !ALL_COLUMNS.includes(h as (typeof ALL_COLUMNS)[number]));
  if (unknownHeaders.length > 0) {
    headerErrors.push(`Unknown columns: ${unknownHeaders.join(', ')}`);
  }

  if (headerErrors.length > 0) {
    return { preview: [], headerErrors };
  }

  const preview: CsvImportPreviewRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row: CsvImportRow = {
      legal_business_name: values[headers.indexOf('legal_business_name')] ?? '',
      contact_name: values[headers.indexOf('contact_name')] ?? '',
      email: values[headers.indexOf('email')] ?? '',
      phone: values[headers.indexOf('phone')] ?? '',
      trade: values[headers.indexOf('trade')] ?? '',
      dba_name: values[headers.indexOf('dba_name')] || undefined,
      notes: values[headers.indexOf('notes')] || undefined,
    };

    preview.push(validateRow(row, i + 1));
  }

  return { preview, headerErrors };
}

export const CSV_TEMPLATE = [
  'legal_business_name,dba_name,contact_name,email,phone,trade,notes',
  'ABC Plumbing LLC,,John Smith,john@abcplumbing.com,5551234567,Plumbing,Main vendor',
].join('\n');
