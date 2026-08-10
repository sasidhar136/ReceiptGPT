import { apiFetch } from './api';
import { ReceiptAnalysis } from '../types/receipt';

/**
 * Service to communicate with FastAPI /api/receipts routes.
 */
export async function uploadReceipt(file: File): Promise<ReceiptAnalysis> {
  const formData = new FormData();
  formData.append('receipt', file);

  const data = await apiFetch('/receipts/analyze', {
    method: 'POST',
    body: formData,
  });
  return data.analysis;
}

export async function loadDemoReceipt(fileName: string): Promise<ReceiptAnalysis> {
  const data = await apiFetch('/receipts/demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName }),
  });
  return data.analysis;
}

export async function fetchReceiptsHistory(): Promise<ReceiptAnalysis[]> {
  const data = await apiFetch('/receipts');
  return data.receipts;
}

export async function deleteReceiptRecord(id: string): Promise<void> {
  await apiFetch(`/receipts?id=${id}`, {
    method: 'DELETE',
  });
}
