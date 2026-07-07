import { parseCSV, validateHeaders } from '../../utils/csvParser';

export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { csvContent } = req.body;
    if (!csvContent) return res.status(400).json({ error: 'No csvContent provided' });

    const { headers, records, totalRows } = parseCSV(csvContent);
    const validation = validateHeaders(headers);
    if (!validation.valid) return res.status(400).json({ error: validation.message });

    res.json({
      success: true,
      headers,
      records: records.slice(0, 50),
      totalRows,
      previewRows: Math.min(records.length, 50),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
