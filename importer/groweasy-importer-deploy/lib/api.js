const API_BASE = '';

export async function uploadAndPreviewCSV(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const csvContent = e.target.result;
        const res = await fetch(`${API_BASE}/api/preview`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ csvContent }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Preview failed');
        data.rawContent = csvContent;
        resolve(data);
      } catch (err) { reject(err); }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export async function processCSVData(csvContent) {
  const res = await fetch(`${API_BASE}/api/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csvContent }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Processing failed');
  return data;
}
