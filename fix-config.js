const { Client } = require('pg'); 
const client = new Client({ connectionString: 'postgresql://postgres:postgres123@localhost:5432/gsc?schema=public' }); 
client.connect().then(() => client.query("UPDATE event_config SET registration_close = NOW() + INTERVAL '17 days', registration_open = NOW() - INTERVAL '1 days', is_registration_open = true;")).then(() => console.log('Updated DB!')).catch(console.error).finally(() => client.end());
