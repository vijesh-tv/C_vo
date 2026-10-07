export interface WelcomeEmailData {
  name: string;
  email: string;
  appUrl?: string;
}

export interface WarrantyAlertEmailData {
  name: string;
  email: string;
  applianceName: string;
  brand?: string;
  category?: string;
  daysLeft: number;
  expiryDateFormatted: string;
  appUrl?: string;
}

export interface ServiceAlertEmailData {
  name: string;
  email: string;
  applianceName: string;
  brand?: string;
  daysLeft: number;
  serviceDateFormatted: string;
  appUrl?: string;
}

const BASE_STYLES = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #111827;
  line-height: 1.6;
  margin: 0;
  padding: 0;
  background-color: #F8FAFC;
`;

export function generateWelcomeEmailHtml(data: WelcomeEmailData): string {
  const appUrl = data.appUrl || 'https://coverly.app';
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Coverly</title>
</head>
<body style="${BASE_STYLES}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border: 1px solid #E2E8F0;">
          <!-- Header -->
          <tr>
            <td style="background-color: #0A0F23; padding: 36px 30px; text-align: center;">
              <div style="display: inline-block; background-color: #4A6CF7; color: #FFFFFF; width: 48px; height: 48px; border-radius: 14px; line-height: 48px; font-size: 24px; margin-bottom: 12px;">🛡️</div>
              <h1 style="color: #FFFFFF; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Coverly</h1>
              <p style="color: #94A3B8; margin: 6px 0 0; font-size: 13px;">Your Household Warranty & Service Vault</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 32px 30px;">
              <h2 style="font-size: 18px; font-weight: 700; margin: 0 0 14px; color: #0A0F23;">Welcome, ${data.name}! 👋</h2>
              <p style="font-size: 14px; color: #475569; margin: 0 0 20px;">
                Your account is set up and verified. Coverly is now monitoring your appliances to ensure you never miss free repairs or scheduled maintenance.
              </p>

              <!-- Feature Highlights Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F1F5F9; border-radius: 14px; padding: 18px; margin-bottom: 24px;">
                <tr>
                  <td>
                    <div style="font-size: 13px; font-weight: 700; color: #0A0F23; margin-bottom: 10px;">What's activated for you:</div>
                    <div style="font-size: 12px; color: #475569; margin-bottom: 8px;">✅ <b>30-Day & 7-Day Pre-Expiry Alerts:</b> Inspect cooling, motors, or rattles before warranty expires.</div>
                    <div style="font-size: 12px; color: #475569; margin-bottom: 8px;">✅ <b>Periodic Service Reminders:</b> Regular filter cleaning & seasonal maintenance prompts.</div>
                    <div style="font-size: 12px; color: #475569;">✅ <b>Digital Document Vault:</b> Store bills and invoices securely in one place.</div>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${appUrl}" style="display: inline-block; background-color: #4A6CF7; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 12px; box-shadow: 0 4px 12px rgba(74, 108, 247, 0.35);">
                      Open Coverly Vault →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 20px 30px; text-align: center; border-top: 1px solid #E2E8F0;">
              <p style="font-size: 11px; color: #94A3B8; margin: 0;">
                Coverly Automated Warranty Guard · Sent to ${data.email}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export function generateWarrantyAlertEmailHtml(data: WarrantyAlertEmailData): string {
  const appUrl = data.appUrl || 'https://coverly.app';
  const isUrgent = data.daysLeft <= 7;
  const badgeColor = isUrgent ? '#EF4444' : '#F59E0B';
  const badgeBg = isUrgent ? '#FEE2E2' : '#FEF3C7';
  const statusHeadline = data.daysLeft === 0
    ? 'Warranty expires TODAY'
    : `Warranty ending in ${data.daysLeft} days`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${statusHeadline}: ${data.applianceName}</title>
</head>
<body style="${BASE_STYLES}">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border: 1px solid #E2E8F0;">
          <!-- Header -->
          <tr>
            <td style="background-color: #0A0F23; padding: 30px; text-align: center;">
              <div style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; margin-bottom: 10px;">
                ⚠️ ${statusHeadline.toUpperCase()}
              </div>
              <h1 style="color: #FFFFFF; margin: 0; font-size: 20px; font-weight: 800;">
                ${data.applianceName}
              </h1>
              ${data.brand ? `<p style="color: #94A3B8; margin: 4px 0 0; font-size: 13px;">${data.brand}</p>` : ''}
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 32px 30px;">
              <p style="font-size: 14px; color: #334155; margin: 0 0 16px;">
                Hi ${data.name},
              </p>
              <p style="font-size: 14px; color: #475569; margin: 0 0 20px;">
                Free brand warranty coverage for your <b>${data.applianceName}</b> ends on <b>${data.expiryDateFormatted}</b> (${data.daysLeft} days remaining).
              </p>

              <!-- Action Checklist Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 18px; margin-bottom: 24px;">
                <tr>
                  <td>
                    <div style="font-size: 13px; font-weight: 700; color: #0A0F23; margin-bottom: 8px;">Recommended action checklist:</div>
                    <div style="font-size: 12px; color: #475569; margin-bottom: 6px;">🔍 <b>Check performance:</b> Inspect for unusual vibration, cooling drop, or noise.</div>
                    <div style="font-size: 12px; color: #475569; margin-bottom: 6px;">📞 <b>Claim repairs now:</b> Book authorized brand service while repairs and parts are 100% free.</div>
                    <div style="font-size: 12px; color: #475569;">📄 <b>Locate invoice:</b> Access stored bills inside your Coverly vault.</div>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${appUrl}" style="display: inline-block; background-color: #0A0F23; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 12px;">
                      View Appliance & Invoice →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 18px 30px; text-align: center; border-top: 1px solid #E2E8F0;">
              <p style="font-size: 11px; color: #94A3B8; margin: 0;">
                Coverly Automated Warranty Watch · Sent to ${data.email}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}
