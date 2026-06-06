import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { ensureSchema, getDbPool, pingDb } from './db';

dotenv.config();

const app = express();
const port = Number(process.env.API_PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const STATE_ROW_ID = 1;

type AppStatePayload = {
  doctors: unknown;
  services: unknown;
  patients: unknown;
  appointments: unknown;
  treatmentPlans: unknown;
  patientsToothConditions: unknown;
};

const ALLOWED_KEYS = new Set<keyof AppStatePayload>([
  'doctors',
  'services',
  'patients',
  'appointments',
  'treatmentPlans',
  'patientsToothConditions',
]);

async function getStateRow() {
  const db = getDbPool();
  const [rows] = await db.query<any[]>(
    'SELECT payload, updated_at FROM app_state WHERE id = ? LIMIT 1',
    [STATE_ROW_ID],
  );

  if (!rows[0]) {
    return null;
  }

  const payload = typeof rows[0].payload === 'string' ? JSON.parse(rows[0].payload) : rows[0].payload;
  return {
    payload,
    updated_at: rows[0].updated_at,
  };
}

async function writeState(payload: AppStatePayload) {
  const db = getDbPool();
  await db.query(
    `
    INSERT INTO app_state (id, payload)
    VALUES (?, CAST(? AS JSON))
    ON DUPLICATE KEY UPDATE payload = CAST(? AS JSON)
    `,
    [STATE_ROW_ID, JSON.stringify(payload), JSON.stringify(payload)],
  );
}

app.get('/api/health', async (_req, res) => {
  try {
    await pingDb();
    res.json({ ok: true, db: 'up' });
  } catch (error) {
    res.status(500).json({ ok: false, db: 'down', error: (error as Error).message });
  }
});

app.get('/api/state', async (_req, res) => {
  try {
    const row = await getStateRow();
    if (!row) {
      res.status(404).json({ message: 'state_not_initialized' });
      return;
    }

    res.json({ state: row.payload, updatedAt: row.updated_at });
  } catch (error) {
    res.status(500).json({ message: 'failed_to_read_state', error: (error as Error).message });
  }
});

app.post('/api/state/bootstrap', async (req, res) => {
  try {
    const incoming = req.body?.state as AppStatePayload | undefined;
    if (!incoming) {
      res.status(400).json({ message: 'missing_state_payload' });
      return;
    }

    const existing = await getStateRow();
    if (existing) {
      res.json({ state: existing.payload, updatedAt: existing.updated_at, initialized: false });
      return;
    }

    await writeState(incoming);
    const row = await getStateRow();
    res.status(201).json({ state: row?.payload ?? incoming, updatedAt: row?.updated_at, initialized: true });
  } catch (error) {
    res.status(500).json({ message: 'failed_to_bootstrap_state', error: (error as Error).message });
  }
});

app.put('/api/state/:key', async (req, res) => {
  try {
    const key = req.params.key as keyof AppStatePayload;
    if (!ALLOWED_KEYS.has(key)) {
      res.status(400).json({ message: 'invalid_state_key' });
      return;
    }

    const value = req.body?.value;
    if (value === undefined) {
      res.status(400).json({ message: 'missing_value' });
      return;
    }

    const existing = await getStateRow();
    if (!existing) {
      res.status(404).json({ message: 'state_not_initialized' });
      return;
    }

    const nextPayload = {
      ...existing.payload,
      [key]: value,
    } as AppStatePayload;

    await writeState(nextPayload);
    const row = await getStateRow();
    res.json({ state: row?.payload ?? nextPayload, updatedAt: row?.updated_at });
  } catch (error) {
    res.status(500).json({ message: 'failed_to_update_state', error: (error as Error).message });
  }
});

async function start() {
  await ensureSchema();

  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start API server:', error);
  process.exit(1);
});
