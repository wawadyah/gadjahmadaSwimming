const { Client } = require('pg'); 
const client = new Client({ connectionString: 'postgresql://postgres:postgres123@localhost:5432/gsc?schema=public' }); 
client.connect().then(() => client.query('SELECT registration_open, registration_close FROM "EventConfig";')).then(res => console.log(res.rows)).catch(console.error).finally(() => client.end());
