import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function getDbConnection() {
  return open({
    filename: process.env.DB_FILE || './db/knowledge_app.sqlite',
    driver: sqlite3.Database
  });
}

export default getDbConnection;
