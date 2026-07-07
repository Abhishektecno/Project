const { parse } = require('csv-parse/sync');

/**
 * Parse CSV buffer into array of records
 * @param {Buffer} buffer - CSV file buffer
 * @returns {Object} { headers, records, totalRows }
 */
function parseCSV(buffer) {
  try {
    const csvString = buffer.toString('utf-8');

    const records = parse(csvString, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
      bom: true,
    });

    if (!records || records.length === 0) {
      throw new Error('CSV file is empty or has no data rows');
    }

    const headers = Object.keys(records[0]);

    return {
      headers,
      records,
      totalRows: records.length,
    };
  } catch (error) {
    if (error.message.includes('CSV file is empty')) {
      throw error;
    }
    throw new Error(`Failed to parse CSV: ${error.message}`);
  }
}

/**
 * Validate that the CSV has at least some recognizable fields
 * @param {Array} headers - CSV column headers
 * @returns {Object} { valid, message }
 */
function validateHeaders(headers) {
  if (!headers || headers.length === 0) {
    return { valid: false, message: 'CSV file has no columns' };
  }

  return { valid: true, message: 'Valid CSV format' };
}

module.exports = { parseCSV, validateHeaders };
