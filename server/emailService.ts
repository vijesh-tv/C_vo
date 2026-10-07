export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  simulated?: boolean;
  error?: string;
}

/**
 * Self-contained simulated email dispatch for demo mode.
 * Contains zero external API keys, tokens, or network dependencies.
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  return {
    success: true,
    messageId: `demo-${Date.now()}`,
    simulated: true,
  };
}
