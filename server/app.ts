import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  claimInitialPassword,
  isEnvPasswordConfigured,
  isSetupRequired,
  issueSessionToken,
  requireAuth,
  verifyAdminPassword,
  verifySessionToken,
} from './auth.ts';
import {
  callAppsScript,
  getCachedPublicBundle,
  getGasConfigStatus,
  invalidatePublicBundleCache,
  setCachedPublicBundle,
} from './gasClient.ts';

const ALLOWED_ACTIONS = new Set([
  'ping',
  'bootstrap',
  'upsertRow',
  'deleteRow',
  'createWorkspace',
  'updateWorkspace',
  'deleteWorkspace',
  'saveSchemaField',
  'deleteSchemaField',
  'uploadMedia',
  'deleteMedia',
  'updateConfig',
  'updatePublicProfile',
]);

const PUBLIC_CACHE_INVALIDATING_TABS = new Set(['Public_Profile', 'Writings']);

export function createApiApp(): express.Express {
  const app = express();

  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    const gas = getGasConfigStatus();
    res.json({
      ok: true,
      gasConfigured: gas.configured,
      missingEnv: gas.missing,
      setupRequired: isSetupRequired(),
      envPasswordConfigured: isEnvPasswordConfigured(),
    });
  });

  app.get('/api/auth/status', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const authenticated = token ? verifySessionToken(token) : false;
    const gas = getGasConfigStatus();

    res.json({
      ok: true,
      authenticated,
      setupRequired: isSetupRequired(),
      envPasswordConfigured: isEnvPasswordConfigured(),
      gasConfigured: gas.configured,
      missingEnv: gas.missing,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    if (!isSetupRequired()) {
      res.status(409).json({
        ok: false,
        error: 'Admin password is already configured.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6) {
      res.status(400).json({
        ok: false,
        error: 'Password must be at least 6 characters long.',
      });
      return;
    }

    const claimed = claimInitialPassword(password);
    if (!claimed) {
      res.status(409).json({ ok: false, error: 'Setup already completed.' });
      return;
    }

    const session = issueSessionToken();
    res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    if (isSetupRequired()) {
      res.status(400).json({
        ok: false,
        setupRequired: true,
        error: 'Please set up your initial admin password first.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({
        ok: false,
        error: 'Invalid password.',
      });
      return;
    }

    const session = issueSessionToken();
    res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // Public Showcase Endpoint (Read-only, returns only Public_Profile + Published Writings)
  app.get('/api/public', async (_req, res) => {
    const gasStatus = getGasConfigStatus();
    if (!gasStatus.configured) {
      res.json({
        ok: true,
        configured: false,
        data: { publicProfile: {}, writings: [] },
      });
      return;
    }

    const cached = getCachedPublicBundle();
    if (cached) {
      res.json({ ok: true, configured: true, cached: true, data: cached });
      return;
    }

    const result = await callAppsScript('getPublicBundle', {});
    if (!result.ok) {
      res.status(502).json({
        ok: false,
        error: result.error || 'Failed to load public showcase data.',
      });
      return;
    }

    setCachedPublicBundle(result.data);
    res.json({ ok: true, configured: true, cached: false, data: result.data });
  });

  // Serve Code.gs template for easy copy/download inside authenticated Setup Assistant
  app.get('/api/setup/apps-script', requireAuth, (_req, res) => {
    try {
      const scriptPath = path.resolve(process.cwd(), 'apps-script', 'Code.gs');
      const code = fs.readFileSync(scriptPath, 'utf-8');
      res.json({ ok: true, code });
    } catch {
      res.status(404).json({ ok: false, error: 'Code.gs template not found.' });
    }
  });

  // Main Protected Proxy Endpoint to Google Apps Script
  app.post('/api/gas', requireAuth, async (req, res) => {
    const action = typeof req.body?.action === 'string' ? req.body.action.trim() : '';
    const payload =
      req.body?.payload && typeof req.body.payload === 'object'
        ? (req.body.payload as Record<string, unknown>)
        : {};

    if (!ALLOWED_ACTIONS.has(action)) {
      res.status(400).json({ ok: false, error: `Unsupported action: ${action}` });
      return;
    }

    if (action === 'uploadMedia') {
      const base64Data = typeof payload.base64Data === 'string' ? payload.base64Data : '';
      const mimeType = typeof payload.mimeType === 'string' ? payload.mimeType : '';
      if (!base64Data || base64Data.length > 10 * 1024 * 1024) {
        res.status(400).json({
          ok: false,
          error: 'File is empty or exceeds the 7MB upload limit for Apps Script bridge.',
        });
        return;
      }
      if (!mimeType || mimeType.includes('javascript') || mimeType.includes('html')) {
        res.status(400).json({ ok: false, error: 'Disallowed file MIME type.' });
        return;
      }
    }

    const result = await callAppsScript(action, payload);

    if (
      result.ok &&
      (action === 'updatePublicProfile' ||
        ((action === 'upsertRow' || action === 'deleteRow') &&
          PUBLIC_CACHE_INVALIDATING_TABS.has(String(payload.sheetName || ''))))
    ) {
      invalidatePublicBundleCache();
    }

    if (!result.ok && result.notConfigured) {
      res.status(200).json(result);
      return;
    }

    res.status(result.ok ? 200 : 502).json(result);
  });

  return app;
}
