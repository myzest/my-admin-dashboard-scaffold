import { getClientMessage } from '../../i18n/config.js';
import { z } from 'zod';
import { balanceChangeSchema } from '../users/client.js';

const pendingAdjustmentSchema = z
  .object({
    operationId: balanceChangeSchema.shape.operationId,
    payload: balanceChangeSchema.omit({ operationId: true }),
  })
  .strict();

function getStorageKey(operatorId, userId) {
  return `pending-balance-adjustment:${operatorId}:${userId}`;
}

export function getPendingBalanceAdjustment(operatorId, userId) {
  let value;
  try {
    value = window.sessionStorage.getItem(getStorageKey(operatorId, userId));
  } catch {
    throw new Error(getClientMessage('errors.readAdjustment'));
  }
  if (value === null) return null;

  try {
    return pendingAdjustmentSchema.parse(JSON.parse(value));
  } catch {
    throw new Error(getClientMessage('errors.invalidAdjustment'));
  }
}

export function createPendingBalanceAdjustment(operatorId, userId, adjustment) {
  try {
    window.sessionStorage.setItem(getStorageKey(operatorId, userId), JSON.stringify(adjustment));
  } catch {
    throw new Error(getClientMessage('errors.saveAdjustment'));
  }
}

export function deletePendingBalanceAdjustment(operatorId, userId) {
  try {
    window.sessionStorage.removeItem(getStorageKey(operatorId, userId));
  } catch {
    throw new Error(getClientMessage('errors.clearAdjustment'));
  }
}
