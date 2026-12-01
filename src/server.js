const express = require('express');
const { reconcileTransactions } = require('./reconciler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Datos de ejemplo para demostracion rapida en GET /api/reconcile/demo
const sampleInternalLedger = [
  { referenceId: 'TX-9001', amount: 150.00, currency: 'USD', timestamp: '2026-11-30T10:00:00Z' },
  { referenceId: 'TX-9002', amount: 320.50, currency: 'USD', timestamp: '2026-11-30T10:15:00Z' },
  { referenceId: 'TX-9003', amount: 85.00, currency: 'USD', timestamp: '2026-11-30T10:30:00Z' },
  { referenceId: 'TX-9004', amount: 500.00, currency: 'USD', timestamp: '2026-11-30T11:00:00Z' },
  { referenceId: 'TX-9002', amount: 320.50, currency: 'USD', timestamp: '2026-11-30T10:16:00Z' } // Duplicado
];

const sampleBankStatement = [
  { referenceId: 'TX-9001', amount: 150.00, currency: 'USD', settledAt: '2026-11-30T10:01:00Z' },
  { referenceId: 'TX-9002', amount: 315.00, currency: 'USD', settledAt: '2026-11-30T10:17:00Z' }, // Diferencia de monto
  { referenceId: 'TX-9003', amount: 85.00, currency: 'USD', settledAt: '2026-11-30T10:31:00Z' },
  { referenceId: 'TX-9005', amount: 210.00, currency: 'USD', settledAt: '2026-11-30T11:20:00Z' }  // No registrado en interno
];

app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'financial-reconciliation-api', timestamp: new Date().toISOString() });
});

// Endpoint de demostracion con datos simulados
app.get('/api/reconcile/demo', (req, res) => {
  const report = reconcileTransactions(sampleInternalLedger, sampleBankStatement);
  res.json(report);
});

// Endpoint principal para conciliar lotes enviados por POST
app.post('/api/reconcile', (req, res) => {
  const { internalRecords, externalRecords, tolerance } = req.body;

  if (!Array.isArray(internalRecords) || !Array.isArray(externalRecords)) {
    return res.status(400).json({
      error: 'Se requieren los arreglos "internalRecords" y "externalRecords" en el cuerpo JSON.'
    });
  }

  const report = reconcileTransactions(internalRecords, externalRecords, tolerance ?? 0.01);
  res.json(report);
});

app.listen(PORT, () => {
  console.log(`Servidor de conciliacion ejecutandose en http://localhost:${PORT}`);
});
