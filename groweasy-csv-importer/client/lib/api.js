const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Headers to bypass localtunnel warning
const BYPASS_HEADERS = {
  'bypass-tunnel-reminder': 'true',
  'User-Agent': 'Mozilla/5.0 (compatible; GrowEasyBot/1.0)',
};

async function apiFetch(url, options = {}) {
  const headers = {
    ...BYPASS_HEADERS,
    ...options.headers,
  };
  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
}

export async function uploadCSVForPreview(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch(`${API_URL}/upload/preview`, { method: 'POST', body: formData });
}

export async function processDataWithAI({ previewId }) {
  return apiFetch(`${API_URL}/process-data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ previewId }),
  });
}

export async function uploadAndProcessCSV(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch(`${API_URL}/upload/process`, { method: 'POST', body: formData });
}

export async function checkHealth() {
  return apiFetch(`${API_URL}/health`);
}
