import getDbConnection from './src/lib/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testDatabase() {
  try {
    const db = await getDbConnection();

    // Read the schema.sql file
    const schemaPath = path.join(__dirname, 'db', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute the schema
    await db.exec(schema);

    // Test if the users table exists
    const users = await db.all('SELECT * FROM users');
    console.log('Users:', users);

    // Test if the notes table exists
    const notes = await db.all('SELECT * FROM notes');
    console.log('Notes:', notes);

    console.log('Database test completed successfully!');
  } catch (error) {
    console.error('Error testing database:', error);
  } finally {
    process.exit();
  }
}

testDatabase();
