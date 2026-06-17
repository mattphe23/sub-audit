import type { Subcontractor } from './types';

export function getSubcontractorDisplayName(sub: Pick<Subcontractor, 'name' | 'dba_name'>): string {
  if (sub.dba_name?.trim()) {
    return `${sub.name} (dba ${sub.dba_name})`;
  }
  return sub.name;
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

export function buildUploadUrl(token: string): string {
  return `${getAppUrl()}/upload/${token}`;
}
