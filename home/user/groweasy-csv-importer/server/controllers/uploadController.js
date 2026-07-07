const { parseCSV, validateHeaders } = require('../utils/csvParser');
const MockAIService = require('../services/mockAIService');
const { v4: uuidv4 } = require('uuid');

// In-memory store for preview data (in production, use Redis or a DB)
const previewStore = new Map();

/**
 * Preview CSV - Parse and return headers + sample rows, no AI processing
 */
exports.previewCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file uploaded' });
    }

    const { headers, records, totalRows } = parseCSV(req.file.buffer);
    const validation = validateHeaders(headers);

    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    // Generate a preview session ID
    const previewId = uuidv4();

    // Store records temporarily (limit to prevent memory issues)
    previewStore.set(previewId, {
      headers,
      records,
      totalRows,
      filename: req.file.originalname,
      uploadedAt: new Date().toISOString(),
    });

    // Clean up old previews after 1 hour
    setTimeout(() => previewStore.delete(previewId), 60 * 60 * 1000);

    // Return preview data (first 50 rows for UI)
    const previewRecords = records.slice(0, 50);

    res.json({
      success: true,
      previewId,
      headers,
      records: previewRecords,
      totalRows,
      filename: req.file.originalname,
      previewRows: previewRecords.length,
    });
  } catch (error) {
    console.error('Preview CSV error:', error);
    res.status(400).json({
      error: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    });
  }
};

/**
 * Process CSV with AI - Upload and process in one request
 */
exports.processCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file uploaded' });
    }

    const { headers, records, totalRows } = parseCSV(req.file.buffer);

    console.log(`Processing CSV: ${req.file.originalname} (${totalRows} rows, ${headers.length} columns)`);
    console.log('Detected headers:', headers);

    // Process with AI
    let aiService;
    try {
      // Try to use real AI service first
      aiService = require('../services/aiService');
      // Validate API key is configured
      if (!process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        throw new Error('No AI API key configured');
      }
    } catch (e) {
      if (e.message === 'No AI API key configured' || e.code === 'MODULE_NOT_FOUND') {
        console.log('No AI API keys found, using Mock AI service');
        aiService = new MockAIService();
      } else {
        throw e;
      }
    }

    const result = await aiService.processAll(records, headers);

    res.json({
      success: true,
      headers,
      ...result,
      filename: req.file.originalname,
    });
  } catch (error) {
    console.error('Process CSV error:', error);
    res.status(500).json({
      error: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    });
  }
};

/**
 * Process already-previewed data with AI
 */
exports.processData = async (req, res) => {
  try {
    const { previewId, records: customRecords, headers: customHeaders } = req.body;

    let records, headers;

    if (previewId && previewStore.has(previewId)) {
      // Use stored preview data
      const stored = previewStore.get(previewId);
      records = stored.records;
      headers = stored.headers;
      console.log(`Processing stored preview ${previewId}: ${records.length} records`);
    } else if (customRecords && customHeaders) {
      // Use custom data sent from frontend
      records = customRecords;
      headers = customHeaders;
      console.log(`Processing custom data: ${records.length} records`);
    } else {
      return res.status(400).json({
        error: 'No data provided. Please upload a CSV file first or provide records/headers.',
      });
    }

    // Process with AI
    let aiService;
    try {
      aiService = require('../services/aiService');
      if (!process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        throw new Error('No AI API key configured');
      }
    } catch (e) {
      if (e.message === 'No AI API key configured' || e.code === 'MODULE_NOT_FOUND') {
        console.log('No AI API keys found, using Mock AI service');
        aiService = new MockAIService();
      } else {
        throw e;
      }
    }

    const result = await aiService.processAll(records, headers);

    res.json({
      success: true,
      headers,
      ...result,
    });
  } catch (error) {
    console.error('Process data error:', error);
    res.status(500).json({
      error: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    });
  }
};

// Cleanup interval (every 30 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of previewStore.entries()) {
    if (now - new Date(value.uploadedAt).getTime() > 60 * 60 * 1000) {
      previewStore.delete(key);
    }
  }
}, 30 * 60 * 1000);
