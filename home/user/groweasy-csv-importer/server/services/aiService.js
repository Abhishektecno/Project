/**
 * AI Service for intelligently mapping CSV columns to CRM fields
 * Supports OpenAI, Google Gemini, and Anthropic Claude
 */

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'openai';
    this.client = null;
    this._initializeClient();
  }

  _initializeClient() {
    switch (this.provider) {
      case 'openai':
        const { OpenAI } = require('openai');
        this.client = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY || '',
        });
        this.model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
        break;

      case 'gemini':
        // Gemini uses fetch directly
        this.model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
        break;

      case 'claude':
        // Claude uses Anthropic SDK
        const { Anthropic } = require('@anthropic-ai/sdk');
        this.client = new Anthropic({
          apiKey: process.env.ANTHROPIC_API_KEY || '',
        });
        this.model = process.env.ANTHROPIC_MODEL || 'claude-3-haiku-20240307';
        break;

      default:
        throw new Error(`Unsupported AI provider: ${this.provider}`);
    }
  }

  _buildSystemPrompt(headers, sampleRows) {
    return `You are an intelligent CRM data extraction system for GrowEasy CRM.

Your task is to map CSV data with varying column names into the following standardized CRM fields:

CRM FIELDS (extract as many as possible):
1. created_at - Lead creation date (must be parseable by "new Date(value)" in JavaScript)
2. name - Lead name (full name)
3. email - Primary email address
4. country_code - Country code (e.g., +91, +1)
5. mobile_without_country_code - Mobile number without country code
6. company - Company name
7. city - City name
8. state - State name
9. country - Country name
10. lead_owner - Lead owner (email or name)
11. crm_status - Lead status (MUST be one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE)
12. crm_note - Notes/remarks (use for: follow-up notes, extra phone numbers, extra emails, any info that doesn't fit elsewhere)
13. data_source - Source (MUST be one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots. Leave blank if unsure)
14. possession_time - Property possession time
15. description - Additional description

IMPORTANT RULES:
1. CRM Status MUST be one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE
2. Data Source MUST be one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots (leave blank if unsure)
3. If multiple emails exist, use first as email, put rest in crm_note
4. If multiple phone numbers exist, use first as mobile, put rest in crm_note
5. If a record has NEITHER email NOR mobile number, mark it as "skipped"
6. created_at must be in a format parseable by JavaScript's new Date()
7. No line breaks in fields - use \\\\n if absolutely necessary
8. Be intelligent about field mapping - "Full Name", "Customer Name", "Client Name", "Name" should all map to "name"
9. Similarly, "Phone", "Phone Number", "Mobile", "Contact No" should map to mobile fields

The CSV has these columns: ${headers.join(', ')}

Sample data (first ${sampleRows.length} rows):
${JSON.stringify(sampleRows, null, 2)}

Respond with ONLY a valid JSON array. Each object in the array should have the CRM fields above as keys.
If a field cannot be determined, set it to null or empty string.
If a record should be skipped, set "skipped": true and "skip_reason": "reason".`;
  }

  async _callOpenAI(messages) {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: 0.1,
      response_format: { type: 'json_object' },
    });
    return response.choices[0].message.content;
  }

  async _callGemini(messages) {
    const systemMsg = messages.find(m => m.role === 'system')?.content || '';
    const userMsg = messages.find(m => m.role === 'user')?.content || '';

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `${systemMsg}\n\n${userMsg}` }]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        }
      })
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Gemini API error: ${err}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  async _callClaude(messages) {
    const systemMsg = messages.find(m => m.role === 'system')?.content || '';
    const userMsg = messages.find(m => m.role === 'user')?.content || '';

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4000,
      system: systemMsg,
      messages: [{ role: 'user', content: userMsg }],
    });

    return response.content[0].text;
  }

  async _makeAIRequest(systemPrompt, userPrompt) {
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    let content;
    switch (this.provider) {
      case 'openai':
        content = await this._callOpenAI(messages);
        break;
      case 'gemini':
        content = await this._callGemini(messages);
        break;
      case 'claude':
        content = await this._callClaude(messages);
        break;
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }

    // Parse JSON from response
    try {
      // Try direct parse first
      return JSON.parse(content);
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
      // Try to find array/object in the text
      const arrayMatch = content.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (arrayMatch) {
        return JSON.parse(arrayMatch[0]);
      }
      throw new Error('Could not parse AI response as JSON');
    }
  }

  /**
   * Process a batch of records through AI
   * @param {Array} batch - Array of record objects
   * @param {Array} headers - CSV headers
   * @param {number} batchIndex - Batch number for logging
   * @param {number} totalBatches - Total batches for logging
   * @returns {Array} Extracted CRM records
   */
  async processBatch(batch, headers, batchIndex = 0, totalBatches = 1) {
    const sampleRows = batch.slice(0, Math.min(batch.length, 5));

    const systemPrompt = this._buildSystemPrompt(headers, sampleRows);
    const userPrompt = `Process the following ${batch.length} records and extract CRM fields:\n\n${JSON.stringify(batch, null, 2)}\n\nReturn a JSON object with a "records" key containing the array of extracted CRM records.`;

    const result = await this._makeAIRequest(systemPrompt, userPrompt);

    // Handle both { records: [...] } and direct array format
    const extractedRecords = result.records || (Array.isArray(result) ? result : [result]);

    return extractedRecords;
  }

  /**
   * Process all records in batches
   * @param {Array} records - All CSV records
   * @param {Array} headers - CSV headers
   * @returns {Object} { extracted: Array, stats: Object }
   */
  async processAll(records, headers) {
    const BATCH_SIZE = parseInt(process.env.BATCH_SIZE) || 10;
    const batches = [];

    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      batches.push(records.slice(i, i + BATCH_SIZE));
    }

    console.log(`Processing ${records.length} records in ${batches.length} batches...`);

    let allExtracted = [];
    let processedCount = 0;

    for (let i = 0; i < batches.length; i++) {
      console.log(`Processing batch ${i + 1}/${batches.length} (${batches[i].length} records)...`);

      let retries = 0;
      const MAX_RETRIES = 3;
      let success = false;

      while (!success && retries <= MAX_RETRIES) {
        try {
          const batchResult = await this.processBatch(batches[i], headers, i, batches.length);
          allExtracted = allExtracted.concat(batchResult);
          success = true;
          processedCount += batches[i].length;
          console.log(`Batch ${i + 1} complete. Progress: ${processedCount}/${records.length}`);
        } catch (error) {
          retries++;
          console.error(`Batch ${i + 1} failed (attempt ${retries}/${MAX_RETRIES}):`, error.message);
          if (retries > MAX_RETRIES) {
            // On final failure, add records as skipped
            const skippedRecords = batches[i].map(record => ({
              skipped: true,
              skip_reason: `AI processing failed after ${MAX_RETRIES} retries: ${error.message}`,
              original_data: record,
            }));
            allExtracted = allExtracted.concat(skippedRecords);
          } else {
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 2000 * retries));
          }
        }
      }
    }

    // Compile stats
    const successful = allExtracted.filter(r => !r.skipped);
    const skipped = allExtracted.filter(r => r.skipped);

    return {
      extracted: successful,
      skipped,
      stats: {
        total: allExtracted.length,
        imported: successful.length,
        skipped: skipped.length,
        batchesProcessed: batches.length,
      },
    };
  }
}

module.exports = new AIService();
