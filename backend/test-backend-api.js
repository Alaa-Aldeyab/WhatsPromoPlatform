require('dotenv').config();
const fetch = require('node-fetch');
const jwt = require('jsonwebtoken');
const base = 'http://localhost:5000/api';
(async () => {
  try {
    const loginRes = await fetch(`${base}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'testwa@test.com', password: 'test1234' })
    });
    const login = await loginRes.json();
    if (!loginRes.ok) throw new Error('Login failed: ' + JSON.stringify(login));
    const token = login.token;
    console.log('Login OK, token:', token);
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token in test', decoded);
    const auth = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
    const contactsRes = await fetch(`${base}/contacts?page=1&limit=5`, { headers: auth });
    const contacts = await contactsRes.json();
    console.log('Contacts fetch', contacts.success, contacts.data?.length);
    const newContact = { name: 'Backend Test', phone: '1234567890', status: 'Subscribed' };
    const createRes = await fetch(`${base}/contacts`, { method: 'POST', headers: auth, body: JSON.stringify(newContact) });
    const create = await createRes.json();
    console.log('Create contact response', createRes.status, create);
    console.log('Create contact', create.success);
    const id = create.data?.id;
    if (id) {
      const updateRes = await fetch(`${base}/contacts/${id}`, { method: 'PUT', headers: auth, body: JSON.stringify({ name: 'Updated Name' }) });
      const update = await updateRes.json();
      console.log('Update contact', update.success);
      const delRes = await fetch(`${base}/contacts/${id}`, { method: 'DELETE', headers: auth });
      const del = await delRes.json();
      console.log('Delete contact', del.success);
    }
    // WhatsApp send test
    const waRes = await fetch(`${base}/whatsapp/send`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ to: '962785580519', message: 'Test from backend script' })
    });
    const wa = await waRes.json();
    console.log('WhatsApp send', waRes.status, wa.success, wa.message, wa.error?.message);
  } catch (e) {
    console.error('Error', e);
  }
})();
