import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { connectSII } from './sii/connect.js';
import { syncSII } from './sii/sync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'SII API Server running' });
});

// SII Routes
app.post('/api/sii/connect', async (req, res) => {
  try {
    const result = await connectSII(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Error en /api/sii/connect:', error);
    res.status(500).json({
      success: false,
      message: 'Error al conectar con el SII',
      error: error.message || 'Error desconocido',
    });
  }
});

app.post('/api/sii/sync', async (req, res) => {
  try {
    const result = await syncSII(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Error en /api/sii/sync:', error);
    res.status(500).json({
      success: false,
      message: 'Error al sincronizar datos del SII',
      error: error.message || 'Error desconocido',
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 SII API Server running on http://localhost:${PORT}`);
  console.log(`📡 Endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/sii/connect`);
  console.log(`   POST http://localhost:${PORT}/api/sii/sync`);
  console.log(`\n💡 Frontend debe estar en http://localhost:8081`);
});

