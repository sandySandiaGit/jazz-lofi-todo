import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';

import { app } from '../src/jazz.generated.js';
import permissions from "../src/jazz.permissions.json" with { type: "json" };
import { createJazz, acceptDeviceAccounts, remote } from 'jazz-tools/backend'

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');

const appExpress = express();
appExpress.use(cors({ origin: '*' }));

// Required COOP/COEP headers for SQLite WASM / SharedArrayBuffer:
appExpress.use((_req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  next();
});

const server = createServer(appExpress);
const port = Number(process.env.PORT) || 3001;

appExpress.get("/api/status", (_req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  res.status(200).json({ ok: true });
});

// Explicitly set publicUrl on Render, 
// leave undefined locally so Vite's forwarded Host works:
const publicBackendUrl = process.env.RENDER_EXTERNAL_URL
  ? `${process.env.RENDER_EXTERNAL_URL}/jazz`
  : undefined;

const appId = process.env.JAZZ_APP_ID || process.env.VITE_JAZZ_APP_ID;
const secret = process.env.JAZZ_ADMIN_SECRET;

if (!appId || !secret) {
  throw new Error('Missing JAZZ_APP_ID / JAZZ_ADMIN_SECRET');
}

const jazz = createJazz({
  app,
  permissions,
  authenticate: acceptDeviceAccounts,
  publicUrl: publicBackendUrl,
  store: remote({
    appId: appId!,
    url:"https://v2.sync.jazz.tools/",
    secret: secret!,
  }),
});

// Jazz sync & WebSocket middleware:
appExpress.use('/jazz', (req: any, res: any, next: any) => jazz.nodeHandler(req, res, next));

appExpress.use(
  express.static(distPath, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith("sw.js")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// SPA fallback for client-side routes:
appExpress.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

jazz.attach(server).then(() => {
  console.log('[Backend] Jazz and WebSockets attached successfully!');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`[Backend] Express + WS server listening on port ${port}`);
});

export default server;
