const { Pool } = require('pg')

const pool = new Pool({
  connectionString: "postgresql://postgres:postgres123@localhost:5432/gsc?schema=public"
})

async function main() {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    console.log('Deleting Payments...')
    await client.query('DELETE FROM "Payment"')
    
    console.log('Deleting RaceResults...')
    await client.query('DELETE FROM "RaceResult"')
  
    console.log('Deleting Registrations...')
    await client.query('DELETE FROM "Registration"')
  
    console.log('Deleting AthleteDocuments...')
    await client.query('DELETE FROM "AthleteDocument"')
  
    console.log('Deleting Athletes...')
    await client.query('DELETE FROM "Athlete"')
  
    await client.query('COMMIT')
    console.log('Successfully wiped all manager/athlete data!')
  } catch (e) {
    await client.query('ROLLBACK')
    console.error('Error executing query', e)
  } finally {
    client.release()
    await pool.end()
  }
}

main()
