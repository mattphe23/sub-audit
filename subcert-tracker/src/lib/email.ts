interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
}

/**
 * Stubbed email sender — logs to console until Resend/SendGrid is wired up.
 */
export async function sendEmail({ to, subject, body }: SendEmailParams): Promise<boolean> {
  if (process.env.RESEND_API_KEY) {
    // TODO: integrate Resend when API key is provided
    console.info('[email] Resend integration not yet implemented');
  }

  console.info('[email:stub]', { to, subject, body: body.slice(0, 120) + '...' });
  return true;
}

export function buildComplianceRequestEmail(params: {
  subcontractorName: string;
  uploadUrl: string;
  contractorName: string;
  message?: string;
}): { subject: string; body: string } {
  const subject = `Insurance certificate request — ${params.contractorName}`;
  const body = [
    `Hello,`,
    ``,
    `${params.contractorName} has requested your current Certificate of Insurance (COI).`,
    ``,
    `Subcontractor: ${params.subcontractorName}`,
    params.message ? `\nNote: ${params.message}` : '',
    ``,
    `Upload your COI here:`,
    params.uploadUrl,
    ``,
    `This link expires in 30 days.`,
    ``,
    `Thank you,`,
    params.contractorName,
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, body };
}
