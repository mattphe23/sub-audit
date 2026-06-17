import { Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function PilotModeBanner() {
  return (
    <Alert className="mb-6 border-amber-200 bg-amber-50 text-amber-900">
      <Info className="h-4 w-4 text-amber-700" />
      <AlertDescription className="text-amber-800">
        Pilot mode: Email and SMS sending are not live yet. Use{' '}
        <strong>Copy Request Link</strong> to manually text or email the upload link to each
        subcontractor.
      </AlertDescription>
    </Alert>
  );
}
