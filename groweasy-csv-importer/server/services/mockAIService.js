class MockAIService {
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

    const findColumn = (keywords) => {
      for (let i = 0; i < lowerHeaders.length; i++) {
        for (const keyword of keywords) {
          if (lowerHeaders[i].includes(keyword)) {
            return headers[i];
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

    const nameCol = findColumn(['name', 'full name', 'customer name', 'client name', 'lead name', 'contact name', 'first name']);
    const emailCol = findColumn(['email', 'e-mail', 'mail', 'email address', 'emailid']);
    const phoneCol = findColumn(['phone', 'mobile', 'phone number', 'mobile number', 'contact number', 'contact no', 'telephone', 'tel', 'cell']);
    const companyCol = findColumn(['company', 'organization', 'organisation', 'business', 'firm', 'company name']);
    const cityCol = findColumn(['city', 'town', 'locality']);
    const stateCol = findColumn(['state', 'province', 'region']);
    const countryCol = findColumn(['country', 'nation']);
    const notesCol = findColumn(['notes', 'note', 'remarks', 'comment', 'comments', 'additional info', 'description', 'crm note']);
    const sourceCol = findColumn(['source', 'data source', 'lead source', 'campaign', 'utm source']);
    const dateCol = findColumn(['date', 'created', 'created at', 'created_at', 'timestamp', 'date created', 'submission date', 'time', 'created date']);
    const statusCol = findColumn(['status', 'lead status', 'crm status', 'stage']);
    const leadOwnerCol = findColumn(['owner', 'lead owner', 'assigned to', 'assigned', 'sales person']);

    let name = getValue(nameCol);
    let email = getValue(emailCol);
    let phone = getValue(phoneCol);
    const company = getValue(companyCol);
    const city = getValue(cityCol);
    const state = getValue(stateCol);
    const country = getValue(countryCol);
    let notes = getValue(notesCol);
    const source = getValue(sourceCol);

    if (!name) {
      const firstName = getValue(findColumn(['first name', 'fname', 'first']));
      const lastName = getValue(findColumn(['last name', 'lname', 'last', 'surname']));
      if (firstName || lastName) {
        name = `${firstName} ${lastName}`.trim();
      }
    }

    if (!name && email && email.includes('@')) {
      name = email.split('@')[0].replace(/[._]/g, ' ');
      name = name.replace(/\b\w/g, c => c.toUpperCase());
    }

    let countryCode = '';
    let mobileWithoutCode = phone;

    if (phone) {
      const codeMatch = phone.match(/^(\+?\d{1,3})[-.\s]?(\d+)$/);
      const codeMatch2 = phone.match(/^(\+?\d{1,3})\s/);
      if (codeMatch) {
        countryCode = codeMatch[1];
        mobileWithoutCode = codeMatch[2];
      } else if (codeMatch2) {
        countryCode = codeMatch2[1];
        mobileWithoutCode = phone.slice(codeMatch2[1].length).trim();
      } else if (phone.startsWith('+')) {
        const parts = phone.match(/^(\+\d{1,3})(.*)/);
        if (parts) {
          countryCode = parts[1];
          mobileWithoutCode = parts[2].trim();
        }
      }
    }

    let crmStatus = this._inferStatus(record, lowerHeaders);
    let dataSource = this._inferDataSource(source, notes, lowerHeaders);
    let createdAt = this._inferDate(record, dateCol);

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

    let crmNote = notes || '';
    if (emailNotes) crmNote = crmNote ? `${crmNote}; ${emailNotes}` : emailNotes;
    if (phoneNotes) crmNote = crmNote ? `${crmNote}; ${phoneNotes}` : phoneNotes;

    const hasEmail = primaryEmail && primaryEmail.includes('@');
    const hasMobile = primaryPhone && primaryPhone.length >= 6;

    if (!hasEmail && !hasMobile) {
      return {
        skipped: true,
        skip_reason: 'Record has neither email nor mobile number',
        original_data: record,
      };
    }

    if (!name) {
      const possibleName = getValue(headers.find(h => h.toLowerCase().includes('name')));
      if (possibleName) name = possibleName;
    }

    const leadOwner = getValue(leadOwnerCol) || '';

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
      'good lead follow up': 'GOOD_LEAD_FOLLOW_UP',
      'good_lead_follow_up': 'GOOD_LEAD_FOLLOW_UP',
      'follow up': 'GOOD_LEAD_FOLLOW_UP',
      'interested': 'GOOD_LEAD_FOLLOW_UP',
      'hot': 'GOOD_LEAD_FOLLOW_UP',
      'warm': 'GOOD_LEAD_FOLLOW_UP',
      'new': 'GOOD_LEAD_FOLLOW_UP',
      'qualified': 'GOOD_LEAD_FOLLOW_UP',
      'did not connect': 'DID_NOT_CONNECT',
      'did_not_connect': 'DID_NOT_CONNECT',
      'no answer': 'DID_NOT_CONNECT',
      'not reached': 'DID_NOT_CONNECT',
      'call back': 'DID_NOT_CONNECT',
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

    for (let i = 0; i < lowerHeaders.length; i++) {
      if (lowerHeaders[i].includes('status') || lowerHeaders[i].includes('stage')) {
        const val = String(record[Object.keys(record)[i]] || '').toLowerCase().trim();
        for (const [key, mapped] of Object.entries(statusMap)) {
          if (val.includes(key)) return mapped;
        }
      }
    }

    return 'GOOD_LEAD_FOLLOW_UP';
  }

  _inferDataSource(source, notes, lowerHeaders) {
    const sourceLower = (source + ' ' + notes).toLowerCase();
    const validSources = ['leads_on_demand', 'meridian_tower', 'eden_park', 'varah_swamy', 'sarjapur_plots'];

    for (const vs of validSources) {
      if (sourceLower.includes(vs.replace(/_/g, ' ')) || sourceLower.includes(vs)) {
        return vs;
      }
    }

    for (const h of lowerHeaders) {
      if (h.includes('source') || h.includes('campaign') || h.includes('utm')) {
        return '';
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
    } catch (e) {}
    return val;
  }
}

module.exports = MockAIService;
