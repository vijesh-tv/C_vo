import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { sendEmail } from './server/emailService.js';
import { extractApplianceFromMedia } from './server/aiService.js';
import {
  generateWelcomeEmailHtml,
  generateWarrantyAlertEmailHtml,
} from './server/emailTemplates.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // 1. Health check & configuration status
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Coverly Full-Stack Demo',
      demoMode: true,
      timestamp: new Date().toISOString(),
    });
  });

  // 2. User Registration & Welcome Email Route
  app.post('/api/register', async (req, res) => {
    try {
      const { name, email, appUrl } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          error: 'Name and email are required for registration.',
        });
      }

      const html = generateWelcomeEmailHtml({
        name: String(name).trim(),
        email: String(email).trim(),
        appUrl: appUrl || `${req.protocol}://${req.get('host')}`,
      });

      const emailResult = await sendEmail({
        to: String(email).trim(),
        subject: `Welcome to Coverly, ${name}! Your warranty vault is ready 🛡️`,
        html,
      });

      return res.json({
        success: true,
        message: 'Welcome email processed successfully.',
        emailResult,
      });
    } catch (err: unknown) {
      console.error('Registration API error:', err);
      const errMsg = err instanceof Error ? err.message : 'Unknown server error';
      return res.status(500).json({ error: errMsg });
    }
  });

  // 3. Warranty & Maintenance Alert Dispatch Route
  app.post('/api/send-alert', async (req, res) => {
    try {
      const {
        recipientName,
        recipientEmail,
        applianceName,
        brand,
        daysLeft,
        expiryDateFormatted,
        appUrl,
      } = req.body;

      if (!recipientEmail || !applianceName) {
        return res.status(400).json({
          error: 'Recipient email and appliance name are required.',
        });
      }

      const html = generateWarrantyAlertEmailHtml({
        name: recipientName || 'Coverly User',
        email: recipientEmail,
        applianceName,
        brand,
        daysLeft: Number(daysLeft) || 0,
        expiryDateFormatted: expiryDateFormatted || 'Soon',
        appUrl: appUrl || `${req.protocol}://${req.get('host')}`,
      });

      const subject =
        daysLeft === 0
          ? `⚠️ Action Needed: ${applianceName} warranty expires TODAY`
          : `⚠️ Action Needed: ${applianceName} warranty ends in ${daysLeft} days`;

      const emailResult = await sendEmail({
        to: recipientEmail,
        subject,
        html,
      });

      return res.json({
        success: true,
        message: 'Alert email processed successfully.',
        emailResult,
      });
    } catch (err: unknown) {
      console.error('Alert API error:', err);
      const errMsg = err instanceof Error ? err.message : 'Unknown server error';
      return res.status(500).json({ error: errMsg });
    }
  });

  // 4. Gemini AI Multimodal Invoice & Barcode Extraction Route
  app.post('/api/extract-invoice', async (req, res) => {
    try {
      const { imageBase64, mimeType, type } = req.body;

      if (!imageBase64) {
        return res.status(400).json({ error: 'Image data is required for extraction.' });
      }

      const extracted = await extractApplianceFromMedia({
        imageBase64,
        mimeType: mimeType || 'image/jpeg',
        type: type === 'scan' ? 'scan' : 'bill',
      });

      return res.json({
        success: true,
        data: extracted,
      });
    } catch (err: unknown) {
      console.error('Gemini extraction error:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to extract appliance details';
      return res.status(500).json({ error: errMsg });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Coverly full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
