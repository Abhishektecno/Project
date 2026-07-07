/**
 * Mock AI Service for development/testing without API keys
 * Provides intelligent field mapping based on column name heuristics
 */

class MockAIService {
  /**
   * Process all records with intelligent field mapping
   */
  async processAll(records, headers) {
    const extracted = records.map((record, index) => this._mapRecord(record, headers, index));
    const successful = extracted.filter(r => !r.skipped);
    const skipped = extracted.filter(r => r.skipped);

    return {
      extracted: successful,
      skipped,
      stats: {
        total: extracted.length,
        imported: successful.length,
        skipped: skipped.length,
        batchesProcessed: 1,
      },
    };
  }

  _mapRecord(record, headers, index) {
    const lowerHeaders = headers.map(h => h.toLowerCase().trim());

    // Helper: find a column by matching keywords
    const findColumn = (keywords) => {
      for (let i = 0; i < lowerHeaders.length; i++) {
        for (const keyword of keywords) {
          if (lowerHeaders[i].includes(keyword)) {
            return headers[i]; // Return original case header
          }
        }
      }
      return null;
    };

    const getValue = (header) => {
      if (!header) return '';
      const val = record[header];
      return val !== undefined && val !== null ? String(val).trim() : '';
    };

    // Intelligent field mapping
    const nameCol = findColumn(['name', 'full name', 'customer name', 'client name', 'lead name', 'contact name', 'first name', 'last name']);
    const emailCol = findColumn(['email', 'e-mail', 'mail', 'email address', 'emailid']);
    const phoneCol = findColumn(['phone', 'mobile', 'phone number', 'mobile number', 'contact number', 'contact no', 'telephone', 'tel', 'cell']);
    const companyCol = findColumn(['company', 'organization', 'organisation', 'business', 'firm', 'company name']);
    const cityCol = findColumn(['city', 'town', 'locality']);
    const stateCol = findColumn(['state', 'province', 'region']);
    const countryCol = findColumn(['country', 'nation']);
    const notesCol = findColumn(['notes', 'note', 'remarks', 'comment', 'comments', 'additional info', 'description', 'crm note']);
    const sourceCol = findColumn(['source', 'data source', 'lead source', 'campaign', 'utm source']);
    const dateCol = findColumn(['date', 'created', 'created at', 'created_at', 'timestamp', 'date created', 'submission date', 'time']);
    const statusCol = findColumn(['status', 'lead status', 'crm status', 'stage']);
    const leadOwnerCol = findColumn(['owner', 'lead owner', 'assigned to', 'assigned', 'sales person']);

    // Extract values
    let name = getValue(nameCol);
    const email = getValue(emailCol);
    let phone = getValue(phoneCol);
    const company = getValue(companyCol);
    const city = getValue(cityCol);
    const state = getValue(stateCol);
    const country = getValue(countryCol);
    let notes = getValue(notesCol);
    const source = getValue(sourceCol);

    // Handle name from first/last name
    if (!name) {
      const firstName = getValue(findColumn(['first name', 'fname', 'first']));
      const lastName = getValue(findColumn(['last name', 'lname', 'last', 'surname']));
      if (firstName || lastName) {
        name = `${firstName} ${lastName}`.trim();
      }
    }

    // Handle name fallback from email
    if (!name && email) {
      name = email.split('@')[0].replace(/[._]/g, ' ');
      name = name.replace(/\b\w/g, c => c.toUpperCase());
    }

    // Parse mobile number
    let countryCode = '';
    let mobileWithoutCode = phone;

    if (phone) {
      // Extract country code if present
      const codeMatch = phone.match(/^(\+?\d{1,3})[-.\s]?(\d+)$/);
      const codeMatch2 = phone.match(/^(\+?\d{1,3})\s/);
      if (codeMatch) {
        countryCode = codeMatch[1];
        mobileWithoutCode = codeMatch[2];
      } else if (codeMatch2) {
        countryCode = codeMatch2[1];
        mobileWithoutCode = phone.slice(codeMatch2[1].length).trim();
      } else {
        // Try to detect country code from common patterns
        if (phone.startsWith('+')) {
          const parts = phone.match(/^(\+\d{1,3})(.*)/);
          if (parts) {
            countryCode = parts[1];
            mobileWithoutCode = parts[2].trim();
          }
        }
      }
    }

    // Determine CRM status
    let crmStatus = this._inferStatus(record, lowerHeaders);

    // Determine data source
    let dataSource = this._inferDataSource(source, notes, lowerHeaders);

    // Process date
    let createdAt = this._inferDate(record, dateCol);

    // Check if record has neither email nor mobile
    const hasEmail = email && email.includes('@');
    const hasMobile = mobileWithoutCode && mobileWithoutCode.length >= 6;

    // Handle multiple emails
    let primaryEmail = email;
    let emailNotes = '';
    if (email && email.includes(',')) {
      const emails = email.split(',').map(e => e.trim());
      primaryEmail = emails[0];
      if (emails.length > 1) {
        emailNotes = `Additional emails: ${emails.slice(1).join(', ')}`;
      }
    }

    // Handle multiple phones
    let primaryPhone = mobileWithoutCode;
    let phoneNotes = '';
    if (phone && phone.includes(',')) {
      const phones = phone.split(',').map(p => p.trim());
      const firstPhone = phones[0];
      const codeMatch = firstPhone.match(/^(\+?\d{1,3})[-.\s]?(.*)/);
      if (codeMatch) {
        countryCode = codeMatch[1];
        primaryPhone = codeMatch[2];
      } else {
        primaryPhone = firstPhone;
      }
      if (phones.length > 1) {
        phoneNotes = `Additional phones: ${phones.slice(1).join(', ')}`;
      }
    }

    // Combine notes
    let crmNote = notes || '';
    if (emailNotes) crmNote = crmNote ? `${crmNote}; ${emailNotes}` : emailNotes;
    if (phoneNotes) crmNote = crmNote ? `${crmNote}; ${phoneNotes}` : phoneNotes;

    // If name still empty, try to use a default
    if (!name) {
      // Check if there's any column that could be name-like
      const possibleName = getValue(headers.find(h => h.toLowerCase().includes('name')));
      if (possibleName) name = possibleName;
    }

    if (!hasEmail && !hasMobile) {
      return {
        skipped: true,
        skip_reason: 'Record has neither email nor mobile number',
        original_data: record,
      };
    }

    const leadOwner = getValue(leadOwnerCol) || '';

    // Infer lead_owner from email-like fields
    if (!leadOwner && email) {
      // Could be the lead owner if it's an internal email
      const possibleOwner = getValue(findColumn(['assigned email', 'owner email', 'sales email']));
      if (possibleOwner) leadOwner = possibleOwner;
    }

    return {
      created_at: createdAt,
      name: name || 'Unknown',
      email: primaryEmail || '',
      country_code: countryCode,
      mobile_without_country_code: primaryPhone || '',
      company: company,
      city: city,
      state: state,
      country: country,
      lead_owner: leadOwner,
      crm_status: crmStatus,
      crm_note: crmNote,
      data_source: dataSource,
      possession_time: '',
      description: '',
      skipped: false,
    };
  }

  _inferStatus(record, lowerHeaders) {
    const statusMap = {
      'good lead': 'GOOD_LEAD_FOLLOW_UP',
      'good_lead_follow_up': 'GOOD_LEAD_FOLLOW_UP',
      'follow up': 'GOOD_LEAD_FOLLOW_UP',
      'interested': 'GOOD_LEAD_FOLLOW_UP',
      'hot': 'GOOD_LEAD_FOLLOW_UP',
      'warm': 'GOOD_LEAD_FOLLOW_UP',
      'new': 'GOOD_LEAD_FOLLOW_UP',
      'did not connect': 'DID_NOT_CONNECT',
      'did_not_connect': 'DID_NOT_CONNECT',
      'no answer': 'DID_NOT_CONNECT',
      'not reached': 'DID_NOT_CONNECT',
      'bad lead': 'BAD_LEAD',
      'bad_lead': 'BAD_LEAD',
      'not interested': 'BAD_LEAD',
      'unqualified': 'BAD_LEAD',
      'cold': 'BAD_LEAD',
      'sale done': 'SALE_DONE',
      'sale_done': 'SALE_DONE',
      'closed': 'SALE_DONE',
      'converted': 'SALE_DONE',
      'won': 'SALE_DONE',
    };

    // Find status column
    for (let i = 0; i < lowerHeaders.length; i++) {
      if (lowerHeaders[i].includes('status') || lowerHeaders[i].includes('stage')) {
        const val = String(record[Object.keys(record)[i]] || '').toLowerCase().trim();
        for (const [key, mapped] of Object.entries(statusMap)) {
          if (val.includes(key)) return mapped;
        }
      }
    }

    return 'GOOD_LEAD_FOLLOW_UP'; // Default
  }

  _inferDataSource(source, notes, lowerHeaders) {
    const sourceLower = (source + ' ' + notes).toLowerCase();
    const validSources = ['leads_on_demand', 'meridian_tower', 'eden_park', 'varah_swamy', 'sarjapur_plots'];

    for (const vs of validSources) {
      if (sourceLower.includes(vs.replace(/_/g, ' ')) || sourceLower.includes(vs)) {
        return vs;
      }
    }

    // Check headers for source indicators
    for (const h of lowerHeaders) {
      if (h.includes('source') || h.includes('campaign') || h.includes('utm')) {
        return ''; // Found source column but value doesn't match known sources
      }
    }

    return '';
  }

  _inferDate(record, dateCol) {
    if (!dateCol) return new Date().toISOString().slice(0, 19).replace('T', ' ');

    const val = String(record[dateCol] || '').trim();
    if (!val) return new Date().toISOString().slice(0, 19).replace('T', ' ');

    try {
      const d = new Date(val);
      if (!isNaN(d.getTime())) {
        return d.toISOString().slice(0, 19).replace('T', ' ');
      }
    } catch {}

    return val;
  }
}

module.exports = MockAIService;
