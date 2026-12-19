import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/firestore.rules',
  '/DRAFT_firestore.rules',
  '/firebase-blueprint.json',
  '/eslint.config.mjs',
  '/security_spec.md',
  '/firestore.rules.test.ts',
]);

app.use((req, res, next) => {
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/.') ||
    req.path.startsWith('/.gmp_cache')
  ) {
    return res.status(404).end();
  }
  next();
});

app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  dotfiles: 'ignore',
  maxAge: '7d',
}));

app.use(express.static(path.join(__dirname, 'public'), {
  dotfiles: 'ignore',
  maxAge: '7d',
}));

app.use(express.static(__dirname, { dotfiles: 'ignore' }));

app.use((req, res) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`AKS Visuals running at http://${HOST}:${PORT}`);
});
