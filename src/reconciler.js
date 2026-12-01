/**
 * Compara registros internos (contabilidad) contra extractos externos (banco/pasarela).
 * Detecta transacciones conciliadas, discrepancias de monto, duplicados y registros faltantes.
 */
function reconcileTransactions(internalRecords, externalRecords, tolerance = 0.01) {
  const externalMap = new Map();
  const duplicateExternals = [];

  for (const tx of externalRecords) {
    if (externalMap.has(tx.referenceId)) {
      duplicateExternals.push(tx);
    } else {
      externalMap.set(tx.referenceId, tx);
    }
  }

  const matched = [];
  const discrepancies = [];
  const missingInExternal = [];
  const seenInternalIds = new Set();
  const duplicateInternals = [];

  for (const internalTx of internalRecords) {
    if (seenInternalIds.has(internalTx.referenceId)) {
      duplicateInternals.push(internalTx);
      continue;
    }
    seenInternalIds.add(internalTx.referenceId);

    const externalTx = externalMap.get(internalTx.referenceId);

    if (!externalTx) {
      missingInExternal.push(internalTx);
      continue;
    }

    const diff = Number((internalTx.amount - externalTx.amount).toFixed(2));

    if (Math.abs(diff) <= tolerance) {
      matched.push({
        referenceId: internalTx.referenceId,
        amount: internalTx.amount,
        currency: internalTx.currency || 'USD',
        status: 'MATCHED'
      });
    } else {
      discrepancies.push({
        referenceId: internalTx.referenceId,
        internalAmount: internalTx.amount,
        externalAmount: externalTx.amount,
        difference: diff,
        status: 'AMOUNT_MISMATCH'
      });
    }

    externalMap.delete(internalTx.referenceId);
  }

  const missingInInternal = Array.from(externalMap.values());

  const totalInternalVolume = internalRecords.reduce((acc, tx) => acc + tx.amount, 0);
  const totalExternalVolume = externalRecords.reduce((acc, tx) => acc + tx.amount, 0);

  return {
    summary: {
      totalInternalCount: internalRecords.length,
      totalExternalCount: externalRecords.length,
      matchedCount: matched.length,
      discrepancyCount: discrepancies.length,
      missingInExternalCount: missingInExternal.length,
      missingInInternalCount: missingInInternal.length,
      duplicatesDetected: duplicateInternals.length + duplicateExternals.length,
      totalInternalVolume: Number(totalInternalVolume.toFixed(2)),
      totalExternalVolume: Number(totalExternalVolume.toFixed(2)),
      netVariance: Number((totalInternalVolume - totalExternalVolume).toFixed(2))
    },
    details: {
      matched,
      discrepancies,
      missingInExternal,
      missingInInternal,
      duplicateInternals,
      duplicateExternals
    }
  };
}

module.exports = { reconcileTransactions };
