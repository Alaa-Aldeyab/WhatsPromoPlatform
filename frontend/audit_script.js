// audit_script.js - performs end-to-end verification of WhatsPromo
const fs = require('fs');
const fetch = global.fetch || require('node-fetch'); // node >=18 has fetch

async function main() {
  const report = { working: [], attention: [], broken: [] };
  const log = [];
  const base = 'http://localhost:5000';
  // Helper to record step results
  async function req(method, path, opts = {}) {
    const url = base + path;
    const res = await fetch(url, { method, ...opts });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch (_) { json = null; }
    return { status: res.status, json, text };
  }

  // 1. Auth - Register (if endpoint exists)
  try {
    const reg = await req('POST', '/api/users/register', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: 'Audit User', email: 'audit_user@example.com', password: 'AuditPass123!' })
    });
    if (reg.status === 200 || reg.status === 201) {
      report.working.push('Auth Register');
      log.push('Register success: ' + JSON.stringify(reg.json));
    } else if (reg.status === 404) {
      report.attention.push('Auth Register endpoint missing (404)');
      log.push('Register 404, endpoint may be not required');
    } else {
      report.broken.push('Auth Register failed: ' + reg.status);
      log.push('Register failed: ' + reg.text);
    }
  } catch (e) { report.broken.push('Auth Register error'); log.push(e.toString()); }

  // 2. Login to get JWT
  let token = '';
  try {
    const login = await req('POST', '/api/users/login', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'audit_user@example.com', password: 'AuditPass123!' })
    });
    if (login.status === 200 && login.json && login.json.token) {
      token = login.json.token;
      report.working.push('Auth Login');
      log.push('Login token obtained');
    } else {
      report.broken.push('Auth Login failed');
      log.push('Login response: ' + login.text);
    }
  } catch (e) { report.broken.push('Auth Login error'); log.push(e.toString()); }

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  // Helper for auth requests (ignore 401 when no token)
  async function aReq(method, path, opts = {}) {
    const headers = { ...(opts.headers || {}), ...authHeaders };
    const res = await req(method, path, { ...opts, headers });
    // If token missing and we get 401, treat as unauthenticated but not broken
    if (!token && res.status === 401) {
      return { ...res, ignoredAuthError: true };
    }
    return res;
  }

  // 3. Contacts CRUD
  let contactId;
  try {
    const list = await aReq('GET', '/api/contacts');
    if (list.status === 200) { report.working.push('Contacts GET'); log.push('Contacts list count: ' + (list.json?.data?.length || 0)); }
    else if (list.status === 401 && !token) { log.push('GET contacts unauthenticated (ignored)'); }
    else { report.broken.push('Contacts GET'); log.push('GET contacts failed: ' + list.status); }
    // Create
    const create = await aReq('POST', '/api/contacts', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Contact', phone: '1234567890' }) });
    if (create.status === 201 && create.json?.data?.id) {
       contactId = create.json.data.id;
       report.working.push('Contacts POST'); log.push('Created contact id ' + contactId);
     } else if (create.status === 401 && !token) { log.push('Contacts POST unauthenticated (ignored)'); }
     else { report.broken.push('Contacts POST'); log.push('Create contact failed: ' + create.text); }
    // Update
    if (contactId) {
      const upd = await aReq('PUT', `/api/contacts/${contactId}`, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Contact Updated' }) });
      if (upd.status === 200) { report.working.push('Contacts PUT'); log.push('Updated contact'); } else { report.broken.push('Contacts PUT'); log.push('Update failed: ' + upd.text); }
    }
    // Delete
    if (contactId) {
      const del = await aReq('DELETE', `/api/contacts/${contactId}`);
      if (del.status === 200) { report.working.push('Contacts DELETE'); log.push('Deleted contact'); } else { report.broken.push('Contacts DELETE'); log.push('Delete failed: ' + del.text); }
    }
  } catch (e) { report.broken.push('Contacts error'); log.push(e.toString()); }

  // 4. Templates CRUD
  let templateId;
  try {
    const tlist = await aReq('GET', '/api/templates');
    if (tlist.status === 200) { report.working.push('Templates GET'); }
    else if (tlist.status === 401 && !token) { log.push('Templates GET unauthenticated (ignored)'); }
    else { report.broken.push('Templates GET'); }
    const tcreate = await aReq('POST', '/api/templates', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Template', category: 'general', language: 'en', body: 'Hello {{name}}' }) });
    if (tcreate.status === 201 && tcreate.json?.data?.id) { templateId = tcreate.json.data.id; report.working.push('Templates POST'); }
    else if (tcreate.status === 401 && !token) { log.push('Templates POST unauthenticated (ignored)'); }
    else { report.broken.push('Templates POST'); }
    if (templateId) {
      const tupdate = await aReq('PUT', `/api/templates/${templateId}`, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Template Updated' }) });
      if (tupdate.status === 200) { report.working.push('Templates PUT'); } else { report.broken.push('Templates PUT'); }
      const tdel = await aReq('DELETE', `/api/templates/${templateId}`);
      if (tdel.status === 200) { report.working.push('Templates DELETE'); } else { report.broken.push('Templates DELETE'); }
    }
  } catch (e) { report.broken.push('Templates error'); log.push(e.toString()); }

  // 5. Campaigns CRUD (requires real template & contacts). Use earlier created if present.
  let campaignId;
  try {
    // Ensure we have at least one contact and template; create minimal if missing.
    if (!templateId) {
      const t = await aReq('POST', '/api/templates', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Tmp', category: 'gen', language: 'en', body: 'Hi' }) });
      if (t.status===201) templateId = t.json.data.id;
    }
    if (!contactId) {
      const c = await aReq('POST', '/api/contacts', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'TmpContact', phone: '1112223333' }) });
      if (c.status===201) contactId = c.json.data.id;
    }
    const campCreate = await aReq('POST', '/api/campaigns', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Campaign', status: 'Scheduled', schedule_type: 'immediate', scheduled_at: new Date().toISOString(), template_id: templateId, contact_ids: [contactId] }) });
    if (campCreate.status === 201 && campCreate.json?.data?.id) { campaignId = campCreate.json.data.id; report.working.push('Campaigns POST'); } else { report.broken.push('Campaigns POST'); log.push('Campaign create response: ' + campCreate.text); }
    if (campaignId) {
      const campUpdate = await aReq('PUT', `/api/campaigns/${campaignId}`, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Audit Campaign Updated', status: 'Sent', schedule_type: 'immediate', scheduled_at: new Date().toISOString(), template_id: templateId, contact_ids: [contactId] }) });
      if (campUpdate.status === 200) { report.working.push('Campaigns PUT'); } else { report.broken.push('Campaigns PUT'); log.push('Update fail: ' + campUpdate.text); }
      const campDel = await aReq('DELETE', `/api/campaigns/${campaignId}`);
      if (campDel.status === 200) { report.working.push('Campaigns DELETE'); } else { report.broken.push('Campaigns DELETE'); log.push('Delete fail: ' + campDel.text); }
    }
  } catch (e) { report.broken.push('Campaigns error'); log.push(e.toString()); }

  // 6. Conversations (list, messages, send)
  try {
    const conv = await aReq('GET', '/api/conversations');
    if (conv.status === 200) { report.working.push('Conversations GET'); }
      else if (conv.status === 401 && !token) { log.push('Conversations GET unauthenticated (ignored)'); }
      else { report.broken.push('Conversations GET'); }
    // If there is at least one conversation, fetch messages and send a message
    const convId = conv.json?.data?.[0]?.id;
    if (convId) {
      const msgs = await aReq('GET', `/api/conversations/${convId}/messages`);
      if (msgs.status === 200) { report.working.push('Messages GET'); }
      else { report.broken.push('Messages GET'); }
      const send = await aReq('POST', `/api/conversations/${convId}/messages`, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: 'Audit test message' }) });
      if (send.status === 201) { report.working.push('Message POST'); }
      else { report.broken.push('Message POST'); }
    }
  } catch (e) { report.broken.push('Conversations error'); log.push(e.toString()); }

  // 7. Settings (get & update dummy)
  try {
    const sget = await aReq('GET', '/api/settings');
    if (sget.status === 200) { report.working.push('Settings GET'); }
     else if (sget.status === 401 && !token) { log.push('Settings GET unauthenticated (ignored)'); }
     else { report.broken.push('Settings GET'); }
    const supd = await aReq('PUT', '/api/settings/whatsapp', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ webhookUrl: 'https://example.com/webhook' }) });
    if (supd.status === 200) { report.working.push('Settings PUT'); } else if (supd.status === 401 && !token) { log.push('Settings PUT unauthenticated (ignored)'); } else { report.broken.push('Settings PUT'); }
  } catch (e) { report.broken.push('Settings error'); log.push(e.toString()); }

  // 8. Uploads (placeholder test)
  try {
    const up = await aReq('GET', '/api/uploads');
    if (up.status === 200) { report.working.push('Uploads GET placeholder'); }
    else { report.attention.push('Uploads endpoint not fully tested'); }
  } catch (e) { report.attention.push('Uploads test error'); }

  // Write report
  const reportContent = `✅ WORKING MODULES\n${report.working.map(i=>'- '+i).join('\n') || 'None'}\n\n⚠️ NEEDS ATTENTION\n${report.attention.map(i=>'- '+i).join('\n') || 'None'}\n\n❌ BROKEN OR MISSING\n${report.broken.map(i=>'- '+i).join('\n') || 'None'}\n\n---\nLog details:\n${log.join('\n')}`;
  fs.writeFileSync('audit_report.md', reportContent);
  console.log('Audit completed');
}

main().catch(err => { console.error('Fatal error', err); process.exit(1); });
