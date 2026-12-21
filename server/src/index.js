import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../data');
const dataFile = path.join(dataDir, 'data.json');
const uploadDir = path.resolve(__dirname, '../../uploads');
await mkdir(uploadDir, { recursive: true });
await mkdir(path.join(uploadDir, 'plugins'), { recursive: true });
await mkdir(path.join(uploadDir, 'packs'), { recursive: true });

const uploadStorage = multer.diskStorage({
  destination: (_req, file, cb) => {
    cb(null, path.join(uploadDir, file.fieldname === 'pack' ? 'packs' : 'plugins'));
  },
  filename: (_req, file, cb) => {
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 250 * 1024 * 1024 }
});

const seed = {
  services: [
    { id: 1, title: 'Minecraft Pluginlar', text: 'Paper, Spigot va BungeeCord uchun maxsus tizimlar.', icon: 'P' },
    { id: 2, title: 'Zamonaviy Websaytlar', text: 'Serverlar va jamoalar uchun tezkor, moslashuvchan saytlar.', icon: 'W' },
    { id: 3, title: 'Minecraft Sborkalar', text: 'Survival, SkyBlock va PvP uchun tayyor server paketlari.', icon: 'S' },
    { id: 4, title: 'AI Videolar', text: 'Loyiha treyleri, promo va taqdimot roliklari.', icon: 'A' }
  ],
  messages: [
    { id: 1, author: 'SlayerTeams', text: 'Xush kelibsiz! Loyihangiz haqida shu yerda yozing.', sentAt: '09:30', mine: false }
  ]
};

await mkdir(dataDir, { recursive: true });
try {
  await readFile(dataFile, 'utf8');
} catch {
  await writeFile(dataFile, JSON.stringify(seed, null, 2));
}

async function getData() {
  return JSON.parse(await readFile(dataFile, 'utf8'));
}

async function saveData(data) {
  await writeFile(dataFile, JSON.stringify(data, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/services', async (_req, res) => {
  const data = await getData();
  res.json(data.services);
});

app.get('/api/messages', async (_req, res) => {
  const data = await getData();
  res.json(data.messages);
});

app.post('/api/messages', async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Xabar bo‘sh bo‘lmasligi kerak.' });

  const data = await getData();
  const message = {
    id: Date.now(),
    author: 'Siz',
    text: text.slice(0, 2000),
    sentAt: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    mine: true
  };
  data.messages.push(message);
  await saveData(data);

  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(JSON.stringify({ type: 'message', message }));
  });
  res.status(201).json(message);
});

app.post('/api/uploads/plugin', upload.single('plugin'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Plugin fayli tanlanmagan.' });
  res.status(201).json({ kind: 'plugin', name: req.file.originalname, url: `/uploads/plugins/${req.file.filename}` });
});

app.post('/api/uploads/pack', upload.single('pack'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Sborka fayli tanlanmagan.' });
  res.status(201).json({ kind: 'pack', name: req.file.originalname, url: `/uploads/packs/${req.file.filename}` });
});

app.get('/api/uploads/:kind', async (req, res) => {
  const kind = req.params.kind === 'pack' ? 'packs' : req.params.kind === 'plugin' ? 'plugins' : null;
  if (!kind) return res.status(400).json({ error: 'Noto‘g‘ri fayl toifasi.' });
  const { readdir } = await import('node:fs/promises');
  const files = await readdir(path.join(uploadDir, kind));
  res.json(files.map((filename) => ({
    filename,
    url: `/uploads/${kind}/${encodeURIComponent(filename)}`
  })));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Serverda kutilmagan xatolik.' });
});

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({ type: 'connected' }));
  socket.on('message', (raw) => {
    let packet;
    try {
      packet = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (packet.type !== 'chat' || typeof packet.message !== 'string') return;
    wss.clients.forEach((client) => {
      if (client !== socket && client.readyState === 1) {
        client.send(JSON.stringify(packet));
      }
    });
  });
});

const port = Number(process.env.PORT || 4000);
httpServer.listen(port, () => console.log(`SlayerTeams API: http://localhost:${port}`));
