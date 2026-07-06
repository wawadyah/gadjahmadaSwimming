const { Client } = require('pg'); 
const client = new Client({ connectionString: 'postgresql://postgres:postgres123@localhost:5432/gsc?schema=public' }); 
client.connect().then(() => client.query('TRUNCATE TABLE "SwimmingCategory" CASCADE;')).then(() => console.log('Truncated SwimmingCategory with CASCADE')).catch(console.error).finally(() => client.end());
