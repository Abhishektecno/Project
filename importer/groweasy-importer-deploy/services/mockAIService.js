class MockAIService {
  async processAll(records, headers) {
    const extracted = records.map((record) => this._mapRecord(record, headers));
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

  _findColumn(keywords, headers, originalHeaders) {
    const lower = headers.map(h => h.toLowerCase().trim());
    for (let i = 0; i < lower.length; i++) {
      for (const kw of keywords) {
        if (lower[i].includes(kw)) return originalHeaders[i];
      }
    }
    return null;
  }

  _getVal(record, header) {
    if (!header) return '';
    const v = record[header];
    return v !== undefined && v !== null ? String(v).trim() : '';
  }

  _mapRecord(record, originalHeaders) {
    const h = originalHeaders;
    const lh = h.map(x => x.toLowerCase().trim());

    const nameCol = this._findColumn(['name','full name','customer name','client name','lead name','contact name','first name'], lh, h);
    const emailCol = this._findColumn(['email','e-mail','mail','email address','emailid'], lh, h);
    const phoneCol = this._findColumn(['phone','mobile','phone number','mobile number','contact number','contact no','telephone','tel','cell'], lh, h);
    const companyCol = this._findColumn(['company','organization','organisation','business','firm','company name'], lh, h);
    const cityCol = this._findColumn(['city','town','locality'], lh, h);
    const stateCol = this._findColumn(['state','province','region'], lh, h);
    const countryCol = this._findColumn(['country','nation'], lh, h);
    const notesCol = this._findColumn(['notes','note','remarks','comment','comments','additional info','description','crm note'], lh, h);
    const sourceCol = this._findColumn(['source','data source','lead source','campaign','utm source'], lh, h);
    const dateCol = this._findColumn(['date','created','created at','created_at','timestamp','date created','submission date','time','created date'], lh, h);
    const statusCol = this._findColumn(['status','lead status','crm status','stage'], lh, h);
    const leadOwnerCol = this._findColumn(['owner','lead owner','assigned to','assigned','sales person'], lh, h);

    let name = this._getVal(record, nameCol);
    let email = this._getVal(record, emailCol);
    let phone = this._getVal(record, phoneCol);
    const company = this._getVal(record, companyCol);
    const city = this._getVal(record, cityCol);
    const state = this._getVal(record, stateCol);
    const country = this._getVal(record, countryCol);
    let notes = this._getVal(record, notesCol);
    const source = this._getVal(record, sourceCol);

    if (!name) {
      const fn = this._getVal(record, this._findColumn(['first name','fname','first'], lh, h));
      const ln = this._getVal(record, this._findColumn(['last name','lname','last','surname'], lh, h));
      if (fn || ln) name = `${fn} ${ln}`.trim();
    }
    if (!name && email && email.includes('@')) {
      name = email.split('@')[0].replace(/[._]/g, ' ');
      name = name.replace(/\b\w/g, c => c.toUpperCase());
    }

    let countryCode = '';
    let mobileWithoutCode = phone;
    if (phone) {
      const m = phone.match(/^(\+?\d{1,3})[-.\s]?(.+)/);
      if (m) { countryCode = m[1]; mobileWithoutCode = m[2].trim(); }
    }

    // Status inference
    let crmStatus = 'GOOD_LEAD_FOLLOW_UP';
    const statusMap = {
      'good lead follow up':'GOOD_LEAD_FOLLOW_UP','good_lead_follow_up':'GOOD_LEAD_FOLLOW_UP',
      'follow up':'GOOD_LEAD_FOLLOW_UP','interested':'GOOD_LEAD_FOLLOW_UP',
      'hot':'GOOD_LEAD_FOLLOW_UP','warm':'GOOD_LEAD_FOLLOW_UP','new':'GOOD_LEAD_FOLLOW_UP',
      'qualified':'GOOD_LEAD_FOLLOW_UP',
      'did not connect':'DID_NOT_CONNECT','did_not_connect':'DID_NOT_CONNECT',
      'no answer':'DID_NOT_CONNECT','call back':'DID_NOT_CONNECT',
      'bad lead':'BAD_LEAD','bad_lead':'BAD_LEAD','not interested':'BAD_LEAD','cold':'BAD_LEAD',
      'sale done':'SALE_DONE','sale_done':'SALE_DONE','closed':'SALE_DONE','converted':'SALE_DONE','won':'SALE_DONE',
    };
    for (let i = 0; i < lh.length; i++) {
      if (lh[i].includes('status') || lh[i].includes('stage')) {
        const v = String(record[originalHeaders[i]] || '').toLowerCase().trim();
        for (const [k, val] of Object.entries(statusMap)) {
          if (v.includes(k)) { crmStatus = val; break; }
        }
        break;
      }
    }

    // Date
    let createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (dateCol) {
      const dv = String(record[dateCol] || '').trim();
      if (dv) {
        try { const d = new Date(dv); if (!isNaN(d.getTime())) createdAt = d.toISOString().slice(0, 19).replace('T', ' '); }
        catch(e) { createdAt = dv; }
      }
    }

    // Handle multiple emails
    let primaryEmail = email;
    let emailNotes = '';
    if (email && email.includes(',')) {
      const parts = email.split(',').map(e => e.trim());
      primaryEmail = parts[0];
      if (parts.length > 1) emailNotes = `Additional emails: ${parts.slice(1).join(', ')}`;
    }

    // Handle multiple phones
    let primaryPhone = mobileWithoutCode;
    let phoneNotes = '';
    if (phone && phone.includes(',')) {
      const parts = phone.split(',').map(p => p.trim());
      const fp = parts[0];
      const cm = fp.match(/^(\+?\d{1,3})[-.\s]?(.+)/);
      if (cm) { countryCode = cm[1]; primaryPhone = cm[2].trim(); }
      else { primaryPhone = fp; }
      if (parts.length > 1) phoneNotes = `Additional phones: ${parts.slice(1).join(', ')}`;
    }

    let crmNote = notes || '';
    if (emailNotes) crmNote = crmNote ? `${crmNote}; ${emailNotes}` : emailNotes;
    if (phoneNotes) crmNote = crmNote ? `${crmNote}; ${phoneNotes}` : phoneNotes;

    const hasEmail = primaryEmail && primaryEmail.includes('@');
    const hasMobile = primaryPhone && primaryPhone.length >= 6;
    if (!hasEmail && !hasMobile) {
      return { skipped: true, skip_reason: 'Record has neither email nor mobile number', original_data: record };
    }

    // Data source
    let dataSource = '';
    const srcLower = (source + ' ' + notes).toLowerCase();
    const validSources = ['leads_on_demand','meridian_tower','eden_park','varah_swamy','sarjapur_plots'];
    for (const vs of validSources) {
      if (srcLower.includes(vs.replace(/_/g, ' ')) || srcLower.includes(vs)) { dataSource = vs; break; }
    }

    const leadOwner = this._getVal(record, leadOwnerCol) || '';

    return {
      created_at: createdAt,
      name: name || 'Unknown',
      email: primaryEmail || '',
      country_code: countryCode,
      mobile_without_country_code: primaryPhone || '',
      company, city, state, country,
      lead_owner: leadOwner,
      crm_status: crmStatus,
      crm_note: crmNote,
      data_source: dataSource,
      possession_time: '',
      description: '',
      skipped: false,
    };
  }
}

export default MockAIService;
