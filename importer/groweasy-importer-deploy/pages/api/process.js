import { parseCSV } from '../../utils/csvParser';
import MockAIService from '../../services/mockAIService';

export const config = { api: { bodyParser: { sizeLimit: '50mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { csvContent } = req.body;
    if (!csvContent) return res.status(400).json({ error: 'No csvContent provided' });

    const { headers, records } = parseCSV(csvContent);
    const aiService = new MockAIService();
    const result = await aiService.processAll(records, headers);

    res.json({ success: true, headers, ...result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
